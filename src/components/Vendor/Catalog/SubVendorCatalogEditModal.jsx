import { useState, useEffect, useMemo, useRef } from "react";
import PropTypes from "prop-types";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import * as yup from "yup";
import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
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
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  LockOutlined as LockIcon,
  EditOutlined as EditOutlinedIcon,
  InfoOutlined as InfoOutlinedIcon,
  TrendingUp as TrendingUpIcon,
  OpenInNew as OpenInNewIcon,
} from "@mui/icons-material";
import WholesaleCatalogService from "../../../service/WholesaleCatalogService";
import ImageService from "../../../service/ImageService";
import { combinedProductSchema } from "../../../schema/AddProduct/combinedProductSchema";
import {
  catalogListingChanges,
  catalogProductDetails,
} from "../../../pages/Vendor/AddNewProduct/catalogProductDetails";
import MTextField from "../../MarketTextField/MTextField";
import MDescription from "../../MarketDescription/MDescription";
import ReusableDrawer from "../../Drawer/ReusableDrawer";
import CatalogProductMedia, { getYouTubeVideoId } from "./CatalogProductMedia";
import {
  CATALOG_LISTING_STATUS,
  getCatalogListingStatus,
} from "../../../utils/catalogDateSections";
import { showAlterToast } from "../../../utils/swalHelper";

const listingEditSchema = combinedProductSchema
  .pick(["productName", "shortDescription", "description", "unitPrice"])
  .shape({
    videoUrl: yup
      .string()
      .nullable()
      .optional()
      .test(
        "valid-youtube-url",
        "Please enter a valid YouTube video URL",
        (value) => !value || !value.trim() || Boolean(getYouTubeVideoId(value))
      ),
  });
const priceOnlySchema = combinedProductSchema.pick(["unitPrice"]);

