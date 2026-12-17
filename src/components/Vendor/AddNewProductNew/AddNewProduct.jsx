import {Box, Checkbox, CircularProgress, FormControlLabel, Grid, Typography, useTheme,} from "@mui/material";
import PropTypes from "prop-types";
import {useEffect, useState} from "react";
import MTextField from "../../MarketTextField/MTextField";
import MDescription from "../../MarketDescription/MDescription";
import {Controller, useWatch} from "react-hook-form";
import {apiPost} from "../../../api/apiManager";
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
  const [isLoading, setIsLoading] = useState(true);
  const userId = useUserId();
  const theme = useTheme();

  const shortDescValue = useWatch({ control, name: "shortDescription" }) || "";

  useEffect(() => {
    if (id && productDetails) {
      setValue("productName", productDetails.name);
      setValue("description", productDetails.description);
      setValue("shortDescription", productDetails.short_description);
      setValue("enableQuotation", productDetails.is_quotation_enabled);
      setValue("enableBuyNow", productDetails.is_buy_enabled);
      setValue("showStocks", productDetails.is_show_stock);
    }
  }, [id, productDetails, setValue]);

  useEffect(() => {
    if (productDetails?.bundleProducts[0]?.bundle_package_vendor?.id) {
      const bundleValue =
        productDetails.bundleProducts[0].bundle_package_vendor.id;
      setValue("bundle", bundleValue);
    }
  }, [productDetails, setValue]);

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
      {/* Product Name */}
      <Grid item xs={12}>
        <Controller
          name="productName"
          control={control}
          rules={{
            required: "Product Name is required",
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
              : { display: "flex", flexWrap: "wrap", gap: 1 }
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
