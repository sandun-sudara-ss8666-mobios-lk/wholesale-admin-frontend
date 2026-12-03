import {Box, Checkbox, CircularProgress, FormControlLabel, Grid, Tab, Tabs, Typography, useTheme,} from "@mui/material";
import PropTypes from "prop-types";
import {useEffect, useState} from "react";
import MTextField from "../../MarketTextField/MTextField";
import MDescription from "../../MarketDescription/MDescription";
import {Controller, useWatch} from "react-hook-form";
import {apiGet, apiPost} from "../../../api/apiManager";
import {useUserId} from "../../../hooks/useUserData";
import ProductThumbnail from "../../../components/Vendor/AddNewProduct/ProductThumbnail";
import UploadAdditionalImage from "../../../components/Vendor/AddNewProduct/UploadAdditionalImage";

function AddNewProducts({
  catalogMode = false,
  catalogListing = false,
  masterLayout = false,
  control,
  handleSubmit,
  setValue,
  productDetails,
  id,
}) {
  const [productTypes, setProductTypes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState(0);
  const userId = useUserId();
  const theme = useTheme();

  // Watch the productType and shortDescription fields from the form state
  const selectedProductType = useWatch({ control, name: "productType" });
  const shortDescValue = useWatch({ control, name: "shortDescription" }) || "";

  // When editing (id exists), prepopulate the form fields including productType.
  useEffect(() => {
    if (id && productDetails) {
      setValue("productName", productDetails.name);
      setValue("description", productDetails.description);
      setValue("shortDescription", productDetails.short_description);
      setValue("enableQuotation", productDetails.is_quotation_enabled);
      setValue("enableBuyNow", productDetails.is_buy_enabled);
      setValue("showStocks", productDetails.is_show_stock);
      setValue("productType", String(productDetails.product_type.id));

      // Set active tab based on product type
      const productTypeIndex = productTypes.findIndex(
        (type) => String(type.id) === String(productDetails.product_type.id)
      );
      setActiveTab(productTypeIndex === -1 ? false : productTypeIndex);
    }
  }, [id, productDetails, setValue, productTypes]);

  useEffect(() => {
    if (productDetails?.bundleProducts[0]?.bundle_package_vendor?.id) {
      const bundleValue =
        productDetails.bundleProducts[0].bundle_package_vendor.id;
      setValue("bundle", bundleValue);
    }
  }, [productDetails, setValue]);

  // Fetch product types from API
  useEffect(() => {
    const fetchProductTypes = async () => {
      try {
        const response = await apiGet({ path: "/product-type/all" });
        const physicalTypes = (response?.data?.data || []).filter(
          (type) => type.name?.trim().toLowerCase() === "physical"
        );
        setProductTypes(physicalTypes);
        if (!id && physicalTypes.length > 0) {
          setValue("productType", String(physicalTypes[0].id));
          setActiveTab(0);
        }
      } catch (error) {
        console.error("Error fetching product types:", error);
      }
    };
    fetchProductTypes();
  }, [setValue, id]);

  // Fetch subscription plan loading state
  useEffect(() => {
    const fetchSubscriptionPlan = async () => {
      if (userId) {
        try {
          await apiPost({
            path: "/vendor/view",
            requestBody: { id: userId },
          });
        } catch (error) {
          console.error("Error fetching subscription plan:", error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    if (catalogMode) setIsLoading(false);
    else fetchSubscriptionPlan();
  }, [userId, catalogMode]);

  const onSubmit = (data) => {
    console.log("AddNewProduct Form Submitted:", data);
  };

  const handleTabChange = (event, newValue) => {
    if (!id) {
      // Only allow tab change if not in edit mode
      setActiveTab(newValue);
      if (productTypes[newValue]) {
        setValue("productType", String(productTypes[newValue].id));
        console.log("Selected Product Type:", productTypes[newValue].id);
      }
    }
  };

  if (isLoading) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: masterLayout ? 180 : "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
  }

  const formFields = (
    <Grid container spacing={2} sx={{ marginBottom: 0 }}>
      {/* Product Type Tabs */}
      {(!masterLayout || productTypes.length > 1) && (
        <Grid inert={catalogListing ? "" : undefined} item xs={12}>
          <Box
            sx={{
              borderBottom: 1,
              borderColor: "divider",
              opacity: id ? 0.5 : 1,
              pointerEvents: id ? "none" : "auto",
            }}
          >
            <Tabs
              value={activeTab}
              onChange={handleTabChange}
              aria-label="product type tabs"
              sx={{
                "& .MuiTabs-indicator": {
                  backgroundColor: theme.palette.primary.main,
                },
                "& .MuiTab-root": {
                  textTransform: "none",
                  fontWeight: 500,
                  fontSize: "0.95rem",
                  minHeight: 48,
                  outline: "none",
                  borderRight: "none",
                  "&.Mui-selected": {
                    color: theme.palette.primary.main,
                  },
                },
              }}
            >
              {productTypes.map((type, index) => (
                <Tab
                  key={type.id}
                  label={type.name}
                  id={`product-type-tab-${index}`}
                  aria-controls={`product-type-tabpanel-${index}`}
                />
              ))}
            </Tabs>
          </Box>
        </Grid>
      )}
      {/* Hidden input for productType */}
      <input
        type="hidden"
        name="productType"
        {...control.register("productType")}
      />

      {/* Product/Service Name */}
      <Grid item xs={12}>
        <Controller
          name="productName"
          control={control}
          rules={{
            required: `${
              selectedProductType === "2" ? "Product" : "Service"
            } Name is required`,
          }}
          render={({ field }) => (
            <MTextField
              {...field}
              label={masterLayout ? "Product Name" : "Name"}
              placeholder={masterLayout ? "e.g. Wireless Bluetooth Headphones" : "Enter Name"}
              required
            />
          )}
        />
      </Grid>

      {/* Short Description */}
      <Grid item xs={12}>
        <Controller
          name="shortDescription"
          control={control}
          render={({ field }) => (
            <Box>
              <MTextField
                {...field}
                label="Short Description"
                placeholder={
                  masterLayout
                    ? "Write a brief, compelling summary of the product..."
                    : "Type here ........"
                }
                multiline={masterLayout}
                rows={masterLayout ? 2 : undefined}
                required
              />
              {masterLayout && (
                <Typography
                  variant="caption"
                  color="#64748B"
                  sx={{ display: "block", textAlign: "right", mt: 0.4 }}
                >
                  {String(shortDescValue).length} / 200
                </Typography>
              )}
            </Box>
          )}
        />
      </Grid>

      {selectedProductType === "2" && (
        <Grid inert={catalogListing ? "" : undefined} item xs={12}>
          <Box
            sx={
              masterLayout
                ? {
                    display: "flex",
                    flexWrap: "wrap",
                    gap: 2,
                    px: 1.5,
                    py: 0.75,
                    borderRadius: 1.5,
                    bgcolor: "#F8FAFC",
                    border: "1px solid #E2E8F0",
                  }
                : { display: "flex", gap: 1 }
            }
          >
            <Controller
              name="enableBuyNow"
              control={control}
              defaultValue={true}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                      sx={{ "& .MuiSvgIcon-root": { fontSize: masterLayout ? 22 : 28 } }}
                    />
                  }
                  label={
                    <Typography sx={{ fontSize: "0.875rem", fontWeight: masterLayout ? 500 : 400 }}>
                      Enable buy now
                    </Typography>
                  }
                />
              )}
            />

            <Controller
              name="showStocks"
              control={control}
              defaultValue={true}
              render={({ field }) => (
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={field.value}
                      onChange={(e) => field.onChange(e.target.checked)}
                      sx={{ "& .MuiSvgIcon-root": { fontSize: masterLayout ? 22 : 28 } }}
                    />
                  }
                  label={
                    <Typography sx={{ fontSize: "0.875rem", fontWeight: masterLayout ? 500 : 400 }}>
                      Show stock
                    </Typography>
                  }
                />
              )}
            />
          </Box>
        </Grid>
      )}

      {/* Description */}
      <Grid item xs={12}>
        <Controller
          name="description"
          control={control}
          render={({ field }) => (
            <MDescription
              {...field}
              label={masterLayout ? "Detailed Description" : "Description"}
              placeholder="Enter Description"
            />
          )}
        />
      </Grid>

      {!masterLayout && (
        <>
          {/* Product thumbnail */}
          <Grid item xs={12}>
            <ProductThumbnail
              control={control}
              setValue={setValue}
              productDetails={productDetails}
              id={id}
            />
          </Grid>
          {/* Upload Additional Image Component */}
          <Grid item xs={12}>
            <UploadAdditionalImage
              control={control}
              setValue={setValue}
              productDetails={productDetails}
              id={id}
            />
          </Grid>
        </>
      )}
    </Grid>
  );

  if (masterLayout) {
    return formFields;
  }

  return (
    <Box
      sx={{
        backgroundColor: "white",
        boxShadow: 1,
        border: `1px solid ${theme.palette.primary.main}`,
        borderRadius: 2,
        padding: 2,
      }}
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        {formFields}
        <button type="submit" style={{ display: "none" }}>
          Submit
        </button>
      </form>
    </Box>
  );
}

AddNewProducts.propTypes = {
  catalogMode: PropTypes.bool, catalogListing: PropTypes.bool, masterLayout: PropTypes.bool,
  control: PropTypes.object.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  setValue: PropTypes.func.isRequired,
  productDetails: PropTypes.object,
  id: PropTypes.any,
};

export default AddNewProducts;
