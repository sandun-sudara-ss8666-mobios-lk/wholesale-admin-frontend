import PropTypes from "prop-types";
import { catalogListingChanges, catalogProductDetails, masterProductChanges } from "./catalogProductDetails";
import WholesaleCatalogService from "../../../service/WholesaleCatalogService";
import { useEffect, useState } from "react";
import { Alert, Box, Button, CircularProgress, Container, Grid, Typography, } from "@mui/material";
import { PropaneTank, FileUpload as ImportCsvIcon } from "@mui/icons-material";
// import AddNewProducts from '../../../components/Vendor/AddNewProduct/AddNewProduct';
import AddNewProducts from "../../../components/Vendor/AddNewProductNew/AddNewProduct";
import GeneralSetup from "../../../components/Vendor/AddNewProduct/GeneralSetup";
import Status from "../../../components/Vendor/AddNewProduct/Status";
import PricingAndOthers from "../../../components/Vendor/AddNewProduct/PricingAndOthers";
import ProductVariationSetup from "../../../components/Vendor/AddNewProduct/ProductVariationSetup";
import { yupResolver } from "@hookform/resolvers/yup";
import ProductVideo from "../../../components/Vendor/AddNewProduct/ProductVideo";
import ProductSpecification from "../../../components/Vendor/AddNewProduct/ProductSpecification";
import { FormProvider, useForm } from "react-hook-form";
import { apiGet, apiPost } from "../../../api/apiManager";
import { useOrderShopId } from "../../../hooks/useSpecialData";
import { useNavigate, useParams } from "react-router-dom";
import { useUserRole, useShopId } from "../../../hooks/useUserData";
import { combinedProductSchema } from "../../../schema/AddProduct/combinedProductSchema";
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
    resolver: yupResolver(catalogListing ? combinedProductSchema.pick(["productName", "shortDescription", "description", "unitPrice"]) : combinedProductSchema),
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
      : apiGet({ path: "/wholesale/shops/" + vendorShopId + "/catalog/" + id });
    request.then(({ data }) => {
      if (!active) return;
      const details = catalogProductDetails(data);
      reset({ ...methods.getValues(), ...data.details, unitPrice: String(details.unit_price),
        productName: details.name, shortDescription: details.short_description, description: details.description });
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
