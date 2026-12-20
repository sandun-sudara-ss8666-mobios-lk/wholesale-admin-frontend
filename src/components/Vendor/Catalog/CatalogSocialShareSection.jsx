import { useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  TextField,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import {
  CheckCircleOutline as CheckIcon,
  ContentCopy as CopyIcon,
  DownloadOutlined as DownloadIcon,
  Facebook as FacebookIcon,
  ImageNotSupportedOutlined as NoImageIcon,
  Instagram as InstagramIcon,
  LinkOff as DisconnectIcon,
  OpenInNew as OpenInNewIcon,
  Refresh as ResetIcon,
  ShareOutlined as ShareIcon,
  WhatsApp as WhatsAppIcon,
} from "@mui/icons-material";
import {
  buildFacebookWebSharerUrl,
  buildProductShareUrl,
  buildShareContent,
  buildWhatsAppWebUrl,
  fetchConnectedMetaAssets,
  fetchImageAsFile,
  getFacebookLoginStatus,
  getMetaAppId,
  isPublicHttpUrl,
  isValidProductImageUrl,
  loginWithFacebook,
  logoutFromFacebook,
  publishToFacebookPage,
  publishToInstagramAccount,
} from "../../../service/SocialShareService";
import { showAlterToast } from "../../../utils/swalHelper";

const FONT_SIZE = {
  sm: "0.75rem",
  md: "0.875rem",
};

const PLATFORMS = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    subtitle: "Share via WhatsApp Web",
    accent: "#16A34A",
    bgTint: alpha("#25D366", 0.1),
    Icon: WhatsAppIcon,
    disabled: false,
  },
  {
    id: "facebook",
    label: "Facebook",
    subtitle: "Post to Facebook Page",
    accent: "#1877F2",
    bgTint: alpha("#1877F2", 0.1),
    Icon: FacebookIcon,
    disabled: true,
    disabledTooltip: "This feature is still under development.",
  },
  {
    id: "instagram",
    label: "Instagram",
    subtitle: "Publish to Professional account",
    accent: "#E1306C",
    bgTint: alpha("#E1306C", 0.1),
    Icon: InstagramIcon,
    disabled: true,
    disabledTooltip: "This feature is still under development.",
  },
];

