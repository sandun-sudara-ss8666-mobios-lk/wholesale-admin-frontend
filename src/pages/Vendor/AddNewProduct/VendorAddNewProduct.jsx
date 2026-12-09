import PropTypes from "prop-types";
import { catalogListingChanges, catalogProductDetails, masterProductChanges } from "./catalogProductDetails";
import WholesaleCatalogService from "../../../service/WholesaleCatalogService";
import { useEffect, useState } from "react";
import {
  Alert,
  Box,
  Breadcrumbs,
  Button,
  Chip,
  CircularProgress,
  Container,
  Divider,
  Grid,
  Link as MuiLink,
  Stack,
  Typography,
} from "@mui/material";
import {
  PropaneTank,
  FileUpload as ImportCsvIcon,
  ViewInArOutlined as CubeIcon,
  EditOutlined as EditBadgeIcon,
  CollectionsOutlined as MediaIcon,
  Inventory2Outlined as PricingIcon,
  CampaignOutlined as PublishIcon,
  LocalOfferOutlined as SpecIcon,
  TuneOutlined as VariationIcon,
  SaveOutlined as SaveIcon,
  VisibilityOutlined as PreviewIcon,
  RestartAlt as ResetIcon,
} from "@mui/icons-material";
// import AddNewProducts from '../../../components/Vendor/AddNewProduct/AddNewProduct';
import AddNewProducts from "../../../components/Vendor/AddNewProductNew/AddNewProduct";
import GeneralSetup from "../../../components/Vendor/AddNewProduct/GeneralSetup";
import Status from "../../../components/Vendor/AddNewProduct/Status";
import PricingAndOthers from "../../../components/Vendor/AddNewProduct/PricingAndOthers";
import ProductVariationSetup from "../../../components/Vendor/AddNewProduct/ProductVariationSetup";
import { yupResolver } from "@hookform/resolvers/yup";
import ProductVideo from "../../../components/Vendor/AddNewProduct/ProductVideo";
import ProductSpecification from "../../../components/Vendor/AddNewProduct/ProductSpecification";
import ProductThumbnail from "../../../components/Vendor/AddNewProduct/ProductThumbnail";
import UploadAdditionalImage from "../../../components/Vendor/AddNewProduct/UploadAdditionalImage";
import MasterProductSectionCard from "../../../components/Admin/CentralCatalog/MasterProductSectionCard";
import { FormProvider, useForm } from "react-hook-form";
import { apiPost } from "../../../api/apiManager";
import { useOrderShopId } from "../../../hooks/useSpecialData";
import { useNavigate, useParams } from "react-router-dom";
import { useUserRole, useShopId } from "../../../hooks/useUserData";
import { combinedProductSchema, masterProductSchema } from "../../../schema/AddProduct/combinedProductSchema";
import ProductPreviewModal from "../../../components/Vendor/AddNewProduct/ProductPreviewModal";
import BulkCatalogImportModal from "../../../components/Admin/CentralCatalog/BulkCatalogImportModal";
import { showAlterToast } from "../../../utils/swalHelper.js";

// brands/list

function VendorAddNewProduct({ masterCatalog = false }) {
  const { catalogId, id } = useParams();
  return <StoreProductForm key={catalogId || id || String(masterCatalog)} id={catalogId || id}
    masterCatalog={masterCatalog} catalogListing={Boolean(catalogId)} />;
}

VendorAddNewProduct.propTypes = { masterCatalog: PropTypes.bool };

