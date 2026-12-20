import { useEffect, useMemo, useState } from "react";
import { useSelector } from "react-redux";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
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
} from "@mui/material";
import {
  AccessTimeOutlined as TimeIcon,
  AddCircleOutline as AddIcon,
  ChevronLeft as PrevIcon,
  ChevronRight as NextIcon,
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
import ReusableDrawer from "../../Drawer/ReusableDrawer";
import { getYouTubeVideoId } from "./CatalogProductMedia";
import CatalogSocialShareSection from "./CatalogSocialShareSection";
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

const FONT_SIZE = {
  sm: "0.75rem",
  md: "0.875rem",
  lg: "1.125rem",
};

const CARD_SX = {
  p: { xs: 2, sm: 2.25 },
  borderRadius: 2.5,
  bgcolor: "#FFFFFF",
  borderColor: "#E2E8F0",
};

const TABLE_HEAD_CELL_SX = {
  fontSize: FONT_SIZE.sm,
  fontWeight: 600,
  color: "#64748B",
  borderBottomColor: "#E2E8F0",
};

const TABLE_BODY_CELL_SX = {
  fontSize: FONT_SIZE.md,
  color: "#0F172A",
  borderBottomColor: "#F1F5F9",
};

function DetailItem({ label, value }) {
  return (
    <Box sx={{ minWidth: 0 }}>
      <Typography
        sx={{
          fontSize: FONT_SIZE.sm,
          color: "#64748B",
          fontWeight: 600,
          display: "block",
          lineHeight: 1.35,
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: FONT_SIZE.md,
          color: "#0F172A",
          fontWeight: 500,
          lineHeight: 1.45,
          mt: 0.35,
          wordBreak: "break-word",
        }}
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

function SectionCard({ title, children, sx }) {
  return (
    <Paper
      variant="outlined"
      sx={{
        ...CARD_SX,
        ...sx,
      }}
    >
      {title && (
        <Typography
          sx={{
            fontSize: FONT_SIZE.md,
            fontWeight: 700,
            color: "#0F172A",
            lineHeight: 1.4,
            mb: 1.5,
          }}
        >
          {title}
        </Typography>
      )}
      {children}
    </Paper>
  );
}

SectionCard.propTypes = {
  title: PropTypes.string,
  children: PropTypes.node.isRequired,
  sx: PropTypes.object,
};

function PriceTile({ label, value, valueColor }) {
  return (
    <Box
      sx={{
        height: "100%",
        p: 1.5,
        borderRadius: 1.5,
        bgcolor: "#FFFFFF",
        border: "1px solid #E2E8F0",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        gap: 0.75,
      }}
    >
      <Typography
        sx={{
          fontSize: FONT_SIZE.sm,
          fontWeight: 600,
          color: "#64748B",
          lineHeight: 1.35,
        }}
      >
        {label}
      </Typography>
      <Typography
        sx={{
          fontSize: FONT_SIZE.lg,
          fontWeight: 700,
          color: valueColor,
          lineHeight: 1.25,
          fontVariantNumeric: "tabular-nums",
        }}
      >
        {value}
      </Typography>
    </Box>
  );
}

PriceTile.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.string.isRequired,
  valueColor: PropTypes.string.isRequired,
};

/**
 * Right-side drawer displaying full master catalog product details, media, pricing, and specs.
 */
export default function CatalogProductPreviewDrawer({
  open,
  product,
  shopId,
  onClose,
  onEdit,
}) {
  const [source, setSource] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const shopSlug = useSelector((state) => state.auth?.userData?.shop?.slug) || "";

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
          label: idx === 0 ? "Thumbnail" : `Sub image ${idx}`,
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
        label: "Product video",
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

  const activeGalleryItem = galleryItems[selectedImageIdx] || null;
  const galleryImageUrls = useMemo(
    () => galleryItems.filter((item) => item.type === "image").map((item) => item.src),
    [galleryItems]
  );
  const primaryShareImage =
    activeGalleryItem?.type === "image"
      ? activeGalleryItem.src
      : galleryImageUrls[0] || "";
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
  const taxModelDisplay =
    String(taxModel).toUpperCase() === "INCLUDE"
      ? "Include"
      : String(taxModel).toUpperCase() === "EXCLUDE"
      ? "Exclude"
      : taxModel;

  const processingEnabled = Boolean(
    fields.processingFeeEnabled ?? normalizedDetails?.is_processing_fee
  );
  const processingFeeName =
    fields.processingFeeName || normalizedDetails?.processing_fee_name || "Processing fee";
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
          .map((m) =>
            m === "ShippingAvailable"
              ? "Shipping available"
              : m === "PickupAvailable"
              ? "Pickup available"
              : m
          )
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

  const pricingCards = [
    {
      label: "Drop shipping price",
      value: formatMoney(wholesaleCost, currency),
      valueColor: "#0284C7",
    },
    {
      label: "Recommended selling price (market price)",
      value: suggestedRetail > 0 ? formatMoney(suggestedRetail, currency) : "—",
      valueColor: "#334155",
    },
    {
      label: "Your selling price",
      value: formatMoney(sellingPrice, currency),
      valueColor: "#0F172A",
    },
  ];

  return (
    <ReusableDrawer
      open={open}
      onClose={onClose}
      mode="view"
      width={{ xs: "100%", sm: 760, md: 900, lg: 1000 }}
      title="Product preview"
      headerBadge={
        product ? (
          <>
            {activeData.isNew && (
              <Chip
                label="New product"
                size="small"
                sx={{
                  height: 22,
                  fontSize: FONT_SIZE.sm,
                  fontWeight: 600,
                  bgcolor: "#0284C7",
                  color: "#FFFFFF",
                }}
              />
            )}
            <Chip
              label={isPublished ? "Published" : isDraft ? "Draft" : "Not added"}
              size="small"
              sx={{
                height: 22,
                fontSize: FONT_SIZE.sm,
                fontWeight: 600,
                bgcolor: isPublished
                  ? alpha("#059669", 0.12)
                  : isDraft
                  ? "#E0E7FF"
                  : "#F1F5F9",
                color: isPublished ? "#059669" : isDraft ? "#3730A3" : "#475569",
              }}
            />
          </>
        ) : undefined
      }
      subtitle={
        product ? (
          <Box
            component="span"
            sx={{ display: "inline-flex", alignItems: "center", gap: 0.75, flexWrap: "wrap" }}
          >
            <TimeIcon sx={{ fontSize: 14 }} />
            <span>{addedTimestamp}</span>
            {loadingDetails && <CircularProgress size={12} sx={{ ml: 0.5 }} />}
          </Box>
        ) : undefined
      }
      headerSx={{
        bgcolor: "#FFFFFF",
        "& .MuiTypography-h6": {
          fontSize: FONT_SIZE.lg,
          fontWeight: 700,
          lineHeight: 1.3,
        },
        "& .MuiTypography-body2": {
          fontSize: FONT_SIZE.sm,
          lineHeight: 1.4,
        },
      }}
      bodySx={{ bgcolor: "#F5F7FA", px: { xs: 2, sm: 3 }, py: 2.5 }}
      footerSx={{ py: 1.5, bgcolor: "#FFFFFF" }}
      footer={
        product ? (
          <Stack
            direction={{ xs: "column-reverse", sm: "row" }}
            justifyContent="flex-end"
            alignItems={{ xs: "stretch", sm: "center" }}
            spacing={1}
          >
            <Button
              variant="outlined"
              onClick={onClose}
              sx={{
                textTransform: "none",
                fontSize: FONT_SIZE.md,
                fontWeight: 600,
                borderColor: "#CBD5E1",
                color: "#334155",
                "&:hover": { borderColor: "#94A3B8", bgcolor: "#F8FAFC" },
              }}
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
                  fontSize: FONT_SIZE.md,
                  fontWeight: 600,
                  bgcolor: "#0284C7",
                  "&:hover": { bgcolor: "#0369A1" },
                }}
              >
                {actionLabel}
              </Button>
            )}
          </Stack>
        ) : null
      }
    >
      {product && (
        <Stack spacing={2} useFlexGap>
          {/* Top Hero Row: Media Gallery (Left) + Core Summary & Pricing (Right) */}
          <Grid container spacing={2} alignItems="stretch">
            {/* Left: Main Media Viewport + Thumbnail / Sub Images / Video Strip */}
            <Grid item xs={12} md={5} sx={{ display: "flex", minWidth: 0 }}>
              <SectionCard sx={{ width: "100%", height: "100%" }}>
                <Stack spacing={1.5}>
                  {/* Main Media Preview (Image or Video) */}
                  <Box
                    sx={{
                      position: "relative",
                      width: "100%",
                      height: { xs: 240, sm: 300 },
                      borderRadius: 2,
                      overflow: "hidden",
                      border: "1px solid #E2E8F0",
                      bgcolor: activeGalleryItem?.type === "video" ? "#0F172A" : "#FFFFFF",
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
                          <Typography sx={{ fontSize: FONT_SIZE.md, color: "#E2E8F0", fontWeight: 600 }}>
                            Product video link
                          </Typography>
                          <Button
                            size="small"
                            variant="contained"
                            href={activeGalleryItem.videoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
                            sx={{ textTransform: "none", fontSize: FONT_SIZE.md, fontWeight: 600 }}
                          >
                            Open video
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
                          height: 24,
                          fontSize: FONT_SIZE.sm,
                          fontWeight: 600,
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
                            height: 24,
                            fontSize: FONT_SIZE.sm,
                            fontWeight: 600,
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
                      <Typography sx={{ fontSize: FONT_SIZE.sm, fontWeight: 600, color: "#64748B" }}>
                        Images{videoUrl ? " & video" : ""} ({galleryItems.length})
                      </Typography>
                      {videoUrl && (
                        <Button
                          size="small"
                          href={videoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          endIcon={<OpenInNewIcon sx={{ fontSize: 13 }} />}
                          sx={{
                            textTransform: "none",
                            fontWeight: 600,
                            fontSize: FONT_SIZE.sm,
                            p: 0,
                            minWidth: "auto",
                          }}
                        >
                          Open video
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
                                  border: isSelected ? "2px solid #0284C7" : "1px solid #E2E8F0",
                                  boxShadow: isSelected ? "0 0 0 2px rgba(2, 132, 199, 0.16)" : "none",
                                  bgcolor: isVideo ? "#0F172A" : "#FFFFFF",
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
                                          width: 24,
                                          height: 24,
                                          borderRadius: "50%",
                                          bgcolor: "rgba(220, 38, 38, 0.92)",
                                          display: "flex",
                                          alignItems: "center",
                                          justifyContent: "center",
                                        }}
                                      >
                                        <PlayArrowIcon sx={{ fontSize: 15, color: "#FFFFFF" }} />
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
                                        fontSize: FONT_SIZE.sm,
                                        fontWeight: 600,
                                        lineHeight: 1.3,
                                        textAlign: "center",
                                        py: 0.15,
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
                                          bgcolor: "rgba(2, 132, 199, 0.9)",
                                          color: "#FFFFFF",
                                          fontSize: FONT_SIZE.sm,
                                          fontWeight: 600,
                                          lineHeight: 1.3,
                                          textAlign: "center",
                                          py: 0.15,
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
                      <Typography sx={{ fontSize: FONT_SIZE.md, color: "#64748B" }}>
                        No product media uploaded.
                      </Typography>
                    )}
                  </Box>
                </Stack>
              </SectionCard>
            </Grid>

            {/* Right: Title, Short Description, Pricing & Quick Snapshot */}
            <Grid item xs={12} md={7} sx={{ minWidth: 0 }}>
              <Stack spacing={2}>
                {/* Title & Short Description */}
                <SectionCard>
                  <Typography
                    sx={{
                      fontSize: FONT_SIZE.lg,
                      fontWeight: 700,
                      color: "#0F172A",
                      lineHeight: 1.35,
                      overflowWrap: "anywhere",
                    }}
                  >
                    {activeData.title || "Untitled product"}
                  </Typography>
                  <Stack direction="row" spacing={1.25} alignItems="center" sx={{ mt: 0.75, flexWrap: "wrap" }}>
                    <Typography sx={{ fontSize: FONT_SIZE.sm, color: "#64748B", fontWeight: 500 }}>
                      SKU:{" "}
                      <Box component="span" sx={{ color: "#0F172A", fontWeight: 600 }}>
                        {skuValue}
                      </Box>
                    </Typography>
                    <Typography sx={{ fontSize: FONT_SIZE.sm, color: "#94A3B8" }}>
                      •
                    </Typography>
                    <Stack direction="row" spacing={0.5} alignItems="center">
                      <StockIcon sx={{ fontSize: 15, color: Number(activeData.stock) > 0 ? "#059669" : "#DC2626" }} />
                      <Typography
                        sx={{
                          fontSize: FONT_SIZE.sm,
                          fontWeight: 600,
                          color: Number(activeData.stock) > 0 ? "#059669" : "#DC2626",
                        }}
                      >
                        {activeData.stock ?? 0} in stock
                      </Typography>
                    </Stack>
                  </Stack>
                  {activeData.shortDescription && (
                    <Typography
                      sx={{
                        fontSize: FONT_SIZE.md,
                        color: "#475569",
                        mt: 1.25,
                        lineHeight: 1.6,
                      }}
                    >
                      {activeData.shortDescription}
                    </Typography>
                  )}
                </SectionCard>

                {/* Pricing & Profit Matrix */}
                <SectionCard>
                  <Grid container spacing={1.5} alignItems="stretch">
                    {pricingCards.map((card) => (
                      <Grid item xs={12} sm={4} key={card.label}>
                        <PriceTile
                          label={card.label}
                          value={card.value}
                          valueColor={card.valueColor}
                        />
                      </Grid>
                    ))}
                  </Grid>

                  <Divider sx={{ my: 1.5, borderColor: "#E2E8F0" }} />

                  <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" gap={1}>
                    <Chip
                      icon={<TrendingUpIcon style={{ fontSize: 14 }} />}
                      label={`Estimated profit: ${formatMoney(profit, currency)} (${marginPct.toFixed(1)}%)`}
                      size="small"
                      sx={{
                        maxWidth: "100%",
                        fontWeight: 600,
                        fontSize: FONT_SIZE.sm,
                        bgcolor: profit >= 0 ? alpha("#059669", 0.1) : alpha("#DC2626", 0.1),
                        color: profit >= 0 ? "#059669" : "#DC2626",
                        border: `1px solid ${profit >= 0 ? alpha("#059669", 0.25) : alpha("#DC2626", 0.25)}`,
                      }}
                    />
                    {fields.comparePrice ? (
                      <Typography sx={{ fontSize: FONT_SIZE.sm, color: "#64748B" }}>
                        Compare-at price:{" "}
                        <Box component="span" sx={{ color: "#0F172A", fontWeight: 600 }}>
                          {formatMoney(fields.comparePrice, currency)}
                        </Box>
                      </Typography>
                    ) : null}
                  </Stack>
                </SectionCard>

                {/* Quick Snapshot */}
                <SectionCard>
                  <Grid container spacing={2}>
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
                        label="Minimum order qty"
                        value={fields.MinimumOrderQty ?? normalizedDetails?.minimum_order_qty ?? 1}
                      />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem label="Discount" value={discountDisplay} />
                    </Grid>
                    <Grid item xs={6} sm={4}>
                      <DetailItem
                        label="Free shipping"
                        value={formatYesNo(fields.freeShipping ?? normalizedDetails?.free_shipping)}
                      />
                    </Grid>
                  </Grid>
                </SectionCard>
              </Stack>
            </Grid>
          </Grid>

          {/* Social Media Sharing (Published Products Only) */}
          {isPublished && (
            <CatalogSocialShareSection
              product={activeData}
              title={activeData.title}
              shortDescription={activeData.shortDescription}
              description={activeData.description}
              formattedPrice={formatMoney(sellingPrice, currency)}
              imageUrl={primaryShareImage}
              imageUrls={galleryImageUrls}
              shopSlug={shopSlug}
            />
          )}

          {/* Bottom Full-Width & Balanced Details */}
          {sanitizedDescription && (
            <SectionCard title="Detailed description">
              <Box
                sx={{
                  fontSize: FONT_SIZE.md,
                  color: "#334155",
                  lineHeight: 1.65,
                  overflowX: "auto",
                  overflowWrap: "anywhere",
                  "& img": { maxWidth: "100%", height: "auto" },
                  "& p": { mt: 0, mb: 1 },
                  "& p:last-child": { mb: 0 },
                  "& ul, & ol": { pl: 2.5, my: 0.75 },
                  "& h1, & h2, & h3, & h4, & h5, & h6": {
                    fontSize: FONT_SIZE.md,
                    fontWeight: 700,
                    color: "#0F172A",
                    mt: 1,
                    mb: 0.75,
                  },
                }}
                dangerouslySetInnerHTML={{ __html: sanitizedDescription }}
              />
            </SectionCard>
          )}

          <Grid container spacing={2} alignItems="stretch">
            <Grid item xs={12} md={6} sx={{ display: "flex", minWidth: 0 }}>
              <SectionCard title="Category, brand & identification" sx={{ width: "100%", height: "100%" }}>
                <Grid container spacing={2}>
                  <Grid item xs={6} sm={4}>
                    <DetailItem label="Category" value={categoryName} />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <DetailItem label="Sub category" value={subCategoryName} />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <DetailItem label="Brand" value={brandName} />
                  </Grid>
                  {subSubCategoryName && (
                    <Grid item xs={6} sm={4}>
                      <DetailItem label="Sub-sub category" value={subSubCategoryName} />
                    </Grid>
                  )}
                  {subSubSubCategoryName && (
                    <Grid item xs={6} sm={4}>
                      <DetailItem label="Sub-sub-sub category" value={subSubSubCategoryName} />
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
                      label="New product badge"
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
                      label="Featured product"
                      value={formatYesNo(fields.FeatureProduct ?? normalizedDetails?.is_featured)}
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <DetailItem
                      label="Clearance sale"
                      value={formatYesNo(fields.ClearanceSale ?? normalizedDetails?.is_stock_clearance)}
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <DetailItem
                      label="Enable buy now"
                      value={formatYesNo(fields.enableBuyNow ?? normalizedDetails?.is_buy_enabled)}
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <DetailItem
                      label="Show stock"
                      value={formatYesNo(fields.showStocks ?? normalizedDetails?.is_show_stock)}
                    />
                  </Grid>
                  {searchTagsList.length > 0 && (
                    <Grid item xs={12}>
                      <Typography
                        sx={{
                          fontSize: FONT_SIZE.sm,
                          color: "#64748B",
                          fontWeight: 600,
                          display: "block",
                          mb: 0.75,
                        }}
                      >
                        Keywords / search tags
                      </Typography>
                      <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                        {searchTagsList.map((tag, idx) => (
                          <Chip
                            key={`${tag}-${idx}`}
                            label={tag}
                            size="small"
                            sx={{
                              height: 24,
                              fontSize: FONT_SIZE.sm,
                              bgcolor: "#F8FAFC",
                              color: "#334155",
                              border: "1px solid #E2E8F0",
                            }}
                          />
                        ))}
                      </Stack>
                    </Grid>
                  )}
                </Grid>
              </SectionCard>
            </Grid>

            <Grid item xs={12} md={6} sx={{ display: "flex", minWidth: 0 }}>
              <SectionCard title="Discounts, tax, inventory & shipping" sx={{ width: "100%", height: "100%" }}>
                <Grid container spacing={2}>
                  <Grid item xs={6} sm={4}>
                    <DetailItem label="Product currency" value={fields.price_currency || "Shop currency (LKR)"} />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <DetailItem label="Discount" value={discountDisplay} />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <DetailItem label="Tax" value={`${taxPct || 0}% (${taxModelDisplay})`} />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <DetailItem
                      label="Current stock qty"
                      value={normalizedDetails?.current_stock ?? activeData.stock ?? 0}
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <DetailItem
                      label="Minimum order qty"
                      value={fields.MinimumOrderQty ?? normalizedDetails?.minimum_order_qty ?? 1}
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <DetailItem
                      label="Processing fee"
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
                    <DetailItem label="Shipping method" value={shippingMethodLabel} />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <DetailItem
                      label="Free shipping"
                      value={formatYesNo(fields.freeShipping ?? normalizedDetails?.free_shipping)}
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <DetailItem
                      label="Shipping cost"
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
                      label="Shipping days"
                      value={
                        fields.ShippingDays || normalizedDetails?.shipping_days
                          ? `${fields.ShippingDays || normalizedDetails?.shipping_days} day(s)`
                          : "—"
                      }
                    />
                  </Grid>
                  <Grid item xs={6} sm={4}>
                    <DetailItem
                      label="Multiply shipping w/ qty"
                      value={formatYesNo(fields.shippingCostMultiply ?? normalizedDetails?.is_multiply_qty)}
                    />
                  </Grid>
                </Grid>
              </SectionCard>
            </Grid>
          </Grid>

          {(variations.length > 0 || specifications.length > 0) && (
            <Grid container spacing={2} alignItems="stretch">
              {variations.length > 0 && (
                <Grid item xs={12} md={specifications.length > 0 ? 6 : 12} sx={{ display: "flex", minWidth: 0 }}>
                  <SectionCard title={`Product variations (${variations.length})`} sx={{ width: "100%", height: "100%" }}>
                    <TableContainer
                      component={Paper}
                      variant="outlined"
                      sx={{ bgcolor: "#FFFFFF", borderColor: "#E2E8F0", borderRadius: 2 }}
                    >
                      <Table size="small" sx={{ minWidth: { xs: 420, sm: "auto" } }}>
                        <TableHead sx={{ bgcolor: "#F8FAFC" }}>
                          <TableRow>
                            <TableCell sx={TABLE_HEAD_CELL_SX}>Variation</TableCell>
                            <TableCell sx={TABLE_HEAD_CELL_SX}>SKU</TableCell>
                            <TableCell align="right" sx={TABLE_HEAD_CELL_SX}>Stock</TableCell>
                            <TableCell align="right" sx={TABLE_HEAD_CELL_SX}>Price</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {variations.map((v, idx) => (
                            <TableRow
                              key={`${v.variation}-${idx}`}
                              sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                            >
                              <TableCell sx={TABLE_BODY_CELL_SX}>{v.variation || "—"}</TableCell>
                              <TableCell sx={{ ...TABLE_BODY_CELL_SX, color: "#64748B" }}>{v.sku || "—"}</TableCell>
                              <TableCell align="right" sx={TABLE_BODY_CELL_SX}>{v.stock ?? "—"}</TableCell>
                              <TableCell align="right" sx={TABLE_BODY_CELL_SX}>
                                {hasValue(v.price) ? formatMoney(v.price, currency) : "—"}
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </SectionCard>
                </Grid>
              )}

              {specifications.length > 0 && (
                <Grid item xs={12} md={variations.length > 0 ? 6 : 12} sx={{ display: "flex", minWidth: 0 }}>
                  <SectionCard title="Product specifications" sx={{ width: "100%", height: "100%" }}>
                    <TableContainer
                      component={Paper}
                      variant="outlined"
                      sx={{ bgcolor: "#FFFFFF", borderColor: "#E2E8F0", borderRadius: 2 }}
                    >
                      <Table size="small">
                        <TableHead sx={{ bgcolor: "#F8FAFC" }}>
                          <TableRow>
                            <TableCell sx={TABLE_HEAD_CELL_SX}>Specification</TableCell>
                            <TableCell sx={TABLE_HEAD_CELL_SX}>Details</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {specifications.map((spec, idx) => (
                            <TableRow
                              key={`${spec.name}-${idx}`}
                              sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                            >
                              <TableCell sx={{ ...TABLE_BODY_CELL_SX, fontWeight: 600 }}>{spec.name || "—"}</TableCell>
                              <TableCell sx={TABLE_BODY_CELL_SX}>{spec.value || "—"}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </TableContainer>
                  </SectionCard>
                </Grid>
              )}
            </Grid>
          )}
        </Stack>
      )}
    </ReusableDrawer>
  );
}

CatalogProductPreviewDrawer.propTypes = {
  open: PropTypes.bool.isRequired,
  product: PropTypes.object,
  shopId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onClose: PropTypes.func.isRequired,
  onEdit: PropTypes.func,
};
