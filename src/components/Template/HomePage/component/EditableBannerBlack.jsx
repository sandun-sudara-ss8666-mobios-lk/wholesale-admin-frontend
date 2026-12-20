import { forwardRef, useContext, useEffect, useImperativeHandle, useMemo, useState } from "react";
import { StorefrontDeviceContext } from "../../ThemeCustomization/StorefrontDeviceContext.js";
import PropTypes from "prop-types";
import {
  alpha,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  Paper,
  Switch,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import {
  AutoAwesome,
  Edit,
  FormatAlignLeft,
  FormatAlignRight,
  PhotoLibrary,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import { useSelector } from "react-redux";
import TemplateService from "../../../../service/TemplateService.js";
import defaultBannerImg from "../../../../assets/images/SampleBanners/default-banner.jpg";
import ResponsiveBannerPanel from "./ResponsiveBannerPanel.jsx";
import BannerAllSizesPreview, { BannerDisplayPreviewBar } from "./BannerAllSizesPreview.jsx";
import {
  extractBannerUrl,
  normalizeResponsiveBanners,
  normalizeResponsiveHeight,
  resolveBannerImageForDevice,
} from "../utils/responsiveBanner.js";

const EditableBannerBlack = forwardRef(function EditableBannerBlack(
  {
    isEditMode = false,
    bannerData,
    setBannerData,
    selectedColorPalette,
    setIsChanged,
  },
  ref
) {
  const shopId = useSelector((state) => state.auth?.userData?.shop?.id);
  const vendorId = useSelector((state) => {
    const user = state.auth?.userData;
    if (user?.role === "vendor") {
      return user.roleType === "sub-vendor" ? user.main_vendor?.id : user.id;
    }
    return user?.id || null;
  });
  const primaryColor = selectedColorPalette?.primary || "#C9A84C";

  // Local state for all customizable hero banner properties
  const [localData, setLocalData] = useState(() => ({
    showBanner: bannerData?.showBanner ?? true,
    showTextSection: bannerData?.showTextSection ?? true,
    textPosition: bannerData?.textPosition || "left",
    layoutStyle: bannerData?.layoutStyle || "split",
    title: bannerData?.title || "ELEGANCE & TIMELESS LUXURY",
    subtitle:
      bannerData?.subtitle ||
      "Discover exceptional craftsmanship, refined designs, and exclusive collections tailored for distinction.",
    // buttonText: bannerData?.buttonText || "EXPLORE COLLECTION",
    buttonLink: bannerData?.buttonLink || "#",
    height: bannerData?.height || 480,
    borderRadius: bannerData?.borderRadius ?? 18,
    autoPlay: bannerData?.autoPlay ?? true,
    autoPlayInterval: bannerData?.autoPlayInterval || 4000,
    showIndicators: bannerData?.showIndicators ?? true,
    responsiveHeight: normalizeResponsiveHeight(bannerData, 480),
    responsiveBanners: normalizeResponsiveBanners(bannerData),
    bannerImage:
      bannerData?.bannerImage ||
      bannerData?.image ||
      (bannerData?.banners?.[0]?.image) ||
      null,
    banners: bannerData?.banners || [],
  }));

  // Sync when incoming bannerData updates
  useEffect(() => {
    if (bannerData) {
      setLocalData((prev) => ({
        ...prev,
        ...bannerData,
        showBanner: bannerData.showBanner ?? prev.showBanner,
        showTextSection: bannerData.showTextSection ?? prev.showTextSection,
        textPosition: bannerData.textPosition || prev.textPosition,
        layoutStyle: bannerData.layoutStyle || prev.layoutStyle || "split",
        height: bannerData.height ? Number(bannerData.height) : prev.height,
        responsiveHeight: normalizeResponsiveHeight(bannerData, 480),
        responsiveBanners: normalizeResponsiveBanners(bannerData),
        title: bannerData.title ?? prev.title,
        subtitle: bannerData.subtitle ?? prev.subtitle,
        buttonText: bannerData.buttonText ?? prev.buttonText,
        buttonLink: bannerData.buttonLink ?? prev.buttonLink,
        bannerImage:
          bannerData.bannerImage ||
          bannerData.image ||
          (bannerData.banners?.[0]?.image) ||
          prev.bannerImage,
        banners: bannerData.banners || prev.banners,
      }));
    }
  }, [bannerData]);

  // Shop uploaded banners
  const [shopBanners, setShopBanners] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [previewDevice, setPreviewDevice] = useState("desktop");
  const storefrontDevice = useContext(StorefrontDeviceContext);
  const [localView, setPreviewView] = useState("desktop");
  const previewView = storefrontDevice ?? localView;
  const activeDeviceKey = isEditMode
    ? previewDevice
    : previewView === "all"
      ? "desktop"
      : previewView;

  // Edit dialog states
  const [isTextDialogOpen, setIsTextDialogOpen] = useState(false);
  const [isBannerPickerOpen, setIsBannerPickerOpen] = useState(false);
  const [tempTitle, setTempTitle] = useState(localData.title);
  const [tempSubtitle, setTempSubtitle] = useState(localData.subtitle);
  const [tempButtonText, setTempButtonText] = useState(localData.buttonText);
  const [customImageUrl, setCustomImageUrl] = useState("");

  // Fetch shop banners from shop management API
  useEffect(() => {
    let isMounted = true;
    const fetchBanners = async () => {
      if (!shopId && !vendorId) return;
      try {
        const response = await TemplateService.getBanners({ shop_id: shopId, vendor_id: vendorId });
        if (
          (response.status === 200 || response.status === 201) &&
          response?.data?.data?.data?.length > 0
        ) {
          const images = response.data.data.data.map((item) => ({
            id: item.id,
            url: `${import.meta.env.VITE_BASE_URL}/media/${item.banner_image}?type=banner`,
            raw: item,
          }));
          if (isMounted) {
            setShopBanners(images);
          }
        }
      } catch (err) {
        console.error("Error fetching shop banners:", err);
      }
    };

    fetchBanners();
    return () => {
      isMounted = false;
    };
  }, [shopId, vendorId]);

  // Consolidate banner image slides to cycle through all banners
  const slides = useMemo(() => {
    const list = [];
    if (shopBanners.length > 0) {
      shopBanners.forEach((sb) => {
        const url = sb.url || sb.image || extractBannerUrl(sb);
        if (url && !list.includes(url)) list.push(url);
      });
    }
    if (Array.isArray(localData.banners) && localData.banners.length > 0) {
      localData.banners.forEach((b) => {
        const url = b.image || b.url || extractBannerUrl(b);
        if (url && !list.includes(url)) list.push(url);
      });
    }
    if (list.length === 0) {
      const primaryUrl = resolveBannerImageForDevice(localData, activeDeviceKey, "");
      if (primaryUrl) {
        list.push(primaryUrl);
      } else {
        list.push(defaultBannerImg);
      }
    }
    return list;
  }, [
    activeDeviceKey,
    localData.banners,
    localData.responsiveBanners,
    shopBanners,
  ]);

  useEffect(() => {
    setCurrentSlide(0);
  }, [activeDeviceKey, localData.bannerImage]);

  // Autoplay slider
  useEffect(() => {
    if (slides.length <= 1 || isPaused || !localData.autoPlay) return undefined;
    const timer = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slides.length);
    }, localData.autoPlayInterval);
    return () => clearInterval(timer);
  }, [slides.length, isPaused, localData.autoPlay, localData.autoPlayInterval]);

  // Helper to commit state changes to parent and dirty flag
  const updateData = (partial) => {
    const updated = { ...localData, ...partial };
    setLocalData(updated);
    if (setBannerData) {
      setBannerData(updated);
    }
    if (setIsChanged) {
      setIsChanged(true);
    }
  };

  // Imperative handle for parent save/cancel operations
  useImperativeHandle(ref, () => ({
    handleSave: async () => {
      const normalizedHeights = normalizeResponsiveHeight(localData, 480);
      const normalizedBanners = normalizeResponsiveBanners(localData);
      const { bannerImage, image, ...restLocalData } = localData;
      const nextData = {
        ...restLocalData,
        height: normalizedHeights.desktop,
        responsiveHeight: normalizedHeights,
        responsiveBanners: normalizedBanners,
        banners: slides.map((url, i) => ({ id: i + 1, image: url })),
      };
      setLocalData(nextData);
      if (setBannerData) {
        setBannerData(nextData);
      }
      setPreviewView(previewDevice || "desktop");
      return nextData;
    },
    handleCancel: () => {
      if (bannerData) {
        setLocalData({
          ...bannerData,
          responsiveHeight: normalizeResponsiveHeight(bannerData, 480),
          responsiveBanners: normalizeResponsiveBanners(bannerData),
        });
      }
    },
    getTempBannerData: () => {
      const { bannerImage, image, ...restLocalData } = localData;
      return {
        ...restLocalData,
        height: normalizeResponsiveHeight(localData, 480).desktop,
        responsiveHeight: normalizeResponsiveHeight(localData, 480),
        responsiveBanners: normalizeResponsiveBanners(localData),
        banners: slides.map((url, i) => ({ id: i + 1, image: url })),
      };
    },
  }));

  const handleOpenTextDialog = () => {
    setTempTitle(localData.title);
    setTempSubtitle(localData.subtitle);
    setTempButtonText(localData.buttonText);
    setIsTextDialogOpen(true);
  };

  const handleSaveTextDialog = () => {
    updateData({
      title: tempTitle,
      subtitle: tempSubtitle,
      buttonText: tempButtonText,
    });
    setIsTextDialogOpen(false);
  };

  const handleSelectBanner = (url) => {
    updateData({
      bannerImage: url,
    });
    const foundIdx = slides.indexOf(url);
    if (foundIdx !== -1) {
      setCurrentSlide(foundIdx);
    }
    setIsBannerPickerOpen(false);
  };

  const showText = localData.showTextSection;
  const isRight = localData.textPosition === "right";
  const isOverlay = showText && localData.layoutStyle === "overlay";
  const responsiveHeight = normalizeResponsiveHeight(localData, 480);
  const isCompactPreview = activeDeviceKey === "mobile" || activeDeviceKey === "tablet";
  const isMobile = activeDeviceKey === "mobile";
  const isTablet = activeDeviceKey === "tablet";

  if (!isEditMode && !localData.showBanner) {
    return null;
  }

  return (
    <Box sx={{ width: "100%", position: "relative", my: { xs: 1, md: 1.5 } }}>
      {!storefrontDevice && !isEditMode && (
        <BannerDisplayPreviewBar
          darkMode
          value={previewView}
          onChange={setPreviewView}
          responsiveHeight={responsiveHeight}
          defaultDesktopHeight={480}
          sx={{ mb: 1.5 }}
        />
      )}
      {/* 1. Admin Customization Control Panel (Visible in Edit Mode) */}
      {isEditMode && (
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 2.5 },
            mb: 3,
            borderRadius: 3,
            border: "1px solid",
            borderColor: "rgba(255, 255, 255, 0.12)",
            bgcolor: "#141414",
            color: "#ffffff",
            boxShadow: `0 10px 32px rgba(0, 0, 0, 0.5), 0 0 1px ${alpha(primaryColor, 0.35)}`,
          }}
        >
          {/* Header row: Title + Live Status Badges */}
          <Box
            sx={{
              display: "flex",
              flexWrap: "wrap",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 1.5,
              pb: 2,
              borderBottom: "1px solid rgba(255, 255, 255, 0.08)",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: 2,
                  bgcolor: alpha(primaryColor, 0.14),
                  color: primaryColor,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <AutoAwesome sx={{ fontSize: 20 }} />
              </Box>
              <Box>
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 700,
                    color: "#ffffff",
                    fontSize: "0.95rem",
                    lineHeight: 1.2,
                  }}
                >
                  Hero Banner Customization
                </Typography>
                <Typography
                  variant="caption"
                  sx={{ color: "rgba(255, 255, 255, 0.6)", fontSize: "0.78rem" }}
                >
                  Configure split layout, text placement, section height, and banner imagery.
                </Typography>
              </Box>
            </Box>

            {/* Active Status Badges */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap" }}>
              <Chip
                label={
                  showText
                    ? `${localData.layoutStyle === "overlay" ? "Overlay" : "Split"}: Text on ${isRight ? "Right" : "Left"}`
                    : "Banner Only (Full Width)"
                }
                size="small"
                sx={{
                  bgcolor: alpha(primaryColor, 0.15),
                  color: primaryColor,
                  fontWeight: 700,
                  fontSize: "0.74rem",
                  border: `1px solid ${alpha(primaryColor, 0.35)}`,
                }}
              />
              <Chip
                label={`D: ${responsiveHeight.desktop}px · T: ${responsiveHeight.tablet}px · M: ${responsiveHeight.mobile}px`}
                size="small"
                sx={{
                  bgcolor: "rgba(255, 255, 255, 0.08)",
                  color: "rgba(255, 255, 255, 0.8)",
                  fontWeight: 600,
                  fontSize: "0.74rem",
                }}
              />
            </Box>
          </Box>

          {/* Controls Grid */}
          <Grid container spacing={2} sx={{ pt: 2 }} alignItems="stretch">
            {/* Card 1: Text Section Display & Content */}
            <Grid item xs={12} sm={6} md={4}>
              <Box
                sx={{
                  p: 2,
                  height: "100%",
                  borderRadius: 2,
                  bgcolor: "#1A1A1A",
                  border: "1px solid rgba(255, 255, 255, 0.06)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 1.5,
                }}
              >
                <Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: primaryColor,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      display: "block",
                      mb: 0.5,
                    }}
                  >
                    1. Text Section
                  </Typography>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={showText}
                        onChange={(e) =>
                          updateData({ showTextSection: e.target.checked })
                        }
                        sx={{
                          "& .MuiSwitch-switchBase.Mui-checked": {
                            color: primaryColor,
                            "& + .MuiSwitch-track": {
                              backgroundColor: primaryColor,
                            },
                          },
                        }}
                      />
                    }
                    label={
                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          color: "#ffffff",
                          fontSize: "0.85rem",
                          display: "flex",
                          alignItems: "center",
                          gap: 0.8,
                        }}
                      >
                        {showText ? (
                          <Visibility sx={{ fontSize: 16, color: primaryColor }} />
                        ) : (
                          <VisibilityOff sx={{ fontSize: 16 }} />
                        )}
                        {showText ? "Text Displayed" : "Text Hidden"}
                      </Typography>
                    }
                    sx={{ m: 0 }}
                  />
                  <Typography
                    variant="caption"
                    sx={{
                      color: "rgba(255, 255, 255, 0.5)",
                      display: "block",
                      mt: 0.5,
                    }}
                  >
                    {showText
                      ? "Split 2-column layout with titles & description"
                      : "Banner expands to full 100% width"}
                  </Typography>
                </Box>

                {showText && (
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<Edit sx={{ fontSize: 15 }} />}
                    onClick={handleOpenTextDialog}
                    sx={{
                      color: primaryColor,
                      borderColor: alpha(primaryColor, 0.4),
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: "0.8rem",
                      borderRadius: 1.5,
                      py: 0.7,
                      width: "100%",
                      "&:hover": {
                        borderColor: primaryColor,
                        bgcolor: alpha(primaryColor, 0.1),
                      },
                    }}
                  >
                    Edit Titles & Button
                  </Button>
                )}
              </Box>
            </Grid>

            {/* Card 2: Layout & Text Position */}
            <Grid item xs={12} sm={6} md={5}>
              <Box
                sx={{
                  p: 2,
                  height: "100%",
                  borderRadius: 2,
                  bgcolor: "#1A1A1A",
                  border: "1px solid rgba(255, 255, 255, 0.06)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 1.2,
                  opacity: showText ? 1 : 0.45,
                  pointerEvents: showText ? "auto" : "none",
                  transition: "opacity 0.2s ease",
                }}
              >
                <Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: primaryColor,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      display: "block",
                      mb: 0.5,
                    }}
                  >
                    2. Layout & Position
                  </Typography>
                  <ToggleButtonGroup
                    value={localData.layoutStyle || "split"}
                    exclusive
                    onChange={(_, newStyle) => {
                      if (newStyle) updateData({ layoutStyle: newStyle });
                    }}
                    size="small"
                    fullWidth
                    sx={{
                      bgcolor: "#141414",
                      borderRadius: 1.2,
                      p: 0.3,
                      mb: 1,
                      border: "1px solid rgba(255, 255, 255, 0.08)",
                      "& .MuiToggleButton-root": {
                        py: 0.5,
                        border: "none",
                        borderRadius: 1,
                        textTransform: "none",
                        fontWeight: 600,
                        fontSize: "0.76rem",
                        color: "rgba(255, 255, 255, 0.65)",
                        "&.Mui-selected": {
                          bgcolor: primaryColor,
                          color: "#000000",
                          "&:hover": { bgcolor: primaryColor },
                        },
                      },
                    }}
                  >
                    <ToggleButton value="split" aria-label="split layout">
                      Side by Side
                    </ToggleButton>
                    <ToggleButton value="overlay" aria-label="overlay layout">
                      Overlay
                    </ToggleButton>
                  </ToggleButtonGroup>
                </Box>

                <ToggleButtonGroup
                  value={localData.textPosition}
                  exclusive
                  onChange={(_, newPos) => {
                    if (newPos) updateData({ textPosition: newPos });
                  }}
                  size="small"
                  fullWidth
                  sx={{
                    bgcolor: "#141414",
                    borderRadius: 1.2,
                    p: 0.3,
                    border: "1px solid rgba(255, 255, 255, 0.08)",
                    "& .MuiToggleButton-root": {
                      py: 0.5,
                      border: "none",
                      borderRadius: 1,
                      textTransform: "none",
                      fontWeight: 600,
                      fontSize: "0.76rem",
                      color: "rgba(255, 255, 255, 0.65)",
                      "&.Mui-selected": {
                        bgcolor: primaryColor,
                        color: "#000000",
                        "&:hover": { bgcolor: primaryColor },
                      },
                    },
                  }}
                >
                  <ToggleButton value="left" aria-label="text on left">
                    <FormatAlignLeft sx={{ fontSize: 15, mr: 0.5 }} />
                    Left Side
                  </ToggleButton>
                  <ToggleButton value="right" aria-label="text on right">
                    <FormatAlignRight sx={{ fontSize: 15, mr: 0.5 }} />
                    Right Side
                  </ToggleButton>
                </ToggleButtonGroup>
              </Box>
            </Grid>

            {/* Card 3: Banner Media Management */}
            <Grid item xs={12} sm={12} md={3}>
              <Box
                sx={{
                  p: 2,
                  height: "100%",
                  borderRadius: 2,
                  bgcolor: "#1A1A1A",
                  border: "1px solid rgba(255, 255, 255, 0.06)",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  gap: 1.5,
                }}
              >
                <Box>
                  <Typography
                    variant="caption"
                    sx={{
                      color: primaryColor,
                      fontWeight: 700,
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      display: "block",
                      mb: 0.5,
                    }}
                  >
                    3. Banner Media
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{ color: "rgba(255, 255, 255, 0.6)", display: "block" }}
                  >
                    {slides.length} image{slides.length !== 1 ? "s" : ""} in rotation
                  </Typography>
                </Box>

                <Button
                  variant="contained"
                  size="small"
                  startIcon={<PhotoLibrary sx={{ fontSize: 16 }} />}
                  onClick={() => setIsBannerPickerOpen(true)}
                  sx={{
                    bgcolor: primaryColor,
                    color: "#000000",
                    textTransform: "none",
                    fontWeight: 700,
                    fontSize: "0.82rem",
                    borderRadius: 1.5,
                    py: 0.9,
                    width: "100%",
                    boxShadow: `0 4px 14px ${alpha(primaryColor, 0.25)}`,
                    "&:hover": {
                      bgcolor: "#FFFFFF",
                      color: "#000000",
                    },
                  }}
                >
                  Change Banners
                </Button>
              </Box>
            </Grid>
          </Grid>

          <Box sx={{ mt: 2 }}>
            <ResponsiveBannerPanel
              bannerData={localData}
              onChange={updateData}
              shopBanners={shopBanners}
              fallbackImage={slides[0] || defaultBannerImg}
              defaultDesktopHeight={480}
              darkMode
              accentColor={primaryColor}
              disabled={!localData.showBanner}
              showTextSection={showText}
              layoutStyle={localData.layoutStyle || "split"}
              textPosition={localData.textPosition || "left"}
              previewTitle={localData.title}
              previewSubtitle={localData.subtitle}
              activeDevice={previewDevice}
              onDeviceChange={setPreviewDevice}
            />
          </Box>
        </Paper>
      )}

      {/* 2. Main Hero Presentation */}
      {!isEditMode && previewView === "all" ? (
        <BannerAllSizesPreview
          darkMode
          bannerData={localData}
          responsiveHeight={responsiveHeight}
          fallbackImage={slides[0] || defaultBannerImg}
          borderRadius={localData.borderRadius || 16}
          layoutStyle={isOverlay ? "overlay" : "split"}
          textPosition={localData.textPosition}
          showTextSection={showText}
          title={localData.title}
          subtitle={localData.subtitle}
          defaultDesktopHeight={480}
          onSelectDevice={(deviceKey) => setPreviewView(deviceKey)}
        />
      ) : (
        <Box
          sx={{
            width: "100%",
            maxWidth:
              activeDeviceKey === "mobile"
                ? 375
                : activeDeviceKey === "tablet"
                  ? 768
                  : "100%",
            mx: "auto",
            transition: "max-width 0.25s ease",
          }}
        >
          {!storefrontDevice && !isEditMode && activeDeviceKey !== "desktop" && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                px: 1.5,
                py: 0.6,
                mb: 1,
                borderRadius: 1.5,
                bgcolor: "#141414",
                border: "1px solid rgba(255, 255, 255, 0.1)",
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 600, color: "rgba(255, 255, 255, 0.7)" }}>
                {activeDeviceKey === "mobile" ? "Mobile View · 375px" : "Tablet View · 768px"}
                {showText && ` · ${localData.layoutStyle === "overlay" ? "Overlay Text" : "Split + Text"}`}
              </Typography>
              <Typography variant="caption" sx={{ color: primaryColor, fontWeight: 700 }}>
                {showText && localData.layoutStyle !== "overlay"
                  ? `Banner: ${responsiveHeight[activeDeviceKey]}px`
                  : `${responsiveHeight[activeDeviceKey]}px`}
              </Typography>
            </Box>
          )}

          <Box
            sx={{
              borderRadius: `${localData.borderRadius || 16}px`,
              bgcolor: "#0A0A0A",
              border: "1px solid rgba(255, 255, 255, 0.08)",
              overflow: "hidden",
              position: "relative",
              boxShadow: `0 24px 60px rgba(0, 0, 0, 0.8), 0 0 1px ${alpha(primaryColor, 0.25)}`,
              width: "100%",
              minHeight: !showText || isOverlay
                ? `${responsiveHeight[activeDeviceKey]}px`
                : isCompactPreview
                  ? "auto"
                  : `${responsiveHeight.desktop}px`,
              display: "flex",
              flexDirection: "column",
            }}
          >
            {isOverlay ? (
              /* ================= OVERLAY MODE ================= */
              <Box
                sx={{
                  position: "relative",
                  width: "100%",
                  minHeight: `${responsiveHeight[activeDeviceKey]}px`,
                  display: "flex",
                  alignItems: "center",
                  overflow: "hidden",
                }}
              >
                {/* Background Carousel Slides */}
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    width: "100%",
                    height: "100%",
                    zIndex: 0,
                  }}
                  onMouseEnter={() => setIsPaused(true)}
                  onMouseLeave={() => setIsPaused(false)}
                >
                  <Box
                    sx={{
                      display: "flex",
                      width: "100%",
                      height: "100%",
                      transform: `translateX(-${currentSlide * 100}%)`,
                      transition: "transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1)",
                    }}
                  >
                    {slides.map((src, idx) => (
                      <Box
                        key={idx}
                        sx={{
                          flex: "0 0 100%",
                          width: "100%",
                          height: "100%",
                          position: "relative",
                          overflow: "hidden",
                          bgcolor: "#141414",
                        }}
                      >
                        <Box
                          component="img"
                          src={src}
                          alt={`Hero banner ${idx + 1}`}
                          sx={{
                            width: "100%",
                            height: "100%",
                            objectFit: "cover",
                            objectPosition: "center",
                            display: "block",
                          }}
                          onError={(e) => {
                            e.target.src = defaultBannerImg;
                          }}
                        />
                      </Box>
                    ))}
                  </Box>
                </Box>

                {/* Directional Luxury Scrim Overlay */}
                <Box
                  sx={{
                    position: "absolute",
                    inset: 0,
                    zIndex: 1,
                    pointerEvents: "none",
                    background: isRight
                      ? "linear-gradient(270deg, rgba(8, 8, 8, 0.95) 0%, rgba(8, 8, 8, 0.78) 40%, rgba(8, 8, 8, 0.2) 75%, transparent 100%)"
                      : "linear-gradient(90deg, rgba(8, 8, 8, 0.95) 0%, rgba(8, 8, 8, 0.78) 40%, rgba(8, 8, 8, 0.2) 75%, transparent 100%)",
                  }}
                />

                {/* Overlaid Editorial Text */}
                <Box
                  sx={{
                    position: "relative",
                    zIndex: 2,
                    width: "100%",
                    p: isMobile ? 2 : isTablet ? 3.5 : 5,
                    display: "flex",
                    flexDirection: "column",
                    alignItems: isRight ? (isMobile ? "center" : "flex-end") : (isMobile ? "center" : "flex-start"),
                    textAlign: isRight ? (isMobile ? "center" : "right") : (isMobile ? "center" : "left"),
                  }}
                >
                  <Box
                    sx={{
                      maxWidth: isMobile ? 320 : isTablet ? 500 : 580,
                      display: "flex",
                      flexDirection: "column",
                      gap: 1.2,
                      alignItems: isRight ? (isMobile ? "center" : "flex-end") : (isMobile ? "center" : "flex-start"),
                    }}
                  >
                    <Box
                      sx={{
                        width: 36,
                        height: 2,
                        bgcolor: primaryColor,
                        borderRadius: 1,
                        boxShadow: `0 0 10px ${alpha(primaryColor, 0.6)}`,
                        mb: 0.5,
                      }}
                    />
                    <Typography
                      component="h1"
                      sx={{
                        fontFamily: "'Cinzel', 'Playfair Display', Georgia, serif",
                        fontWeight: 700,
                        fontSize: isMobile ? "1.35rem" : isTablet ? "1.85rem" : "2.6rem",
                        lineHeight: 1.15,
                        letterSpacing: "0.02em",
                        color: "#FFFFFF",
                        textShadow: "0 2px 20px rgba(0, 0, 0, 0.9)",
                        wordBreak: "break-word",
                      }}
                    >
                      <Box
                        component="span"
                        sx={{
                          color: primaryColor,
                          textShadow: `0 0 25px ${alpha(primaryColor, 0.45)}`,
                        }}
                      >
                        {localData.title || "ELEGANCE & TIMELESS LUXURY"}
                      </Box>
                    </Typography>
                    <Typography
                      variant="body1"
                      sx={{
                        color: "rgba(255, 255, 255, 0.82)",
                        fontSize: isMobile ? "0.78rem" : isTablet ? "0.9rem" : "1.02rem",
                        lineHeight: 1.6,
                        fontWeight: 300,
                        textShadow: "0 1px 8px rgba(0, 0, 0, 0.9)",
                        maxWidth: 480,
                      }}
                    >
                      {localData.subtitle ||
                        "Discover exceptional craftsmanship, refined designs, and exclusive collections tailored for distinction."}
                    </Typography>
                  </Box>
                </Box>

                {/* Slide Indicators */}
                {localData.showIndicators && slides.length > 1 && (
                  <Box
                    sx={{
                      position: "absolute",
                      bottom: 14,
                      left: "50%",
                      transform: "translateX(-50%)",
                      display: "flex",
                      alignItems: "center",
                      gap: 0.8,
                      bgcolor: "rgba(0, 0, 0, 0.55)",
                      backdropFilter: "blur(8px)",
                      px: 1.4,
                      py: 0.6,
                      borderRadius: "20px",
                      border: "1px solid rgba(255, 255, 255, 0.12)",
                      zIndex: 3,
                    }}
                  >
                    {slides.map((_, idx) => (
                      <Box
                        key={idx}
                        onClick={(e) => {
                          e.stopPropagation();
                          setCurrentSlide(idx);
                        }}
                        sx={{
                          width: currentSlide === idx ? 22 : 6,
                          height: 6,
                          borderRadius: "3px",
                          bgcolor: currentSlide === idx ? primaryColor : "rgba(255, 255, 255, 0.4)",
                          boxShadow: currentSlide === idx ? `0 0 8px ${primaryColor}` : "none",
                          cursor: "pointer",
                          transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                        }}
                      />
                    ))}
                  </Box>
                )}
              </Box>
            ) : (
              /* ================= SPLIT / FULL MODE ================= */
              <Grid
                container
                sx={{
                  width: "100%",
                  minHeight: isCompactPreview ? "auto" : `${responsiveHeight.desktop}px`,
                }}
                direction={
                  showText && isRight
                    ? isCompactPreview
                      ? "column-reverse"
                      : "row-reverse"
                    : isCompactPreview
                      ? "column"
                      : "row"
                }
                alignItems="stretch"
              >
                {/* Side A: Text Content Section (Shown when showTextSection is true) */}
                {showText && (
                  <Grid
                    item
                    xs={12}
                    md={isCompactPreview ? 12 : 5}
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      alignItems: isCompactPreview ? "center" : isRight ? "flex-end" : "flex-start",
                      textAlign: isCompactPreview ? "center" : isRight ? "right" : "left",
                      p: isMobile ? 2.5 : isTablet ? 3.5 : 4.5,
                      background: "linear-gradient(145deg, #121212 0%, #0A0A0A 100%)",
                      position: "relative",
                      borderRight: !isRight && !isCompactPreview ? "1px solid rgba(255, 255, 255, 0.07)" : "none",
                      borderLeft: isRight && !isCompactPreview ? "1px solid rgba(255, 255, 255, 0.07)" : "none",
                      borderBottom: isCompactPreview && !isRight ? "1px solid rgba(255, 255, 255, 0.06)" : "none",
                      borderTop: isCompactPreview && isRight ? "1px solid rgba(255, 255, 255, 0.06)" : "none",
                    }}
                  >
                    {/* Subtle luxury ambient glow */}
                    <Box
                      sx={{
                        position: "absolute",
                        top: 0,
                        [isRight ? "right" : "left"]: 0,
                        width: 200,
                        height: 200,
                        background: `radial-gradient(circle, ${alpha(primaryColor, 0.1)} 0%, transparent 70%)`,
                        pointerEvents: "none",
                      }}
                    />

                    <Box
                      sx={{
                        position: "relative",
                        zIndex: 1,
                        maxWidth: isMobile ? 320 : isTablet ? 480 : 440,
                        width: "100%",
                        display: "flex",
                        flexDirection: "column",
                        gap: 1.5,
                        alignItems: isCompactPreview ? "center" : isRight ? "flex-end" : "flex-start",
                      }}
                    >
                      {/* Minimal luxury accent bar */}
                      <Box
                        sx={{
                          width: isMobile ? 28 : 36,
                          height: 2,
                          bgcolor: primaryColor,
                          borderRadius: 1,
                          boxShadow: `0 0 8px ${alpha(primaryColor, 0.5)}`,
                          mb: 0.5,
                        }}
                      />

                      {/* Hero Title */}
                      <Typography
                        component="h1"
                        sx={{
                          fontFamily: "'Cinzel', 'Playfair Display', Georgia, serif",
                          fontWeight: 700,
                          fontSize: isMobile ? "1.35rem" : isTablet ? "1.75rem" : "2.25rem",
                          lineHeight: 1.16,
                          letterSpacing: "0.02em",
                          color: "#FFFFFF",
                          textAlign: isCompactPreview ? "center" : isRight ? "right" : "left",
                          textShadow: `0 2px 14px rgba(0, 0, 0, 0.6)`,
                          wordBreak: "break-word",
                        }}
                      >
                        <Box
                          component="span"
                          sx={{
                            color: primaryColor,
                            display: "block",
                            textShadow: `0 0 20px ${alpha(primaryColor, 0.35)}`,
                          }}
                        >
                          {localData.title || "ELEGANCE & TIMELESS LUXURY"}
                        </Box>
                      </Typography>

                      {/* Hero Subtitle / Description */}
                      <Typography
                        variant="body1"
                        sx={{
                          color: "rgba(255, 255, 255, 0.72)",
                          fontSize: isMobile ? "0.82rem" : isTablet ? "0.92rem" : "0.98rem",
                          lineHeight: 1.62,
                          fontWeight: 300,
                          letterSpacing: "0.015em",
                          maxWidth: 420,
                          textAlign: isCompactPreview ? "center" : isRight ? "right" : "left",
                        }}
                      >
                        {localData.subtitle ||
                          "Discover exceptional craftsmanship, refined designs, and exclusive collections tailored for distinction."}
                      </Typography>
                    </Box>
                  </Grid>
                )}

                {/* Side B: Banner Image Slider Section (md={7} if text shown, md={12} if text hidden) */}
                <Grid
                  item
                  xs={12}
                  md={isCompactPreview ? 12 : showText ? 7 : 12}
                  sx={{
                    display: "flex",
                    alignItems: "stretch",
                    alignSelf: "stretch",
                    width: "100%",
                    height: `${responsiveHeight[activeDeviceKey]}px`,
                    minHeight: `${responsiveHeight[activeDeviceKey]}px`,
                    position: "relative",
                    bgcolor: "#000000",
                    overflow: "hidden",
                  }}
                >
                  <Box
                    sx={{
                      position: "relative",
                      width: "100%",
                      height: "100%",
                      overflow: "hidden",
                    }}
                    onMouseEnter={() => setIsPaused(true)}
                    onMouseLeave={() => setIsPaused(false)}
                  >
                    {/* Carousel Slides Container */}
                    <Box
                      sx={{
                        display: "flex",
                        width: "100%",
                        height: "100%",
                        transform: `translateX(-${currentSlide * 100}%)`,
                        transition: "transform 0.6s cubic-bezier(0.2, 0.8, 0.2, 1)",
                      }}
                    >
                      {slides.map((src, idx) => (
                        <Box
                          key={idx}
                          sx={{
                            flex: "0 0 100%",
                            width: "100%",
                            height: "100%",
                            position: "relative",
                            overflow: "hidden",
                            bgcolor: "#141414",
                          }}
                        >
                          <Box
                            component="img"
                            src={src}
                            alt={`Hero banner ${idx + 1}`}
                            sx={{
                              width: "100%",
                              height: "100%",
                              objectFit: "cover",
                              objectPosition: "center",
                              display: "block",
                            }}
                            onError={(e) => {
                              e.target.src = defaultBannerImg;
                            }}
                          />
                        </Box>
                      ))}
                    </Box>

                    {/* Slide Indicators */}
                    {localData.showIndicators && slides.length > 1 && (
                      <Box
                        sx={{
                          position: "absolute",
                          bottom: 14,
                          left: "50%",
                          transform: "translateX(-50%)",
                          display: "flex",
                          alignItems: "center",
                          gap: 0.8,
                          bgcolor: "rgba(0, 0, 0, 0.55)",
                          backdropFilter: "blur(8px)",
                          px: 1.4,
                          py: 0.6,
                          borderRadius: "20px",
                          border: "1px solid rgba(255, 255, 255, 0.12)",
                          zIndex: 3,
                        }}
                      >
                        {slides.map((_, idx) => (
                          <Box
                            key={idx}
                            onClick={(e) => {
                              e.stopPropagation();
                              setCurrentSlide(idx);
                            }}
                            sx={{
                              width: currentSlide === idx ? 22 : 6,
                              height: 6,
                              borderRadius: "3px",
                              bgcolor: currentSlide === idx ? primaryColor : "rgba(255, 255, 255, 0.4)",
                              boxShadow: currentSlide === idx ? `0 0 8px ${primaryColor}` : "none",
                              cursor: "pointer",
                              transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                            }}
                          />
                        ))}
                      </Box>
                    )}
                  </Box>
                </Grid>
              </Grid>
            )}
          </Box>
        </Box>
      )}

      {/* 3. Text Edit Modal Dialog */}
      <Dialog
        open={isTextDialogOpen}
        onClose={() => setIsTextDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: "#141414",
            color: "#ffffff",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            borderRadius: 3,
            p: 1,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: primaryColor }}>
          Edit Hero Title & Content
        </DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 2.5, pt: 1 }}>
          <TextField
            fullWidth
            label="Banner Headline / Title"
            value={tempTitle}
            onChange={(e) => setTempTitle(e.target.value)}
            helperText="The bold statement displayed on the hero section"
            InputLabelProps={{ sx: { color: "rgba(255,255,255,0.7)" } }}
            sx={{
              mt: 1,
              "& .MuiOutlinedInput-root": {
                color: "#ffffff",
                "& fieldset": { borderColor: "rgba(255, 255, 255, 0.2)" },
                "&:hover fieldset": { borderColor: primaryColor },
                "&.Mui-focused fieldset": { borderColor: primaryColor },
              },
            }}
          />

          <TextField
            fullWidth
            multiline
            rows={3}
            label="Subtitle / Description"
            value={tempSubtitle}
            onChange={(e) => setTempSubtitle(e.target.value)}
            helperText="Supporting editorial text highlighting your collections"
            InputLabelProps={{ sx: { color: "rgba(255,255,255,0.7)" } }}
            sx={{
              "& .MuiOutlinedInput-root": {
                color: "#ffffff",
                "& fieldset": { borderColor: "rgba(255, 255, 255, 0.2)" },
                "&:hover fieldset": { borderColor: primaryColor },
                "&.Mui-focused fieldset": { borderColor: primaryColor },
              },
            }}
          />

          <TextField
            fullWidth
            label="Call to Action Button Label"
            value={tempButtonText}
            onChange={(e) => setTempButtonText(e.target.value)}
            InputLabelProps={{ sx: { color: "rgba(255,255,255,0.7)" } }}
            sx={{
              "& .MuiOutlinedInput-root": {
                color: "#ffffff",
                "& fieldset": { borderColor: "rgba(255, 255, 255, 0.2)" },
                "&:hover fieldset": { borderColor: primaryColor },
                "&.Mui-focused fieldset": { borderColor: primaryColor },
              },
            }}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button
            onClick={() => setIsTextDialogOpen(false)}
            sx={{ color: "rgba(255,255,255,0.6)", textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveTextDialog}
            sx={{
              bgcolor: primaryColor,
              color: "#000000",
              fontWeight: 700,
              textTransform: "none",
              px: 3,
              "&:hover": { bgcolor: "#ffffff" },
            }}
          >
            Apply Changes
          </Button>
        </DialogActions>
      </Dialog>

      {/* 4. Banner Picker Modal Dialog */}
      <Dialog
        open={isBannerPickerOpen}
        onClose={() => setIsBannerPickerOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            bgcolor: "#141414",
            color: "#ffffff",
            border: "1px solid rgba(255, 255, 255, 0.12)",
            borderRadius: 3,
            p: 1,
          },
        }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: primaryColor }}>
          Select or Update Banner Image
        </DialogTitle>
        <DialogContent sx={{ display: "flex", flexDirection: "column", gap: 3, pt: 1 }}>
          <Typography variant="body2" sx={{ color: "rgba(255,255,255,0.7)" }}>
            Pick from your uploaded shop banners or specify a custom image URL:
          </Typography>

          {/* Shop Uploaded Banners Grid */}
          <Grid container spacing={2}>
            {shopBanners.map((sb) => {
              const isSelected = localData.bannerImage === sb.url;
              return (
                <Grid item xs={12} sm={6} md={4} key={sb.id}>
                  <Box
                    onClick={() => handleSelectBanner(sb.url)}
                    sx={{
                      cursor: "pointer",
                      borderRadius: 2,
                      overflow: "hidden",
                      border: "2px solid",
                      borderColor: isSelected ? primaryColor : "rgba(255, 255, 255, 0.1)",
                      position: "relative",
                      transition: "all 0.25s ease",
                      "&:hover": {
                        transform: "translateY(-3px)",
                        borderColor: primaryColor,
                      },
                    }}
                  >
                    <Box
                      component="img"
                      src={sb.url}
                      alt="Banner option"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = defaultBannerImg;
                      }}
                      sx={{ width: "100%", height: 140, objectFit: "cover", display: "block" }}
                    />
                    {isSelected && (
                      <Chip
                        label="Active"
                        size="small"
                        sx={{
                          position: "absolute",
                          top: 8,
                          right: 8,
                          bgcolor: primaryColor,
                          color: "#000",
                          fontWeight: 700,
                          fontSize: "0.7rem",
                        }}
                      />
                    )}
                  </Box>
                </Grid>
              );
            })}
          </Grid>

          {shopBanners.length === 0 && (
            <Box
              sx={{
                p: 3,
                textAlign: "center",
                borderRadius: 2,
                border: "1px dashed rgba(255,255,255,0.2)",
                color: "rgba(255,255,255,0.6)",
              }}
            >
              No shop banners uploaded yet. You can paste a custom banner URL below or upload banners in Shop Management.
            </Box>
          )}

          {/* Custom URL Input */}
          <Box sx={{ display: "flex", flexDirection: { xs: "column", sm: "row" }, gap: 1.5, alignItems: { xs: "stretch", sm: "center" }, mt: 1 }}>
            <TextField
              fullWidth
              size="small"
              placeholder="https://example.com/custom-banner.jpg"
              value={customImageUrl}
              onChange={(e) => setCustomImageUrl(e.target.value)}
              label="Custom Banner Image URL"
              InputLabelProps={{ sx: { color: "rgba(255,255,255,0.7)" } }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  color: "#ffffff",
                  "& fieldset": { borderColor: "rgba(255, 255, 255, 0.2)" },
                  "&:hover fieldset": { borderColor: primaryColor },
                  "&.Mui-focused fieldset": { borderColor: primaryColor },
                },
              }}
            />
            <Button
              variant="contained"
              disabled={!customImageUrl.trim()}
              onClick={() => {
                if (customImageUrl.trim()) {
                  handleSelectBanner(customImageUrl.trim());
                  setCustomImageUrl("");
                }
              }}
              sx={{
                bgcolor: primaryColor,
                color: "#000000",
                fontWeight: 700,
                textTransform: "none",
                whiteSpace: "nowrap",
                px: 2.5,
                "&:hover": { bgcolor: "#ffffff" },
              }}
            >
              Use URL
            </Button>
          </Box>
        </DialogContent>
        <DialogActions sx={{ p: 2, pt: 0 }}>
          <Button
            onClick={() => setIsBannerPickerOpen(false)}
            sx={{ color: "rgba(255,255,255,0.6)", textTransform: "none" }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
});

EditableBannerBlack.displayName = "EditableBannerBlack";

EditableBannerBlack.propTypes = {
  isEditMode: PropTypes.bool,
  bannerData: PropTypes.object,
  setBannerData: PropTypes.func,
  selectedColorPalette: PropTypes.object,
  setIsChanged: PropTypes.func,
};

export default EditableBannerBlack;
