import { Box, Grid, FormControlLabel, Checkbox, Typography, CircularProgress } from '@mui/material';
import PropTypes from 'prop-types';
import { useState, useEffect } from 'react';
import MTextField from '../../MarketTextField/MTextField';
import MDescription from '../../MarketDescription/MDescription';
import MDropDown from '../../MarketDropDown/MDropDown';
import { Controller } from 'react-hook-form';
import { apiPost } from '../../../api/apiManager';
import { useUserId } from '../../../hooks/useUserData';

function AddNewProducts({ control, handleSubmit, setValue, productDetails, id }) {
  const [isQuotationEnabled, setIsQuotationEnabled] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [bundleOptions, setBundleOptions] = useState([]);
  const userId = useUserId();

  useEffect(() => {
    if (id && productDetails) {
      setValue('productName', productDetails.name);
      setValue('description', productDetails.description);
      setValue('shortDescription', productDetails.short_description);
      setValue('enableQuotation', productDetails.is_quotation_enabled);
      setValue('enableBuyNow', productDetails.is_buy_enabled);
      setValue('showStocks', productDetails.is_show_stock);
    }
  }, [id, productDetails, setValue]);

  useEffect(() => {
   if (productDetails?.bundleProducts[0]?.bundle_package_vendor?.id) {
   //if (productDetails?.bundleProducts?.[0]?.bundle?.id) {
      // Extract the raw value needed for the dropdown
      // const bundleValue = productDetails.bundleProducts[0].bundle.id;
      const bundleValue = productDetails.bundleProducts[0].bundle_package_vendor.id;

      // Set the primitive value directly (instead of object)
      setValue('bundle', bundleValue);
    }
  }, [productDetails, setValue]);

  // Fetch bundle options from the API
  useEffect(() => {
    const fetchBundleOptions = async () => {
      try {
        const response = await apiPost({
          path: '/bundle-package/list/available',
          requestBody: {
            vendor_id: userId,
            type: 'PRODUCT',
          },
        });
        if (response.status === 200 || response.status === 201) {
          const bundle = response.data.data
            .filter(bundle => bundle.bundlePackage.is_hidden === "N") // Filter bundles
            .map(bundle => ({
              value: bundle.vendorBundle.id,
              label: bundle.bundlePackage.bundle_package_name +' - Available Product Count ' + bundle.availableCount,
            }));
          setBundleOptions(bundle);
        }
      } catch (error) {
        console.error('Error fetching bundles:', error);
      }
    };

    if (userId) {
      fetchBundleOptions();
    }
  }, [userId]);

  useEffect(() => {
    const fetchSubscriptionPlan = async () => {
      if (userId) {
        try {
          const response = await apiPost({
            path: '/vendor/view',
            requestBody: { id: userId },
          });
          if (response.data && response.data.data && response.data.data.subscriptionPlan) {
            const subscriptionPlan = response.data.data.subscriptionPlan;
            setIsQuotationEnabled(subscriptionPlan.is_quotation_enabled);
            console.log('Fetched Subscription Plan:', subscriptionPlan);
          } else {
            setIsQuotationEnabled(false);
          }
        } catch (error) {
          console.error('Error fetching subscription plan:', error);
        } finally {
          setIsLoading(false);
        }
      }
    };

    fetchSubscriptionPlan();
  }, [userId]);

  const onSubmit = (data) => {
    console.log('AddNewProduct Form Submitted:', data);
  };

  if (isLoading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2} sx={{ marginBottom: 0 }}>
          {/* Select Bundle Dropdown */}
          <Grid item xs={12} sm={6}>
            <MDropDown
              control={control}
              name="bundle"
              options={bundleOptions}
              label="Select Bundle"
              placeholder="Choose a bundle"
              fullWidth
            />
          </Grid>

          {/* Product-Specific Options */}
          <Grid container item xs={12} spacing={2} sx={{ display: 'flex', alignItems: 'center' }}>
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
                      label={<Typography sx={{ fontSize: '0.875rem' }}>Enable Quotation</Typography>}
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
                    label={<Typography sx={{ fontSize: '0.875rem' }}>Enable Buy Now</Typography>}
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
                    label={<Typography sx={{ fontSize: '0.875rem' }}>Show Stocks</Typography>}
                  />
                )}
              />
            </Grid>
          </Grid>

          {/* Product Name */}
          <Grid item xs={12}>
            <Controller
              name="productName"
              control={control}
              rules={{ required: 'Product Name is required' }}
              render={({ field }) => (
                <MTextField
                  {...field}
                  label="Product Name"
                  placeholder="Enter Product Name"
                  required
                />
              )}
            />
          </Grid>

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

          {/* Short Description */}
          <Grid item xs={12}>
            <Controller
              name="shortDescription"
              control={control}
              render={({ field }) => (
                <MTextField
                  {...field}
                  label="Short Description"
                  placeholder="Enter Short Description"
                  required
                />
              )}
            />
          </Grid>
        </Grid>
        <button type="submit" style={{ display: 'none' }}>Submit</button>
      </form>
    </Box>
  );
}

AddNewProducts.propTypes = {
  control: PropTypes.object.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  setValue: PropTypes.func.isRequired,
  productDetails: PropTypes.object,
  id: PropTypes.any,
};

export default AddNewProducts;
