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
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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
  Typography,
  alpha,
  useMediaQuery,
  useTheme,
} from "@mui/material";
import {
  Close as CloseIcon,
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

function formatYesNo(val) {
  if (val === true || val === "Y" || val === 1 || val === "1") return "Yes";
  if (val === false || val === "N" || val === 0 || val === "0") return "No";
  return "—";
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
        sx={{
          color: "#0F172A",
          fontWeight: 500,
          mt: 0.25,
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
    <Paper
      variant="outlined"
      sx={{
        p: 2,
        borderRadius: 2,
        bgcolor: "#F8FAFC",
        borderColor: "#E2E8F0",
      }}
    >
      <Typography
        variant="subtitle2"
        sx={{ fontWeight: 700, color: "#0F172A", mb: 1.5 }}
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
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  const [source, setSource] = useState(null);
  const [productDetails, setProductDetails] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const [loadError, setLoadError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [savingAction, setSavingAction] = useState(null);
  const saving = Boolean(savingAction);

  const [moreEditOpen, setMoreEditOpen] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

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
  const wholesaleCost = Number(activeData.wholesale) || 0;
  const suggestedRetail = Number(
    activeData.suggestedRetail ?? activeData.retail ?? 0
  );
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

  const parsedSellingPrice = Number(
    String(watchedUnitPrice || "").replaceAll(",", "")
  );
  const hasValidNumericPrice =
    String(watchedUnitPrice || "").trim() !== "" &&
    !Number.isNaN(parsedSellingPrice);
  const estimatedProfit = hasValidNumericPrice
    ? parsedSellingPrice - wholesaleCost
    : null;
  const estimatedMargin =
    hasValidNumericPrice && parsedSellingPrice > 0
      ? (estimatedProfit / parsedSellingPrice) * 100
      : null;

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

  if (!product) return null;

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
              ? "Shipping Available"
              : m === "PickupAvailable"
              ? "Pickup Available"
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
      ? "Exclude Tax"
      : "Include Tax";

  const processingEnabled = Boolean(
    fields.processingFeeEnabled ?? productDetails?.is_processing_fee
  );
  const processingFeeName =
    fields.processingFeeName ||
    productDetails?.processing_fee_name ||
    "Processing Fee";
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
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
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
      {/* Modal Header: Product Name at the top */}
      <DialogTitle
        sx={{
          px: { xs: 2, sm: 3 },
          py: 2,
          bgcolor: "#FFFFFF",
          borderBottom: "1px solid #E2E8F0",
        }}
      >
        <Stack
          direction="row"
          spacing={1.5}
          alignItems="center"
          justifyContent="space-between"
        >
          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
            sx={{ minWidth: 0, flex: 1 }}
          >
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
                bgcolor: "#F8FAFC",
              }}
            />
            <Box sx={{ minWidth: 0, flex: 1 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 700,
                  color: "#0F172A",
                  fontSize: { xs: "1rem", sm: "1.1rem" },
                  lineHeight: 1.3,
                  wordBreak: "break-word",
                }}
              >
                {activeData.title}
              </Typography>
              <Stack
                direction="row"
                spacing={1}
                alignItems="center"
                sx={{ mt: 0.4, flexWrap: "wrap" }}
              >
                <Chip
                  label={
                    isPublished
                      ? "Published"
                      : isDraft
                      ? "Draft"
                      : "Not Added"
                  }
                  size="small"
                  sx={{
                    height: 20,
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    bgcolor: isPublished
                      ? alpha("#059669", 0.12)
                      : isDraft
                      ? "#E0E7FF"
                      : "#F1F5F9",
                    color: isPublished
                      ? "#059669"
                      : isDraft
                      ? "#3730A3"
                      : "#475569",
                  }}
                />
                {activeData.sku && (
                  <Typography variant="caption" color="#64748B">
                    SKU: {activeData.sku}
                  </Typography>
                )}
              </Stack>
            </Box>
          </Stack>

          <IconButton
            aria-label="Close"
            onClick={handleClose}
            disabled={saving}
            size="small"
            sx={{ color: "#64748B", flexShrink: 0, minWidth: { xs: 36, sm: 0 }, minHeight: { xs: 36, sm: 0 } }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </Stack>
      </DialogTitle>

      {/* Modal Body */}
      <DialogContent
        dividers
        sx={{
          px: { xs: 2, sm: 3 },
          py: 2.5,
          bgcolor: "#FFFFFF",
        }}
      >
        <FormProvider {...methods}>
          <Stack spacing={2.25}>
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
                p: { xs: 2, sm: 2.5 },
                borderRadius: 2,
                bgcolor: "#F8FAFC",
                borderColor: "#E2E8F0",
              }}
            >
              <Stack spacing={2}>
                {/* Read-only Drop Shipping Price & Recommended Selling Price */}
                <Grid container spacing={1.5}>
                  <Grid item xs={12} sm={6}>
                    <Box
                      sx={{
                        height: "100%",
                        p: 1.5,
                        borderRadius: 1.5,
                        bgcolor: "#FFFFFF",
                        border: "1px solid #BAE6FD",
                        display: "flex",
                        flexDirection: "column",
                        justifyContent: "space-between",
                        gap: 0.75,
                      }}
                    >
                      <Stack direction="row" spacing={0.6} alignItems="center">
                        <LockIcon sx={{ fontSize: 14, color: "#0369A1" }} />
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 700,
                            color: "#0369A1",
                            textTransform: "uppercase",
                            letterSpacing: 0.3,
                          }}
                        >
                          Drop Shipping Price
                        </Typography>
                      </Stack>
                      <Typography
                        sx={{
                          fontWeight: 800,
                          color: "#0284C7",
                          fontSize: "1.15rem",
                          lineHeight: 1.25,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {formatMoney(wholesaleCost, currency)}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#64748B" }}>
                        Main vendor cost (read-only)
                      </Typography>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6}>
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
                      <Stack direction="row" spacing={0.6} alignItems="center">
                        <LockIcon sx={{ fontSize: 14, color: "#64748B" }} />
                        <Typography
                          variant="caption"
                          sx={{
                            fontWeight: 700,
                            color: "#475569",
                            textTransform: "uppercase",
                            letterSpacing: 0.3,
                          }}
                        >
                          Recommended Selling Price (market price)
                        </Typography>
                      </Stack>
                      <Typography
                        sx={{
                          fontWeight: 800,
                          color: "#0F172A",
                          fontSize: "1.15rem",
                          lineHeight: 1.25,
                          fontVariantNumeric: "tabular-nums",
                        }}
                      >
                        {suggestedRetail > 0 ? formatMoney(suggestedRetail, currency) : "—"}
                      </Typography>
                      <Typography variant="caption" sx={{ color: "#64748B" }}>
                        Recommended Selling Price (market price) (read-only)
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>

                {/* Editable Your Selling Price */}
                <Box
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleSave(isNotAdded ? "draft" : "save");
                    }
                  }}
                >
                  <MTextField
                    control={control}
                    name="unitPrice"
                    label="Your Selling Price"
                    placeholder="Enter your selling price"
                    required
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <Typography
                            variant="body2"
                            sx={{ fontWeight: 700, color: "#475569" }}
                          >
                            {currency || "LKR"}
                          </Typography>
                        </InputAdornment>
                      ),
                    }}
                  />

                  <Stack
                    direction={{ xs: "column", sm: "row" }}
                    justifyContent="space-between"
                    alignItems={{ xs: "flex-start", sm: "center" }}
                    spacing={1}
                    sx={{ mt: 1 }}
                  >
                    <Typography variant="caption" color="#64748B">
                      {hasAssignedPrice(activeData.sellingPrice)
                        ? `Current store price: ${formatMoney(
                            activeData.sellingPrice,
                            currency
                          )}`
                        : "No custom selling price set yet."}
                    </Typography>

                    {hasValidNumericPrice && (
                      <Chip
                        icon={<TrendingUpIcon style={{ fontSize: 13 }} />}
                        size="small"
                        label={
                          estimatedProfit >= 0
                            ? `Estimated Profit: +${formatMoney(
                                estimatedProfit,
                                currency
                              )} (${estimatedMargin.toFixed(1)}%)`
                            : `Below wholesale by ${formatMoney(
                                Math.abs(estimatedProfit),
                                currency
                              )}`
                        }
                        sx={{
                          maxWidth: "100%",
                          fontWeight: 700,
                          fontSize: "0.73rem",
                          bgcolor:
                            estimatedProfit >= 0
                              ? alpha("#059669", 0.12)
                              : alpha("#DC2626", 0.12),
                          color: estimatedProfit >= 0 ? "#059669" : "#DC2626",
                          "& .MuiChip-icon": {
                            color: estimatedProfit >= 0 ? "#059669" : "#DC2626",
                          },
                        }}
                      />
                    )}
                  </Stack>
                </Box>
              </Stack>
            </Paper>

            {/* 2. Collapsible "More edit options" */}
            <Paper
              variant="outlined"
              sx={{
                borderRadius: 2,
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
                  px: 2,
                  py: 1.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1.5,
                  cursor: "pointer",
                  bgcolor: moreEditOpen ? alpha("#0284C7", 0.04) : "#FFFFFF",
                  "&:hover": { bgcolor: "#F8FAFC" },
                }}
              >
                <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
                  <EditOutlinedIcon
                    sx={{ fontSize: 20, color: "#0284C7", flexShrink: 0 }}
                  />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="subtitle2"
                      sx={{ fontWeight: 700, color: "#0F172A" }}
                    >
                      More edit options
                    </Typography>
                    <Typography variant="caption" color="#64748B">
                      Name, Short Description, Description, Product Images, and YouTube Video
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
                <Divider />
                <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
                  <Stack spacing={2.25}>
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
                      label="Short Description"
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
                borderRadius: 2,
                borderColor: detailsOpen ? "#475569" : "#E2E8F0",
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
                  px: 2,
                  py: 1.5,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: 1.5,
                  cursor: "pointer",
                  bgcolor: detailsOpen ? "#F8FAFC" : "#FFFFFF",
                  "&:hover": { bgcolor: "#F8FAFC" },
                }}
              >
                <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0, flex: 1 }}>
                  <InfoOutlinedIcon
                    sx={{ fontSize: 20, color: "#475569", flexShrink: 0 }}
                  />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="subtitle2"
                      sx={{ fontWeight: 700, color: "#0F172A" }}
                    >
                      View product details
                    </Typography>
                    <Typography variant="caption" color="#64748B">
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
                <Divider />
                <Box sx={{ p: { xs: 2, sm: 2.5 } }}>
                  {loadingDetails ? (
                    <Stack
                      direction="row"
                      spacing={1.5}
                      alignItems="center"
                      justifyContent="center"
                      sx={{ py: 3 }}
                    >
                      <CircularProgress size={22} />
                      <Typography variant="body2" color="#64748B">
                        Loading fixed product details...
                      </Typography>
                    </Stack>
                  ) : (
                    <Stack spacing={2}>
                      {/* Group 1: Status & Storefront Flags */}
                      <DetailGroup title="Status & Storefront Settings">
                        <Grid container spacing={2}>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Product Status"
                              value={productStatusLabel}
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Enable Buy Now"
                              value={formatYesNo(
                                fields.enableBuyNow ??
                                  productDetails?.is_buy_enabled
                              )}
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Show Stock"
                              value={formatYesNo(
                                fields.showStocks ??
                                  productDetails?.is_show_stock
                              )}
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Enable Quotation"
                              value={formatYesNo(
                                fields.enableQuotation ??
                                  productDetails?.is_quotation_enabled
                              )}
                            />
                          </Grid>
                        </Grid>
                      </DetailGroup>

                      {/* Group 2: General Setup (Category, Brand, SKU, Tags & Badges) */}
                      <DetailGroup title="Category, Brand & Identification">
                        <Grid container spacing={2}>
                          <Grid item xs={6} sm={4}>
                            <DetailItem label="Category" value={categoryName} />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Sub Category"
                              value={subCategoryName}
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem label="Brand" value={brandName} />
                          </Grid>
                          {subSubCategoryName && (
                            <Grid item xs={6} sm={4}>
                              <DetailItem
                                label="Sub-Sub Category"
                                value={subSubCategoryName}
                              />
                            </Grid>
                          )}
                          {subSubSubCategoryName && (
                            <Grid item xs={6} sm={4}>
                              <DetailItem
                                label="Sub-Sub-Sub Category"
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
                              label="New Product Badge"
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
                              label="Is Feature Product"
                              value={formatYesNo(
                                fields.FeatureProduct ??
                                  productDetails?.is_featured
                              )}
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Clearance Sale"
                              value={formatYesNo(
                                fields.ClearanceSale ??
                                  productDetails?.is_stock_clearance
                              )}
                            />
                          </Grid>
                          <Grid item xs={12}>
                            <Typography
                              variant="caption"
                              sx={{
                                color: "#64748B",
                                fontWeight: 600,
                                display: "block",
                                mb: 0.5,
                              }}
                            >
                              Keywords / Search Tags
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
                                      height: 22,
                                      fontSize: "0.72rem",
                                      bgcolor: "#FFFFFF",
                                      border: "1px solid #E2E8F0",
                                    }}
                                  />
                                ))}
                              </Stack>
                            ) : (
                              <Typography variant="body2" color="#0F172A">
                                —
                              </Typography>
                            )}
                          </Grid>
                        </Grid>
                      </DetailGroup>

                      {/* Group 3: Main Vendor Pricing, Discounts, Tax & Fees */}
                      <DetailGroup title="Vendor Pricing, Discounts & Tax">
                        <Grid container spacing={2}>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Product Currency"
                              value={
                                fields.price_currency || "Shop currency (LKR)"
                              }
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Drop Shipping Price"
                              value={formatMoney(wholesaleCost, currency)}
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Recommended Selling Price (market price)"
                              value={
                                suggestedRetail > 0
                                  ? formatMoney(suggestedRetail, currency)
                                  : "—"
                              }
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Compare-at Price"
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
                              label="Processing Fee"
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
                      <DetailGroup title="Inventory & Shipping">
                        <Grid container spacing={2}>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Current Stock Qty"
                              value={
                                productDetails?.current_stock ??
                                activeData.stock ??
                                0
                              }
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Minimum Order Qty"
                              value={
                                fields.MinimumOrderQty ??
                                productDetails?.minimum_order_qty ??
                                1
                              }
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Shipping Method"
                              value={shippingMethodLabel}
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Free Shipping"
                              value={formatYesNo(
                                fields.freeShipping ??
                                  productDetails?.free_shipping
                              )}
                            />
                          </Grid>
                          <Grid item xs={6} sm={4}>
                            <DetailItem
                              label="Shipping Cost"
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
                              label="Shipping Days"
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
                              label="Multiply Shipping Cost with Qty"
                              value={formatYesNo(
                                fields.shippingCostMultiply ??
                                  productDetails?.is_multiply_qty
                              )}
                            />
                          </Grid>
                        </Grid>
                      </DetailGroup>

                      {/* Group 5: Variations, Specifications & Video */}
                      <DetailGroup title="Variations, Specifications & Video">
                        <Stack spacing={2}>
                          {/* Variations */}
                          <Box>
                            <Typography
                              variant="caption"
                              sx={{
                                color: "#64748B",
                                fontWeight: 600,
                                display: "block",
                                mb: 0.75,
                              }}
                            >
                              Product Variations
                            </Typography>
                            {variations.length > 0 ? (
                              <TableContainer
                                component={Paper}
                                variant="outlined"
                                sx={{ bgcolor: "#FFFFFF", borderColor: "#E2E8F0" }}
                              >
                                <Table size="small" sx={{ minWidth: { xs: 420, sm: "auto" } }}>
                                  <TableHead sx={{ bgcolor: "#F1F5F9" }}>
                                    <TableRow>
                                      <TableCell sx={{ fontWeight: 700, fontSize: "0.75rem" }}>
                                        Variation
                                      </TableCell>
                                      <TableCell sx={{ fontWeight: 700, fontSize: "0.75rem" }}>
                                        SKU
                                      </TableCell>
                                      <TableCell align="right" sx={{ fontWeight: 700, fontSize: "0.75rem" }}>
                                        Stock
                                      </TableCell>
                                      <TableCell align="right" sx={{ fontWeight: 700, fontSize: "0.75rem" }}>
                                        Price
                                      </TableCell>
                                    </TableRow>
                                  </TableHead>
                                  <TableBody>
                                    {variations.map((v, idx) => (
                                      <TableRow key={`${v.variation}-${idx}`}>
                                        <TableCell sx={{ fontSize: "0.8rem" }}>
                                          {v.variation || "—"}
                                        </TableCell>
                                        <TableCell sx={{ fontSize: "0.8rem", color: "#64748B" }}>
                                          {v.sku || "—"}
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontSize: "0.8rem" }}>
                                          {v.stock ?? "—"}
                                        </TableCell>
                                        <TableCell align="right" sx={{ fontSize: "0.8rem" }}>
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
                              <Typography variant="body2" color="#64748B">
                                No variations configured.
                              </Typography>
                            )}
                          </Box>

                          {/* Specifications */}
                          <Box>
                            <Typography
                              variant="caption"
                              sx={{
                                color: "#64748B",
                                fontWeight: 600,
                                display: "block",
                                mb: 0.75,
                              }}
                            >
                              Product Specifications
                            </Typography>
                            {specifications.length > 0 ? (
                              <TableContainer
                                component={Paper}
                                variant="outlined"
                                sx={{ bgcolor: "#FFFFFF", borderColor: "#E2E8F0" }}
                              >
                                <Table size="small" sx={{ minWidth: { xs: 420, sm: "auto" } }}>
                                  <TableHead sx={{ bgcolor: "#F1F5F9" }}>
                                    <TableRow>
                                      <TableCell sx={{ fontWeight: 700, fontSize: "0.75rem" }}>
                                        Specification
                                      </TableCell>
                                      <TableCell sx={{ fontWeight: 700, fontSize: "0.75rem" }}>
                                        Details
                                      </TableCell>
                                    </TableRow>
                                  </TableHead>
                                  <TableBody>
                                    {specifications.map((spec, idx) => (
                                      <TableRow key={`${spec.name}-${idx}`}>
                                        <TableCell sx={{ fontSize: "0.8rem", fontWeight: 600 }}>
                                          {spec.name || "—"}
                                        </TableCell>
                                        <TableCell sx={{ fontSize: "0.8rem" }}>
                                          {spec.value || "—"}
                                        </TableCell>
                                      </TableRow>
                                    ))}
                                  </TableBody>
                                </Table>
                              </TableContainer>
                            ) : (
                              <Typography variant="body2" color="#64748B">
                                No specifications provided.
                              </Typography>
                            )}
                          </Box>

                          {/* Product Video */}
                          <Box>
                            <Typography
                              variant="caption"
                              sx={{
                                color: "#64748B",
                                fontWeight: 600,
                                display: "block",
                                mb: 0.25,
                              }}
                            >
                              Product Video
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
                              <Typography variant="body2" color="#64748B">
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
      </DialogContent>

      {/* Pinned Modal Footer: Easy to reach on desktop & mobile */}
      <DialogActions
        sx={{
          px: { xs: 2, sm: 3 },
          py: 1.75,
          bgcolor: "#F8FAFC",
          borderTop: "1px solid #E2E8F0",
          gap: 1,
          flexWrap: "wrap",
          flexDirection: { xs: "column-reverse", sm: "row" },
          justifyContent: "space-between",
          "& > :not(style) ~ :not(style)": { ml: { xs: 0, sm: 1 } },
          "& > button, & > div > button": {
            width: { xs: "100%", sm: "auto" },
          },
        }}
      >
        <Button
          variant="outlined"
          onClick={handleClose}
          disabled={saving}
          sx={{
            textTransform: "none",
            fontWeight: 600,
            borderColor: "#CBD5E1",
            color: "#334155",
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
                fontWeight: 700,
                borderColor: isPublished ? "#6366F1" : "#94A3B8",
                color: isPublished ? "#4338CA" : "#334155",
                px: 2.25,
                "&:hover": {
                  borderColor: isPublished ? "#4F46E5" : "#64748B",
                  bgcolor: isPublished ? "#EEF2FF" : "#F1F5F9",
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
                      fontWeight: 700,
                      bgcolor: "#0284C7",
                      px: 2.5,
                      "&:hover": { bgcolor: "#0369A1" },
                    }
                  : {
                      textTransform: "none",
                      fontWeight: 700,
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
                fontWeight: 700,
                bgcolor: "#059669",
                px: 2.5,
                "&:hover": { bgcolor: "#047857" },
              }}
            >
              {savingAction === "publish" ? "Publishing..." : "Publish Product"}
            </Button>
          )}
        </Stack>
      </DialogActions>
    </Dialog>
  );
}

SubVendorCatalogEditModal.propTypes = {
  open: PropTypes.bool.isRequired,
  product: PropTypes.object,
  shopId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  onClose: PropTypes.func.isRequired,
  onSaved: PropTypes.func,
};
