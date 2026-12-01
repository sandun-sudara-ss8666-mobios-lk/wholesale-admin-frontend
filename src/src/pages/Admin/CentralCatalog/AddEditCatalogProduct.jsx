import React, { useState, useEffect, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  FormControlLabel,
  FormHelperText,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  OutlinedInput,
  Paper,
  Select,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  Save as SaveIcon,
  Add as AddIcon,
  Delete as DeleteIcon,
  NotificationsActive as NotificationIcon,
  AttachMoney as MoneyIcon,
  Inventory2 as InventoryIcon,
  LocalShipping as ShippingIcon,
  Image as ImageIcon,
  HelpOutline as HelpIcon,
  CloudUpload as CloudUploadIcon,
  Close as CloseIcon,
  Link as LinkIcon,
} from "@mui/icons-material";
import CentralCatalogService from "../../../service/CentralCatalogService";
import ImageService from "../../../service/ImageService";
import { useMediaUserId } from "../../../hooks/useSpecialData";
import { showAlterToast } from "../../../utils/swalHelper";

function formatLKR(amount) {
  const num = Number(amount) || 0;
  return `LKR ${num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function AddEditCatalogProduct() {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();

  const isEdit = Boolean(id);

  // Form State
  const [loading, setLoading] = useState(isEdit);
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  const [formData, setFormData] = useState({
    sku: "",
    barcode: "",
    title: "",
    brand: "",
    category: "",
    subCategory: "",
    shortDescription: "",
    description: "",
    wholesalePrice: "",
    suggestedRetailPrice: "",
    minAllowedPrice: "",
    maxAllowedPrice: "",
    centralStockQty: "",
    lowStockThreshold: 20,
    shippingWeightKg: "",
    packageDimensionsCm: { length: "", width: "", height: "" },
    primaryImage: "",
    galleryImages: [],
    videoUrl: "",
    specifications: [
      { key: "", value: "" },
    ],
    tags: [],
    status: "ACTIVE", // ACTIVE | DRAFT
    isFeatured: false,
    notifySubVendors: true, // BR-02
  });

  const [newTagInput, setNewTagInput] = useState("");
  const [newGalleryInput, setNewGalleryInput] = useState("");
  const [uploadingPrimary, setUploadingPrimary] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [showPrimaryUrlInput, setShowPrimaryUrlInput] = useState(false);
  const [showGalleryUrlInput, setShowGalleryUrlInput] = useState(false);
  const [localPreviews, setLocalPreviews] = useState({});
  const [brokenImages, setBrokenImages] = useState({});
  const previewUrlsRef = useRef({});
  const mediaUserId = useMediaUserId();

  useEffect(() => {
    const previewMap = previewUrlsRef.current;
    return () => {
      Object.values(previewMap).forEach((blobUrl) => {
        URL.revokeObjectURL(blobUrl);
      });
    };
  }, []);

  const registerLocalPreview = (imageKey, blobUrl) => {
    if (!imageKey || !blobUrl) return;
    const prevUrl = previewUrlsRef.current[imageKey];
    if (prevUrl && prevUrl !== blobUrl) {
      URL.revokeObjectURL(prevUrl);
    }
    previewUrlsRef.current[imageKey] = blobUrl;
    setLocalPreviews((prev) => ({ ...prev, [imageKey]: blobUrl }));
    setBrokenImages((prev) => {
      if (!prev[imageKey]) return prev;
      const next = { ...prev };
      delete next[imageKey];
      return next;
    });
  };

  const clearLocalPreview = (imageKey) => {
    if (!imageKey) return;
    const blobUrl = previewUrlsRef.current[imageKey];
    if (blobUrl) {
      URL.revokeObjectURL(blobUrl);
      delete previewUrlsRef.current[imageKey];
    }
    setLocalPreviews((prev) => {
      if (!prev[imageKey]) return prev;
      const next = { ...prev };
      delete next[imageKey];
      return next;
    });
  };

  const getImagePreviewSrc = (imageRef) => {
    if (!imageRef) return "";
    if (localPreviews[imageRef]) {
      return localPreviews[imageRef];
    }
    return ImageService.getImage({ name: imageRef, type: "brand" });
  };

  // Load Categories & Brands
  useEffect(() => {
    try {
      const cats = CentralCatalogService.getCategories();
      const brs = CentralCatalogService.getBrands();
      setCategories(cats || []);
      setBrands(brs || []);
    } catch (e) {
      console.error("Failed to load catalog metadata", e);
    }
  }, []);

  // Load product if editing
  useEffect(() => {
    if (!isEdit) {
      // Auto-generate preliminary SKU for new item
      const randomSuffix = Math.floor(1000 + Math.random() * 9000);
      setFormData((prev) => ({
        ...prev,
        sku: `AZ-CAT-${randomSuffix}`,
      }));
      setLoading(false);
      return;
    }

    const fetchProduct = async () => {
      setLoading(true);
      try {
        const res = await CentralCatalogService.getCatalogProductById(id);
        if (res.status === 200 && res.data) {
          const p = res.data;
          setFormData({
            sku: p.sku || "",
            barcode: p.barcode || "",
            title: p.title || "",
            brand: p.brand || "",
            category: p.category || "",
            subCategory: p.subCategory || "",
            shortDescription: p.shortDescription || "",
            description: p.description || "",
            wholesalePrice: p.wholesalePrice != null ? p.wholesalePrice : "",
            suggestedRetailPrice: p.suggestedRetailPrice != null ? p.suggestedRetailPrice : "",
            minAllowedPrice: p.minAllowedPrice != null ? p.minAllowedPrice : "",
            maxAllowedPrice: p.maxAllowedPrice != null ? p.maxAllowedPrice : "",
            centralStockQty: p.centralStockQty != null ? p.centralStockQty : "",
            lowStockThreshold: p.lowStockThreshold != null ? p.lowStockThreshold : 20,
            shippingWeightKg: p.shippingWeightKg != null ? p.shippingWeightKg : "",
            packageDimensionsCm: p.packageDimensionsCm || { length: "", width: "", height: "" },
            primaryImage: ImageService.extractImageName(p.primaryImage) || p.primaryImage || "",
            galleryImages: Array.isArray(p.galleryImages)
              ? p.galleryImages
                  .map((img) => ImageService.extractImageName(img) || img)
                  .filter(Boolean)
              : [],
            videoUrl: p.videoUrl || "",
            specifications:
              p.specifications && p.specifications.length > 0
                ? p.specifications
                : [{ key: "", value: "" }],
            tags: p.tags || [],
            status: p.status || "ACTIVE",
            isFeatured: Boolean(p.isFeatured),
            notifySubVendors: Boolean(p.notifySubVendors),
          });
        } else {
          showAlterToast({ icon: "error", title: "Product not found." });
          navigate("/central-catalog/products");
        }
      } catch (err) {
        console.error("Error fetching catalog product:", err);
        showAlterToast({ icon: "error", title: "Failed to load product details." });
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id, isEdit, navigate]);

  // Handle Input Changes
  const handleChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[field];
        return next;
      });
    }
  };

  const handleDimensionsChange = (dim, value) => {
    setFormData((prev) => ({
      ...prev,
      packageDimensionsCm: {
        ...prev.packageDimensionsCm,
        [dim]: value,
      },
    }));
  };

  // Specification Key-Values
  const handleSpecChange = (index, field, value) => {
    const updated = [...formData.specifications];
    updated[index][field] = value;
    setFormData((prev) => ({ ...prev, specifications: updated }));
  };

  const handleAddSpec = () => {
    setFormData((prev) => ({
      ...prev,
      specifications: [...prev.specifications, { key: "", value: "" }],
    }));
  };

  const handleRemoveSpec = (index) => {
    const updated = formData.specifications.filter((_, i) => i !== index);
    setFormData((prev) => ({
      ...prev,
      specifications: updated.length > 0 ? updated : [{ key: "", value: "" }],
    }));
  };

  // Tag Handlers
  const handleAddTag = () => {
    const trimmed = newTagInput.trim().toLowerCase();
    if (trimmed && !formData.tags.includes(trimmed)) {
      setFormData((prev) => ({ ...prev, tags: [...prev.tags, trimmed] }));
      setNewTagInput("");
    }
  };

  const handleRemoveTag = (tagToRemove) => {
    setFormData((prev) => ({
      ...prev,
      tags: prev.tags.filter((t) => t !== tagToRemove),
    }));
  };

  // Gallery Handlers
  const handleAddGalleryImage = () => {
    const trimmed = newGalleryInput.trim();
    const normalized = ImageService.extractImageName(trimmed) || trimmed;
    if (normalized && !formData.galleryImages.includes(normalized)) {
      setBrokenImages((prev) => {
        if (!prev[normalized]) return prev;
        const next = { ...prev };
        delete next[normalized];
        return next;
      });
      setFormData((prev) => ({
        ...prev,
        galleryImages: [...prev.galleryImages, normalized],
      }));
      setNewGalleryInput("");
    }
  };

  const handleRemovePrimaryImage = () => {
    const current = formData.primaryImage;
    handleChange("primaryImage", "");
    if (current && !formData.galleryImages.includes(current)) {
      clearLocalPreview(current);
    }
  };

  const handleRemoveGalleryImage = (index) => {
    const removed = formData.galleryImages[index];
    const nextGallery = formData.galleryImages.filter((_, i) => i !== index);
    setFormData((prev) => ({
      ...prev,
      galleryImages: nextGallery,
    }));
    if (removed && removed !== formData.primaryImage && !nextGallery.includes(removed)) {
      clearLocalPreview(removed);
    }
  };

  // File Upload Handlers (/media/upload)
  const handlePrimaryImageUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    const previewBlobUrl = URL.createObjectURL(file);
    setUploadingPrimary(true);
    try {
      const { name } = await ImageService.uploadProductImage({
        file,
        type: "brand",
        vendorId: mediaUserId || "ADMIN",
      });
      registerLocalPreview(name, previewBlobUrl);
      handleChange("primaryImage", name);
      showAlterToast({ icon: "success", title: "Primary image uploaded." });
    } catch (err) {
      URL.revokeObjectURL(previewBlobUrl);
      showAlterToast({ icon: "error", title: err?.message || "Failed to upload image." });
    } finally {
      setUploadingPrimary(false);
    }
  };

  const handleGalleryImagesUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    event.target.value = "";
    if (files.length === 0) return;

    setUploadingGallery(true);
    const uploadedNames = [];
    let failedCount = 0;
    let lastErrorMessage = "";

    for (const file of files) {
      const previewBlobUrl = URL.createObjectURL(file);
      try {
        const { name } = await ImageService.uploadProductImage({
          file,
          type: "brand",
          vendorId: mediaUserId || "ADMIN",
        });
        registerLocalPreview(name, previewBlobUrl);
        uploadedNames.push(name);
      } catch (err) {
        URL.revokeObjectURL(previewBlobUrl);
        failedCount += 1;
        lastErrorMessage = err?.message || "Failed to upload image.";
        console.error("Gallery image upload error:", err);
      }
    }

    if (uploadedNames.length > 0) {
      setFormData((prev) => {
        const merged = [...prev.galleryImages];
        uploadedNames.forEach((name) => {
          if (!merged.includes(name)) merged.push(name);
        });
        return { ...prev, galleryImages: merged };
      });
    }

    if (failedCount > 0 && uploadedNames.length === 0) {
      showAlterToast({
        icon: "error",
        title: lastErrorMessage || "Failed to upload selected gallery image(s).",
      });
    } else if (failedCount > 0) {
      showAlterToast({
        icon: "warning",
        title: `Uploaded ${uploadedNames.length} image(s); ${failedCount} failed (${lastErrorMessage || "validation or upload error"}).`,
      });
    } else if (uploadedNames.length > 0) {
      showAlterToast({
        icon: "success",
        title: `Uploaded ${uploadedNames.length} gallery image${uploadedNames.length > 1 ? "s" : ""}.`,
      });
    }

    setUploadingGallery(false);
  };

  // Calculated Dropshipping Economics
  const wholesaleNum = parseFloat(formData.wholesalePrice) || 0;
  const msrpNum = parseFloat(formData.suggestedRetailPrice) || 0;
  const minPriceNum = parseFloat(formData.minAllowedPrice) || 0;

  const subVendorEstimatedProfit = msrpNum > wholesaleNum ? msrpNum - wholesaleNum : 0;
  const subVendorMarginPercent =
    msrpNum > 0 ? ((subVendorEstimatedProfit / msrpNum) * 100).toFixed(1) : 0;

  const minFloorProfit = minPriceNum > wholesaleNum ? minPriceNum - wholesaleNum : 0;

  // Validation
  const validate = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = "Product title is required.";
    if (!formData.category) newErrors.category = "Category is required.";
    if (!formData.sku.trim()) newErrors.sku = "SKU is required.";

    if (formData.wholesalePrice === "" || isNaN(formData.wholesalePrice) || Number(formData.wholesalePrice) < 0) {
      newErrors.wholesalePrice = "Valid wholesale price is required.";
    }

    if (
      formData.suggestedRetailPrice === "" ||
      isNaN(formData.suggestedRetailPrice) ||
      Number(formData.suggestedRetailPrice) <= 0
    ) {
      newErrors.suggestedRetailPrice = "Valid MSRP (suggested retail price) is required.";
    }

    if (
      formData.centralStockQty === "" ||
      isNaN(formData.centralStockQty) ||
      Number(formData.centralStockQty) < 0
    ) {
      newErrors.centralStockQty = "Central warehouse stock count is required.";
    }

    if (
      formData.minAllowedPrice !== "" &&
      Number(formData.minAllowedPrice) < Number(formData.wholesalePrice)
    ) {
      newErrors.minAllowedPrice = "Minimum allowed price cannot be less than wholesale cost.";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Form Submission
  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!validate()) {
      showAlterToast({
        icon: "warning",
        title: "Please correct the highlighted form errors.",
      });
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...formData,
        wholesalePrice: Number(formData.wholesalePrice),
        suggestedRetailPrice: Number(formData.suggestedRetailPrice),
        minAllowedPrice: formData.minAllowedPrice !== "" ? Number(formData.minAllowedPrice) : null,
        maxAllowedPrice: formData.maxAllowedPrice !== "" ? Number(formData.maxAllowedPrice) : null,
        centralStockQty: parseInt(formData.centralStockQty, 10),
        lowStockThreshold: parseInt(formData.lowStockThreshold || 20, 10),
        shippingWeightKg: formData.shippingWeightKg !== "" ? Number(formData.shippingWeightKg) : 0,
        packageDimensionsCm: {
          length: Number(formData.packageDimensionsCm.length) || 0,
          width: Number(formData.packageDimensionsCm.width) || 0,
          height: Number(formData.packageDimensionsCm.height) || 0,
        },
        specifications: formData.specifications.filter((s) => s.key.trim() && s.value.trim()),
      };

      let res;
      if (isEdit) {
        res = await CentralCatalogService.updateCatalogProduct(id, payload);
      } else {
        res = await CentralCatalogService.createCatalogProduct(payload);
      }

      if (res.status === 200 || res.status === 201) {
        showAlterToast({
          icon: "success",
          title: isEdit
            ? "Central Catalog product updated successfully!"
            : "Product added to Central Catalog! Sub-vendors notified.",
        });
        navigate("/central-catalog/products");
      } else {
        showAlterToast({
          icon: "error",
          title: res.message || "Operation failed. Please try again.",
        });
      }
    } catch (err) {
      console.error("Save error:", err);
      showAlterToast({ icon: "error", title: "An unexpected error occurred." });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", minHeight: 400 }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      {/* Header & Navigation */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Stack direction="row" alignItems="center" spacing={1.5}>
          <IconButton
            onClick={() => navigate("/central-catalog/products")}
            sx={{
              bgcolor: alpha(theme.palette.primary.main, 0.08),
              "&:hover": { bgcolor: alpha(theme.palette.primary.main, 0.16) },
            }}
          >
            <ArrowBackIcon />
          </IconButton>
          <Box>
            <Typography variant="h5" sx={{ fontWeight: 700 }}>
              {isEdit ? "Edit Master Catalog Product" : "Add Product to Central Catalog"}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              A-Z Shop Dropship Hub • Manage wholesale offerings available to all sub-vendors
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={1.5}>
          <Button
            variant="outlined"
            onClick={() => navigate("/central-catalog/products")}
            disabled={submitting}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            startIcon={submitting ? <CircularProgress size={18} color="inherit" /> : <SaveIcon />}
            onClick={handleSubmit}
            disabled={submitting || uploadingPrimary || uploadingGallery}
            sx={{ px: 3, fontWeight: 600 }}
          >
            {isEdit ? "Update Master Product" : "Publish to Catalog"}
          </Button>
        </Stack>
      </Stack>

      <Grid container spacing={3}>
        {/* Left Column: Core Product Info & Pricing */}
        <Grid item xs={12} lg={8}>
          <Stack spacing={3}>
            {/* Card 1: Basic Information */}
            <Card elevation={1} sx={{ borderRadius: 2 }}>
              <CardHeader
                title="1. Product Overview"
                subheader="Master title, brand, and category hierarchy"
                titleTypographyProps={{ variant: "h6", fontWeight: 700 }}
              />
              <Divider />
              <CardContent sx={{ p: 3 }}>
                <Grid container spacing={2.5}>
                  <Grid item xs={12}>
                    <TextField
                      label="Master Product Title"
                      fullWidth
                      required
                      value={formData.title}
                      onChange={(e) => handleChange("title", e.target.value)}
                      error={Boolean(errors.title)}
                      helperText={errors.title || "This title serves as the default name for sub-vendors."}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth required error={Boolean(errors.category)}>
                      <InputLabel id="category-select-label">Category</InputLabel>
                      <Select
                        labelId="category-select-label"
                        value={formData.category}
                        label="Category"
                        onChange={(e) => handleChange("category", e.target.value)}
                      >
                        {categories.map((c) => (
                          <MenuItem key={c} value={c}>
                            {c}
                          </MenuItem>
                        ))}
                      </Select>
                      {errors.category && <FormHelperText>{errors.category}</FormHelperText>}
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Sub-Category"
                      fullWidth
                      value={formData.subCategory}
                      onChange={(e) => handleChange("subCategory", e.target.value)}
                      placeholder="e.g. Audio, Kitchenware, Skincare"
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth>
                      <InputLabel id="brand-select-label">Brand</InputLabel>
                      <Select
                        labelId="brand-select-label"
                        value={formData.brand}
                        label="Brand"
                        onChange={(e) => handleChange("brand", e.target.value)}
                      >
                        {brands.map((b) => (
                          <MenuItem key={b} value={b}>
                            {b}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Master SKU"
                      fullWidth
                      required
                      value={formData.sku}
                      onChange={(e) => handleChange("sku", e.target.value)}
                      error={Boolean(errors.sku)}
                      helperText={errors.sku || "Unique identifier across A-Z dropshipping warehouse."}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Barcode (EAN / UPC)"
                      fullWidth
                      value={formData.barcode}
                      onChange={(e) => handleChange("barcode", e.target.value)}
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      label="Short Summary"
                      fullWidth
                      multiline
                      rows={2}
                      value={formData.shortDescription}
                      onChange={(e) => handleChange("shortDescription", e.target.value)}
                      placeholder="Catchy 1-2 sentence overview for catalog browsing cards."
                    />
                  </Grid>

                  <Grid item xs={12}>
                    <TextField
                      label="Full Description"
                      fullWidth
                      multiline
                      rows={5}
                      value={formData.description}
                      onChange={(e) => handleChange("description", e.target.value)}
                      placeholder="Detailed features, materials, and selling points for sub-vendors..."
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Card 2: Wholesale & Retail Pricing Matrix */}
            <Card elevation={1} sx={{ borderRadius: 2 }}>
              <CardHeader
                avatar={<MoneyIcon color="primary" />}
                title="2. Wholesale Economics & Suggested Retail Price (MSRP)"
                subheader="Define baseline supplier cost and set recommended pricing boundaries for sub-vendors"
                titleTypographyProps={{ variant: "h6", fontWeight: 700 }}
              />
              <Divider />
              <CardContent sx={{ p: 3 }}>
                <Grid container spacing={2.5}>
                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Wholesale Cost (A-Z Price to Sub-Vendor)"
                      fullWidth
                      required
                      type="number"
                      value={formData.wholesalePrice}
                      onChange={(e) => handleChange("wholesalePrice", e.target.value)}
                      InputProps={{
                        startAdornment: <InputAdornment position="start">LKR</InputAdornment>,
                      }}
                      error={Boolean(errors.wholesalePrice)}
                      helperText={errors.wholesalePrice || "Base cost charged to sub-vendors per fulfillment."}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Suggested Retail Price (MSRP)"
                      fullWidth
                      required
                      type="number"
                      value={formData.suggestedRetailPrice}
                      onChange={(e) => handleChange("suggestedRetailPrice", e.target.value)}
                      InputProps={{
                        startAdornment: <InputAdornment position="start">LKR</InputAdornment>,
                      }}
                      error={Boolean(errors.suggestedRetailPrice)}
                      helperText={errors.suggestedRetailPrice || "Default consumer selling price prefilled for sub-vendors."}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Min Allowed Selling Price (Floor Price)"
                      fullWidth
                      type="number"
                      value={formData.minAllowedPrice}
                      onChange={(e) => handleChange("minAllowedPrice", e.target.value)}
                      InputProps={{
                        startAdornment: <InputAdornment position="start">LKR</InputAdornment>,
                      }}
                      error={Boolean(errors.minAllowedPrice)}
                      helperText={
                        errors.minAllowedPrice || "Prevents sub-vendors from race-to-the-bottom discounting."
                      }
                    />
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <TextField
                      label="Max Allowed Selling Price (Optional Cap)"
                      fullWidth
                      type="number"
                      value={formData.maxAllowedPrice}
                      onChange={(e) => handleChange("maxAllowedPrice", e.target.value)}
                      InputProps={{
                        startAdornment: <InputAdornment position="start">LKR</InputAdornment>,
                      }}
                      helperText="Optional ceiling to maintain brand market parity."
                    />
                  </Grid>
                </Grid>

                {/* Live Profit Preview Callout */}
                <Box
                  sx={{
                    mt: 3,
                    p: 2.5,
                    borderRadius: 2,
                    bgcolor: alpha(theme.palette.success.main, 0.08),
                    border: `1px solid ${alpha(theme.palette.success.main, 0.3)}`,
                  }}
                >
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, color: theme.palette.success.dark, mb: 1 }}>
                    Sub-Vendor Margin Economics (Live Calculator):
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={4}>
                      <Typography variant="caption" color="text.secondary">
                        Profit at MSRP:
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: theme.palette.success.main }}>
                        +{formatLKR(subVendorEstimatedProfit)} / sale
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Typography variant="caption" color="text.secondary">
                        Vendor Margin at MSRP:
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: theme.palette.success.main }}>
                        {subVendorMarginPercent}%
                      </Typography>
                    </Grid>
                    <Grid item xs={12} sm={4}>
                      <Typography variant="caption" color="text.secondary">
                        Min Guaranteed Floor Profit:
                      </Typography>
                      <Typography variant="h6" sx={{ fontWeight: 700, color: theme.palette.text.primary }}>
                        +{formatLKR(minFloorProfit)}
                      </Typography>
                    </Grid>
                  </Grid>
                </Box>
              </CardContent>
            </Card>

            {/* Card 3: Specifications & Technical Details */}
            <Card elevation={1} sx={{ borderRadius: 2 }}>
              <CardHeader
                title="3. Technical Specifications"
                subheader="Key-value parameters displayed on sub-vendor storefronts"
                action={
                  <Button startIcon={<AddIcon />} size="small" onClick={handleAddSpec}>
                    Add Spec Row
                  </Button>
                }
                titleTypographyProps={{ variant: "h6", fontWeight: 700 }}
              />
              <Divider />
              <CardContent sx={{ p: 3 }}>
                <Stack spacing={2}>
                  {formData.specifications.map((spec, index) => (
                    <Grid container spacing={1.5} key={index} alignItems="center">
                      <Grid item xs={12} sm={5}>
                        <TextField
                          label="Specification Name"
                          size="small"
                          fullWidth
                          value={spec.key}
                          onChange={(e) => handleSpecChange(index, "key", e.target.value)}
                          placeholder="e.g. Battery Life, Material"
                        />
                      </Grid>
                      <Grid item xs={12} sm={6}>
                        <TextField
                          label="Specification Value"
                          size="small"
                          fullWidth
                          value={spec.value}
                          onChange={(e) => handleSpecChange(index, "value", e.target.value)}
                          placeholder="e.g. 40 Hours, 18/8 Stainless Steel"
                        />
                      </Grid>
                      <Grid item xs={12} sm={1}>
                        <IconButton
                          color="error"
                          size="small"
                          onClick={() => handleRemoveSpec(index)}
                          disabled={formData.specifications.length <= 1}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Grid>
                    </Grid>
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>

        {/* Right Column: Inventory, Logistics, Media, Broadcast Notification */}
        <Grid item xs={12} lg={4}>
          <Stack spacing={3}>
            {/* Card 4: Inventory & Warehouse Fulfillment */}
            <Card elevation={1} sx={{ borderRadius: 2 }}>
              <CardHeader
                avatar={<InventoryIcon color="primary" />}
                title="Central Inventory"
                titleTypographyProps={{ variant: "h6", fontWeight: 700 }}
              />
              <Divider />
              <CardContent sx={{ p: 2.5 }}>
                <Stack spacing={2.5}>
                  <TextField
                    label="Central Warehouse Stock"
                    fullWidth
                    required
                    type="number"
                    value={formData.centralStockQty}
                    onChange={(e) => handleChange("centralStockQty", e.target.value)}
                    error={Boolean(errors.centralStockQty)}
                    helperText={errors.centralStockQty || "Actual physical stock available for dropship dispatch."}
                  />

                  <TextField
                    label="Low Stock Alert Threshold"
                    fullWidth
                    type="number"
                    value={formData.lowStockThreshold}
                    onChange={(e) => handleChange("lowStockThreshold", e.target.value)}
                    helperText="Triggers warning badge when stock drops below this number."
                  />

                  <FormControl fullWidth>
                    <InputLabel id="status-label">Product Status</InputLabel>
                    <Select
                      labelId="status-label"
                      value={formData.status}
                      label="Product Status"
                      onChange={(e) => handleChange("status", e.target.value)}
                    >
                      <MenuItem value="ACTIVE">Active (Available to Sub-Vendors)</MenuItem>
                      <MenuItem value="DRAFT">Draft (Hidden from Catalog)</MenuItem>
                    </Select>
                  </FormControl>

                  <FormControlLabel
                    control={
                      <Switch
                        checked={formData.isFeatured}
                        onChange={(e) => handleChange("isFeatured", e.target.checked)}
                      />
                    }
                    label="Pin as Featured in Central Catalog"
                  />
                </Stack>
              </CardContent>
            </Card>

            {/* Card 5: BR-02 Sub-Vendor Notification Broadcast */}
            <Card
              elevation={1}
              sx={{
                borderRadius: 2,
                border: formData.notifySubVendors
                  ? `2px solid ${theme.palette.primary.main}`
                  : `1px solid ${theme.palette.divider}`,
              }}
            >
              <CardHeader
                avatar={<NotificationIcon color={formData.notifySubVendors ? "primary" : "disabled"} />}
                title="Sub-Vendor Alerts (BR-02)"
                titleTypographyProps={{ variant: "subtitle1", fontWeight: 700 }}
              />
              <Divider />
              <CardContent sx={{ p: 2.5 }}>
                <FormControlLabel
                  control={
                    <Switch
                      checked={formData.notifySubVendors}
                      onChange={(e) => handleChange("notifySubVendors", e.target.checked)}
                      color="primary"
                    />
                  }
                  label={
                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                      Broadcast Notification to All Sub-Vendors
                    </Typography>
                  }
                />
                <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 1 }}>
                  When enabled, all sub-vendors receive an in-app alert and this product appears in their
                  "What's New on Login" banner (BR-03) on their next sign-in.
                </Typography>
              </CardContent>
            </Card>

            {/* Card 6: Packaging & Logistics */}
            <Card elevation={1} sx={{ borderRadius: 2 }}>
              <CardHeader
                avatar={<ShippingIcon color="primary" />}
                title="Shipping Dimensions"
                titleTypographyProps={{ variant: "subtitle1", fontWeight: 700 }}
              />
              <Divider />
              <CardContent sx={{ p: 2.5 }}>
                <Stack spacing={2}>
                  <TextField
                    label="Shipping Weight (kg)"
                    size="small"
                    fullWidth
                    type="number"
                    value={formData.shippingWeightKg}
                    onChange={(e) => handleChange("shippingWeightKg", e.target.value)}
                  />

                  <Typography variant="caption" color="text.secondary">
                    Package Dimensions (cm)
                  </Typography>
                  <Grid container spacing={1}>
                    <Grid item xs={4}>
                      <TextField
                        label="Length"
                        size="small"
                        type="number"
                        value={formData.packageDimensionsCm.length}
                        onChange={(e) => handleDimensionsChange("length", e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={4}>
                      <TextField
                        label="Width"
                        size="small"
                        type="number"
                        value={formData.packageDimensionsCm.width}
                        onChange={(e) => handleDimensionsChange("width", e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={4}>
                      <TextField
                        label="Height"
                        size="small"
                        type="number"
                        value={formData.packageDimensionsCm.height}
                        onChange={(e) => handleDimensionsChange("height", e.target.value)}
                      />
                    </Grid>
                  </Grid>
                </Stack>
              </CardContent>
            </Card>

            {/* Card 7: Media & Images */}
            <Card elevation={1} sx={{ borderRadius: 2 }}>
              <CardHeader
                avatar={<ImageIcon color="primary" />}
                title="Images & Media"
                titleTypographyProps={{ variant: "subtitle1", fontWeight: 700 }}
              />
              <Divider />
              <CardContent sx={{ p: 2.5 }}>
                <Stack spacing={2}>
                  {/* Primary Product Image Upload */}
                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                      <Typography variant="caption" fontWeight={600} color="text.secondary">
                        Primary Product Image
                      </Typography>
                      <Button
                        size="small"
                        startIcon={<LinkIcon fontSize="small" />}
                        onClick={() => setShowPrimaryUrlInput((prev) => !prev)}
                        sx={{ textTransform: "none", fontSize: "0.75rem", p: 0.25 }}
                      >
                        {showPrimaryUrlInput ? "Hide URL" : "Use URL"}
                      </Button>
                    </Stack>

                    {formData.primaryImage ? (
                      <Box
                        sx={{
                          position: "relative",
                          borderRadius: 1.5,
                          overflow: "hidden",
                          bgcolor: alpha(theme.palette.grey[500], 0.08),
                          border: `1px solid ${theme.palette.divider}`,
                        }}
                      >
                        {brokenImages[formData.primaryImage] ? (
                          <Stack
                            alignItems="center"
                            justifyContent="center"
                            spacing={0.5}
                            sx={{ width: "100%", height: 180, color: "text.secondary" }}
                          >
                            <ImageIcon sx={{ fontSize: 36, opacity: 0.5 }} />
                            <Typography variant="caption" color="text.secondary">
                              Preview unavailable ({formData.primaryImage})
                            </Typography>
                          </Stack>
                        ) : (
                          <Box
                            component="img"
                            src={getImagePreviewSrc(formData.primaryImage)}
                            alt="Primary Preview"
                            onError={() =>
                              setBrokenImages((prev) => ({
                                ...prev,
                                [formData.primaryImage]: true,
                              }))
                            }
                            sx={{
                              width: "100%",
                              height: 180,
                              objectFit: "contain",
                              display: "block",
                            }}
                          />
                        )}
                        <Stack
                          direction="row"
                          spacing={0.5}
                          sx={{ position: "absolute", top: 8, right: 8 }}
                        >
                          <Button
                            component="label"
                            size="small"
                            variant="contained"
                            disabled={uploadingPrimary}
                            startIcon={
                              uploadingPrimary ? (
                                <CircularProgress size={14} color="inherit" />
                              ) : (
                                <CloudUploadIcon fontSize="small" />
                              )
                            }
                            sx={{ textTransform: "none", fontSize: "0.75rem", py: 0.25 }}
                          >
                            Replace
                            <input
                              type="file"
                              hidden
                              accept="image/png,image/jpeg,image/jpg,image/webp"
                              onChange={handlePrimaryImageUpload}
                            />
                          </Button>
                          <Tooltip title="Remove primary image">
                            <IconButton
                              size="small"
                              onClick={handleRemovePrimaryImage}
                              sx={{
                                bgcolor: "rgba(255,255,255,0.9)",
                                color: "error.main",
                                "&:hover": { bgcolor: "#FFFFFF" },
                              }}
                            >
                              <CloseIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </Box>
                    ) : (
                      <Button
                        component="label"
                        variant="outlined"
                        fullWidth
                        disabled={uploadingPrimary}
                        sx={{
                          py: 3,
                          borderStyle: "dashed",
                          borderWidth: 1.5,
                          flexDirection: "column",
                          gap: 0.75,
                          textTransform: "none",
                          bgcolor: alpha(theme.palette.primary.main, 0.02),
                        }}
                      >
                        {uploadingPrimary ? (
                          <CircularProgress size={24} />
                        ) : (
                          <CloudUploadIcon color="primary" sx={{ fontSize: 32 }} />
                        )}
                        <Typography variant="body2" fontWeight={600} color="text.primary">
                          {uploadingPrimary ? "Uploading image..." : "Upload Primary Product Image"}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          JPG, PNG, or WEBP
                        </Typography>
                        <input
                          type="file"
                          hidden
                          accept="image/png,image/jpeg,image/jpg,image/webp"
                          onChange={handlePrimaryImageUpload}
                        />
                      </Button>
                    )}

                    {showPrimaryUrlInput && (
                      <TextField
                        label="Primary Image URL"
                        size="small"
                        fullWidth
                        value={formData.primaryImage}
                        onChange={(e) => {
                          const nextVal = e.target.value;
                          setBrokenImages((prev) => {
                            if (!prev[nextVal]) return prev;
                            const next = { ...prev };
                            delete next[nextVal];
                            return next;
                          });
                          handleChange("primaryImage", nextVal);
                        }}
                        placeholder="https://... image link"
                        sx={{ mt: 1.5 }}
                      />
                    )}
                  </Box>

                  <Divider />

                  {/* Gallery Images Upload */}
                  <Box>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" sx={{ mb: 1 }}>
                      <Typography variant="caption" fontWeight={600} color="text.secondary">
                        Gallery Images ({formData.galleryImages.length})
                      </Typography>
                      <Button
                        size="small"
                        startIcon={<LinkIcon fontSize="small" />}
                        onClick={() => setShowGalleryUrlInput((prev) => !prev)}
                        sx={{ textTransform: "none", fontSize: "0.75rem", p: 0.25 }}
                      >
                        {showGalleryUrlInput ? "Hide URL" : "Add URL"}
                      </Button>
                    </Stack>

                    <Button
                      component="label"
                      variant="outlined"
                      size="small"
                      fullWidth
                      disabled={uploadingGallery}
                      startIcon={
                        uploadingGallery ? (
                          <CircularProgress size={16} color="inherit" />
                        ) : (
                          <CloudUploadIcon />
                        )
                      }
                      sx={{ textTransform: "none", py: 1, borderStyle: "dashed" }}
                    >
                      {uploadingGallery ? "Uploading gallery images..." : "Upload Gallery Images"}
                      <input
                        type="file"
                        hidden
                        multiple
                        accept="image/png,image/jpeg,image/jpg,image/webp"
                        onChange={handleGalleryImagesUpload}
                      />
                    </Button>

                    {showGalleryUrlInput && (
                      <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                        <TextField
                          size="small"
                          fullWidth
                          placeholder="Add image URL..."
                          value={newGalleryInput}
                          onChange={(e) => setNewGalleryInput(e.target.value)}
                        />
                        <Button variant="outlined" size="small" onClick={handleAddGalleryImage}>
                          Add
                        </Button>
                      </Stack>
                    )}

                    {formData.galleryImages.length > 0 && (
                      <Grid container spacing={1} sx={{ mt: 1 }}>
                        {formData.galleryImages.map((img, idx) => (
                          <Grid item xs={4} key={idx}>
                            <Box
                              sx={{
                                position: "relative",
                                borderRadius: 1.5,
                                overflow: "hidden",
                                border: `1px solid ${theme.palette.divider}`,
                                bgcolor: alpha(theme.palette.grey[500], 0.06),
                                height: 76,
                              }}
                            >
                              {brokenImages[img] ? (
                                <Stack
                                  alignItems="center"
                                  justifyContent="center"
                                  sx={{ width: "100%", height: "100%", color: "text.secondary" }}
                                >
                                  <ImageIcon sx={{ fontSize: 22, opacity: 0.5 }} />
                                </Stack>
                              ) : (
                                <Box
                                  component="img"
                                  src={getImagePreviewSrc(img)}
                                  alt={`Gallery ${idx + 1}`}
                                  onError={() =>
                                    setBrokenImages((prev) => ({
                                      ...prev,
                                      [img]: true,
                                    }))
                                  }
                                  sx={{
                                    width: "100%",
                                    height: "100%",
                                    objectFit: "cover",
                                    display: "block",
                                  }}
                                />
                              )}
                              <Tooltip title="Remove image">
                                <IconButton
                                  size="small"
                                  onClick={() => handleRemoveGalleryImage(idx)}
                                  sx={{
                                    position: "absolute",
                                    top: 2,
                                    right: 2,
                                    p: 0.25,
                                    bgcolor: "rgba(255,255,255,0.9)",
                                    color: "error.main",
                                    "&:hover": { bgcolor: "#FFFFFF" },
                                  }}
                                >
                                  <CloseIcon sx={{ fontSize: 14 }} />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </Grid>
                        ))}
                      </Grid>
                    )}
                  </Box>

                  <TextField
                    label="Product Video URL (Optional)"
                    size="small"
                    fullWidth
                    value={formData.videoUrl}
                    onChange={(e) => handleChange("videoUrl", e.target.value)}
                    placeholder="YouTube or MP4 link"
                  />
                </Stack>
              </CardContent>
            </Card>

            {/* Card 8: Search Tags */}
            <Card elevation={1} sx={{ borderRadius: 2 }}>
              <CardHeader
                title="Tags & Keywords"
                titleTypographyProps={{ variant: "subtitle1", fontWeight: 700 }}
              />
              <Divider />
              <CardContent sx={{ p: 2.5 }}>
                <Stack direction="row" spacing={1} sx={{ mb: 1.5 }}>
                  <TextField
                    size="small"
                    fullWidth
                    placeholder="Enter tag (e.g. bluetooth)..."
                    value={newTagInput}
                    onChange={(e) => setNewTagInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddTag();
                      }
                    }}
                  />
                  <Button variant="outlined" size="small" onClick={handleAddTag}>
                    Add
                  </Button>
                </Stack>

                <Stack direction="row" spacing={0.8} flexWrap="wrap" sx={{ gap: 0.8 }}>
                  {formData.tags.map((tag) => (
                    <Chip
                      key={tag}
                      label={`#${tag}`}
                      size="small"
                      onDelete={() => handleRemoveTag(tag)}
                    />
                  ))}
                </Stack>
              </CardContent>
            </Card>
          </Stack>
        </Grid>
      </Grid>
    </Box>
  );
}
