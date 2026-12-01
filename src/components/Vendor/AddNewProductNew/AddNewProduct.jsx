import {Box, Checkbox, CircularProgress, FormControlLabel, Grid, Tab, Tabs, Typography, useTheme,} from "@mui/material";
import PropTypes from "prop-types";
import {useEffect, useState} from "react";
import MTextField from "../../MarketTextField/MTextField";
import MDescription from "../../MarketDescription/MDescription";
import MDropDown from "../../MarketDropDown/MDropDown";
import {Controller, useWatch} from "react-hook-form";
import {apiGet, apiPost} from "../../../api/apiManager";
import {useUserId} from "../../../hooks/useUserData";
import ProductThumbnail from "../../../components/Vendor/AddNewProduct/ProductThumbnail";
import UploadAdditionalImage from "../../../components/Vendor/AddNewProduct/UploadAdditionalImage";

function AddNewProducts({
  catalogMode = false, catalogListing = false,
  control,
  handleSubmit,
  setValue,
  productDetails,
  id,
}) {
  const [productTypes, setProductTypes] = useState([]);
  const [isQuotationEnabled, setIsQuotationEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [bundleOptions, setBundleOptions] = useState([]);
  const [activeTab, setActiveTab] = useState(0);
  const userId = useUserId();
  const theme = useTheme();

  // Watch the productType field from the form state
  const selectedProductType = useWatch({ control, name: "productType" });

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
      if (productTypeIndex !== -1) {
        setActiveTab(productTypeIndex);
      }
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
          // Reverse the product types to change their order : requirement change for get Physical first
          setProductTypes(response?.data?.data.reverse() || []);
        console.log("Fetched Product Types:", response.data.data);
        // If not in edit mode, set a default product type and active tab
        if (!id && response.data.data.length > 0) {
          const index = catalogMode ? Math.max(0, response.data.data.findIndex(type => Number(type.id) === 2)) : 0;
          setValue("productType", String(response.data.data[index].id));
          setActiveTab(index);
        }
      } catch (error) {
        console.error("Error fetching product types:", error);
      }
    };
    fetchProductTypes();
  }, [setValue, id, catalogMode]);

  // Fetch bundle options from the API
  useEffect(() => {
    const fetchBundleOptions = async () => {
      try {
        const response = await apiPost({
          path: "/bundle-package/list/available",
          requestBody: {
            vendor_id: userId,
            type: "PRODUCT",
          },
        });
        if (response.status === 200 || response.status === 201) {
          const bundle = response.data.data
            .filter((bundle) => bundle.bundlePackage.is_hidden === "N")
            .map((bundle) => ({
              value: bundle.vendorBundle.id,
              label:
                bundle.bundlePackage.bundle_package_name +
                " - Available Product Count " +
                bundle.availableCount,
            }));
          setBundleOptions(bundle);
        }
      } catch (error) {
        console.error("Error fetching bundles:", error);
      }
    };

    if (userId && !catalogMode) {
      fetchBundleOptions();
    }
  }, [userId, catalogMode]);

  useEffect(() => {
    const fetchSubscriptionPlan = async () => {
      if (userId) {
        try {
          const response = await apiPost({
            path: "/vendor/view",
            requestBody: { id: userId },
          });
          if (
            response.data &&
            response.data.data &&
            response.data.data.subscriptionPlan
          ) {
            const subscriptionPlan = response.data.data.subscriptionPlan;
            setIsQuotationEnabled(subscriptionPlan.is_quotation_enabled);
            console.log("Fetched Subscription Plan:", subscriptionPlan);
          } else {
            setIsQuotationEnabled(false);
          }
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
          height: "100vh",
        }}
      >
        <CircularProgress />
      </Box>
    );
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
        <Grid container spacing={2} sx={{ marginBottom: 0 }}>
          {/* Product Type Tabs */}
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
          {/* Hidden input for productType */}
          <input
            type="hidden"
            name="productType"
            {...control.register("productType")}
          />
          {/* Select Bundle Dropdown */}
          {/*<Grid item xs={12}>*/}
          {/*  <MDropDown*/}
          {/*    control={control}*/}
          {/*    name="bundle"*/}
          {/*    options={bundleOptions}*/}
          {/*    label="Select Bundle"*/}
          {/*    placeholder="Choose a bundle"*/}
          {/*    fullWidth*/}
          {/*  />*/}
          {/*</Grid>*/}
          {/* Product-Specific Options */}
          {/* {selectedProductType === "2" && (
            <Grid
              container
              item
              xs={12}
              spacing={2}
              sx={{ display: "flex", alignItems: "center" }}
            >
              {isQuotationEnabled && (
                <Grid item>
                  <Controller
                    name="enableQuotation"
                    control={control}
                    defaultValue={false}
                    render={({ field }) => (
                      <FormControlLabel
                        control={
                          <Checkbox
                            checked={field.value}
                            onChange={(e) => field.onChange(e.target.checked)}
                          />
                        }
                        label={
                          <Typography sx={{ fontSize: "0.875rem" }}>
                            Enable Quotation
                          </Typography>
                        }
                      />
                    )}
                  />
                </Grid>
              )}
              <Grid item>
                <Controller
                  name="enableBuyNow"
                  control={control}
                  defaultValue={false}
                  render={({ field }) => (
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                        />
                      }
                      label={
                        <Typography sx={{ fontSize: "0.875rem" }}>
                          Enable Buy Now
                        </Typography>
                      }
                    />
                  )}
                />
              </Grid>
              <Grid item>
                <Controller
                  name="showStocks"
                  control={control}
                  defaultValue={false}
                  render={({ field }) => (
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={field.value}
                          onChange={(e) => field.onChange(e.target.checked)}
                        />
                      }
                      label={
                        <Typography sx={{ fontSize: "0.875rem" }}>
                          Show Stocks
                        </Typography>
                      }
                    />
                  )}
                />
              </Grid>
            </Grid>
          )} */}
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
                  label={selectedProductType === "2" ? "Name" : "Name"}
                  placeholder={`Enter ${
                    selectedProductType === "2" ? "" : ""
                  } Name`}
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
                <MTextField
                  {...field}
                  label="Short Description"
                  placeholder="Type here ........"
                  required
                />
              )}
            />
          </Grid>
            {selectedProductType === "2" && (
                <Grid inert={catalogListing ? "" : undefined} item xs={12}>
                    <Box sx={{display: "flex", gap: 1}}>
                        <Controller
                            name="enableBuyNow"
                            control={control}
                            defaultValue={true} // Set default value here
                            render={({field}) => (
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={field.value}
                                            onChange={(e) => field.onChange(e.target.checked)}
                                            sx={{"& .MuiSvgIcon-root": {fontSize: 28}}}
                                        />
                                    }
                                    label={
                                        <Typography sx={{fontSize: "0.875rem"}}>
                                            Enable buy now
                                        </Typography>
                                    }
                                />
                            )}
                        />

                        <Controller
                            name="showStocks"
                            control={control}
                            defaultValue={true} // Set default value here
                            render={({field}) => (
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={field.value}
                                            onChange={(e) => field.onChange(e.target.checked)}
                                            sx={{"& .MuiSvgIcon-root": {fontSize: 28}}}
                                        />
                                    }
                                    label={
                                        <Typography sx={{fontSize: "0.875rem"}}>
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
                  label="Description"
                  placeholder="Enter Description"
                />
              )}
            />
          </Grid>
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
        </Grid>
        <button type="submit" style={{ display: "none" }}>
          Submit
        </button>
      </form>
    </Box>
  );
}

AddNewProducts.propTypes = {
  catalogMode: PropTypes.bool, catalogListing: PropTypes.bool,
  control: PropTypes.object.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  setValue: PropTypes.func.isRequired,
  productDetails: PropTypes.object,
  id: PropTypes.any,
};

export default AddNewProducts;
