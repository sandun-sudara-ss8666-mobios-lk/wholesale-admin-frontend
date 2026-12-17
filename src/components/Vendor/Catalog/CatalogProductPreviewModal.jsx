import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  AccessTimeOutlined as TimeIcon,
  AddCircleOutline as AddIcon,
  ChevronLeft as PrevIcon,
  ChevronRight as NextIcon,
  Close as CloseIcon,
  EditOutlined as EditIcon,
  Inventory2Outlined as StockIcon,
  OpenInNew as OpenInNewIcon,
  PlayArrow as PlayArrowIcon,
  TrendingUp as TrendingUpIcon,
  YouTube as YouTubeIcon,
} from "@mui/icons-material";
import WholesaleCatalogService from "../../../service/WholesaleCatalogService";
import ImageService from "../../../service/ImageService";
import { catalogProductDetails } from "../../../pages/Vendor/AddNewProduct/catalogProductDetails";
import { getYouTubeVideoId } from "./CatalogProductMedia";
import {
  CATALOG_LISTING_STATUS,
  formatAddedFullTimestamp,
  getCatalogItemAddedAt,
  getCatalogListingStatus,
} from "../../../utils/catalogDateSections";

function formatMoney(amount, currency = "LKR") {
  const num = Number(amount);
  if (amount === null || amount === undefined || amount === "" || Number.isNaN(num)) {
    return "—";
  }
  return `${currency || "LKR"} ${num.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function formatYesNo(val) {
  if (val === true || val === "Y" || val === 1 || val === "1") return "Yes";
  if (val === false || val === "N" || val === 0 || val === "0") return "No";
  return "—";
}

function hasValue(val) {
  return val !== null && val !== undefined && val !== "";
}

function sanitizeDescriptionHtml(rawHtml) {
  if (!rawHtml || typeof rawHtml !== "string") return "";
  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    return rawHtml;
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, "text/html");
  doc.querySelectorAll("script, style, iframe, object, embed").forEach((el) => el.remove());
  doc.querySelectorAll("*").forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim().toLowerCase();
      if (name.startsWith("on") || ((name === "href" || name === "src") && val.startsWith("javascript:"))) {
        el.removeAttribute(attr.name);
      }
    });
  });
  return doc.body.innerHTML;
}

function DetailItem({ label, value }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        variant="caption"
        sx={{ color: "#64748B", fontWeight: 600, display: "block", lineHeight: 1.3 }}
      >
        {label}
      </Typography>
      <Typography
        variant="body2"
        sx={{ color: "#0F172A", fontWeight: 500, mt: 0.25, wordBreak: "break-word" }}
      >
        {hasValue(value) ? value : "—"}
      </Typography>
    </Box>
  );
}

DetailItem.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.node,
};

function SectionBox({ title, children }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        borderRadius: 2,
        bgcolor: "#F8FAFC",
        borderColor: "#E2E8F0",
      }}
    >
      <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#0F172A", mb: 1.5 }}>
        {title}
      </Typography>
      {children}
    </Paper>
  );
}

SectionBox.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

export default function CatalogProductPreviewModal({
  open,
  product,
  shopId,
  onClose,
  onEdit,
}) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [source, setSource] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);

  useEffect(() => {
    if (!open || !product) return;

    setSource(null);
    setSelectedImageIdx(0);

    if (!shopId || !product.id) return;

    let active = true;
    setLoadingDetails(true);
    WholesaleCatalogService.getVendorCatalogProductById(shopId, product.id)
      .then((res) => {
        if (!active || !res?.data) return;
        setSource({
          ...res.data,
          variants: Array.isArray(res.data.variants) ? res.data.variants : [],
          images: Array.isArray(res.data.images) ? res.data.images : [],
        });
      })
      .catch(() => {
        // Non-fatal: continue displaying card product data
      })
      .finally(() => {
        if (active) setLoadingDetails(false);
      });

    return () => {
      active = false;
    };
  }, [open, product, shopId]);

  const activeData = useMemo(() => source || product || {}, [source, product]);
  const fields = useMemo(
    () => (activeData.details && typeof activeData.details === "object" ? activeData.details : {}),
    [activeData.details]
  );

  const normalizedDetails = useMemo(() => {
    if (!activeData.id) return null;
    try {
      return catalogProductDetails({
        ...activeData,
        variants: Array.isArray(activeData.variants) ? activeData.variants : [],
        images: Array.isArray(activeData.images) ? activeData.images : [],
      });
    } catch {
      return null;
    }
  }, [activeData]);

  const videoUrl = useMemo(
    () =>
      activeData.videoUrl ||
      activeData.video_url ||
      activeData.youtube_link ||
      (Array.isArray(activeData.videos) && activeData.videos[0]) ||
      normalizedDetails?.video_url ||
      fields.link ||
      fields.youtubeLink ||
      "",
    [activeData, normalizedDetails, fields.link, fields.youtubeLink]
  );
  const youtubeId = useMemo(() => getYouTubeVideoId(videoUrl), [videoUrl]);

  // Build ordered gallery: Main Thumbnail first, Sub Images & variant images, then Product Video
  const galleryItems = useMemo(() => {
    const rawImages = Array.isArray(activeData.images) ? activeData.images.filter(Boolean) : [];
    const seen = new Set();
    const list = [];

    rawImages.forEach((rawImg, idx) => {
      const resolved = ImageService.getImage({ name: rawImg, type: "brand" });
      if (resolved && !seen.has(resolved)) {
        seen.add(resolved);
        list.push({
          type: "image",
          src: resolved,
          label: idx === 0 ? "Thumbnail" : `Sub Image ${idx}`,
          isPrimary: idx === 0,
        });
      }
    });

    const variantList = Array.isArray(normalizedDetails?.combination)
      ? normalizedDetails.combination
      : Array.isArray(fields.combinations)
      ? fields.combinations
      : [];

    variantList.forEach((v) => {
      if (!v?.image) return;
      const resolved = ImageService.getImage({ name: v.image, type: "brand" });
      if (resolved && !seen.has(resolved)) {
        seen.add(resolved);
        list.push({
          type: "image",
          src: resolved,
          label: v.variation || v.attributeVariation || "Variant",
          isPrimary: false,
        });
      }
    });

    if (videoUrl) {
      list.push({
        type: "video",
        src: youtubeId ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg` : "",
        videoUrl,
        youtubeId,
        label: "Product Video",
        isPrimary: false,
      });
    }

    return list;
  }, [activeData.images, normalizedDetails, fields.combinations, videoUrl, youtubeId]);

  useEffect(() => {
    if (selectedImageIdx >= galleryItems.length) {
      setSelectedImageIdx(0);
    }
  }, [galleryItems.length, selectedImageIdx]);

  if (!product) return null;

  const activeGalleryItem = galleryItems[selectedImageIdx] || null;
  const currency = fields.price_currency || normalizedDetails?.price_currency || "LKR";
  const wholesaleCost = Number(activeData.wholesale) || 0;
  const suggestedRetail = Number(activeData.suggestedRetail ?? activeData.retail) || 0;
  const sellingPrice = hasValue(activeData.sellingPrice)
    ? Number(activeData.sellingPrice)
    : suggestedRetail;
  const profit = sellingPrice - wholesaleCost;
  const marginPct = sellingPrice > 0 ? (profit / sellingPrice) * 100 : 0;

  const listingStatus = getCatalogListingStatus(activeData);
  const isPublished = listingStatus === CATALOG_LISTING_STATUS.PUBLISHED;
  const isDraft = listingStatus === CATALOG_LISTING_STATUS.DRAFT;
  const actionLabel = isPublished
    ? "Edit Product"
    : isDraft
    ? "Edit Draft"
    : "Add Product";
  const addedTimestamp = formatAddedFullTimestamp(getCatalogItemAddedAt(activeData));

  const categoryName = fields.category?.label || normalizedDetails?.category?.name || "—";
  const subCategoryName = fields.subCategory?.label || normalizedDetails?.sub_category?.name || "—";
  const subSubCategoryName = fields.subSubCategory?.label || normalizedDetails?.sub_sub_category?.name || "";
  const subSubSubCategoryName = fields.subSubSubCategory?.label || normalizedDetails?.sub_sub_sub_category?.name || "";
  const brandName = fields.brand?.label || normalizedDetails?.brand?.name || "—";
  const skuValue = fields.productSKU || normalizedDetails?.sku || activeData.sku || "—";
  const unitValue = fields.unit || normalizedDetails?.unit || "—";

  const searchTagsList = Array.isArray(fields.searchtags)
    ? fields.searchtags
    : typeof normalizedDetails?.search_tag === "string" && normalizedDetails.search_tag
    ? normalizedDetails.search_tag.split(",").map((s) => s.trim()).filter(Boolean)
    : [];

  const discountType = fields.DiscountType || normalizedDetails?.discount_type || "NONE";
  const discountAmount = fields.DiscountAmount ?? normalizedDetails?.discount;
  const discountDisplay =
    discountType === "NONE" || !discountType
      ? "None"
      : discountType === "PERCENT"
      ? `${discountAmount || 0}%`
      : formatMoney(discountAmount || 0, currency);

  const taxPct = fields.TaxAmount ?? normalizedDetails?.tax ?? 0;
  const taxModel = fields.TaxCalculation || normalizedDetails?.tax_model || "INCLUDE";

  const processingEnabled = Boolean(
    fields.processingFeeEnabled ?? normalizedDetails?.is_processing_fee
  );
  const processingFeeName =
    fields.processingFeeName || normalizedDetails?.processing_fee_name || "Processing Fee";
  const processingFeeVal = fields.processingFee ?? normalizedDetails?.processing_fee;

  const shippingMethods = Array.isArray(fields.ShippingMethod)
    ? fields.ShippingMethod
    : [
        ...(normalizedDetails?.is_shipping_available ? ["ShippingAvailable"] : []),
        ...(normalizedDetails?.is_pickup_available ? ["PickupAvailable"] : []),
      ];
  const shippingMethodLabel =
    shippingMethods.length > 0
      ? shippingMethods
          .map((m) => (m === "ShippingAvailable" ? "Shipping Available" : m === "PickupAvailable" ? "Pickup Available" : m))
          .join(", ")
      : "—";

  const variations = Array.isArray(normalizedDetails?.combination)
    ? normalizedDetails.combination
    : [];
  const specifications = Array.isArray(normalizedDetails?.specifications)
    ? normalizedDetails.specifications
    : Array.isArray(fields.specifications)
    ? fields.specifications.map((s) => ({ name: s.specification, value: s.details }))
    : [];

  const sanitizedDescription = sanitizeDescriptionHtml(activeData.description);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      fullScreen={isMobile}
      scroll="paper"
      PaperProps={{
        sx: {
          borderRadius: isMobile ? 0 : 2.5,
          overflow: "hidden",
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          px: { xs: 2, sm: 3 },
          py: 1.75,
          bgcolor: "#FFFFFF",
          borderBottom: "1px solid #E2E8F0",
        }}
      >
        <Stack direction="row" spacing={1.5} alignItems="center" justifyContent="space-between">
          <Box sx={{ minWidth: 0 }}>
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <Typography variant="h6" fontWeight={800} color="#0F172A" sx={{ lineHeight: 1.25 }}>
                Product Preview
              </Typography>
              {activeData.isNew && (
                <Chip
                  label="NEW PRODUCT"
                  size="small"
                  sx={{ height: 22, fontSize: "0.68rem", fontWeight: 800, bgcolor: "#0284C7", color: "#FFF" }}
                />
              )}
              <Chip
                label={isPublished ? "Published" : isDraft ? "Draft" : "Not Added"}
                size="small"
                sx={{
                  height: 22,
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  bgcolor: isPublished
                    ? alpha("#059669", 0.12)
                    : isDraft
                    ? "#E0E7FF"
                    : "#F1F5F9",
                  color: isPublished ? "#059669" : isDraft ? "#3730A3" : "#475569",
                }}
              />
            </Stack>
            <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mt: 0.4, color: "#64748B" }}>
              <TimeIcon sx={{ fontSize: 13 }} />
              <Typography variant="caption" color="#64748B">
                {addedTimestamp}
              </Typography>
              {loadingDetails && <CircularProgress size={12} sx={{ ml: 0.5 }} />}
            </Stack>
          </Box>

          <IconButton
            aria-label="Close preview"
            onClick={onClose}
            size="small"
            sx={{ color: "#64748B", flexShrink: 0, minWidth: { xs: 36, sm: 0 }, minHeight: { xs: 36, sm: 0 } }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
      </DialogTitle>

      {/* Body */}
      <DialogContent dividers sx={{ px: { xs: 2, sm: 3 }, py: 2.5, bgcolor: "#FFFFFF" }}>
        <Stack spacing={2.5}>
          {/* Top Hero Row: Media Gallery (Left) + Core Summary & Pricing (Right) */}
          <Grid container spacing={3} alignItems="flex-start">
            {/* Left: Main Media Viewport + Thumbnail / Sub Images / Video Strip */}
            <Grid item xs={12} md={5}>
              <Stack spacing={1.5}>
                {/* Main Media Preview (Image or Video) */}
                <Box
                  sx={{
                    position: "relative",
                    width: "100%",
                    height: { xs: 240, sm: 300 },
                    borderRadius: 2.5,
                    overflow: "hidden",
                    border: "1px solid #E2E8F0",
                    bgcolor: activeGalleryItem?.type === "video" ? "#0F172A" : "#F8FAFC",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {activeGalleryItem?.type === "video" ? (
                    activeGalleryItem.youtubeId ? (
                      <Box
                        component="iframe"
                        src={`https://www.youtube.com/embed/${activeGalleryItem.youtubeId}`}
                        title="Product video preview"
                        sx={{ width: "100%", height: "100%", border: "none", display: "block" }}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    ) : (
                      <Stack spacing={1.5} alignItems="center" sx={{ p: 3, textAlign: "center" }}>
                        <YouTubeIcon sx={{ fontSize: 48, color: "#FF0000" }} />
                        <Typography variant="body2" color="#E2E8F0" fontWeight={600}>
                          Product Video Link
                        </Typography>
                        <Button
                          size="small"
                          variant="contained"
                          href={activeGalleryItem.videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
                          sx={{ textTransform: "none", fontWeight: 600 }}
                        >
                          Open Video
                        </Button>
                      </Stack>
                    )
                  ) : (
                    <Box
                      component="img"
                      src={activeGalleryItem?.src || "/no-image.png"}
                      alt={activeData.title || "Product preview"}
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = "/no-image.png";
                      }}
                      sx={{ width: "100%", height: "100%", objectFit: "contain", display: "block" }}
                    />
                  )}

                  {activeGalleryItem && (
                    <Chip
                      label={activeGalleryItem.label}
                      size="small"
                      sx={{
                        position: "absolute",
                        top: 10,
                        left: 10,
                        height: 22,
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        bgcolor: activeGalleryItem.isPrimary
                          ? "#0284C7"
                          : activeGalleryItem.type === "video"
                          ? "#DC2626"
                          : "rgba(15, 23, 42, 0.72)",
                        color: "#FFFFFF",
                        pointerEvents: "none",
                      }}
                    />
                  )}

                  {galleryItems.length > 1 && (
                    <>
                      <Chip
                        label={`${selectedImageIdx + 1} / ${galleryItems.length}`}
                        size="small"
                        sx={{
                          position: "absolute",
                          top: 10,
                          right: 10,
                          height: 22,
                          fontSize: "0.7rem",
                          fontWeight: 700,
                          bgcolor: "rgba(15, 23, 42, 0.72)",
                          color: "#FFFFFF",
                          pointerEvents: "none",
                        }}
                      />
                      <IconButton
                        size="small"
                        aria-label="Previous media"
                        onClick={() =>
                          setSelectedImageIdx((prev) => (prev - 1 + galleryItems.length) % galleryItems.length)
                        }
                        sx={{
                          position: "absolute",
                          left: 8,
                          top: "50%",
                          transform: "translateY(-50%)",
                          minWidth: { xs: 36, sm: 0 },
                          minHeight: { xs: 36, sm: 0 },
                          bgcolor: "rgba(255,255,255,0.92)",
                          border: "1px solid #E2E8F0",
                          "&:hover": { bgcolor: "#FFFFFF" },
                        }}
                      >
                        <PrevIcon fontSize="small" />
                      </IconButton>
                      <IconButton
                        size="small"
                        aria-label="Next media"
                        onClick={() => setSelectedImageIdx((prev) => (prev + 1) % galleryItems.length)}
                        sx={{
                          position: "absolute",
                          right: 8,
                          top: "50%",
                          transform: "translateY(-50%)",
                          minWidth: { xs: 36, sm: 0 },
                          minHeight: { xs: 36, sm: 0 },
                          bgcolor: "rgba(255,255,255,0.92)",
                          border: "1px solid #E2E8F0",
                          "&:hover": { bgcolor: "#FFFFFF" },
                        }}
                      >
                        <NextIcon fontSize="small" />
                      </IconButton>
                    </>
                  )}
                </Box>

                {/* Thumbnail, Sub Images & Video Strip */}
                <Box>
                  <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                    <Typography variant="caption" fontWeight={700} color="#475569">
                      Images{videoUrl ? " & Video" : ""} ({galleryItems.length})
                    </Typography>
                    {videoUrl && (
                      <Button
                        size="small"
                        href={videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        endIcon={<OpenInNewIcon sx={{ fontSize: 13 }} />}
                        sx={{ textTransform: "none", fontWeight: 600, fontSize: "0.72rem", p: 0, minWidth: "auto" }}
                      >
                        Open Video
                      </Button>
                    )}
                  </Stack>

                  {galleryItems.length > 0 ? (
                    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                      {galleryItems.map((mediaItem, idx) => {
                        const isSelected = idx === selectedImageIdx;
                        const isVideo = mediaItem.type === "video";
                        return (
                          <Tooltip key={`${mediaItem.type}-${mediaItem.src || mediaItem.videoUrl}-${idx}`} title={mediaItem.label}>
                            <Box
                              onClick={() => setSelectedImageIdx(idx)}
                              sx={{
                                position: "relative",
                                width: 64,
                                height: 64,
                                borderRadius: 1.5,
                                overflow: "hidden",
                                cursor: "pointer",
                                border: isSelected ? "2px solid #0284C7" : "1px solid #CBD5E1",
                                boxShadow: isSelected ? "0 0 0 2px rgba(2, 132, 199, 0.2)" : "none",
                                bgcolor: isVideo ? "#0F172A" : "#F8FAFC",
                                flexShrink: 0,
                              }}
                            >
                              {isVideo ? (
                                <>
                                  {mediaItem.src ? (
                                    <Box
                                      component="img"
                                      src={mediaItem.src}
                                      alt="Video thumbnail"
                                      sx={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.78, display: "block" }}
                                    />
                                  ) : null}
                                  <Box
                                    sx={{
                                      position: "absolute",
                                      inset: 0,
                                      display: "flex",
                                      alignItems: "center",
                                      justifyContent: "center",
                                      bgcolor: "rgba(15, 23, 42, 0.35)",
                                    }}
                                  >
                                    <Box
                                      sx={{
                                        width: 26,
                                        height: 26,
                                        borderRadius: "50%",
                                        bgcolor: "rgba(220, 38, 38, 0.92)",
                                        display: "flex",
                                        alignItems: "center",
                                        justifyContent: "center",
                                      }}
                                    >
                                      <PlayArrowIcon sx={{ fontSize: 16, color: "#FFFFFF" }} />
                                    </Box>
                                  </Box>
                                  <Box
                                    sx={{
                                      position: "absolute",
                                      bottom: 0,
                                      left: 0,
                                      right: 0,
                                      bgcolor: "rgba(220, 38, 38, 0.9)",
                                      color: "#FFFFFF",
                                      fontSize: "0.6rem",
                                      fontWeight: 700,
                                      textAlign: "center",
                                      py: 0.1,
                                    }}
                                  >
                                    Video
                                  </Box>
                                </>
                              ) : (
                                <>
                                  <Box
                                    component="img"
                                    src={mediaItem.src}
                                    alt={mediaItem.label}
                                    onError={(e) => {
                                      e.currentTarget.onerror = null;
                                      e.currentTarget.src = "/no-image.png";
                                    }}
                                    sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                                  />
                                  {mediaItem.isPrimary && (
                                    <Box
                                      sx={{
                                        position: "absolute",
                                        bottom: 0,
                                        left: 0,
                                        right: 0,
                                        bgcolor: "rgba(2, 132, 199, 0.88)",
                                        color: "#FFFFFF",
                                        fontSize: "0.6rem",
                                        fontWeight: 700,
                                        textAlign: "center",
                                        py: 0.1,
                                      }}
                                    >
                                      Main
                                    </Box>
                                  )}
                                </>
                              )}
                            </Box>
                          </Tooltip>
                        );
                      })}
                    </Stack>
                  ) : (
                    <Typography variant="body2" color="#64748B">
                      No product media uploaded.
                    </Typography>
                  )}
                </Box>
              </Stack>
            </Grid>

            {/* Right: Title, Short Description, Pricing & Quick Snapshot */}
            <Grid item xs={12} md={7}>
              <Stack spacing={2}>
                {/* Title & Short Description */}
                <Box>
                  <Typography variant="h5" fontWeight={800} color="#0F172A" sx={{ lineHeight: 1.3, overflowWrap: "anywhere" }}>
                    {activeData.title || "Untitled Product"}
                  </Typography>
                  <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mt: 0.75, flexWrap: "wrap" }}>
                    <Typography variant="caption" color="#64748B" fontWeight={600}>
                      SKU: <strong>{skuValue}</strong>
                    </Typography>
                    <Typography variant="caption" color="#64748B" fontWeight={600}>
                      •
                    </Typography>
                    <Stack direction="row" spacing={0.4} alignItems="center">
                      <StockIcon sx={{ fontSize: 14, color: Number(activeData.stock) > 0 ? "#059669" : "#DC2626" }} />
                      <Typography
                        variant="caption"
                        fontWeight={700}
                        color={Number(activeData.stock) > 0 ? "#059669" : "#DC2626"}
                      >
                        {activeData.stock ?? 0} in stock
                      </Typography>
                    </Stack>
                  </Stack>
                  {activeData.shortDescription && (
                    <Typography variant="body2" color="#475569" sx={{ mt: 1.25, lineHeight: 1.6 }}>
                      {activeData.shortDescription}
                    </Typography>
                  )}
                </Box>

                {/* Pricing & Profit Matrix */}
                <Paper
                  variant="outlined"
                  sx={{
                    p: 2,
                    borderRadius: 2,
                    bgcolor: "#F0F9FF",
                    borderColor: "#BAE6FD",
                  }}
                >
                  <Grid container spacing={1.5} alignItems="stretch">
                    <Grid item xs={12} sm={4}>
                      <Box
                        sx={{
                          height: "100%",
                          p: 1.25,
                          borderRadius: 1.5,
                          bgcolor: "#FFFFFF",
                          border: "1px solid #BAE6FD",
                        }}
                      >
                        <Typography
                          variant="caption"
                          color="#0369A1"
                          fontWeight={700}
                          display="block"
                          sx={{ textTransform: "uppercase", letterSpacing: 0.25 }}
                        >
                          Drop Shipping Price
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: "1.125rem",
                            fontWeight: 800,
                            color: "#0284C7",
                            mt: 0.35,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {formatMoney(wholesaleCost, currency)}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Box
                        sx={{
                          height: "100%",
                          p: 1.25,
                          borderRadius: 1.5,
                          bgcolor: "#FFFFFF",
                          border: "1px solid #E2E8F0",
                        }}
                      >
                        <Typography
                          variant="caption"
                          color="#475569"
                          fontWeight={700}
                          display="block"
                          sx={{ textTransform: "uppercase", letterSpacing: 0.25 }}
                        >
                          Recommended Selling Price (market price)
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: "1.125rem",
                            fontWeight: 800,
                            color: "#334155",
                            mt: 0.35,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {suggestedRetail > 0 ? formatMoney(suggestedRetail, currency) : "—"}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Box
                        sx={{
                          height: "100%",
                          p: 1.25,
                          borderRadius: 1.5,
                          bgcolor: "#FFFFFF",
                          border: "1px solid #CBD5E1",
                        }}
                      >
                        <Typography
                          variant="caption"
                          color="#0F172A"
                          fontWeight={700}
                          display="block"
                          sx={{ textTransform: "uppercase", letterSpacing: 0.25 }}
                        >
                          Your Selling Price
                        </Typography>
                        <Typography
                          sx={{
                            fontSize: "1.125rem",
                            fontWeight: 800,
                            color: "#0F172A",
                            mt: 0.35,
                            fontVariantNumeric: "tabular-nums",
                          }}
                        >
                          {formatMoney(sellingPrice, currency)}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>

                  <Divider sx={{ my: 1.25, borderColor: "#BAE6FD" }} />

                  <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                    <Chip
                      icon={<TrendingUpIcon style={{ fontSize: 14 }} />}
                      label={`Estimated Profit: ${formatMoney(profit, currency)} (${marginPct.toFixed(1)}%)`}
                      size="small"
                      sx={{
                        maxWidth: "100%",
                        fontWeight: 700,
                        fontSize: "0.75rem",
                        bgcolor: profit >= 0 ? alpha("#059669", 0.14) : alpha("#DC2626", 0.12),
                        color: profit >= 0 ? "#047857" : "#B91C1C",
                      }}
                    />
                    {fields.comparePrice ? (
                      <Typography variant="caption" color="#475569">
                        Compare-at Price: <strong>{formatMoney(fields.comparePrice, currency)}</strong>
                      </Typography>
                    ) : null}
                  </Stack>
                </Paper>

                {/* Quick Snapshot */}
                <Paper
                  variant="outlined"
                  sx={{ p: 1.75, borderRadius: 2, bgcolor: "#F8FAFC", borderColor: "#E2E8F0" }}
                >
                  <Grid container spacing={1.5}>
                    <Grid item xs={6} sm={4}>
                      <DetailItem label="Category" value={categoryName} />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem label="Brand" value={brandName} />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem label="Unit" value={unitValue} />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem
                        label="Minimum Order Qty"
                        value={fields.MinimumOrderQty ?? normalizedDetails?.minimum_order_qty ?? 1}
                      />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem label="Discount" value={discountDisplay} />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem
                        label="Free Shipping"
                        value={formatYesNo(fields.freeShipping ?? normalizedDetails?.free_shipping)}
                      />
                    </Grid>
                  </Grid>
                </Paper>
              </Stack>
            </Grid>
          </Grid>

          {/* Bottom Full-Width & Balanced Details */}
          {sanitizedDescription && (
            <SectionBox title="Detailed Description">
              <Box
                sx={{
                  fontSize: "0.875rem",
                  color: "#334155",
                  lineHeight: 1.65,
                  overflowX: "auto",
                  overflowWrap: "anywhere",
                  "& img": { maxWidth: "100%", height: "auto" },
                  "& p": { mt: 0, mb: 1 },
                  "& ul, & ol": { pl: 2.5, my: 0.75 },
                }}
                dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
              />
            </SectionBox>
          )}

          <Grid container spacing={2.5} alignItems="stretch">
            <Grid item xs={12} md={6} sx={{ display: "flex", minWidth: 0 }}>
              <Box sx={{ width: "100%", minWidth: 0, "& > .MuiPaper-root": { height: "100%" } }}>
                <SectionBox title="Category, Brand & Identification">
                  <Grid container spacing={2}>
                    <Grid item xs={6} sm={4}>
                      <DetailItem label="Category" value={categoryName} />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem label="Sub Category" value={subCategoryName} />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem label="Brand" value={brandName} />
                    </Grid>
                    {subSubCategoryName && (
                      <Grid item xs={6} sm={4}>
                        <DetailItem label="Sub-Sub Category" value={subSubCategoryName} />
                      </Grid>
                    )}
                    {subSubSubCategoryName && (
                      <Grid item xs={6} sm={4}>
                        <DetailItem label="Sub-Sub-Sub Category" value={subSubSubCategoryName} />
                      </Grid>
                    )}
                    <Grid item xs={6} sm={4}>
                      <DetailItem label="Product SKU" value={skuValue} />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem label="Unit" value={unitValue} />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem
                        label="New Product Badge"
                        value={
                          (fields.NewProductBadge ?? normalizedDetails?.is_new_product) === "Y"
                            ? fields.BadgeLabel || normalizedDetails?.badge_label
                              ? `Yes (${fields.BadgeLabel || normalizedDetails?.badge_label})`
                              : "Yes"
                            : "No"
                        }
                      />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem
                        label="Featured Product"
                        value={formatYesNo(fields.FeatureProduct ?? normalizedDetails?.is_featured)}
                      />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem
                        label="Clearance Sale"
                        value={formatYesNo(fields.ClearanceSale ?? normalizedDetails?.is_stock_clearance)}
                      />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem
                        label="Enable Buy Now"
                        value={formatYesNo(fields.enableBuyNow ?? normalizedDetails?.is_buy_enabled)}
                      />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem
                        label="Show Stock"
                        value={formatYesNo(fields.showStocks ?? normalizedDetails?.is_show_stock)}
                      />
                    </Grid>
                    {searchTagsList.length > 0 && (
                      <Grid item xs={12}>
                        <Typography variant="caption" sx={{ color: "#64748B", fontWeight: 600, display: "block", mb: 0.5 }}>
                          Keywords / Search Tags
                        </Typography>
                        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                          {searchTagsList.map((tag, idx) => (
                            <Chip
                              key={`${tag}-${idx}`}
                              label={tag}
                              size="small"
                              sx={{ height: 22, fontSize: "0.72rem", bgcolor: "#FFFFFF", border: "1px solid #E2E8F0" }}
                            />
                          ))}
                        </Stack>
                      </Grid>
                    )}
                  </Grid>
                </SectionBox>
              </Box>
            </Grid>

            <Grid item xs={12} md={6} sx={{ display: "flex", minWidth: 0 }}>
              <Box sx={{ width: "100%", minWidth: 0, "& > .MuiPaper-root": { height: "100%" } }}>
                <SectionBox title="Discounts, Tax, Inventory & Shipping">
                  <Grid container spacing={2}>
                    <Grid item xs={6} sm={4}>
                      <DetailItem label="Product Currency" value={fields.price_currency || "Shop currency (LKR)"} />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem label="Discount" value={discountDisplay} />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem label="Tax" value={`${taxPct || 0}% (${taxModel})`} />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem
                        label="Current Stock Qty"
                        value={normalizedDetails?.current_stock ?? activeData.stock ?? 0}
                      />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem
                        label="Minimum Order Qty"
                        value={fields.MinimumOrderQty ?? normalizedDetails?.minimum_order_qty ?? 1}
                      />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem
                        label="Processing Fee"
                        value={
                          processingEnabled
                            ? `${processingFeeName}: ${
                                hasValue(processingFeeVal) ? formatMoney(processingFeeVal, currency) : "Enabled"
                              }`
                            : "Disabled"
                        }
                      />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem label="Shipping Method" value={shippingMethodLabel} />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem
                        label="Free Shipping"
                        value={formatYesNo(fields.freeShipping ?? normalizedDetails?.free_shipping)}
                      />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem
                        label="Shipping Cost"
                        value={
                          fields.freeShipping || normalizedDetails?.free_shipping
                            ? "Free (0.00)"
                            : hasValue(fields.ShippingCost ?? normalizedDetails?.shipping_cost)
                            ? formatMoney(fields.ShippingCost ?? normalizedDetails?.shipping_cost, currency)
                            : "—"
                        }
                      />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem
                        label="Shipping Days"
                        value={
                          fields.ShippingDays || normalizedDetails?.shipping_days
                            ? `${fields.ShippingDays || normalizedDetails?.shipping_days} day(s)`
                            : "—"
                        }
                      />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem
                        label="Multiply Shipping w/ Qty"
                        value={formatYesNo(fields.shippingCostMultiply ?? normalizedDetails?.is_multiply_qty)}
                      />
                    </Grid>
                  </Grid>
                </SectionBox>
              </Box>
            </Grid>
          </Grid>

          {(variations.length > 0 || specifications.length > 0) && (
            <Grid container spacing={2.5} alignItems="stretch">
              {variations.length > 0 && (
                <Grid item xs={12} md={specifications.length > 0 ? 6 : 12} sx={{ display: "flex", minWidth: 0 }}>
                  <Box sx={{ width: "100%", minWidth: 0, "& > .MuiPaper-root": { height: "100%" } }}>
                    <SectionBox title={`Product Variations (${variations.length})`}>
                      <TableContainer component={Paper} variant="outlined" sx={{ bgcolor: "#FFFFFF", borderColor: "#E2E8F0" }}>
                        <Table size="small" sx={{ minWidth: { xs: 420, sm: "auto" } }}>
                          <TableHead sx={{ bgcolor: "#F1F5F9" }}>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 700, fontSize: "0.75rem" }}>Variation</TableCell>
                              <TableCell sx={{ fontWeight: 700, fontSize: "0.75rem" }}>SKU</TableCell>
                              <TableCell align="right" sx={{ fontWeight: 700, fontSize: "0.75rem" }}>Stock</TableCell>
                              <TableCell align="right" sx={{ fontWeight: 700, fontSize: "0.75rem" }}>Price</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {variations.map((v, idx) => (
                              <TableRow key={`${v.variation}-${idx}`}>
                                <TableCell sx={{ fontSize: "0.8rem" }}>{v.variation || "—"}</TableCell>
                                <TableCell sx={{ fontSize: "0.8rem", color: "#64748B" }}>{v.sku || "—"}</TableCell>
                                <TableCell align="right" sx={{ fontSize: "0.8rem" }}>{v.stock ?? "—"}</TableCell>
                                <TableCell align="right" sx={{ fontSize: "0.8rem" }}>
                                  {hasValue(v.price) ? formatMoney(v.price, currency) : "—"}
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </SectionBox>
                  </Box>
                </Grid>
              )}

              {specifications.length > 0 && (
                <Grid item xs={12} md={variations.length > 0 ? 6 : 12} sx={{ display: "flex", minWidth: 0 }}>
                  <Box sx={{ width: "100%", minWidth: 0, "& > .MuiPaper-root": { height: "100%" } }}>
                    <SectionBox title="Product Specifications">
                      <TableContainer component={Paper} variant="outlined" sx={{ bgcolor: "#FFFFFF", borderColor: "#E2E8F0" }}>
                        <Table size="small">
                          <TableHead sx={{ bgcolor: "#F1F5F9" }}>
                            <TableRow>
                              <TableCell sx={{ fontWeight: 700, fontSize: "0.75rem" }}>Specification</TableCell>
                              <TableCell sx={{ fontWeight: 700, fontSize: "0.75rem" }}>Details</TableCell>
                            </TableRow>
                          </TableHead>
                          <TableBody>
                            {specifications.map((spec, idx) => (
                              <TableRow key={`${spec.name}-${idx}`}>
                                <TableCell sx={{ fontSize: "0.8rem", fontWeight: 600 }}>{spec.name || "—"}</TableCell>
                                <TableCell sx={{ fontSize: "0.8rem" }}>{spec.value || "—"}</TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </TableContainer>
                    </SectionBox>
                  </Box>
                </Grid>
              )}
            </Grid>
          )}
        </Stack>
      </DialogContent>

      {/* Footer */}
      <DialogActions
        sx={{
          px: { xs: 2, sm: 3 },
          py: 1.5,
          bgcolor: "#F8FAFC",
          borderTop: "1px solid #E2E8F0",
          gap: 1,
          flexWrap: "wrap",
          flexDirection: { xs: "column-reverse", sm: "row" },
          "& > :not(style) ~ :not(style)": { ml: { xs: 0, sm: 1 } },
          "& > button": { width: { xs: "100%", sm: "auto" } },
        }}
      >
        <Button
          variant="outlined"
          onClick={onClose}
          sx={{ textTransform: "none", fontWeight: 600, borderColor: "#CBD5E1", color: "#334155" }}
        >
          Close
        </Button>
        {onEdit && (
          <Button
            variant="contained"
            startIcon={
              isPublished || isDraft ? (
                <EditIcon sx={{ fontSize: 16 }} />
              ) : (
                <AddIcon sx={{ fontSize: 16 }} />
              )
            }
            onClick={() => {
              const target = activeData;
              onClose();
              onEdit(target);
            }}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              bgcolor: "#0284C7",
              "&:hover": { bgcolor: "#0369A1" },
            }}
          >
            {actionLabel}
          </Button>
        )}
      </DialogActions>
    </Dialog>
  );
}

CatalogProductPreviewModal.propTypes = {
  open: PropTypes.bool.isRequired,
  product: PropTypes.object,
  shopId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onClose: PropTypes.func.isRequired,
  onEdit: PropTypes.func,
};