function formatMoney(amount, currency = "LKR") {
  const num = Number(amount);
  if (amount === null || amount === undefined || amount === "" || Number.isNaN(num)) {
    return "—";
  }
  const code = currency || "LKR";
  return `${code} ${num.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function hasAssignedPrice(value) {
  return value !== null && value !== undefined && value !== "";
}

function sanitizeDecimalInput(raw) {
  const cleaned = String(raw ?? "").replace(/[^\d.]/g, "");
  const dotIndex = cleaned.indexOf(".");
  if (dotIndex === -1) return cleaned;
  const integerPart = cleaned.slice(0, dotIndex);
  const decimalPart = cleaned.slice(dotIndex + 1).replace(/\./g, "");
  return `${integerPart}.${decimalPart}`;
}

function formatYesNo(val) {
  if (val === true || val === "Y" || val === 1 || val === "1") return "Yes";
  if (val === false || val === "N" || val === 0 || val === "0") return "No";
  return "—";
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
        {value !== null && value !== undefined && value !== "" ? value : "—"}
      </Typography>
    </Box>
  );
}

DetailItem.propTypes = {
  label: PropTypes.string.isRequired,
  value: PropTypes.node,
};

function DetailGroup({ title, children }) {
  return (
    <Paper variant="outlined" sx={CARD_SX}>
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
      {children}
    </Paper>
  );
}

DetailGroup.propTypes = {
  title: PropTypes.string.isRequired,
  children: PropTypes.node.isRequired,
};

export default function SubVendorCatalogEditModal({
  open,
  product,
  shopId,
  onClose,
  onSaved,
}) {
  const [source, setSource] = useState(null);
  const [productDetails, setProductDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [savingAction, setSavingAction] = useState(null);
  const saving = Boolean(savingAction);

  const [moreEditOpen, setMoreEditOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [sellingPriceEditable, setSellingPriceEditable] = useState(false);

  const methods = useForm({
    defaultValues: {
      productName: "",
      shortDescription: "",
      description: "",
      unitPrice: "",
      thumbnail: "",
      productImages: [],
      videoUrl: "",
    },
    mode: "onChange",
  });

  const {
    control,
    reset,
    setError,
    clearErrors,
    setValue,
    getValues,
    formState: { dirtyFields },
  } = methods;

  const dirtyFieldsRef = useRef(dirtyFields);
  dirtyFieldsRef.current = dirtyFields;

  const initialMoreRef = useRef({
    productName: "",
    shortDescription: "",
    description: "",
    thumbnail: "",
    productImages: [],
    videoUrl: "",
  });

  const watchedUnitPrice = useWatch({ control, name: "unitPrice" });

  // Reset modal state & load full product details whenever opened for a product
  useEffect(() => {
    if (!open || !product) return;

    setMoreEditOpen(false);
    setDetailsOpen(false);
    setSellingPriceEditable(false);
    setSubmitError("");
    setLoadError("");
    setSource(null);
    setProductDetails(null);

    const initialSellingPrice = hasAssignedPrice(product.sellingPrice)
      ? String(product.sellingPrice)
      : "";
    const initialImages = Array.isArray(product.images) ? product.images : [];
    const initialThumb = ImageService.extractImageName(initialImages[0] || "");
    const initialGallery = initialImages
      .slice(1)
      .map((img) => ImageService.extractImageName(img))
      .filter(Boolean);
    const initialVideo =
      product.videoUrl ||
      product.video_url ||
      product.youtube_link ||
      (Array.isArray(product.videos) && product.videos[0]) ||
      "";

    const baselineMore = {
      productName: product.title || "",
      shortDescription: product.shortDescription || "",
      description: product.description || "",
      thumbnail: initialThumb,
      productImages: initialGallery,
      videoUrl: initialVideo,
    };
    initialMoreRef.current = baselineMore;

    reset({
      ...baselineMore,
      unitPrice: initialSellingPrice,
    });

    if (!shopId || !product.id) return;

    let active = true;
    setLoadingDetails(true);
    WholesaleCatalogService.getVendorCatalogProductById(shopId, product.id)
      .then((res) => {
        if (!active) return;
        const data = res?.data;
        if (!data) return;

        const safeData = {
          ...data,
          variants: Array.isArray(data.variants) ? data.variants : [],
          images: Array.isArray(data.images) ? data.images : [],
        };
        const adapted = catalogProductDetails(safeData);
        setSource(safeData);
        setProductDetails(adapted);

        const currentDirty = dirtyFieldsRef.current;
        const serverPrice = hasAssignedPrice(safeData.sellingPrice)
          ? String(safeData.sellingPrice)
          : "";

        const fetchedMore = {
          productName: adapted.name || "",
          shortDescription: adapted.short_description || "",
          description: adapted.description || "",
          thumbnail: adapted.thumbnail || "",
          productImages: (adapted.image || [])
            .map((img) => img.name)
            .filter(Boolean),
          videoUrl: adapted.video_url || "",
        };
        initialMoreRef.current = fetchedMore;

        reset({
          productName: currentDirty.productName
            ? getValues("productName")
            : fetchedMore.productName,
          shortDescription: currentDirty.shortDescription
            ? getValues("shortDescription")
            : fetchedMore.shortDescription,
          description: currentDirty.description
            ? getValues("description")
            : fetchedMore.description,
          unitPrice: currentDirty.unitPrice
            ? getValues("unitPrice")
            : serverPrice,
          thumbnail: currentDirty.thumbnail
            ? getValues("thumbnail")
            : fetchedMore.thumbnail,
          productImages: currentDirty.productImages
            ? getValues("productImages")
            : fetchedMore.productImages,
          videoUrl: currentDirty.videoUrl
            ? getValues("videoUrl")
            : fetchedMore.videoUrl,
        });
      })
      .catch((err) => {
        if (!active) return;
        console.error("Failed to load full catalog product details:", err);
        setLoadError(
          err?.response?.data?.message ||
            "Could not load full product details. You can still update your selling price."
        );
      })
      .finally(() => {
        if (active) setLoadingDetails(false);
      });

    return () => {
      active = false;
    };
  }, [open, product, shopId, reset, getValues]);

  const activeData = source || product || {};
  const fields = activeData.details || {};
  const currency = fields.price_currency || "LKR";
  const wholesaleCostRaw = Number(activeData.wholesale);
  const wholesaleCost = Number.isFinite(wholesaleCostRaw) ? wholesaleCostRaw : 0;
  const suggestedRetailRaw = Number(
    activeData.suggestedRetail ?? activeData.retail ?? 0
  );
  const suggestedRetail = Number.isFinite(suggestedRetailRaw)
    ? suggestedRetailRaw
    : 0;
  const listingStatus = getCatalogListingStatus(activeData);
  const isPublished = listingStatus === CATALOG_LISTING_STATUS.PUBLISHED;
  const isDraft = listingStatus === CATALOG_LISTING_STATUS.DRAFT;
  const isNotAdded = listingStatus === CATALOG_LISTING_STATUS.NOT_ADDED;

  const previewImage = useMemo(() => {
    const raw =
      (Array.isArray(activeData.images) && activeData.images[0]) ||
      product?.images?.[0] ||
      "";
    return (
      ImageService.getImage({ name: raw, type: "brand" }) ||
      "https://placehold.co/80x80?text=Product"
    );
  }, [activeData.images, product?.images]);

  const normalizedUnitPrice = String(watchedUnitPrice ?? "")
    .replaceAll(",", "")
    .trim();
  const parsedSellingPrice = Number(normalizedUnitPrice);
  const hasValidNumericPrice =
    normalizedUnitPrice !== "" && Number.isFinite(parsedSellingPrice);
  const estimatedProfit = hasValidNumericPrice
    ? parsedSellingPrice - wholesaleCost
    : null;
  const estimatedMargin =
    hasValidNumericPrice && parsedSellingPrice > 0 && estimatedProfit !== null
      ? (estimatedProfit / parsedSellingPrice) * 100
      : null;
  const hasValidNumericMargin =
    estimatedMargin !== null && Number.isFinite(estimatedMargin);

  const moreFieldsDirty = Boolean(
    dirtyFields.productName ||
      dirtyFields.shortDescription ||
      dirtyFields.description ||
      dirtyFields.thumbnail ||
      dirtyFields.productImages ||
      dirtyFields.videoUrl
  );

  const handleClose = () => {
    if (saving) return;
    reset();
    setSellingPriceEditable(false);
    setSubmitError("");
    onClose();
  };

  const handleSave = async (mode = "save") => {
    if (!product?.id || !shopId || saving) return;
    setSubmitError("");
    clearErrors();

    const values = getValues();
    const baseline = initialMoreRef.current;
    const moreOptionsChanged = Boolean(
      moreFieldsDirty ||
        values.productName !== baseline.productName ||
        values.shortDescription !== baseline.shortDescription ||
        values.description !== baseline.description ||
        values.thumbnail !== baseline.thumbnail ||
        (values.videoUrl || "") !== (baseline.videoUrl || "") ||
        JSON.stringify(values.productImages || []) !==
          JSON.stringify(baseline.productImages || [])
    );
    const shouldValidateMoreOptions = moreEditOpen || moreOptionsChanged;
    const schema = shouldValidateMoreOptions ? listingEditSchema : priceOnlySchema;

    try {
      await schema.validate(values, { abortEarly: false });
    } catch (validationError) {
      if (validationError instanceof yup.ValidationError) {
        let hasHiddenMoreOptionError = false;
        validationError.inner.forEach((err) => {
          if (err.path) {
            setError(err.path, { type: "manual", message: err.message });
            if (
              ["productName", "shortDescription", "description", "videoUrl"].includes(
                err.path
              )
            ) {
              hasHiddenMoreOptionError = true;
            }
          }
        });
        if (hasHiddenMoreOptionError && !moreEditOpen) {
          setMoreEditOpen(true);
        }
        return;
      }
    }

    const normalizedPrice = Number(
      String(values.unitPrice).replaceAll(",", "")
    );
    const basePayload = moreOptionsChanged
      ? {
          ...catalogListingChanges({
            ...values,
            thumbnail:
              ImageService.extractImageName(values.thumbnail) || values.thumbnail,
            productImages: (values.productImages || [])
              .map((img) => ImageService.extractImageName(img) || img)
              .filter(Boolean),
          }),
          sellingPrice: normalizedPrice,
        }
      : { sellingPrice: normalizedPrice };

    const payload =
      mode === "publish"
        ? { ...basePayload, published: true }
        : mode === "draft"
        ? { ...basePayload, published: false }
        : basePayload;

    setSavingAction(mode);
    try {
      const res = await WholesaleCatalogService.updateShopListing(
        shopId,
        product.id,
        payload
      );
      if (res?.status && res.status >= 400) {
        throw new Error(res?.message || "Failed to update listing.");
      }

      const successMessage =
        mode === "publish"
          ? "Product saved and published to your store."
          : mode === "draft"
          ? "Product saved as draft."
          : moreOptionsChanged
          ? "Store listing data saved successfully."
          : "Selling price saved successfully.";

      showAlterToast({
        icon: "success",
        title: successMessage,
      });

      if (onSaved) {
        await onSaved();
      }
      reset();
      onClose();
    } catch (err) {
      console.error("Failed to save sub-vendor catalog listing:", err);
      const errMsg =
        err?.response?.data?.message ||
        err?.message ||
        "Could not save changes. Please verify your inputs and try again.";
      setSubmitError(errMsg);
    } finally {
      setSavingAction(null);
    }
  };

  // Derived read-only fixed details for "View product details"
  const categoryName =
    fields.category?.label ||
    productDetails?.category?.name ||
    activeData.categoryName ||
    (typeof activeData.category === "object"
      ? activeData.category?.name
      : activeData.category) ||
    "—";
  const subCategoryName =
    fields.subCategory?.label || productDetails?.sub_category?.name || "—";
  const subSubCategoryName =
    fields.subSubCategory?.label ||
    productDetails?.sub_sub_category?.name ||
    "";
  const subSubSubCategoryName =
    fields.subSubSubCategory?.label ||
    productDetails?.sub_sub_sub_category?.name ||
    "";
  const brandName =
    fields.brand?.label ||
    productDetails?.brand?.name ||
    (typeof activeData.brand === "object"
      ? activeData.brand?.name
      : activeData.brand) ||
    "—";
  const productStatusLabel =
    Number(fields.status ?? productDetails?.status ?? 1) === 1
      ? "Active"
      : "Inactive";
  const searchTagsList = Array.isArray(fields.searchtags)
    ? fields.searchtags.filter(Boolean)
    : typeof productDetails?.search_tag === "string" &&
      productDetails.search_tag.trim()
    ? productDetails.search_tag
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean)
    : [];

  const shippingMethods = Array.isArray(fields.ShippingMethod)
    ? fields.ShippingMethod
    : [
        ...(productDetails?.is_shipping_available ? ["ShippingAvailable"] : []),
        ...(productDetails?.is_pickup_available ? ["PickupAvailable"] : []),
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

  const discountType =
    fields.DiscountType ?? productDetails?.discount_type ?? "NONE";
  const discountAmount =
    fields.DiscountAmount ?? productDetails?.discount ?? "";
  const discountDisplay =
    discountType === "NONE" || !discountAmount
      ? "None"
      : discountType === "PERCENT"
      ? `${discountAmount}%`
      : formatMoney(discountAmount, currency);

  const taxPct = fields.TaxAmount ?? productDetails?.tax ?? 0;
  const taxModel =
    (fields.TaxCalculation ?? productDetails?.tax_model ?? "INCLUDE") ===
    "EXCLUDE"
      ? "Exclude tax"
      : "Include tax";

  const processingEnabled = Boolean(
    fields.processingFeeEnabled ?? productDetails?.is_processing_fee
  );
  const processingFeeName =
    fields.processingFeeName ||
    productDetails?.processing_fee_name ||
    "Processing fee";
  const processingFeeVal =
    fields.processingFee ?? productDetails?.processing_fee;

  const variations =
    productDetails?.combination?.length > 0
      ? productDetails.combination
      : Array.isArray(activeData.variants)
      ? activeData.variants.map((v) => ({
          variation: v.name,
          stock: v.stock,
          sku: v.sku || "",
          price: v.price ?? "",
        }))
      : [];

  const specifications =
    productDetails?.specifications?.length > 0
      ? productDetails.specifications
      : Array.isArray(fields.specifications)
      ? fields.specifications.map((s) => ({
          name: s.specification || s.name || "",
          value: s.details || s.value || "",
        }))
      : [];

  const videoUrl =
    productDetails?.video_url || fields.link || fields.youtubeLink || "";

  return (
    <ReusableDrawer
      open={open}
      onClose={handleClose}
      mode="edit"
      busy={saving}
      width={{ xs: "100%", sm: 760, md: 900, lg: 1000 }}
      title={activeData.title || "Edit product"}
      headerBadge={
        product ? (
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
        ) : undefined
      }
      subtitle={
        product && (activeData.sku || loadingDetails) ? (
          <Box
            component="span"
            sx={{ display: "inline-flex", alignItems: "center", gap: 0.75, flexWrap: "wrap" }}
          >
            {activeData.sku && <span>SKU: {activeData.sku}</span>}
            {loadingDetails && <CircularProgress size={12} />}
          </Box>
        ) : undefined
      }
      headerActions={
        product ? (
          <Box
            component="img"
            src={previewImage}
            alt={activeData.title || "Product"}
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = "https://placehold.co/80x80?text=Product";
            }}
            sx={{
              width: 44,
              height: 44,
              flexShrink: 0,
              borderRadius: 1.5,
              objectFit: "cover",
              border: "1px solid #E2E8F0",
              bgcolor: "#FFFFFF",
            }}
          />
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
            justifyContent="space-between"
            alignItems={{ xs: "stretch", sm: "center" }}
            spacing={1}
          >
            <Button
              variant="outlined"
              onClick={handleClose}
              disabled={saving}
              sx={{
                textTransform: "none",
                fontSize: FONT_SIZE.md,
                fontWeight: 600,
                borderColor: "#CBD5E1",
                color: "#334155",
                "&:hover": { borderColor: "#94A3B8", bgcolor: "#F8FAFC" },
              }}
            >
              Cancel
            </Button>

            <Stack
              direction={{ xs: "column-reverse", sm: "row" }}
              spacing={1}
              useFlexGap
              sx={{ width: { xs: "100%", sm: "auto" } }}
            >
              {(isNotAdded || isPublished) && (
                <Button
                  variant="outlined"
                  onClick={() => handleSave("draft")}
                  disabled={saving}
                  startIcon={
                    savingAction === "draft" ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : null
                  }
                  sx={{
                    textTransform: "none",
                    fontSize: FONT_SIZE.md,
                    fontWeight: 600,
                    borderColor: isPublished ? "#6366F1" : "#CBD5E1",
                    color: isPublished ? "#4338CA" : "#334155",
                    px: 2.25,
                    "&:hover": {
                      borderColor: isPublished ? "#4F46E5" : "#94A3B8",
                      bgcolor: isPublished ? "#EEF2FF" : "#F8FAFC",
                    },
                  }}
                >
                  {savingAction === "draft" ? "Saving Draft..." : "Save as Draft"}
                </Button>
              )}

              {(isDraft || isPublished) && (
                <Button
                  variant={isPublished ? "contained" : "outlined"}
                  onClick={() => handleSave("save")}
                  disabled={saving}
                  startIcon={
                    savingAction === "save" ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : null
                  }
                  sx={
                    isPublished
                      ? {
                          textTransform: "none",
                          fontSize: FONT_SIZE.md,
                          fontWeight: 600,
                          bgcolor: "#0284C7",
                          px: 2.5,
                          "&:hover": { bgcolor: "#0369A1" },
                        }
                      : {
                          textTransform: "none",
                          fontSize: FONT_SIZE.md,
                          fontWeight: 600,
                          borderColor: "#0284C7",
                          color: "#0284C7",
                          px: 2.5,
                          "&:hover": { borderColor: "#0369A1", bgcolor: "#F0F9FF" },
                        }
                  }
                >
                  {savingAction === "save" ? "Saving..." : "Save Changes"}
                </Button>
              )}

              {(isNotAdded || isDraft) && (
                <Button
                  variant="contained"
                  onClick={() => handleSave("publish")}
                  disabled={saving}
                  startIcon={
                    savingAction === "publish" ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : null
                  }
                  sx={{
                    textTransform: "none",
                    fontSize: FONT_SIZE.md,
                    fontWeight: 600,
                    bgcolor: "#059669",
                    px: 2.5,
                    "&:hover": { bgcolor: "#047857" },
                  }}
                >
                  {savingAction === "publish" ? "Publishing..." : "Publish Product"}
                </Button>
              )}
            </Stack>
          </Stack>
        ) : null
      }
    >
      {product && (
        <FormProvider {...methods}>
          <Stack spacing={2}>
            {submitError && (
              <Alert severity="error" onClose={() => setSubmitError("")}>
                {submitError}
              </Alert>
            )}

            {loadError && (
              <Alert severity="warning">{loadError}</Alert>
            )}

            {/* 1. Pricing First */}
            <Paper
              variant="outlined"
              sx={{
                ...CARD_SX,
                overflow: "hidden",
              }}
            >
              <Stack spacing={2.25}>
                {/* Read-only Drop Shipping Price & Recommended Selling Price */}
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      sm: "minmax(0, 1.1fr) minmax(0, 0.9fr)",
                    },
                    gap: 1.5,
                  }}
                >
                  <Box
                    sx={{
                      p: { xs: 1.75, sm: 2 },
                      borderRadius: 2,
                      bgcolor: "#F8FAFC",
                      border: "1px solid #E2E8F0",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: 0.75,
                      minWidth: 0,
                    }}
                  >
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <LockIcon sx={{ fontSize: 14, color: "#64748B", flexShrink: 0 }} />
                      <Typography
                        sx={{
                          fontSize: FONT_SIZE.sm,
                          fontWeight: 600,
                          color: "#475569",
                          lineHeight: 1.35,
                        }}
                      >
                        Drop shipping price
                      </Typography>
                    </Stack>
                    <Typography
                      sx={{
                        fontSize: { xs: "1.125rem", sm: "1.25rem" },
                        fontWeight: 700,
                        color: "#0284C7",
                        lineHeight: 1.25,
                        fontVariantNumeric: "tabular-nums",
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {formatMoney(wholesaleCost, currency)}
                    </Typography>
                    <Typography sx={{ fontSize: FONT_SIZE.sm, color: "#64748B" }}>
                      Main vendor cost (read-only)
                    </Typography>
                  </Box>

                  <Box
                    sx={{
                      p: { xs: 1.75, sm: 2 },
                      borderRadius: 2,
                      bgcolor: "#F8FAFC",
                      border: "1px solid #E2E8F0",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                      gap: 0.75,
                      minWidth: 0,
                    }}
                  >
                    <Stack direction="row" spacing={0.75} alignItems="center">
                      <LockIcon sx={{ fontSize: 14, color: "#64748B", flexShrink: 0 }} />
                      <Typography
                        sx={{
                          fontSize: FONT_SIZE.sm,
                          fontWeight: 600,
                          color: "#475569",
                          lineHeight: 1.35,
                        }}
                      >
                        Recommended selling price (market price)
                      </Typography>
                    </Stack>
                    <Typography
                      sx={{
                        fontSize: { xs: "1.125rem", sm: "1.25rem" },
                        fontWeight: 700,
                        color: "#0F172A",
                        lineHeight: 1.25,
                        fontVariantNumeric: "tabular-nums",
                        letterSpacing: "-0.01em",
                      }}
                    >
                      {suggestedRetail > 0 ? formatMoney(suggestedRetail, currency) : "—"}
                    </Typography>
                    <Typography sx={{ fontSize: FONT_SIZE.sm, color: "#64748B" }}>
                      Market reference price (read-only)
                    </Typography>
                  </Box>
                </Box>

                <Divider sx={{ borderColor: "#E2E8F0" }} />

                {/* Editable Your Selling Price + Profit Summary */}
                <Box
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && sellingPriceEditable) {
                      e.preventDefault();
                      handleSave(isNotAdded ? "draft" : "save");
                    }
                  }}
                  sx={{
                    display: "grid",
                    gridTemplateColumns: {
                      xs: "1fr",
                      sm: "minmax(0, 1.1fr) minmax(0, 0.9fr)",
                    },
                    gap: 1.5,
                    alignItems: "stretch",
                  }}
                >
                  {/* Left: Selling Price Input & Toggle */}
                  <Box
                    sx={{
                      minWidth: 0,
                      width: "100%",
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "space-between",
                    }}
                  >
                    <Box>
                      <Typography
                        variant="subtitle2"
                        fontWeight={600}
                        color="#0F172A"
                        sx={{ fontSize: FONT_SIZE.md, mb: 1 }}
                      >
                        Your selling price{" "}
                        <Typography component="span" color="error">
                          *
                        </Typography>
                      </Typography>

                      <Box
                        onKeyDown={(e) => {
                          if (!sellingPriceEditable) return;
                          if (e.ctrlKey || e.metaKey || e.altKey) return;
                          const allowedKeys = [
                            "Backspace",
                            "Delete",
                            "Tab",
                            "Enter",
                            "Escape",
                            "ArrowLeft",
                            "ArrowRight",
                            "ArrowUp",
                            "ArrowDown",
                            "Home",
                            "End",
                          ];
                          if (allowedKeys.includes(e.key)) return;
                          if (e.key === ".") {
                            if (String(e.target?.value ?? "").includes(".")) {
                              e.preventDefault();
                            }
                            return;
                          }
                          if (!/^\d$/.test(e.key)) {
                            e.preventDefault();
                          }
                        }}
                        sx={{
                          "& .MuiTextField-root .MuiOutlinedInput-root, & .MuiTextField-root .MuiOutlinedInput-root.Mui-disabled": {
                            height: "44px",
                            minHeight: "44px",
                            fontSize: "1.1rem",
                            borderRadius: 1.5,
                            bgcolor: sellingPriceEditable ? "#FFFFFF" : "#F8FAFC",
                            transition: "background-color 0.15s ease, box-shadow 0.15s ease",
                            "& .MuiOutlinedInput-notchedOutline": {
                              borderColor: sellingPriceEditable
                                ? "#CBD5E1"
                                : "#E2E8F0",
                            },
                            "&:hover .MuiOutlinedInput-notchedOutline": {
                              borderColor: sellingPriceEditable
                                ? "#0284C7"
                                : "#E2E8F0",
                            },
                            "&.Mui-focused": {
                              boxShadow: sellingPriceEditable
                                ? `0 0 0 3px ${alpha("#0284C7", 0.12)}`
                                : "none",
                            },
                            "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                              borderColor: "#0284C7",
                              borderWidth: "1.5px",
                            },
                          },
                          "& .MuiTextField-root .MuiInputBase-input, & .MuiTextField-root .MuiInputBase-input.Mui-disabled": {
                            height: "44px",
                            boxSizing: "border-box",
                            py: 0,
                            fontSize: "1.1rem",
                            lineHeight: 1.4,
                            fontWeight: 600,
                            fontVariantNumeric: "tabular-nums",
                            color: sellingPriceEditable ? "#0F172A" : "#64748B",
                            WebkitTextFillColor: sellingPriceEditable
                              ? "#0F172A"
                              : "#64748B",
                          },
                        }}
                      >
                        <MTextField
                          control={control}
                          name="unitPrice"
                          placeholder="Enter your selling price"
                          disabled={!sellingPriceEditable}
                          onChange={(e) => {
                            const sanitized = sanitizeDecimalInput(e.target.value);
                            if (sanitized !== e.target.value) {
                              setValue("unitPrice", sanitized, {
                                shouldDirty: true,
                                shouldValidate: true,
                              });
                            }
                          }}
                          InputProps={{
                            inputProps: {
                              inputMode: "decimal",
                            },
                            startAdornment: (
                              <InputAdornment position="start">
                                <Typography
                                  sx={{
                                    fontSize: FONT_SIZE.md,
                                    fontWeight: 700,
                                    color: sellingPriceEditable
                                      ? "#334155"
                                      : "#94A3B8",
                                    letterSpacing: "0.02em",
                                  }}
                                >
                                  {currency || "LKR"}
                                </Typography>
                              </InputAdornment>
                            ),
                            endAdornment: (
                              <InputAdornment
                                position="end"
                                sx={{ pointerEvents: "auto" }}
                              >
                                <Tooltip
                                  title={
                                    sellingPriceEditable
                                      ? "Editing enabled"
                                      : "Edit selling price"
                                  }
                                >
                                  <IconButton
                                    size="small"
                                    edge="end"
                                    aria-label="Edit selling price"
                                    aria-pressed={sellingPriceEditable}
                                    onClick={() =>
                                      setSellingPriceEditable(true)
                                    }
                                    sx={{
                                      width: 35,
                                      height: 35,
                                      borderRadius: 1,
                                      pointerEvents: "auto",
                                      color: sellingPriceEditable
                                        ? "#0284C7"
                                        : "#475569",
                                      bgcolor: sellingPriceEditable
                                        ? alpha("#0284C7", 0.1)
                                        : "transparent",
                                      "&:hover": {
                                        bgcolor: alpha("#0284C7", 0.12),
                                        color: "#0284C7",
                                      },
                                    }}
                                  >
                                    <EditOutlinedIcon sx={{ fontSize: 20 }} />
                                  </IconButton>
                                </Tooltip>
                              </InputAdornment>
                            ),
                          }}
                        />
                      </Box>
                    </Box>

                    <Typography
                      sx={{
                        fontSize: FONT_SIZE.sm,
                        color: "#64748B",
                        mt: 1,
                      }}
                    >
                      {hasAssignedPrice(activeData.sellingPrice)
                        ? `Current store price: ${formatMoney(
                            activeData.sellingPrice,
                            currency
                          )}`
                        : "No custom selling price set yet."}
                    </Typography>
                  </Box>

                  {/* Right: Estimated Profit Summary Tile */}
                  <Box
                    sx={{
                      p: { xs: 1.75, sm: 2 },
                      borderRadius: 2,
                      bgcolor: !hasValidNumericPrice
                        ? "#F8FAFC"
                        : estimatedProfit >= 0
                        ? alpha("#059669", 0.06)
                        : alpha("#DC2626", 0.06),
                      border: `1px solid ${
                        !hasValidNumericPrice
                          ? "#E2E8F0"
                          : estimatedProfit >= 0
                          ? alpha("#059669", 0.22)
                          : alpha("#DC2626", 0.22)
                      }`,
                      display: "flex",
                      flexDirection: "column",
                      justifyContent: "center",
                      gap: 0.75,
                      minWidth: 0,
                    }}
                  >
                    <Stack
                      direction="row"
                      alignItems="center"
                      justifyContent="space-between"
                      spacing={1}
                    >
                      <Stack direction="row" spacing={0.75} alignItems="center">
                        <TrendingUpIcon
                          sx={{
                            fontSize: 16,
                            color: !hasValidNumericPrice
                              ? "#64748B"
                              : estimatedProfit >= 0
                              ? "#059669"
                              : "#DC2626",
                          }}
                        />
                        <Typography
                          sx={{
                            fontSize: FONT_SIZE.sm,
                            fontWeight: 600,
                            color: !hasValidNumericPrice
                              ? "#475569"
                              : estimatedProfit >= 0
                              ? "#047857"
                              : "#B91C1C",
                          }}
                        >
                          {!hasValidNumericPrice
                            ? "Estimated profit"
                            : estimatedProfit >= 0
                            ? "Estimated profit"
                            : "Below wholesale"}
                        </Typography>
                      </Stack>

                      {hasValidNumericMargin && (
                        <Chip
                          size="small"
                          label={`${estimatedMargin.toFixed(1)}% margin`}
                          sx={{
                            height: 22,
                            fontSize: "0.7rem",
                            fontWeight: 700,
                            bgcolor:
                              estimatedProfit >= 0
                                ? alpha("#059669", 0.14)
                                : alpha("#DC2626", 0.14),
                            color:
                              estimatedProfit >= 0 ? "#047857" : "#B91C1C",
                          }}
                        />
                      )}
                    </Stack>

                    <Typography
                      sx={{
                        fontSize: { xs: "1.125rem", sm: "1.25rem" },
                        fontWeight: 700,
                        lineHeight: 1.25,
                        fontVariantNumeric: "tabular-nums",
                        letterSpacing: "-0.01em",
                        color: !hasValidNumericPrice
                          ? "#94A3B8"
                          : estimatedProfit >= 0
                          ? "#059669"
                          : "#DC2626",
                      }}
                    >
                      {!hasValidNumericPrice
                        ? "—"
                        : estimatedProfit >= 0
                        ? `+${formatMoney(estimatedProfit, currency)}`
                        : `-${formatMoney(Math.abs(estimatedProfit), currency)}`}
                    </Typography>

                    <Typography
                      sx={{
                        fontSize: FONT_SIZE.sm,
                        color: "#64748B",
                      }}
                    >
                      {!hasValidNumericPrice
                        ? "Enter a selling price to preview your margin."
                        : estimatedProfit >= 0
                        ? "Based on drop shipping price."
                        : "Selling price is below drop shipping cost."}
                    </Typography>
                  </Box>
                </Box>
              </Stack>
            </Paper>

            {/* 2. Collapsible "More edit options" */}
            <Paper
              variant="outlined"
              sx={{
                borderRadius: 2.5,
                bgcolor: "#FFFFFF",
                borderColor: moreEditOpen ? "#0284C7" : "#E2E8F0",
                overflow: "hidden",
              }}
            >
              <Box
                role="button"
                tabIndex={0}
                aria-expanded={moreEditOpen}
                onClick={() => setMoreEditOpen((prev) => !prev)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setMoreEditOpen((prev) => !prev);
                  }
                }}
                sx={{
                  px: { xs: 2, sm: 2.25 },
                  py: 1.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1.5,
                  cursor: "pointer",
                  bgcolor: "#FFFFFF",
                  "&:hover": { bgcolor: "#F8FAFC" },
                }}
              >
                <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
                  <EditOutlinedIcon
                    sx={{ fontSize: 20, color: "#0284C7", flexShrink: 0 }}
                  />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      sx={{
                        fontSize: FONT_SIZE.md,
                        fontWeight: 700,
                        color: "#0F172A",
                        lineHeight: 1.4,
                      }}
                    >
                      More edit options
                    </Typography>
                    <Typography sx={{ fontSize: FONT_SIZE.sm, color: "#64748B", lineHeight: 1.4 }}>
                      Name, short description, description, product images, and YouTube video
                    </Typography>
                  </Box>
                </Stack>
                {moreEditOpen ? (
                  <ExpandLessIcon sx={{ color: "#475569" }} />
                ) : (
                  <ExpandMoreIcon sx={{ color: "#475569" }} />
                )}
              </Box>

              <Collapse in={moreEditOpen}>
                <Divider sx={{ borderColor: "#E2E8F0" }} />
                <Box sx={{ p: { xs: 2, sm: 2.25 } }}>
                  <Stack spacing={2}>
                    <MTextField
                      control={control}
                      name="productName"
                      label="Name"
                      placeholder="Enter Name"
                      required
                    />

                    <MTextField
                      control={control}
                      name="shortDescription"
                      label="Short description"
                      placeholder="Type here ........"
                      required
                    />

                    <Box
                      sx={{
                        width: "100%",
                        minWidth: 0,
                        "& .ql-toolbar": { flexWrap: "wrap" },
                        "& .ql-container": { overflowX: "auto" },
                      }}
                    >
                      <MDescription
                        control={control}
                        name="description"
                        label="Description"
                        placeholder="Enter Description"
                      />
                    </Box>

                    <CatalogProductMedia />
                  </Stack>
                </Box>
              </Collapse>
            </Paper>

            {/* 3. Collapsible "View product details" */}
            <Paper
              variant="outlined"
              sx={{
                borderRadius: 2.5,
                bgcolor: "#FFFFFF",
                borderColor: detailsOpen ? "#94A3B8" : "#E2E8F0",
                overflow: "hidden",
              }}
            >
              <Box
                role="button"
                tabIndex={0}
                aria-expanded={detailsOpen}
                onClick={() => setDetailsOpen((prev) => !prev)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setDetailsOpen((prev) => !prev);
                  }
                }}
                sx={{
                  px: { xs: 2, sm: 2.25 },
                  py: 1.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1.5,
                  cursor: "pointer",
                  bgcolor: "#FFFFFF",
                  "&:hover": { bgcolor: "#F8FAFC" },
                }}
              >
                <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
                  <InfoOutlinedIcon
                    sx={{ fontSize: 20, color: "#475569", flexShrink: 0 }}
                  />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      sx={{
                        fontSize: FONT_SIZE.md,
                        fontWeight: 700,
                        color: "#0F172A",
                        lineHeight: 1.4,
                      }}
                    >
                      View product details
                    </Typography>
                    <Typography sx={{ fontSize: FONT_SIZE.sm, color: "#64748B", lineHeight: 1.4 }}>
                      Fixed details set by the main vendor (read-only)
                    </Typography>
                  </Box>
                </Stack>
                {detailsOpen ? (
                  <ExpandLessIcon sx={{ color: "#475569" }} />
                ) : (
                  <ExpandMoreIcon sx={{ color: "#475569" }} />
                )}
              </Box>

              <Collapse in={detailsOpen}>
                <Divider sx={{ borderColor: "#E2E8F0" }} />
                <Box sx={{ p: { xs: 2, sm: 2.25 } }}>
                  {loadingDetails ? (
                    <Stack
                      direction="row"
                      spacing={1.5}
                      alignItems="center"
                      justifyContent="center"
                      sx={{ py: 3 }}
                    >
                      <CircularProgress size={22} />
                      <Typography sx={{ fontSize: FONT_SIZE.md, color: "#64748B" }}>
                        Loading fixed product details...
                      </Typography>
                    </Stack>
                  ) : (
                    <Stack spacing={2}>
                      {/* Group 1: Status & Storefront Flags */}
                      <DetailGroup title="Status & storefront settings">
                        <Grid container spacing={2}>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Product status"
                              value={productStatusLabel}
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Enable buy now"
                              value={formatYesNo(
                                fields.enableBuyNow ??
                                  productDetails?.is_buy_enabled
                              )}
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Show stock"
                              value={formatYesNo(
                                fields.showStocks ??
                                  productDetails?.is_show_stock
                              )}
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Enable quotation"
                              value={formatYesNo(
                                fields.enableQuotation ??
                                  productDetails?.is_quotation_enabled
                              )}
                            />
                          </Grid>
                        </Grid>
                      </DetailGroup>

                      {/* Group 2: General Setup (Category, Brand, SKU, Tags & Badges) */}
                      <DetailGroup title="Category, brand & identification">
                        <Grid container spacing={2}>
                          <Grid item xs={6} sm={4}>
                            <DetailItem label="Category" value={categoryName} />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Sub category"
                              value={subCategoryName}
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem label="Brand" value={brandName} />
                          </Grid>
                          {subSubCategoryName && (
                            <Grid item xs={6} sm={4}>
                              <DetailItem
                                label="Sub-sub category"
                                value={subSubCategoryName}
                              />
                            </Grid>
                          )}
                          {subSubSubCategoryName && (
                            <Grid item xs={6} sm={4}>
                              <DetailItem
                                label="Sub-sub-sub category"
                                value={subSubSubCategoryName}
                              />
                            </Grid>
                          )}
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Product SKU"
                              value={
                                fields.productSKU ||
                                productDetails?.sku ||
                                activeData.sku ||
                                "—"
                              }
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Unit"
                              value={fields.unit || productDetails?.unit || "—"}
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="New product badge"
                              value={
                                (fields.NewProductBadge ??
                                  productDetails?.is_new_product) === "Y"
                                  ? fields.BadgeLabel ||
                                    productDetails?.badge_label
                                    ? `Yes (${
                                        fields.BadgeLabel ||
                                        productDetails?.badge_label
                                      })`
                                    : "Yes"
                                  : "No"
                              }
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Featured product"
                              value={formatYesNo(
                                fields.FeatureProduct ??
                                  productDetails?.is_featured
                              )}
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Clearance sale"
                              value={formatYesNo(
                                fields.ClearanceSale ??
                                  productDetails?.is_stock_clearance
                              )}
                            />
                          </Grid>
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
                            {searchTagsList.length > 0 ? (
                              <Stack
                                direction="row"
                                spacing={0.75}
                                flexWrap="wrap"
                                useFlexGap
                              >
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
                            ) : (
                              <Typography sx={{ fontSize: FONT_SIZE.md, color: "#0F172A" }}>
                                —
                              </Typography>
                            )}
                          </Grid>
                        </Grid>
                      </DetailGroup>

                      {/* Group 3: Main Vendor Pricing, Discounts, Tax & Fees */}
                      <DetailGroup title="Vendor pricing, discounts & tax">
                        <Grid container spacing={2}>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Product currency"
                              value={
                                fields.price_currency || "Shop currency (LKR)"
                              }
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Drop shipping price"
                              value={formatMoney(wholesaleCost, currency)}
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Recommended selling price (market price)"
                              value={
                                suggestedRetail > 0
                                  ? formatMoney(suggestedRetail, currency)
                                  : "—"
                              }
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Compare-at price"
                              value={
                                fields.comparePrice
                                  ? formatMoney(fields.comparePrice, currency)
                                  : "—"
                              }
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Discount"
                              value={discountDisplay}
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Tax"
                              value={`${taxPct || 0}% (${taxModel})`}
                            />
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <DetailItem
                              label="Processing fee"
                              value={
                                processingEnabled
                                  ? `${processingFeeName}: ${
                                      hasAssignedPrice(processingFeeVal)
                                        ? formatMoney(processingFeeVal, currency)
                                        : "Enabled"
                                    }`
                                  : "Disabled"
                              }
                            />
                          </Grid>
                        </Grid>
                      </DetailGroup>

                      {/* Group 4: Inventory & Shipping */}
                      <DetailGroup title="Inventory & shipping">
                        <Grid container spacing={2}>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Current stock qty"
                              value={
                                productDetails?.current_stock ??
                                activeData.stock ??
                                0
                              }
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Minimum order qty"
                              value={
                                fields.MinimumOrderQty ??
                                productDetails?.minimum_order_qty ??
                                1
                              }
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Shipping method"
                              value={shippingMethodLabel}
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Free shipping"
                              value={formatYesNo(
                                fields.freeShipping ??
                                  productDetails?.free_shipping
                              )}
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Shipping cost"
                              value={
                                fields.freeShipping ||
                                productDetails?.free_shipping
                                  ? "Free (0.00)"
                                  : hasAssignedPrice(
                                      fields.ShippingCost ??
                                        productDetails?.shipping_cost
                                    )
                                  ? formatMoney(
                                      fields.ShippingCost ??
                                        productDetails?.shipping_cost,
                                      currency
                                    )
                                  : "—"
                              }
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Shipping days"
                              value={
                                fields.ShippingDays ||
                                productDetails?.shipping_days
                                  ? `${
                                      fields.ShippingDays ||
                                      productDetails?.shipping_days
                                    } day(s)`
                                  : "—"
                              }
                            />
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <DetailItem
                              label="Multiply shipping cost with qty"
                              value={formatYesNo(
                                fields.shippingCostMultiply ??
                                  productDetails?.is_multiply_qty
                              )}
                            />
                          </Grid>
                        </Grid>
                      </DetailGroup>

                      {/* Group 5: Variations, Specifications & Video */}
                      <DetailGroup title="Variations, specifications & video">
                        <Stack spacing={2}>
                          {/* Variations */}
                          <Box>
                            <Typography
                              sx={{
                                fontSize: FONT_SIZE.sm,
                                color: "#64748B",
                                fontWeight: 600,
                                display: "block",
                                mb: 0.75,
                              }}
                            >
                              Product variations
                            </Typography>
                            {variations.length > 0 ? (
                              <TableContainer
                                component={Paper}
                                variant="outlined"
                                sx={{ bgcolor: "#FFFFFF", borderColor: "#E2E8F0", borderRadius: 2 }}
                              >
                                <Table size="small" sx={{ minWidth: { xs: 420, sm: "auto" } }}>
                                  <TableHead sx={{ bgcolor: "#F8FAFC" }}>
                                    <TableRow>
                                      <TableCell sx={TABLE_HEAD_CELL_SX}>
                                        Variation
                                      </TableCell>
                                      <TableCell sx={TABLE_HEAD_CELL_SX}>
                                        SKU
                                      </TableCell>
                                      <TableCell align="right" sx={TABLE_HEAD_CELL_SX}>
                                        Stock
                                      </TableCell>
                                      <TableCell align="right" sx={TABLE_HEAD_CELL_SX}>
                                        Price
                                      </TableCell>
                                    </TableRow>
                                  </TableHead>
                                  <TableBody>
                                    {variations.map((v, idx) => (
                                      <TableRow
                                        key={`${v.variation}-${idx}`}
                                        sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                                      >
                                        <TableCell sx={TABLE_BODY_CELL_SX}>
                                          {v.variation || "—"}
                                        </TableCell>
                                        <TableCell sx={{ ...TABLE_BODY_CELL_SX, color: "#64748B" }}>
                                          {v.sku || "—"}
                                        </TableCell>
                                        <TableCell align="right" sx={TABLE_BODY_CELL_SX}>
                                          {v.stock ?? "—"}
                                        </TableCell>
                                        <TableCell align="right" sx={TABLE_BODY_CELL_SX}>
                                          {hasAssignedPrice(v.price)
                                            ? formatMoney(v.price, currency)
                                            : "—"}
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              </TableContainer>
                            ) : (
                              <Typography sx={{ fontSize: FONT_SIZE.md, color: "#64748B" }}>
                                No variations configured.
                              </Typography>
                            )}
                          </Box>

                          {/* Specifications */}
                          <Box>
                            <Typography
                              sx={{
                                fontSize: FONT_SIZE.sm,
                                color: "#64748B",
                                fontWeight: 600,
                                display: "block",
                                mb: 0.75,
                              }}
                            >
                              Product specifications
                            </Typography>
                            {specifications.length > 0 ? (
                              <TableContainer
                                component={Paper}
                                variant="outlined"
                                sx={{ bgcolor: "#FFFFFF", borderColor: "#E2E8F0", borderRadius: 2 }}
                              >
                                <Table size="small" sx={{ minWidth: { xs: 420, sm: "auto" } }}>
                                  <TableHead sx={{ bgcolor: "#F8FAFC" }}>
                                    <TableRow>
                                      <TableCell sx={TABLE_HEAD_CELL_SX}>
                                        Specification
                                      </TableCell>
                                      <TableCell sx={TABLE_HEAD_CELL_SX}>
                                        Details
                                      </TableCell>
                                    </TableRow>
                                  </TableHead>
                                  <TableBody>
                                    {specifications.map((spec, idx) => (
                                      <TableRow
                                        key={`${spec.name}-${idx}`}
                                        sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                                      >
                                        <TableCell sx={{ ...TABLE_BODY_CELL_SX, fontWeight: 600 }}>
                                          {spec.name || "—"}
                                        </TableCell>
                                        <TableCell sx={TABLE_BODY_CELL_SX}>
                                          {spec.value || "—"}
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              </TableContainer>
                            ) : (
                              <Typography sx={{ fontSize: FONT_SIZE.md, color: "#64748B" }}>
                                No specifications provided.
                              </Typography>
                            )}
                          </Box>

                          {/* Product Video */}
                          <Box>
                            <Typography
                              sx={{
                                fontSize: FONT_SIZE.sm,
                                color: "#64748B",
                                fontWeight: 600,
                                display: "block",
                                mb: 0.35,
                              }}
                            >
                              Product video
                            </Typography>
                            {videoUrl ? (
                              <Button
                                size="small"
                                href={videoUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                endIcon={<OpenInNewIcon sx={{ fontSize: 14 }} />}
                                sx={{
                                  p: 0,
                                  textTransform: "none",
                                  fontSize: FONT_SIZE.md,
                                  fontWeight: 600,
                                  justifyContent: "flex-start",
                                  maxWidth: "100%",
                                  whiteSpace: "normal",
                                  wordBreak: "break-all",
                                  textAlign: "left",
                                }}
                              >
                                {videoUrl}
                              </Button>
                            ) : (
                              <Typography sx={{ fontSize: FONT_SIZE.md, color: "#64748B" }}>
                                No product video added.
                              </Typography>
                            )}
                          </Box>
                        </Stack>
                      </DetailGroup>
                    </Stack>
                  )}
                </Box>
              </Collapse>
            </Paper>
          </Stack>
        </FormProvider>
      )}
    </ReusableDrawer>
  );
}

SubVendorCatalogEditModal.propTypes = {
  open: PropTypes.bool.isRequired,
  product: PropTypes.object,
  shopId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onClose: PropTypes.func.isRequired,
  onSaved: PropTypes.func,
};