function StoreProductForm({ id, masterCatalog, catalogListing }) {
  const catalogMode = masterCatalog || catalogListing;
  const vendorShopId = useShopId();
  const [source, setSource] = useState(null);
  const [loadError, setLoadError] = useState("");
  const shopId = useOrderShopId();
  const navigate = useNavigate();
  const userRole = useUserRole();
  const [hasVariationStock, setHasVariationStock] = useState([]);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [hasBulkImported, setHasBulkImported] = useState(false);
  const [productDetails, setProductDetails] = useState(null);

  const methods = useForm({
    defaultValues: {
      status: 1,
      productName: "",
      description: "",
      shortDescription: "",
      productType: "",
      bundle: null,
      category: null,
      subCategory: null,
      subSubCategory: null,
      subSubSubCategory: null,
      brand: null,
      productSKU: "",
      unit: "",
      searchtags: [],
      unitPrice: "",
      dropshipPrice: "",
      price_currency: "",
      MinimumOrderQty: "",
      CurrentStockQty: "",
      DiscountAmount: "",
      DiscountType: "NONE",
      TaxAmount: "0",
      taxType: "",
      TaxCalculation: "INCLUDE",
      ShippingCost: "",
      ShippingDays: "",
      shippingCostMultiply: false,
      thumbnail: "",
      productImages: [],
      link: "",
      videoProvider: "YOUTUBE",
      youtubeLink: "",
      attributeValues: [],
      combinations: [],
      enableQuotation: false,
      enableBuyNow: catalogMode,
      showStocks: catalogMode,
      freeShipping: false,
      ShippingMethod: [],
      processingFeeEnabled: true,
      processingFeeName: "Processing Fee",
      processingFee: "50",
      specifications: [],
      NewProductBadge: "N",
      FeatureProduct: "N",
      ClearanceSale: "N",
      BadgeLabel: "",
    },
    resolver: yupResolver(
      catalogListing
        ? combinedProductSchema.pick(["productName", "shortDescription", "description", "unitPrice"])
        : masterCatalog
        ? masterProductSchema
        : combinedProductSchema
    ),
  });

  const {
    clearErrors,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { isSubmitting, errors },
    watch,
  } = methods;

  // Debug: Log form errors to see validation issues
  useEffect(() => {
    if (Object.keys(errors).length > 0) {
      console.log("Form validation errors:", errors);
    }
  }, [errors]);


  const productType = id
    ? productDetails?.product_type?.id?.toString()
    : watch("productType");

  const discountType = watch("DiscountType");

  // Clear DiscountAmount when DiscountType changes to NONE
  useEffect(() => {
    if (discountType === "NONE") {
      setValue("DiscountAmount", "");
      clearErrors("DiscountAmount");
    }
  }, [discountType, setValue, clearErrors]);

  const fetchProductDetails = async () => {
    if (id) {
      try {
        const response = await apiPost({
          path: "/products/view",
          requestBody: { product_id: id },
        });
        if (response.data.data.catalog_product_id) {
          navigate("/catalog/publish/" + response.data.data.catalog_product_id, { replace: true });
          return;
        }
        setProductDetails(response.data.data);
      } catch (error) {
        console.error("Error fetching product details:", error);
      }
    }
  };

  useEffect(() => {
    if (id && !catalogMode) {
      fetchProductDetails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  useEffect(() => {
    if (productDetails) {
      setValue("thumbnail", productDetails.thumbnail, { shouldValidate: true });
      clearErrors("thumbnail");

      const productImages = productDetails.image.map((img) => img.name);

      setValue("productImages", productImages, { shouldValidate: true });
      clearErrors("productImages");
    }
  }, [productDetails, setValue, clearErrors]);

  useEffect(() => {
    if (!catalogMode || !id || (catalogListing && !vendorShopId)) return;
    let active = true;
    const request = masterCatalog ? WholesaleCatalogService.getMasterProductById(id)
      : WholesaleCatalogService.getVendorCatalogProductById(vendorShopId, id);
    request.then(({ data }) => {
      if (!active) return;
      const details = catalogProductDetails(data);
      const currentVariants = Array.isArray(data.variants) ? data.variants : [];
      const savedCombinations = Array.isArray(data.details?.combinations)
        ? data.details.combinations
        : [];
      reset({
        ...methods.getValues(),
        ...data.details,
        ...(masterCatalog
          ? {
              CurrentStockQty: String(data.stock ?? details.current_stock ?? ""),
              combinations: currentVariants.map((variant) => ({
                ...savedCombinations.find(
                  (combination) =>
                    combination.attributeVariation === variant.name,
                ),
                attributeVariation: variant.name,
                stock: variant.stock,
              })),
            }
          : {}),
        unitPrice: String(details.unit_price),
        ...(masterCatalog
          ? {
              dropshipPrice:
                details.dropship_price !== "" &&
                details.dropship_price !== null &&
                details.dropship_price !== undefined
                  ? String(details.dropship_price)
                  : "",
            }
          : {}),
        productName: details.name,
        shortDescription: details.short_description,
        description: details.description,
      });
      setSource(data);
      setProductDetails(details);
    }).catch(() => { if (active) setLoadError("Could not load the catalog product."); });
    return () => { active = false; };
  }, [catalogMode, catalogListing, id, masterCatalog, vendorShopId, reset, methods]);

  const handleFormSubmit = async (data) => {
    if (catalogMode) {
      try {
        if (masterCatalog) {
          const payload = masterProductChanges(data, source);
          if (id) await WholesaleCatalogService.updateMasterProduct(id, payload);
          else await WholesaleCatalogService.createMasterProduct(payload);
        } else {
          await WholesaleCatalogService.updateShopListing(vendorShopId, id, { ...catalogListingChanges(data), published: true });
        }
        navigate(masterCatalog ? "/central-catalog/products" : "/catalog/my-products");
      } catch (error) {
        showAlterToast({ icon: "error", title: error.response?.data?.message || "Could not save the catalog product." });
      }
      return;
    }
    console.log("Form submitted data:", data);
    console.log("DiscountType:", data.DiscountType);
    console.log("DiscountAmount:", data.DiscountAmount);
    console.log("TaxCalculation:", data.TaxCalculation);
    console.log("TaxAmount:", data.TaxAmount);

    // Defensive guard: ensure TaxCalculation has a valid value
    if (!data.TaxCalculation) {
      console.log('TaxCalculation missing — defaulting to INCLUDE');
      setValue("TaxCalculation", "INCLUDE");
      data.TaxCalculation = "INCLUDE";
    }

    // Clean up discount amount if type is NONE
    if (data.DiscountType === "NONE" && data.DiscountAmount) {
      console.log("Clearing DiscountAmount since DiscountType is NONE");
      setValue("DiscountAmount", "");
      data.DiscountAmount = "";
    }

    console.log("Proceeding with form submission without validation");

    if (id !== undefined) {
      handleUpdateData(data);
    } else {
      handleSubmitData(data);
    }
  };

  const handleSubmitData = async (data) => {

    console.log("submitted data : ", data);
    const preparedAttributeValues = (data.attributeValues || []).map(
      (attr) => ({
        attributeId: attr.attributeId,
        values: attr.values,
      })
    );

    const preparedCombinations = (data.combinations || []).map((comb) => ({
      variation: comb.attributeVariation,
      image: comb.image,
      price: parseFloat(comb.price),
      sku: comb.sku,
      stock: parseInt(comb.stock),
    }));

    const preparedSpecifications = (data.specifications || [])
      .filter((spec) => spec.specification && spec.details)
      .map((spec) => ({
        name: spec.specification,
        value: spec.details,
      }));

    const selectedShippingMethods = data.ShippingMethod || [];
    const isShippingAvailable =
      selectedShippingMethods.includes("ShippingAvailable");
    const isPickupAvailable =
      selectedShippingMethods.includes("PickupAvailable");

    const payload = {
      shop_id: shopId,
      vendor_bundle_id: data.bundle,
      is_admin: userRole === "Admin" ? "Y" : "N",
      name: data.productName,
      description: data.description,
      short_description: data.shortDescription,
      product_type_id: data.productType,
      category_id: data.category?.value,
      sub_category_id: data.subCategory?.value,
      sub_sub_category_id: data.subSubCategory?.value || null,
      sub_sub_sub_category_id: data.subSubSubCategory?.value || null,
      brand_id: data.brand?.value || null,
      sku: productType == "2" ? data.productSKU : null,
      unit: productType == "2" ? data.unit : null,
      search_tag: data.searchtags,
      price_currency: data.price_currency || null,
      unit_price: parseFloat(data.unitPrice.replace(/,/g, "")),

      minimum_order_qty:
        productType == "2" ? parseInt(data.MinimumOrderQty, 10) : null,
      qty: productType == "2" ? parseInt(data.CurrentStockQty, 10) : null,
      discount: data.DiscountType === "NONE" ? "0" : data.DiscountAmount || "0",
      discount_type: data.DiscountType || "NONE",
      tax: data.TaxAmount,
      tax_type: "PERCENT",
      tax_model: data.TaxCalculation,
      shipping_cost: productType == "2" ? parseFloat(data.ShippingCost) : null,
      shipping_days:
        productType == "2" ? parseInt(data.ShippingDays, 10) : null,
      multiply_qty: productType == "2" ? data.shippingCostMultiply : false,
      thumbnail: data.thumbnail,
      product_images: data.productImages,
      video_provider: "YOUTUBE",
      video_url: data.link || data.youtubeLink || "",
      refundable: false,
      meta_title: "null",
      meta_description: "null",
      meta_image: "null",
      attributeValues: productType == "2" ? preparedAttributeValues : [],
      combinations: productType == "2" ? preparedCombinations : [],
      specifications: preparedSpecifications,
      is_quotation_enabled: data.enableQuotation,
      is_buy_enabled: data.enableBuyNow,
      is_show_stock: data.showStocks,
      is_shipping_available: isShippingAvailable,
      is_pickup_available: isPickupAvailable,
      free_shipping: data.freeShipping,
      is_processing_fee: Boolean(data.processingFeeEnabled),
      processing_fee_name: data.processingFeeEnabled
        ? data.processingFeeName.trim()
        : null,
      processing_fee: data.processingFeeEnabled
        ? parseFloat(data.processingFee)
        : null,
      is_new_product: data.NewProductBadge,
      badge_label: data.BadgeLabel,
      is_featured: data.FeatureProduct,
      is_stock_clearance: data.ClearanceSale,
      status: data.status !== undefined && data.status !== "" ? Number(data.status) : 1,
    };

    try {
      await apiPost({
        path: "/products/create",
        requestBody: payload,
      });
      showAlterToast({
        icon: "success",
        title: "Product added successfully!",
      });
      reset();
      setTimeout(() => {
        if (userRole === "Admin") {
          navigate("/in-house-products/products-list");
        } else if (userRole === "Vendor") {
          navigate("/products/product-list");
        }
      }, 1000);
    } catch (error) {
      if (error.response && error.response.data) {
        const backendMessages =
          error.response.data.message ||
          "An error occurred while processing your request.";
        console.error("Error response from API:", backendMessages);
        showAlterToast({
          icon: "error",
          title: "Error adding product!",
          text: backendMessages,
        });
      } else {
        console.error("Error submitting product:", error);
        showAlterToast({
          icon: "error",
          title: "Error adding product!",
          text: "An unexpected error occurred. Please try again later.",
        });
      }
    }
  };

  const handleUpdateData = async (data) => {
    const preparedAttributeValues = data.attributeValues.map((attr) => ({
      attributeId: attr.attributeId,
      values: attr.values,
    }));

    const preparedCombinations = data.combinations.map((comb) => ({
      variation: comb.attributeVariation,
      image: comb.image,
      price: parseFloat(comb.price),
      sku: comb.sku,
      stock: parseInt(comb.stock, 10),
    }));

    const preparedSpecifications = (data.specifications || [])
      .filter((spec) => spec.specification && spec.details)
      .map((spec) => ({
        name: spec.specification,
        value: spec.details,
      }));

    const selectedShippingMethods = data.ShippingMethod || [];
    const isShippingAvailable =
      selectedShippingMethods.includes("ShippingAvailable");
    const isPickupAvailable =
      selectedShippingMethods.includes("PickupAvailable");

    const requestBody = {
      product_id: id,
      shop_id: shopId,
      vendor_bundle_id: data.bundle,
      name: data.productName,
      description: data.description,
      short_description: data.shortDescription,
      product_type_id: data.productType,
      category_id: data.category?.value,
      sub_category_id: data.subCategory?.value,
      sub_sub_category_id: data.subSubCategory?.value || null,
      sub_sub_sub_category_id: data.subSubSubCategory?.value || null,
      brand_id: data.brand?.value || null,
      sku: productType === "2" ? data.productSKU : null,
      unit: productType === "2" ? data.unit : null,
      search_tag: data.searchtags,
      price_currency: data.price_currency || null,
      unit_price: parseFloat(data.unitPrice),
      minimum_order_qty:
        productType === "2" ? parseInt(data.MinimumOrderQty, 10) : null,
      qty: productType === "2" ? parseInt(data.CurrentStockQty, 10) : null,
      discount:
        data.DiscountType === "NONE" ? "0" : String(data.DiscountAmount || "0"),
      discount_type: data.DiscountType || "NONE",
      tax: String(data.TaxAmount),
      tax_type: "PERCENT",
      tax_model: data.TaxCalculation,
      shipping_cost: productType === "2" ? parseFloat(data.ShippingCost) : null,
      shipping_days:
        productType === "2" ? parseInt(data.ShippingDays, 10) : null,
      multiply_qty: productType === "2" ? data.shippingCostMultiply : false,
      thumbnail: data.thumbnail || productDetails.thumbnail,
      product_images: data.productImages,
      video_provider: "YOUTUBE",
      video_url: data.link || data.youtubeLink || "",
      refundable: false,
      meta_title: "null",
      meta_description: "null",
      meta_image: "null",
      attributeValues: productType === "2" ? preparedAttributeValues : [],
      combinations: productType === "2" ? preparedCombinations : [],
      specifications: preparedSpecifications,
      is_quotation_enabled: data.enableQuotation,
      is_buy_enabled: data.enableBuyNow,
      is_show_stock: data.showStocks,
      is_shipping_available: isShippingAvailable,
      is_pickup_available: isPickupAvailable,
      free_shipping: data.freeShipping,
      is_processing_fee: Boolean(data.processingFeeEnabled),
      processing_fee_name: data.processingFeeEnabled
        ? data.processingFeeName.trim()
        : null,
      processing_fee: data.processingFeeEnabled
        ? parseFloat(data.processingFee)
        : null,
      is_new_product: data.NewProductBadge,
      badge_label: data.BadgeLabel,
      is_featured: data.FeatureProduct,
      is_stock_clearance: data.ClearanceSale,
      status:
        data.status !== undefined && data.status !== ""
          ? Number(data.status)
          : productDetails?.status ?? 1,
    };

    try {
      await apiPost({
        path: "/products/update",
        requestBody: requestBody,
      });
      showAlterToast({
        icon: "success",
        title: "Product updated successfully!",
      });
      reset();
      setTimeout(() => {
        if (userRole === "Admin") {
          navigate("/in-house-products/products-list");
        } else if (userRole === "Vendor") {
          navigate("/products/product-list");
        }
      }, 1000);
    } catch (error) {
      if (error.response && error.response.data) {
        const backendMessages =
          error.response.data.message ||
          "An error occurred while processing your request.";
        console.error("Error response from API:", backendMessages);
        showAlterToast({
          icon: "error",
          title: "Error adding product!",
          text: backendMessages,
        });
      } else {
        console.error("Error submitting product:", error);
        showAlterToast({
          icon: "error",
          title: "Error adding product!",
          text: "An unexpected error occurred. Please try again later.",
        });
      }
    }
  };

  const handlePreview = () => {
    setIsPreviewOpen(true);
  };

  const handleClosePreview = () => {
    setIsPreviewOpen(false);
  };

  useEffect(() => {
    if (productType == "1") {
      setValue("brand", null);
      setValue("productSKU", "");
      setValue("unit", "");
      setValue("searchtags", []);
      setValue("MinimumOrderQty", "");
      setValue("CurrentStockQty", "");
      setValue("ShippingCost", "");
      setValue("ShippingDays", "");
      setValue("shippingCostMultiply", false);
      setValue("attributeValues", []);
      setValue("combinations", []);
      setValue("ShippingMethod", []);
    }

    // Set default values for required fields if they're empty
    const currentValues = methods.getValues();
    if (!currentValues.DiscountType) {
      setValue("DiscountType", "NONE");
    }
    if (!currentValues.TaxCalculation) {
      setValue("TaxCalculation", "INCLUDE");
    }
    if (!currentValues.TaxAmount) {
      setValue("TaxAmount", "0");
    }
  }, [productType, setValue, methods]);

  if (loadError) return <Alert severity="error">{loadError}</Alert>;
  if (id && catalogMode && !source) return <CircularProgress aria-label="Loading catalog product" />;
  const locked = catalogListing ? { inert: "", "aria-disabled": true } : {};

  if (masterCatalog) {
    const errorCount = Object.keys(errors).length;

    return (
      <FormProvider {...methods}>
        <Box sx={{ bgcolor: "#F8FAFC", minHeight: "100vh", py: 3, px: { xs: 2, md: 3 } }}>
          <Container maxWidth="xl" disableGutters>
            {/* Top Breadcrumb & Header */}
            {/* <Breadcrumbs sx={{ mb: 1.25, fontSize: "0.82rem", color: "#64748B" }}>
              <MuiLink
                component="button"
                type="button"
                underline="hover"
                color="#64748B"
                onClick={() => navigate("/central-catalog/products")}
                sx={{ fontWeight: 500, cursor: "pointer" }}
              >
                Central Catalog
              </MuiLink>
              <Typography color="#0F172A" fontSize="0.82rem" fontWeight={600}>
                {id ? "Edit Master Product" : "Add Master Product"}
              </Typography>
            </Breadcrumbs> */}

            <Box
              sx={{
                display: "flex",
                alignItems: { xs: "flex-start", md: "center" },
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 2,
                mb: 3,
              }}
            >
              <Stack direction="row" spacing={1.5} alignItems="center">
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: 2,
                    bgcolor: "#EFF6FF",
                    border: "1px solid #DBEAFE",
                    color: "#1D4ED8",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <CubeIcon sx={{ fontSize: 24 }} />
                </Box>
                <Box>
                  <Typography variant="h5" fontWeight={800} color="#0F172A" sx={{ lineHeight: 1.2 }}>
                    {id ? "Edit Master Product" : "Add Master Product"}
                  </Typography>
                  <Typography variant="body2" color="#64748B" sx={{ mt: 0.3 }}>
                    Create a new product or update an existing one in the master product list.
                  </Typography>
                </Box>
              </Stack>

              <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap">
                <Chip
                  icon={<EditBadgeIcon sx={{ fontSize: 15 }} />}
                  label={id ? "Editing Product" : "New Master Product"}
                  size="small"
                  sx={{
                    height: 30,
                    fontWeight: 600,
                    bgcolor: "#EFF6FF",
                    color: "#1D4ED8",
                    border: "1px solid #BFDBFE",
                    "& .MuiChip-icon": { color: "#1D4ED8" },
                  }}
                />
                {id && (
                  <Chip
                    label={`Product ID: ${id}`}
                    size="small"
                    sx={{
                      height: 30,
                      fontWeight: 600,
                      bgcolor: "#FFFFFF",
                      color: "#334155",
                      border: "1px solid #CBD5E1",
                    }}
                  />
                )}
                {!id && (
                  <Button
                    variant="outlined"
                    size="small"
                    startIcon={<ImportCsvIcon />}
                    onClick={() => setBulkImportOpen(true)}
                    sx={{
                      textTransform: "none",
                      fontWeight: 600,
                      borderRadius: 1.5,
                      bgcolor: "#FFFFFF",
                      borderColor: "#CBD5E1",
                      color: "#0F172A",
                      "&:hover": { borderColor: "#0284C7", color: "#0284C7", bgcolor: "#F0F9FF" },
                    }}
                  >
                    Bulk Upload (CSV)
                  </Button>
                )}
              </Stack>
            </Box>

            {errorCount > 0 && (
              <Alert severity="error" sx={{ mb: 2.5, borderRadius: 2 }}>
                Please complete all required fields highlighted below before saving ({errorCount}{" "}
                {errorCount === 1 ? "field requires" : "fields require"} attention).
              </Alert>
            )}

            <Box component="form" onSubmit={handleSubmit(handleFormSubmit)}>
              <Grid container spacing={2.5} alignItems="flex-start">
                {/* Left Column: Basic Information, Variations, Specifications */}
                <Grid item xs={12} lg={7}>
                  <Stack spacing={2.5}>
                    <MasterProductSectionCard
                      title="Basic Information"
                      icon={<CubeIcon sx={{ fontSize: 20 }} />}
                    >
                      <AddNewProducts
                        catalogMode={catalogMode}
                        catalogListing={catalogListing}
                        masterLayout
                        control={control}
                        handleSubmit={handleSubmit}
                        productType={productType}
                        setValue={setValue}
                        productDetails={productDetails}
                        id={id}
                      />

                      <Divider sx={{ my: 2.5 }} />

                      <Typography
                        variant="caption"
                        fontWeight={700}
                        color="#64748B"
                        textTransform="uppercase"
                        sx={{ display: "block", mb: 1.5 }}
                      >
                        Classification &amp; Catalog Attributes
                      </Typography>

                      <GeneralSetup
                        catalogMode={catalogMode}
                        masterLayout
                        control={control}
                        setValue={setValue}
                        productType={productType}
                        productDetails={productDetails}
                        id={id}
                      />
                    </MasterProductSectionCard>

                    {productType != "1" && (
                      <MasterProductSectionCard
                        title="Product Variations"
                        subtitle="Optional attribute combinations"
                        icon={<VariationIcon sx={{ fontSize: 20 }} />}
                      >
                        <ProductVariationSetup
                          masterLayout
                          control={control}
                          setValue={setValue}
                          setVariationStock={setHasVariationStock}
                          productDetails={productDetails}
                          id={id}
                        />
                      </MasterProductSectionCard>
                    )}

                    <MasterProductSectionCard
                      title="Specifications"
                      icon={<SpecIcon sx={{ fontSize: 20 }} />}
                    >
                      <ProductSpecification
                        masterLayout
                        control={control}
                        setValue={setValue}
                        productDetails={productDetails}
                        id={id}
                      />
                    </MasterProductSectionCard>
                  </Stack>
                </Grid>

                {/* Right Column: Product Media, Pricing & Inventory, Publishing, Actions */}
                <Grid item xs={12} lg={5}>
                  <Stack spacing={2.5}>
                    <MasterProductSectionCard
                      title="Product Media"
                      subtitle="Add product images and video."
                      icon={<MediaIcon sx={{ fontSize: 20 }} />}
                    >
                      <Grid container spacing={2} alignItems="flex-start">
                        <Grid item xs={12} sm={6}>
                          <ProductThumbnail
                            masterLayout
                            control={control}
                            setValue={setValue}
                            productDetails={productDetails}
                            id={id}
                          />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                          <UploadAdditionalImage
                            masterLayout
                            control={control}
                            setValue={setValue}
                            productDetails={productDetails}
                            id={id}
                          />
                        </Grid>
                      </Grid>

                      <Divider sx={{ my: 2 }} />

                      <ProductVideo
                        masterLayout
                        control={control}
                        setValue={setValue}
                        productDetails={productDetails}
                        id={id}
                      />
                    </MasterProductSectionCard>

                    <MasterProductSectionCard
                      title="Pricing & Inventory"
                      icon={<PricingIcon sx={{ fontSize: 20 }} />}
                    >
                      <PricingAndOthers
                        catalogListing={catalogListing}
                        masterLayout
                        control={control}
                        setValue={setValue}
                        hasVariationStock={hasVariationStock}
                        productType={productType}
                        productDetails={productDetails}
                        id={id}
                      />
                    </MasterProductSectionCard>

                    <MasterProductSectionCard
                      title="Publishing"
                      icon={<PublishIcon sx={{ fontSize: 20 }} />}
                    >
                      <Status
                        masterLayout
                        control={control}
                        productDetails={productDetails}
                        setValue={setValue}
                      />
                    </MasterProductSectionCard>

                    {/* Action Footer Bar */}
                    <Box
                      sx={{
                        display: "flex",
                        flexWrap: "wrap",
                        justifyContent: "flex-end",
                        gap: 1.25,
                        pt: 0.5,
                      }}
                    >
                      <Button
                        variant="outlined"
                        onClick={() => navigate("/central-catalog/products")}
                        sx={{
                          textTransform: "none",
                          fontWeight: 600,
                          borderRadius: 1.5,
                          bgcolor: "#FFFFFF",
                          borderColor: "#CBD5E1",
                          color: "#334155",
                          px: 2.25,
                        }}
                      >
                        Cancel
                      </Button>

                      <Button
                        variant="outlined"
                        startIcon={<ResetIcon fontSize="small" />}
                        onClick={() => window.location.reload()}
                        sx={{
                          textTransform: "none",
                          fontWeight: 600,
                          borderRadius: 1.5,
                          bgcolor: "#FFFFFF",
                          borderColor: "#CBD5E1",
                          color: "#334155",
                        }}
                      >
                        Reset
                      </Button>

                      <Button
                        variant="outlined"
                        startIcon={<PreviewIcon fontSize="small" />}
                        onClick={handlePreview}
                        sx={{
                          textTransform: "none",
                          fontWeight: 600,
                          borderRadius: 1.5,
                          bgcolor: "#FFFFFF",
                          borderColor: "#0284C7",
                          color: "#0284C7",
                        }}
                      >
                        Preview
                      </Button>

                      <Button
                        type="submit"
                        variant="contained"
                        disabled={isSubmitting}
                        startIcon={
                          isSubmitting ? (
                            <CircularProgress size={16} sx={{ color: "#FFFFFF" }} />
                          ) : (
                            <SaveIcon fontSize="small" />
                          )
                        }
                        sx={{
                          textTransform: "none",
                          fontWeight: 700,
                          borderRadius: 1.5,
                          bgcolor: "#1D4ED8",
                          px: 3,
                          boxShadow: "0 2px 8px rgba(29, 78, 216, 0.25)",
                          "&:hover": { bgcolor: "#1E40AF" },
                        }}
                      >
                        {isSubmitting ? "Saving..." : "Save Product"}
                      </Button>
                    </Box>
                  </Stack>
                </Grid>
              </Grid>
            </Box>
          </Container>
        </Box>

        <ProductPreviewModal
          open={isPreviewOpen}
          onClose={handleClosePreview}
          product={methods.getValues()}
        />

        {!id && (
          <BulkCatalogImportModal
            open={bulkImportOpen}
            onClose={() => {
              setBulkImportOpen(false);
              if (hasBulkImported) {
                navigate("/central-catalog/products");
              }
            }}
            onImported={() => setHasBulkImported(true)}
          />
        )}
      </FormProvider>
    );
  }

  return (
    <FormProvider {...methods}>
      <Container
        sx={{
          minWidth: "100%",
          minHeight: "100%",
          paddingY: 2,
          paddingX: { xs: 2 },
        }}
      >
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1.5,
            marginBottom: 2,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <PropaneTank sx={{ fontSize: 30 }} />
            <Typography variant="h5" color="textPrimary">
              {masterCatalog ? (id ? "Edit Master Product" : "Add Master Product") : catalogListing ? "Publish Catalog Product" : id ? "Edit Product" : "Add New Product"}
            </Typography>
          </Box>
          {masterCatalog && !id && (
            <Button
              variant="outlined"
              startIcon={<ImportCsvIcon />}
              onClick={() => setBulkImportOpen(true)}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              Bulk Upload (CSV)
            </Button>
          )}
        </Box>

        <Box
          component="form"
          onSubmit={handleSubmit(handleFormSubmit)}
          sx={id && !masterCatalog ? {
            "& :is([inert] .MuiInputBase-root, .MuiInputBase-root.Mui-disabled, [inert] [contenteditable], [inert] :has(> input[type=file]))": {
              backgroundColor: "#BFDBDF",
              color: "text.disabled",
            },
            "& :is([inert] .MuiOutlinedInput-root, .MuiOutlinedInput-root.Mui-disabled) .MuiOutlinedInput-notchedOutline": {
              borderColor: "#6DCBDC",
            },
            "& [inert] .MuiInputBase-input": {
              WebkitTextFillColor: (theme) => theme.palette.text.disabled,
            },
            "& [inert] :is(.MuiButtonBase-root, .MuiSelect-icon)": {
              color: "action.disabled",
            },
          } : undefined}
        >
          <Grid container spacing={2}>
            <Grid item xs={12} {...locked}>
              <Status
                control={control}
                productDetails={productDetails}
                setValue={setValue}
              />
            </Grid>
            <Grid item xs={12}>
              <AddNewProducts catalogMode={catalogMode} catalogListing={catalogListing}
                control={control}
                handleSubmit={handleSubmit}
                productType={productType}
                setValue={setValue}
                productDetails={productDetails}
                id={id}
              />
            </Grid>
            <Grid item xs={12} {...locked}>
              <GeneralSetup catalogMode={catalogMode}
                control={control}
                setValue={setValue}
                productType={productType}
                productDetails={productDetails}
                id={id}
              />
            </Grid>
            <Grid item xs={12}>
              <PricingAndOthers catalogListing={catalogListing}
                control={control}
                setValue={setValue}
                hasVariationStock={hasVariationStock}
                productType={productType}
                productDetails={productDetails}
                id={id}
              />
            </Grid>
            {productType != "1" && (
              <Grid item xs={12} {...locked}>
                <ProductVariationSetup
                  control={control}
                  setValue={setValue}
                  setVariationStock={setHasVariationStock}
                  productDetails={productDetails}
                  id={id}
                />
              </Grid>
            )}
            <Grid item xs={12} {...locked}>
              <ProductVideo
                control={control}
                setValue={setValue}
                productDetails={productDetails}
                id={id}
              />
            </Grid>
            <Grid item xs={12} {...locked}>
              <ProductSpecification
                control={control}
                setValue={setValue}
                productDetails={productDetails}
                id={id}
              />
            </Grid>
          </Grid>

          <Box
            sx={{
              display: "flex",
              gap: 1,
              justifyContent: "flex-end",
              padding: 2,
            }}
          >
            <Button
              variant="outlined"
              onClick={() => window.location.reload()}
              sx={{
                minWidth: 100,
                textTransform: "uppercase",
                fontWeight: "bold",
              }}
            >
              Reset
            </Button>

            <Button
              variant="outlined"
              onClick={handlePreview}
              sx={{
                minWidth: 100,
                textTransform: "uppercase",
                fontWeight: "bold",
              }}
            >
              Preview
            </Button>

            <Button
              type="submit"
              variant="contained"
              sx={{
                minWidth: 100,
                textTransform: "uppercase",
                fontWeight: "bold",
              }}
              disabled={isSubmitting}
              onClick={() => {
                // Debug: Log current form state before submission
                console.log(
                  "Submit clicked. Current form values:",
                  methods.getValues()
                );
                console.log("Current form errors:", errors);
              }}
            >
              {isSubmitting ? (
                <CircularProgress size={24} sx={{ color: "white" }} />
              ) : (
                "Submit"
              )}
            </Button>
          </Box>
        </Box>
      </Container>

      <ProductPreviewModal
        open={isPreviewOpen}
        onClose={handleClosePreview}
        product={methods.getValues()}
      />

      {masterCatalog && !id && (
        <BulkCatalogImportModal
          open={bulkImportOpen}
          onClose={() => {
            setBulkImportOpen(false);
            if (hasBulkImported) {
              navigate("/central-catalog/products");
            }
          }}
          onImported={() => setHasBulkImported(true)}
        />
      )}
    </FormProvider>
  );
}

StoreProductForm.propTypes = { id: PropTypes.string, masterCatalog: PropTypes.bool.isRequired, catalogListing: PropTypes.bool.isRequired };

export default VendorAddNewProduct;
