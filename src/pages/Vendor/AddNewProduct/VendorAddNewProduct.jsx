import { useEffect, useState } from "react";
import { Alert, Box, Button, CircularProgress, Container, Grid, TextField, Typography, } from "@mui/material";
import { PropaneTank } from "@mui/icons-material";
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
import { apiGet, apiPatch, apiPost } from "../../../api/apiManager";
import { useOrderShopId } from "../../../hooks/useSpecialData";
import { useNavigate, useParams } from "react-router-dom";
import { useUserRole } from "../../../hooks/useUserData";
import { combinedProductSchema } from "../../../schema/AddProduct/combinedProductSchema";
import ProductPreviewModal from "../../../components/Vendor/AddNewProduct/ProductPreviewModal";
import { showAlterToast } from "../../../utils/swalHelper.js";

// brands/list

function VendorAddNewProduct({ wholesale = false }) {
  const { id } = useParams();
  const [wholesalePrice, setWholesalePrice] = useState("");
  const [variantFloors, setVariantFloors] = useState({});
  const [detailFailed, setDetailFailed] = useState(false);
  const shopId = useOrderShopId();
  const navigate = useNavigate();
  const userRole = useUserRole();
  const [hasVariationStock, setHasVariationStock] = useState([]);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);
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
      enableBuyNow: false,
      showStocks: false,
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
    resolver: yupResolver(combinedProductSchema),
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
        if (wholesale) {
          setDetailFailed(false);
          const { data } = await apiGet({ path: "/wholesale/central/products/" + id });
          setWholesalePrice(data.wholesale);
          setVariantFloors({});
          setProductDetails(data);
          return;
        }
        const response = await apiPost({
          path: "/products/view",
          requestBody: { product_id: id },
        });
        setProductDetails(response.data.data);
      } catch (error) {
        if (wholesale) setDetailFailed(true);
        console.error("Error fetching product details:", error);
      }
    }
  };

  useEffect(() => {
    if (id) {
      fetchProductDetails();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, wholesale]);

  function existingVariant(name) {
    return productDetails?.combination?.find(variant => variant.variation === name);
  }

  function variantFloor(name) {
    const existing = existingVariant(name);
    const saved = productDetails?.wholesaleVariants?.find(variant => Number(variant.variant_id) === existing?.id);
    return variantFloors[name] ?? saved?.wholesale ?? wholesalePrice;
  }

  async function saveMaster(payload) {
    const variants = payload.combinations.map(variant => {
      const existing = existingVariant(variant.variation);
      return {
        ...(existing && { id: existing.id }),
        variation: variant.variation, image: variant.image || "", sku: variant.sku || "",
        stock: variant.stock, retail: variant.price, wholesale: Number(variantFloor(variant.variation)),
      };
    });
    const fieldNames = [
      "short_description", "sku", "unit", "video_url", "video_provider", "minimum_order_qty",
      "tax", "tax_type", "tax_model", "discount", "discount_type", "shipping_cost", "shipping_days",
      "free_shipping", "is_shipping_available", "is_pickup_available", "is_processing_fee",
      "processing_fee", "is_buy_enabled", "is_show_stock", "is_featured", "is_stock_clearance",
      "is_new_product", "badge_label", "status",
    ];
    const productFields = Object.fromEntries(fieldNames
      .filter(field => payload[field] != null && !Number.isNaN(payload[field]))
      .map(field => [field, payload[field]]));
    productFields.is_multiply_qty = Boolean(payload.multiply_qty);
    productFields.search_tag = (payload.search_tag || []).join(",");
    const requestBody = {
      title: payload.name, description: payload.description || "",
      images: [...new Set([payload.thumbnail, ...(payload.product_images || [])].filter(Boolean))],
      wholesale: Number(wholesalePrice), retail: payload.unit_price, currency: "LKR",
      stock: variants.length ? variants.reduce((total, variant) => total + variant.stock, 0) : Number(payload.qty || 0),
      categoryId: Number(payload.category_id),
      relations: Object.fromEntries(["product_type", "brand", "sub_category", "sub_sub_category", "sub_sub_sub_category"]
        .map(field => [field, payload[field + "_id"] ? Number(payload[field + "_id"]) : null])),
      productFields, variants, replaceVariants: true, specifications: payload.specifications,
      attributeValues: payload.attributeValues.map(attribute => ({
        attributeId: Number(attribute.attributeId), values: attribute.values,
      })),
    };
    const path = "/wholesale/central/products" + (id ? "/" + id : "");
    await (id ? apiPatch : apiPost)({ path, requestBody });
  }

  useEffect(() => {
    if (productDetails) {
      setValue("thumbnail", productDetails.thumbnail, { shouldValidate: true });
      clearErrors("thumbnail");

      const productImages = productDetails.image.map((img) => img.name);

      setValue("productImages", productImages, { shouldValidate: true });
      clearErrors("productImages");
    }
  }, [productDetails, setValue, clearErrors]);

  const handleFormSubmit = async (data) => {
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
      unit_price: parseFloat(String(data.unitPrice).replace(/,/g, "")),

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
      if (wholesale) await saveMaster(payload);
      else await apiPost({
        path: "/products/create",
        requestBody: payload,
      });
      showAlterToast({
        icon: "success",
        title: "Product added successfully!",
      });
      reset();
      setTimeout(() => {
        if (wholesale) navigate("/central-catalog/products");
        else if (userRole === "Admin") {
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
      unit_price: parseFloat(String(data.unitPrice).replace(/,/g, "")),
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
      if (wholesale) await saveMaster(requestBody);
      else await apiPost({
        path: "/products/update",
        requestBody: requestBody,
      });
      showAlterToast({
        icon: "success",
        title: "Product updated successfully!",
      });
      reset();
      setTimeout(() => {
        if (wholesale) navigate("/central-catalog/products");
        else if (userRole === "Admin") {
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
            gap: 1,
            marginBottom: 2,
          }}
        >
          <PropaneTank sx={{ fontSize: 30 }} />
          <Typography variant="h5" color="textPrimary">
            {id ? "Edit Product" : "Add New Product"}
          </Typography>
        </Box>

        {wholesale && id && productDetails?.id !== id ? (detailFailed ?
          <Alert severity="error">Unable to load the master product.</Alert> : <CircularProgress />) :
        <form onSubmit={handleSubmit(handleFormSubmit)}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <Status
                control={control}
                productDetails={productDetails}
                setValue={setValue}
              />
            </Grid>
            <Grid item xs={12}>
              <AddNewProducts
                control={control}
                handleSubmit={handleSubmit}
                productType={productType}
                setValue={setValue}
                productDetails={productDetails}
                id={id}
              />
            </Grid>
            <Grid item xs={12}>
              <GeneralSetup
                control={control}
                setValue={setValue}
                productType={productType}
                productDetails={productDetails}
                id={id}
              />
            </Grid>
            <Grid item xs={12}>
              <PricingAndOthers
                wholesale={wholesale}
                wholesaleFields={wholesale && <>
                  <Grid item xs={12} md={6}>
                    <TextField fullWidth required label="Wholesale price (LKR)" type="number" value={wholesalePrice}
                      inputProps={{ min: 0, step: "0.01" }} onChange={event => setWholesalePrice(event.target.value)} />
                  </Grid>
                  {(methods.watch("combinations") || []).filter(variant => variant.attributeVariation).map(variant => {
                    const name = variant.attributeVariation;
                    return <Grid item xs={12} md={6} key={name}>
                      <TextField fullWidth required label={name + " wholesale price (LKR)"} type="number"
                        value={variantFloor(name)} inputProps={{ min: 0, step: "0.01" }}
                        onChange={event => setVariantFloors(current => ({ ...current, [name]: event.target.value }))} />
                    </Grid>;
                  })}
                </>}
                control={control}
                setValue={setValue}
                hasVariationStock={hasVariationStock}
                productType={productType}
                productDetails={productDetails}
                id={id}
              />
            </Grid>
            {productType != "1" && (
              <Grid item xs={12}>
                <ProductVariationSetup
                  control={control}
                  setValue={setValue}
                  setVariationStock={setHasVariationStock}
                  productDetails={productDetails}
                  id={id}
                />
              </Grid>
            )}
            <Grid item xs={12}>
              <ProductVideo
                control={control}
                setValue={setValue}
                productDetails={productDetails}
                id={id}
              />
            </Grid>
            <Grid item xs={12}>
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
        </form>}
      </Container>

      <ProductPreviewModal
        open={isPreviewOpen}
        onClose={handleClosePreview}
        product={methods.getValues()}
      />
    </FormProvider>
  );
}

export default VendorAddNewProduct;