export default function CatalogSocialShareSection({
  product,
  title,
  shortDescription,
  description,
  formattedPrice,
  imageUrl,
  imageUrls,
  shopSlug,
}) {
  const metaAppId = getMetaAppId();
  const [selectedPlatform, setSelectedPlatform] = useState(null);

  const availableImages = useMemo(() => {
    const candidates = [
      imageUrl,
      ...(Array.isArray(imageUrls) ? imageUrls : []),
    ].filter((u) => isValidProductImageUrl(u));
    return Array.from(new Set(candidates));
  }, [imageUrl, imageUrls]);

  const [chosenImageUrl, setChosenImageUrl] = useState("");

  useEffect(() => {
    setChosenImageUrl(availableImages[0] || "");
  }, [product?.id, availableImages]);

  const activeImageUrl =
    chosenImageUrl && availableImages.includes(chosenImageUrl)
      ? chosenImageUrl
      : availableImages[0] || "";

  const productUrl = useMemo(
    () => buildProductShareUrl({ product, shopSlug }),
    [product, shopSlug]
  );

  const shareContent = useMemo(
    () =>
      buildShareContent({
        title,
        shortDescription,
        description,
        formattedPrice,
        imageUrl: activeImageUrl,
        productUrl,
      }),
    [title, shortDescription, description, formattedPrice, activeImageUrl, productUrl]
  );

  // Editable draft text per platform (reset whenever product changes)
  const [draftMessages, setDraftMessages] = useState({
    whatsapp: "",
    facebook: "",
    instagram: "",
  });

  useEffect(() => {
    setDraftMessages({
      whatsapp: shareContent.whatsappMessage,
      facebook: shareContent.facebookMessage,
      instagram: shareContent.instagramCaption,
    });
    setActionError("");
    setPublishSuccess(null);
  }, [
    product?.id,
    shareContent.whatsappMessage,
    shareContent.facebookMessage,
    shareContent.instagramCaption,
  ]);

  // Meta authentication & asset state (kept strictly in memory; never persisted in localStorage)
  const [metaChecking, setMetaChecking] = useState(false);
  const [metaConnecting, setMetaConnecting] = useState(false);
  const [metaConnected, setMetaConnected] = useState(false);
  const [metaUser, setMetaUser] = useState(null);
  const [facebookPages, setFacebookPages] = useState([]);
  const [selectedPageId, setSelectedPageId] = useState("");
  const [instagramAccounts, setInstagramAccounts] = useState([]);
  const [selectedIgId, setSelectedIgId] = useState("");

  const [publishing, setPublishing] = useState(false);
  const [sharingNative, setSharingNative] = useState(false);
  const [tokenExpired, setTokenExpired] = useState(false);
  const [actionError, setActionError] = useState("");
  const [publishSuccess, setPublishSuccess] = useState(null);

  const loadMetaSession = useCallback(
    async (accessToken) => {
      const assets = await fetchConnectedMetaAssets(accessToken);
      setMetaConnected(true);
      setTokenExpired(false);
      setMetaUser(assets.user);
      setFacebookPages(assets.pages);
      setInstagramAccounts(assets.instagramAccounts);
      setSelectedPageId((prev) =>
        assets.pages.some((p) => p.id === prev) ? prev : assets.pages[0]?.id || ""
      );
      setSelectedIgId((prev) =>
        assets.instagramAccounts.some((ig) => ig.id === prev)
          ? prev
          : assets.instagramAccounts[0]?.id || ""
      );
    },
    []
  );

  // Check current Facebook SDK login state when Facebook or Instagram is opened
  useEffect(() => {
    if (
      !metaAppId ||
      (selectedPlatform !== "facebook" && selectedPlatform !== "instagram")
    ) {
      return;
    }

    let active = true;
    setMetaChecking(true);
    setActionError("");

    getFacebookLoginStatus(metaAppId)
      .then(async (status) => {
        if (!active) return;
        if (status.connected && status.authResponse?.accessToken) {
          await loadMetaSession(status.authResponse.accessToken);
        } else {
          setMetaConnected(false);
          setMetaUser(null);
          setFacebookPages([]);
          setInstagramAccounts([]);
        }
      })
      .catch((err) => {
        if (!active) return;
        setActionError(err?.message || "Could not verify Meta login status.");
        if (err?.isTokenExpired) setTokenExpired(true);
      })
      .finally(() => {
        if (active) setMetaChecking(false);
      });

    return () => {
      active = false;
    };
  }, [metaAppId, selectedPlatform, loadMetaSession]);

  const handleSelectPlatform = (platformId) => {
    const targetPlatform = PLATFORMS.find((p) => p.id === platformId);
    if (targetPlatform?.disabled) return;
    setActionError("");
    setPublishSuccess(null);
    setSelectedPlatform((prev) => (prev === platformId ? null : platformId));
  };

  const handleConnectMeta = async (includeInstagram = false) => {
    setMetaConnecting(true);
    setActionError("");
    setPublishSuccess(null);
    try {
      const authResponse = await loginWithFacebook({
        includeInstagram,
        appId: metaAppId,
      });
      await loadMetaSession(authResponse.accessToken);
      showAlterToast({
        icon: "success",
        title: includeInstagram
          ? "Connected Meta account for Instagram publishing."
          : "Connected Facebook account.",
      });
    } catch (err) {
      setActionError(err?.message || "Could not connect your Meta account.");
    } finally {
      setMetaConnecting(false);
    }
  };

  const handleDisconnectMeta = async () => {
    setActionError("");
    setPublishSuccess(null);
    await logoutFromFacebook(metaAppId);
    setMetaConnected(false);
    setTokenExpired(false);
    setMetaUser(null);
    setFacebookPages([]);
    setSelectedPageId("");
    setInstagramAccounts([]);
    setSelectedIgId("");
    showAlterToast({ icon: "success", title: "Disconnected Meta account." });
  };

  const handleCopyText = async (text, label = "Message") => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      showAlterToast({ icon: "success", title: `${label} copied to clipboard.` });
    } catch {
      showAlterToast({ icon: "error", title: `Could not copy ${label.toLowerCase()}.` });
    }
  };

  const handleDownloadImage = async () => {
    if (!shareContent.imageUrl) return;
    try {
      const response = await fetch(shareContent.imageUrl, { mode: "cors" });
      if (!response.ok) throw new Error("Fetch failed");
      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = `${(shareContent.title || "product")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")}.jpg`;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
    } catch {
      window.open(shareContent.imageUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleWhatsAppShare = () => {
    setActionError("");
    const message = (draftMessages.whatsapp || "").trim();
    if (!message) {
      setActionError("Please enter a message before opening WhatsApp.");
      return;
    }
    const url = buildWhatsAppWebUrl(message);
    const opened = window.open(url, "_blank", "noopener,noreferrer");
    if (!opened) {
      setActionError("Pop-up blocked. Please allow pop-ups to open WhatsApp Web.");
    }
  };

  const handleNativeShareWithImage = async (platformKey = "whatsapp") => {
    setActionError("");
    const message = (draftMessages[platformKey] || "").trim();

    if (typeof navigator === "undefined" || typeof navigator.share !== "function") {
      setActionError(
        platformKey === "facebook"
          ? "Direct image + text sharing to the Facebook app requires a mobile browser (Web Share with files) or configuring VITE_META_APP_ID for direct Page posting. Use Download image and Copy post text below."
          : "Device file sharing is not supported in this browser. Use Open WhatsApp Web or Download image instead."
      );
      return;
    }

    setSharingNative(true);
    try {
      if (typeof navigator.clipboard?.writeText === "function" && message) {
        navigator.clipboard.writeText(message).catch(() => {});
      }

      if (shareContent.imageUrl) {
        let file = null;
        try {
          file = await fetchImageAsFile(shareContent.imageUrl);
        } catch {
          setActionError(
            "Could not load the product image file for sharing (the media server blocked browser fetch/CORS). Use Download image or configure VITE_META_APP_ID for direct Facebook Page upload."
          );
          return;
        }

        if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
          await navigator.share({
            title: shareContent.title,
            text: message,
            files: [file],
          });
          return;
        }

        setActionError(
          "This browser does not support attaching image files to the share sheet. Open on a mobile browser to share the image directly to Facebook, or use Download image + Copy post text."
        );
        return;
      }

      await navigator.share({
        title: shareContent.title,
        text: message,
        ...(shareContent.productUrl ? { url: shareContent.productUrl } : {}),
      });
    } catch (err) {
      if (err?.name !== "AbortError") {
        setActionError("Could not open your device share sheet with this image.");
      }
    } finally {
      setSharingNative(false);
    }
  };

  const handlePostToFacebook = async () => {
    const selectedPage = facebookPages.find((p) => p.id === selectedPageId);
    if (!selectedPage) {
      setActionError("Please select a Facebook Page to post to.");
      return;
    }
    setPublishing(true);
    setActionError("");
    setPublishSuccess(null);
    try {
      const result = await publishToFacebookPage({
        pageId: selectedPage.id,
        pageAccessToken: selectedPage.accessToken,
        message: draftMessages.facebook,
        imageUrl: shareContent.imageUrl,
        link: shareContent.productUrl,
      });
      setPublishSuccess({
        platform: "facebook",
        message: `Posted to Facebook Page "${selectedPage.name}".`,
        postUrl: result.postUrl,
      });
      showAlterToast({
        icon: "success",
        title: `Product posted to ${selectedPage.name}.`,
      });
    } catch (err) {
      if (err?.isTokenExpired) setTokenExpired(true);
      setActionError(err?.message || "Failed to publish post to Facebook.");
    } finally {
      setPublishing(false);
    }
  };

  const handlePublishToInstagram = async () => {
    const selectedIg = instagramAccounts.find((ig) => ig.id === selectedIgId);
    if (!selectedIg) {
      setActionError("Please select an eligible Instagram Professional account.");
      return;
    }
    setPublishing(true);
    setActionError("");
    setPublishSuccess(null);
    try {
      await publishToInstagramAccount({
        igUserId: selectedIg.id,
        pageAccessToken: selectedIg.pageAccessToken,
        imageUrl: shareContent.imageUrl,
        caption: draftMessages.instagram,
      });
      setPublishSuccess({
        platform: "instagram",
        message: `Published to Instagram account @${selectedIg.username}.`,
      });
      showAlterToast({
        icon: "success",
        title: `Product published to @${selectedIg.username}.`,
      });
    } catch (err) {
      if (err?.isTokenExpired) setTokenExpired(true);
      setActionError(err?.message || "Failed to publish post to Instagram.");
    } finally {
      setPublishing(false);
    }
  };

  const currentPlatformMeta = PLATFORMS.find((p) => p.id === selectedPlatform) || null;
  const activeMessage = selectedPlatform ? draftMessages[selectedPlatform] || "" : "";
  const defaultMessage =
    selectedPlatform === "whatsapp"
      ? shareContent.whatsappMessage
      : selectedPlatform === "facebook"
      ? shareContent.facebookMessage
      : shareContent.instagramCaption;

  const isMessageModified = Boolean(selectedPlatform && activeMessage !== defaultMessage);

  return (
    <Paper
      variant="outlined"
      sx={{
        p: { xs: 2, sm: 2.25 },
        borderRadius: 2.5,
        bgcolor: "#FFFFFF",
        borderColor: "#E2E8F0",
      }}
    >
      {/* Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={1}
        sx={{ mb: 1.5 }}
      >
        <Box>
          <Stack direction="row" spacing={0.75} alignItems="center">
            <ShareIcon sx={{ fontSize: 16, color: "#0284C7" }} />
            <Typography
              sx={{
                fontSize: FONT_SIZE.md,
                fontWeight: 700,
                color: "#0F172A",
                lineHeight: 1.4,
              }}
            >
              Share this product
            </Typography>
          </Stack>
          <Typography sx={{ fontSize: FONT_SIZE.sm, color: "#64748B", mt: 0.25 }}>
            Promote your published product on WhatsApp, Facebook, or Instagram.
          </Typography>
        </Box>

        {metaConnected && metaUser && (
          <Chip
            icon={<CheckIcon style={{ fontSize: 14 }} />}
            label={`Meta connected: ${metaUser.name}`}
            size="small"
            onDelete={handleDisconnectMeta}
            deleteIcon={
              <Tooltip title="Disconnect Meta account">
                <DisconnectIcon style={{ fontSize: 14 }} />
              </Tooltip>
            }
            sx={{
              height: 24,
              fontSize: FONT_SIZE.sm,
              fontWeight: 600,
              bgcolor: alpha("#059669", 0.1),
              color: "#059669",
              border: `1px solid ${alpha("#059669", 0.25)}`,
              "& .MuiChip-icon": { color: "#059669" },
              "& .MuiChip-deleteIcon": { color: "#059669" },
            }}
          />
        )}
      </Stack>

      {/* Platform Buttons */}
      <Grid container spacing={1.5}>
        {PLATFORMS.map((platform) => {
          const isDisabled = Boolean(platform.disabled);
          const isSelected = !isDisabled && selectedPlatform === platform.id;
          const IconComponent = platform.Icon;
          return (
            <Grid item xs={12} sm={4} key={platform.id}>
              <Tooltip
                title={isDisabled ? platform.disabledTooltip : ""}
                arrow
                placement="top"
              >
                <Box
                  role="button"
                  tabIndex={isDisabled ? -1 : 0}
                  aria-disabled={isDisabled || undefined}
                  aria-pressed={isDisabled ? undefined : isSelected}
                  onClick={() => handleSelectPlatform(platform.id)}
                  onKeyDown={(e) => {
                    if (!isDisabled && (e.key === "Enter" || e.key === " ")) {
                      e.preventDefault();
                      handleSelectPlatform(platform.id);
                    }
                  }}
                  sx={{
                    p: 1.5,
                    borderRadius: 2,
                    border: isSelected
                      ? `1.5px solid ${platform.accent}`
                      : "1px solid #E2E8F0",
                    bgcolor: isDisabled
                      ? "#F8FAFC"
                      : isSelected
                      ? platform.bgTint
                      : "#FFFFFF",
                    opacity: isDisabled ? 0.65 : 1,
                    cursor: isDisabled ? "not-allowed" : "pointer",
                    display: "flex",
                    alignItems: "center",
                    gap: 1.25,
                    transition: "border-color 0.15s, background-color 0.15s",
                    ...(!isDisabled && {
                      "&:hover": {
                        borderColor: platform.accent,
                        bgcolor: isSelected ? platform.bgTint : "#F8FAFC",
                      },
                    }),
                  }}
                >
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: 1.5,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      bgcolor: isDisabled ? "#F1F5F9" : platform.bgTint,
                      color: isDisabled ? "#94A3B8" : platform.accent,
                      flexShrink: 0,
                    }}
                  >
                    <IconComponent sx={{ fontSize: 20 }} />
                  </Box>
                  <Box sx={{ minWidth: 0, flex: 1 }}>
                    <Typography
                      sx={{
                        fontSize: FONT_SIZE.md,
                        fontWeight: 600,
                        color: isDisabled ? "#64748B" : "#0F172A",
                        lineHeight: 1.3,
                      }}
                    >
                      {platform.label}
                    </Typography>
                    <Typography
                      noWrap
                      sx={{
                        fontSize: FONT_SIZE.sm,
                        color: isDisabled ? "#94A3B8" : "#64748B",
                        lineHeight: 1.35,
                      }}
                    >
                      {platform.subtitle}
                    </Typography>
                  </Box>
                </Box>
              </Tooltip>
            </Grid>
          );
        })}
      </Grid>

      {/* Selected Platform Sharing Preview & Actions */}
      <Collapse in={Boolean(selectedPlatform)} unmountOnExit>
        {currentPlatformMeta && (
          <Box sx={{ mt: 2 }}>
            <Divider sx={{ borderColor: "#E2E8F0", mb: 2 }} />

            <Stack spacing={1.75}>
              {/* Prepared Product Preview Summary */}
              <Box
                sx={{
                  p: 1.5,
                  borderRadius: 2,
                  border: "1px solid #E2E8F0",
                  bgcolor: "#F8FAFC",
                  display: "flex",
                  flexDirection: { xs: "column", sm: "row" },
                  gap: 1.5,
                  alignItems: { xs: "flex-start", sm: "center" },
                }}
              >
                {shareContent.imageUrl ? (
                  <Box
                    component="img"
                    src={shareContent.imageUrl}
                    alt={shareContent.title}
                    sx={{
                      width: 64,
                      height: 64,
                      borderRadius: 1.5,
                      objectFit: "contain",
                      bgcolor: "#FFFFFF",
                      border: "1px solid #E2E8F0",
                      flexShrink: 0,
                    }}
                  />
                ) : (
                  <Box
                    sx={{
                      width: 64,
                      height: 64,
                      borderRadius: 1.5,
                      bgcolor: "#FFFFFF",
                      border: "1px solid #E2E8F0",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#94A3B8",
                      flexShrink: 0,
                    }}
                  >
                    <NoImageIcon sx={{ fontSize: 24 }} />
                  </Box>
                )}

                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography
                    sx={{
                      fontSize: FONT_SIZE.md,
                      fontWeight: 700,
                      color: "#0F172A",
                      lineHeight: 1.35,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {shareContent.title}
                  </Typography>
                  {shareContent.price && (
                    <Typography
                      sx={{
                        fontSize: FONT_SIZE.sm,
                        fontWeight: 600,
                        color: "#0284C7",
                        mt: 0.25,
                      }}
                    >
                      {shareContent.price}
                    </Typography>
                  )}
                  {shareContent.productUrl ? (
                    <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.5 }}>
                      <Typography
                        noWrap
                        sx={{
                          fontSize: FONT_SIZE.sm,
                          color: "#475569",
                          maxWidth: { xs: 220, sm: 380 },
                        }}
                      >
                        {shareContent.productUrl}
                      </Typography>
                      <Tooltip title="Copy product link">
                        <IconButton
                          size="small"
                          aria-label="Copy product link"
                          onClick={() =>
                            handleCopyText(shareContent.productUrl, "Product link")
                          }
                          sx={{ p: 0.35, color: "#64748B" }}
                        >
                          <CopyIcon sx={{ fontSize: 14 }} />
                        </IconButton>
                      </Tooltip>
                    </Stack>
                  ) : (
                    <Typography sx={{ fontSize: FONT_SIZE.sm, color: "#64748B", mt: 0.35 }}>
                      Public storefront product link unavailable; sharing product details and image.
                    </Typography>
                  )}
                  {availableImages.length > 1 && (
                    <Stack direction="row" spacing={0.75} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
                      <Typography sx={{ fontSize: FONT_SIZE.sm, color: "#64748B", fontWeight: 600 }}>
                        Photo:
                      </Typography>
                      {availableImages.map((imgSrc, idx) => {
                        const isPicked = imgSrc === shareContent.imageUrl;
                        return (
                          <Box
                            key={`${imgSrc}-${idx}`}
                            component="img"
                            src={imgSrc}
                            alt={`Product option ${idx + 1}`}
                            onClick={() => setChosenImageUrl(imgSrc)}
                            sx={{
                              width: 32,
                              height: 32,
                              borderRadius: 1,
                              objectFit: "cover",
                              cursor: "pointer",
                              bgcolor: "#FFFFFF",
                              border: isPicked ? "2px solid #0284C7" : "1px solid #CBD5E1",
                            }}
                          />
                        );
                      })}
                    </Stack>
                  )}
                </Box>
              </Box>

              {/* Editable Post / Message Composer */}
              <Box>
                <Stack
                  direction="row"
                  justifyContent="space-between"
                  alignItems="center"
                  sx={{ mb: 0.75 }}
                >
                  <Typography
                    sx={{ fontSize: FONT_SIZE.sm, fontWeight: 600, color: "#64748B" }}
                  >
                    {selectedPlatform === "whatsapp"
                      ? "Prepared WhatsApp message"
                      : selectedPlatform === "facebook"
                      ? "Prepared Facebook post"
                      : "Prepared Instagram caption"}
                  </Typography>
                  {isMessageModified && (
                    <Button
                      size="small"
                      startIcon={<ResetIcon sx={{ fontSize: 14 }} />}
                      onClick={() =>
                        setDraftMessages((prev) => ({
                          ...prev,
                          [selectedPlatform]: defaultMessage,
                        }))
                      }
                      sx={{
                        textTransform: "none",
                        fontSize: FONT_SIZE.sm,
                        fontWeight: 600,
                        p: 0,
                        minWidth: "auto",
                      }}
                    >
                      Reset
                    </Button>
                  )}
                </Stack>
                <TextField
                  fullWidth
                  multiline
                  minRows={3}
                  maxRows={7}
                  value={activeMessage}
                  onChange={(e) =>
                    setDraftMessages((prev) => ({
                      ...prev,
                      [selectedPlatform]: e.target.value,
                    }))
                  }
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: 2,
                      bgcolor: "#FFFFFF",
                      fontSize: FONT_SIZE.md,
                    },
                  }}
                />
              </Box>

              {/* Feedback Alerts */}
              {actionError && (
                <Alert
                  severity="error"
                  onClose={() => setActionError("")}
                  action={
                    tokenExpired && metaAppId ? (
                      <Button
                        color="inherit"
                        size="small"
                        onClick={() =>
                          handleConnectMeta(selectedPlatform === "instagram")
                        }
                        sx={{ textTransform: "none", fontSize: FONT_SIZE.sm, fontWeight: 600 }}
                      >
                        Reconnect
                      </Button>
                    ) : undefined
                  }
                >
                  {actionError}
                </Alert>
              )}

              {publishSuccess?.platform === selectedPlatform && (
                <Alert
                  severity="success"
                  action={
                    publishSuccess.postUrl ? (
                      <Button
                        color="inherit"
                        size="small"
                        href={publishSuccess.postUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
                        sx={{ textTransform: "none", fontSize: FONT_SIZE.sm, fontWeight: 600 }}
                      >
                        View post
                      </Button>
                    ) : undefined
                  }
                >
                  {publishSuccess.message}
                </Alert>
              )}

              {/* WhatsApp Controls */}
              {selectedPlatform === "whatsapp" && (
                <Stack spacing={1.25}>
                  <Typography sx={{ fontSize: FONT_SIZE.sm, color: "#64748B" }}>
                    WhatsApp Web opens with your formatted message and product link ready to send.
                    {shareContent.imageUrl
                      ? " Use Share image & text on supported devices or Download image to attach the product photo directly."
                      : ""}
                  </Typography>
                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    spacing={1}
                    flexWrap="wrap"
                    useFlexGap
                  >
                    <Button
                      variant="contained"
                      startIcon={<WhatsAppIcon sx={{ fontSize: 18 }} />}
                      onClick={handleWhatsAppShare}
                      sx={{
                        textTransform: "none",
                        fontSize: FONT_SIZE.md,
                        fontWeight: 600,
                        bgcolor: "#15803D",
                        "&:hover": { bgcolor: "#166534" },
                      }}
                    >
                      Open WhatsApp Web
                    </Button>

                    <Button
                      variant="outlined"
                      startIcon={<CopyIcon sx={{ fontSize: 16 }} />}
                      onClick={() =>
                        handleCopyText(draftMessages.whatsapp, "WhatsApp message")
                      }
                      sx={{
                        textTransform: "none",
                        fontSize: FONT_SIZE.md,
                        fontWeight: 600,
                        borderColor: "#CBD5E1",
                        color: "#334155",
                      }}
                    >
                      Copy message
                    </Button>

                    {shareContent.imageUrl && (
                      <Button
                        variant="outlined"
                        startIcon={<DownloadIcon sx={{ fontSize: 16 }} />}
                        onClick={handleDownloadImage}
                        sx={{
                          textTransform: "none",
                          fontSize: FONT_SIZE.md,
                          fontWeight: 600,
                          borderColor: "#CBD5E1",
                          color: "#334155",
                        }}
                      >
                        Download image
                      </Button>
                    )}

                    {typeof navigator !== "undefined" &&
                      typeof navigator.share === "function" &&
                      shareContent.imageUrl && (
                        <Button
                          variant="outlined"
                          disabled={sharingNative}
                          startIcon={
                            sharingNative ? (
                              <CircularProgress size={16} color="inherit" />
                            ) : (
                              <ShareIcon sx={{ fontSize: 16 }} />
                            )
                          }
                          onClick={() => handleNativeShareWithImage("whatsapp")}
                          sx={{
                            textTransform: "none",
                            fontSize: FONT_SIZE.md,
                            fontWeight: 600,
                            borderColor: "#CBD5E1",
                            color: "#334155",
                          }}
                        >
                          Share image &amp; text
                        </Button>
                      )}
                  </Stack>
                </Stack>
              )}

              {/* Facebook Controls */}
              {selectedPlatform === "facebook" && (
                <Stack spacing={1.5}>
                  {!metaAppId ? (
                    <>
                      <Typography sx={{ fontSize: FONT_SIZE.sm, color: "#64748B" }}>
                        Click <strong>Share to Facebook</strong> to share the product image and
                        details via your device&apos;s Facebook share option (and copy the post text
                        for pasting if needed). Direct desktop Facebook Page uploads require{" "}
                        <strong>VITE_META_APP_ID</strong>.
                      </Typography>
                      <Stack
                        direction={{ xs: "column", sm: "row" }}
                        spacing={1}
                        flexWrap="wrap"
                        useFlexGap
                      >
                        <Button
                          variant="contained"
                          disabled={sharingNative}
                          startIcon={
                            sharingNative ? (
                              <CircularProgress size={16} color="inherit" />
                            ) : (
                              <FacebookIcon sx={{ fontSize: 18 }} />
                            )
                          }
                          onClick={() => handleNativeShareWithImage("facebook")}
                          sx={{
                            textTransform: "none",
                            fontSize: FONT_SIZE.md,
                            fontWeight: 600,
                            bgcolor: "#1877F2",
                            "&:hover": { bgcolor: "#155EC2" },
                          }}
                        >
                          {sharingNative ? "Preparing..." : "Share to Facebook"}
                        </Button>
                        {shareContent.imageUrl && (
                          <Button
                            variant="outlined"
                            startIcon={<DownloadIcon sx={{ fontSize: 16 }} />}
                            onClick={handleDownloadImage}
                            sx={{
                              textTransform: "none",
                              fontSize: FONT_SIZE.md,
                              fontWeight: 600,
                              borderColor: "#CBD5E1",
                              color: "#334155",
                            }}
                          >
                            Download image
                          </Button>
                        )}
                        <Button
                          variant="outlined"
                          startIcon={<CopyIcon sx={{ fontSize: 16 }} />}
                          onClick={() =>
                            handleCopyText(draftMessages.facebook, "Facebook post")
                          }
                          sx={{
                            textTransform: "none",
                            fontSize: FONT_SIZE.md,
                            fontWeight: 600,
                            borderColor: "#CBD5E1",
                            color: "#334155",
                          }}
                        >
                          Copy post text
                        </Button>
                        {shareContent.productUrl && (
                          <Button
                            variant="outlined"
                            startIcon={<OpenInNewIcon sx={{ fontSize: 16 }} />}
                            href={buildFacebookWebSharerUrl(shareContent.productUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            sx={{
                              textTransform: "none",
                              fontSize: FONT_SIZE.md,
                              fontWeight: 600,
                              borderColor: "#CBD5E1",
                              color: "#334155",
                            }}
                          >
                            Share link only
                          </Button>
                        )}
                      </Stack>
                    </>
                  ) : metaChecking ? (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <CircularProgress size={16} />
                      <Typography sx={{ fontSize: FONT_SIZE.sm, color: "#64748B" }}>
                        Checking Facebook connection status...
                      </Typography>
                    </Stack>
                  ) : !metaConnected ? (
                    <Stack spacing={1.25}>
                      <Typography sx={{ fontSize: FONT_SIZE.sm, color: "#64748B" }}>
                        Connect your Facebook account to publish directly to your managed Facebook Page
                        using Meta Graph API permissions.
                      </Typography>
                      <Box>
                        <Button
                          variant="contained"
                          startIcon={
                            metaConnecting ? (
                              <CircularProgress size={16} color="inherit" />
                            ) : (
                              <FacebookIcon sx={{ fontSize: 18 }} />
                            )
                          }
                          disabled={metaConnecting}
                          onClick={() => handleConnectMeta(false)}
                          sx={{
                            textTransform: "none",
                            fontSize: FONT_SIZE.md,
                            fontWeight: 600,
                            bgcolor: "#1877F2",
                            "&:hover": { bgcolor: "#155EC2" },
                          }}
                        >
                          {metaConnecting ? "Connecting..." : "Connect Facebook"}
                        </Button>
                      </Box>
                    </Stack>
                  ) : facebookPages.length === 0 ? (
                    <Alert
                      severity="warning"
                      action={
                        <Button
                          color="inherit"
                          size="small"
                          onClick={() => handleConnectMeta(false)}
                          sx={{ textTransform: "none", fontSize: FONT_SIZE.sm, fontWeight: 600 }}
                        >
                          Grant Page access
                        </Button>
                      }
                    >
                      No managed Facebook Pages were returned. Meta Graph API only supports direct
                      posting to Facebook Pages you manage, not personal profiles.
                    </Alert>
                  ) : (
                    <Stack spacing={1.5}>
                      <FormControl size="small" fullWidth>
                        <InputLabel id="fb-page-select-label">Facebook Page</InputLabel>
                        <Select
                          labelId="fb-page-select-label"
                          label="Facebook Page"
                          value={selectedPageId}
                          onChange={(e) => setSelectedPageId(e.target.value)}
                          sx={{ bgcolor: "#FFFFFF", fontSize: FONT_SIZE.md }}
                        >
                          {facebookPages.map((page) => (
                            <MenuItem key={page.id} value={page.id}>
                              {page.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      <Typography
                        sx={{
                          fontSize: FONT_SIZE.sm,
                          color: shareContent.imageUrl ? "#059669" : "#64748B",
                          fontWeight: 500,
                        }}
                      >
                        {shareContent.imageUrl
                          ? "Product image will be uploaded directly to your Facebook Page along with the post details."
                          : "No product image found; this will post as a text/link update."}
                      </Typography>

                      <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                        <Button
                          variant="contained"
                          startIcon={
                            publishing ? (
                              <CircularProgress size={16} color="inherit" />
                            ) : (
                              <FacebookIcon sx={{ fontSize: 18 }} />
                            )
                          }
                          disabled={publishing || !selectedPageId}
                          onClick={handlePostToFacebook}
                          sx={{
                            textTransform: "none",
                            fontSize: FONT_SIZE.md,
                            fontWeight: 600,
                            bgcolor: "#1877F2",
                            "&:hover": { bgcolor: "#155EC2" },
                          }}
                        >
                          {publishing ? "Posting..." : "Post to Facebook"}
                        </Button>
                        <Button
                          variant="outlined"
                          onClick={handleDisconnectMeta}
                          disabled={publishing}
                          sx={{
                            textTransform: "none",
                            fontSize: FONT_SIZE.md,
                            fontWeight: 600,
                            borderColor: "#CBD5E1",
                            color: "#334155",
                          }}
                        >
                          Disconnect
                        </Button>
                      </Stack>
                    </Stack>
                  )}
                </Stack>
              )}

              {/* Instagram Controls */}
              {selectedPlatform === "instagram" && (
                <Stack spacing={1.5}>
                  {!metaAppId ? (
                    <>
                      <Alert severity="info">
                        Direct publishing via the official Instagram Graph API requires{" "}
                        <strong>VITE_META_APP_ID</strong> and an Instagram Professional (Business or
                        Creator) account linked to a Facebook Page.
                      </Alert>
                      <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                        <Button
                          variant="outlined"
                          startIcon={<CopyIcon sx={{ fontSize: 16 }} />}
                          onClick={() =>
                            handleCopyText(draftMessages.instagram, "Instagram caption")
                          }
                          sx={{
                            textTransform: "none",
                            fontSize: FONT_SIZE.md,
                            fontWeight: 600,
                            borderColor: "#CBD5E1",
                            color: "#334155",
                          }}
                        >
                          Copy caption
                        </Button>
                        {shareContent.imageUrl && (
                          <Button
                            variant="outlined"
                            startIcon={<DownloadIcon sx={{ fontSize: 16 }} />}
                            onClick={handleDownloadImage}
                            sx={{
                              textTransform: "none",
                              fontSize: FONT_SIZE.md,
                              fontWeight: 600,
                              borderColor: "#CBD5E1",
                              color: "#334155",
                            }}
                          >
                            Download image
                          </Button>
                        )}
                      </Stack>
                    </>
                  ) : metaChecking ? (
                    <Stack direction="row" spacing={1} alignItems="center">
                      <CircularProgress size={16} />
                      <Typography sx={{ fontSize: FONT_SIZE.sm, color: "#64748B" }}>
                        Checking Instagram Professional account connection...
                      </Typography>
                    </Stack>
                  ) : !metaConnected ? (
                    <Stack spacing={1.25}>
                      <Typography sx={{ fontSize: FONT_SIZE.sm, color: "#64748B" }}>
                        Connect an Instagram Professional (Business or Creator) account linked to
                        your Facebook Page to publish via the Instagram Graph API.
                      </Typography>
                      <Box>
                        <Button
                          variant="contained"
                          startIcon={
                            metaConnecting ? (
                              <CircularProgress size={16} color="inherit" />
                            ) : (
                              <InstagramIcon sx={{ fontSize: 18 }} />
                            )
                          }
                          disabled={metaConnecting}
                          onClick={() => handleConnectMeta(true)}
                          sx={{
                            textTransform: "none",
                            fontSize: FONT_SIZE.md,
                            fontWeight: 600,
                            bgcolor: "#E1306C",
                            "&:hover": { bgcolor: "#C1255B" },
                          }}
                        >
                          {metaConnecting ? "Connecting..." : "Connect Instagram"}
                        </Button>
                      </Box>
                    </Stack>
                  ) : instagramAccounts.length === 0 ? (
                    <Stack spacing={1.25}>
                      <Alert
                        severity="warning"
                        action={
                          <Button
                            color="inherit"
                            size="small"
                            onClick={() => handleConnectMeta(true)}
                            sx={{ textTransform: "none", fontSize: FONT_SIZE.sm, fontWeight: 600 }}
                          >
                            Reconnect
                          </Button>
                        }
                      >
                        No eligible Instagram Professional account was found. Meta&apos;s Instagram
                        Graph API only allows publishing to Business or Creator accounts linked to a
                        managed Facebook Page (personal accounts are not supported).
                      </Alert>
                      <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                        <Button
                          variant="outlined"
                          startIcon={<CopyIcon sx={{ fontSize: 16 }} />}
                          onClick={() =>
                            handleCopyText(draftMessages.instagram, "Instagram caption")
                          }
                          sx={{
                            textTransform: "none",
                            fontSize: FONT_SIZE.md,
                            fontWeight: 600,
                            borderColor: "#CBD5E1",
                            color: "#334155",
                          }}
                        >
                          Copy caption
                        </Button>
                        {shareContent.imageUrl && (
                          <Button
                            variant="outlined"
                            startIcon={<DownloadIcon sx={{ fontSize: 16 }} />}
                            onClick={handleDownloadImage}
                            sx={{
                              textTransform: "none",
                              fontSize: FONT_SIZE.md,
                              fontWeight: 600,
                              borderColor: "#CBD5E1",
                              color: "#334155",
                            }}
                          >
                            Download image
                          </Button>
                        )}
                      </Stack>
                    </Stack>
                  ) : (
                    <Stack spacing={1.5}>
                      <FormControl size="small" fullWidth>
                        <InputLabel id="ig-account-select-label">
                          Instagram account
                        </InputLabel>
                        <Select
                          labelId="ig-account-select-label"
                          label="Instagram account"
                          value={selectedIgId}
                          onChange={(e) => setSelectedIgId(e.target.value)}
                          sx={{ bgcolor: "#FFFFFF", fontSize: FONT_SIZE.md }}
                        >
                          {instagramAccounts.map((ig) => (
                            <MenuItem key={ig.id} value={ig.id}>
                              @{ig.username} ({ig.pageName})
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      {!isPublicHttpUrl(shareContent.imageUrl) && (
                        <Alert severity="warning">
                          Instagram Graph API requires a publicly reachable product image URL
                          (HTTP/HTTPS) to publish a post.
                        </Alert>
                      )}

                      <Stack direction={{ xs: "column", sm: "row" }} spacing={1}>
                        <Button
                          variant="contained"
                          startIcon={
                            publishing ? (
                              <CircularProgress size={16} color="inherit" />
                            ) : (
                              <InstagramIcon sx={{ fontSize: 18 }} />
                            )
                          }
                          disabled={
                            publishing ||
                            !selectedIgId ||
                            !isPublicHttpUrl(shareContent.imageUrl)
                          }
                          onClick={handlePublishToInstagram}
                          sx={{
                            textTransform: "none",
                            fontSize: FONT_SIZE.md,
                            fontWeight: 600,
                            bgcolor: "#E1306C",
                            "&:hover": { bgcolor: "#C1255B" },
                          }}
                        >
                          {publishing ? "Publishing..." : "Publish to Instagram"}
                        </Button>
                        <Button
                          variant="outlined"
                          onClick={handleDisconnectMeta}
                          disabled={publishing}
                          sx={{
                            textTransform: "none",
                            fontSize: FONT_SIZE.md,
                            fontWeight: 600,
                            borderColor: "#CBD5E1",
                            color: "#334155",
                          }}
                        >
                          Disconnect
                        </Button>
                      </Stack>
                    </Stack>
                  )}
                </Stack>
              )}
            </Stack>
          </Box>
        )}
      </Collapse>
    </Paper>
  );
}

CatalogSocialShareSection.propTypes = {
  product: PropTypes.object.isRequired,
  title: PropTypes.string,
  shortDescription: PropTypes.string,
  description: PropTypes.string,
  formattedPrice: PropTypes.string,
  imageUrl: PropTypes.string,
  imageUrls: PropTypes.arrayOf(PropTypes.string),
  shopSlug: PropTypes.string,
};
