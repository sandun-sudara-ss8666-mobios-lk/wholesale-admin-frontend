import PropTypes from "prop-types";
import ImageService from "../../../service/ImageService";
import WholesaleCatalogService from "../../../service/WholesaleCatalogService";
import { useEffect, useState } from "react";
import { Alert, Stack, MenuItem, TextField, Box, Button, CircularProgress, Container, Grid, Typography, } from "@mui/material";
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
import { FormProvider, useFieldArray, useForm } from "react-hook-form";
import { apiGet, apiPost } from "../../../api/apiManager";
import { useOrderShopId } from "../../../hooks/useSpecialData";
import { useNavigate, useParams } from "react-router-dom";
import { useUserRole, useShopId } from "../../../hooks/useUserData";
import { combinedProductSchema } from "../../../schema/AddProduct/combinedProductSchema";
import ProductPreviewModal from "../../../components/Vendor/AddNewProduct/ProductPreviewModal";
import { showAlterToast } from "../../../utils/swalHelper.js";

// brands/list

function CatalogProductForm({ catalogId, masterCatalog }) {
  const shopId = useShopId();
  const navigate = useNavigate();
  const [item, setItem] = useState(null);
  const [categories, setCategories] = useState([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const { register, reset, handleSubmit, watch, setValue, control } = useForm({
    defaultValues: { title: "", description: "", sellingPrice: "", images: [], wholesale: "", stock: 0, variants: [], categoryId: "" },
  });
  const { fields, append, remove } = useFieldArray({ control, name: "variants" });
  const photos = watch("images");
  const ready = item || (masterCatalog && !catalogId);
  const heading = masterCatalog
    ? (catalogId ? "Edit master product" : "Add master product")
    : (item?.published ? "Edit shop listing" : "Publish catalog product");

  useEffect(() => {
    let active = true;
    if (masterCatalog) apiPost({ path: "/categories/list", requestBody: {} })
      .then(({ data }) => { if (active) setCategories(data.data); })
      .catch(() => { if (active) setError("Could not load product categories. Reload to retry."); });
    return () => { active = false; };
  }, [masterCatalog]);

  useEffect(() => {
    if (!catalogId || (!masterCatalog && !shopId)) return;
    let active = true;
    const request = masterCatalog ? WholesaleCatalogService.getMasterProductById(catalogId)
      : apiGet({ path: "/wholesale/shops/" + shopId + "/catalog/" + catalogId });
    request.then(({ data }) => {
      if (!active) return;
      reset({ title: data.title, description: data.description, sellingPrice: masterCatalog ? data.retail : data.sellingPrice,
        images: data.images, stock: data.stock, wholesale: data.wholesale, categoryId: data.categoryId ?? "", variants: data.variants });
      setItem(data);
    }).catch(() => { if (active) setError("Could not load this catalog product."); });
    return () => { active = false; };
  }, [catalogId, masterCatalog, shopId, reset]);

  async function upload(files) {
    setBusy(true);
    setError("");
    try {
      const names = [];
      for (const file of files) names.push((await ImageService.uploadProductImage({ file })).name);
      setValue("images", [...photos, ...names]);
    } catch (e) { setError(e.message); }
    finally { setBusy(false); }
  }

  async function publish(values) {
    setBusy(true);
    setError("");
    try {
      const { title, description, sellingPrice, images, wholesale, stock, categoryId, variants } = values;
      if (masterCatalog) {
        const payload = { title, description, retail: sellingPrice, images, wholesale, categoryId: Number(categoryId) };
        // Only send inventory the admin changed. A sale may have occurred since this form opened.
        if (!item || stock !== item.stock) payload.stock = stock;
        if (!item || JSON.stringify(variants) !== JSON.stringify(item.variants)) payload.variants = variants;
        if (catalogId) await WholesaleCatalogService.updateMasterProduct(catalogId, payload);
        else await WholesaleCatalogService.createMasterProduct(payload);
        navigate("/central-catalog/products");
      } else {
        await WholesaleCatalogService.updateShopListing(shopId, catalogId, { title, description, sellingPrice, images, published: true });
        navigate("/catalog/my-products");
      }
    } catch (e) {
      setError(e.response?.data?.message || "Could not save this product.");
    } finally { setBusy(false); }
  }

  return <Container maxWidth="md">
    <Stack component="form" spacing={3} onSubmit={handleSubmit(publish)} sx={{ py: 3 }}>
      <Typography variant="h5">{heading}</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      {!ready && !error && <CircularProgress aria-label="Loading product" />}
      {ready && <>
        <TextField label="Product name" required inputProps={{ maxLength: 200 }} {...register("title")} />
        <TextField label="Description" multiline minRows={3} {...register("description")} />
        <TextField label={masterCatalog ? "Default selling price (LKR)" : "Selling price (LKR)"} type="number" required inputProps={{ min: 0, step: "0.01" }}
          {...register("sellingPrice", { valueAsNumber: true })} />
        {masterCatalog ? <>
          <TextField select label="Category" required value={watch("categoryId")} {...register("categoryId")}>
            {categories.map(c => <MenuItem key={c.id} value={c.id}>{c.name}</MenuItem>)}
          </TextField>
          <TextField label="Wholesale price (LKR)" type="number" required inputProps={{ min: 0, step: "0.01" }}
            {...register("wholesale", { valueAsNumber: true })} />
          {fields.length === 0 && <TextField label="Central stock" type="number" required inputProps={{ min: 0, step: 1 }}
            {...register("stock", { valueAsNumber: true })} />}
          {fields.map((field, index) => <Stack key={field.id} direction={{ xs: "column", sm: "row" }} spacing={1}>
            <TextField label="Variant name" required {...register(`variants.${index}.name`)} />
            <TextField label="Variant stock" type="number" required inputProps={{ min: 0, step: 1 }}
              {...register(`variants.${index}.stock`, { valueAsNumber: true })} />
            <Button onClick={() => remove(index)}>Remove variant</Button>
          </Stack>)}
          <Button onClick={() => append({ name: "", stock: 0 })}>Add variant</Button>
        </> : <>
          <Typography>Available stock: {item.stock}</Typography>
          {item.variants.map(v => <Typography key={v.name}>{v.name}: {v.stock}</Typography>)}
        </>}
        <Stack direction="row" spacing={1} flexWrap="wrap">
          {photos.map((name, i) => <Box key={name}>
            <img width="80" alt={i === 0 ? "Primary product image" : "Gallery image"} src={ImageService.getImage({ name, type: "brand" })} />
            <Button disabled={busy} onClick={() => setValue("images", photos.filter((_, n) => n !== i))}>Remove</Button>
          </Box>)}
        </Stack>
        <Button component="label" disabled={busy}>Add images<input hidden type="file" accept="image/*" multiple
          onChange={e => upload(Array.from(e.target.files))} /></Button>
        <Button type="submit" variant="contained" disabled={busy}>{masterCatalog ? "Save master product" : item.published ? "Save listing" : "Publish to my store"}</Button>
      </>}
    </Stack>
  </Container>;
}

CatalogProductForm.propTypes = { catalogId: PropTypes.string, masterCatalog: PropTypes.bool.isRequired };

function VendorAddNewProduct({ masterCatalog = false }) {
  const { catalogId, id } = useParams();
  if (masterCatalog || catalogId) {
    const sourceId = masterCatalog ? id : catalogId;
    return <CatalogProductForm key={sourceId || "new-master"} catalogId={sourceId} masterCatalog={masterCatalog} />;
  }
  return <StoreProductForm />;
}

VendorAddNewProduct.propTypes = { masterCatalog: PropTypes.bool };

function StoreProductForm() {
  const { id } = useParams();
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
    if (id) {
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
        </form>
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
