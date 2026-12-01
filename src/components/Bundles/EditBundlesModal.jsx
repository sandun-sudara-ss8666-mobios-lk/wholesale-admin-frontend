import {
  Box,
  Button,
  Checkbox,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  Grid,
  useTheme
} from '@mui/material';
import {Controller, useForm, useWatch} from 'react-hook-form';
import {yupResolver} from '@hookform/resolvers/yup';
import MTextField from '../MarketTextField/MTextField';
import FormattedNumberInputTextField from '../MarketTextField/FormattedNumberInputTextField';
import MultipleValuesDropDown from '../MarketDropDown/MultipleValuesDropDown';
import MDropDown from '../MarketDropDown/MDropDown';
import {useEffect} from 'react';
import PropTypes from 'prop-types';
import {apiPost} from '../../api/apiManager';
import bundleSchema from '../../schema/Bundle/bundleSchema.js';
import {showAlterToast} from "../../utils/swalHelper.js";

function EditBundlesModal({open, onClose, bundle, onSuccess}) {
    const defaultValues = {
      BundleName: '',
      BundleDuration: '',
      BundlePrice: '',
      BundleColor: '',
      BundleOptions: [],
      ProductCount: '',
      BannerCount: '',
      FeatureProductCount: '',
      isQuotationEnabled: false,
      isSearchPriorityEnabled: false,
    };
  
    const { control, reset, setValue, handleSubmit } = useForm({
      defaultValues,
      resolver: yupResolver(bundleSchema),
      mode: 'onBlur',
      reValidateMode: 'onChange',
    });
    const theme = useTheme();
    const selectedBundleOptions = useWatch({ control, name: 'BundleOptions', defaultValue: [] });
  
    useEffect(() => {
      if (bundle) {
        // Map API response to form fields
        reset({
          BundleName: bundle.bundle_package_name,
          BundleDuration: bundle.bundle_package_days,
          BundlePrice: bundle.price,
          BundleColor: bundle.package_color,
          ProductCount: bundle.product_count || '',
          BannerCount: bundle.banner_count || '',
          FeatureProductCount: bundle.feature_product_count || '',
          BundleOptions: [
            ...(bundle.product_count ? ['product_count'] : []),
            ...(bundle.banner_count ? ['banner_count'] : []),
            ...(bundle.feature_product_count ? ['feature_product_count'] : []),
          ],
        });
      }
    }, [bundle, reset]);
  
    const optionFieldMap = {
      product_count: {
        type: 'text',
        name: 'ProductCount',
        label: 'Product Count',
        inputType: 'number',
      },
      banner_count: {
        type: 'text',
        name: 'BannerCount',
        label: 'Banner Count',
        inputType: 'number',
      },
      feature_product_count: {
        type: 'text',
        name: 'FeatureProductCount',
        label: 'Feature Product Count',
        inputType: 'number',
      },
    };
  
    useEffect(() => {
      Object.keys(optionFieldMap).forEach((option) => {
        if (!selectedBundleOptions.includes(option)) {
          const fieldName = optionFieldMap[option].name;
          setValue(fieldName, defaultValues[fieldName]);
        }
      });
    }, [selectedBundleOptions, setValue]);
  
    const onSubmit = async (data) => {
      const requestBody = {
        id: bundle.id,
        bundle_package_name: data.BundleName,
        package_color: data.BundleColor,
        price: typeof data.BundlePrice === 'number'
            ? data.BundlePrice
            : Number(String(data.BundlePrice).replace(/,/g, '')),
        bundle_package_days: parseInt(data.BundleDuration, 10),
      };
  
      if (data.ProductCount) requestBody.product_count = parseInt(data.ProductCount, 10);
      if (data.BannerCount) requestBody.banner_count = parseInt(data.BannerCount, 10);
      if (data.FeatureProductCount) requestBody.feature_product_count = parseInt(data.FeatureProductCount, 10);
  
      try {
        const response = await apiPost({
          path: '/bundle-package/update',
          requestBody
        });
  
        if (response.status === 200 || response.status === 201) {
          showAlterToast({icon: 'success', title: 'Bundle updated!'});
          onSuccess();
          onClose();
        } else {
          showAlterToast({icon: 'error', title: 'Update failed!'});
        }
      } catch (error) {
        showAlterToast({icon: 'error', title: 'Update failed!'});
        console.error('Update error:', error);
      }
    };
  
    return (
      <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
        <DialogTitle sx={{paddingTop: 3}}>Edit Bundle</DialogTitle>
        <DialogContent>
          <Box sx={{ padding: 0 }}>
            <form onSubmit={handleSubmit(onSubmit)}>
              <Grid container spacing={2} sx={{ marginBottom: 2 }}>
                <Grid item xs={12} sm={6} md={4}>
                  <MTextField
                    control={control}
                    name="BundleName"
                    label="Bundle Name"
                    required
                  />
                </Grid>
  
                <Grid item xs={12} sm={6} md={4}>
                  <MTextField
                    control={control}
                    name="BundleDuration"
                    label="Bundle Duration (Days)"
                    required
                    type="number"
                  />
                </Grid>
  
                <Grid item xs={12} sm={6} md={4}>
                  <FormattedNumberInputTextField
                    control={control}
                    name="BundlePrice"
                    label="Bundle Price"
                    required
                    type="number"
                  />
                </Grid>
  
                <Grid item xs={12} sm={6} md={4}>
                  <MDropDown
                    control={control}
                    label="Bundle Color"
                    name="BundleColor"
                    options={[
                      { value: '#E2EBFC', label: 'Blue', color: '#E2EBFC' },
                      { value: '#EEFFE9', label: 'Green', color: '#EEFFE9' },
                      { value: '#E7DFFF', label: 'Purple', color: '#E7DFFF' },
                      { value: '#F1F1F1', label: 'Gray', color: '#F1F1F1' },
                      { value: '#FCF1E2', label: 'Orange', color: '#FCF1E2' },
                      { value: '#FFDFF3', label: 'Pink', color: '#FFDFF3' },
                    ]}
                    fullWidth
                    required
                  />
                </Grid>
  
                <Grid item xs={12} sm={6} md={8}>
                  <MultipleValuesDropDown
                    control={control}
                    name="BundleOptions"
                    label="Bundle Options"
                    options={[
                      { value: 'product_count', label: 'Product Count' },
                      { value: 'banner_count', label: 'Banner Count' },
                      { value: 'feature_product_count', label: 'Feature Product Count' },
                    ]}
                    placeholder="Select Bundle Options"
                    fullWidth
                    setSelectedValues={() => {}}
                  />
                </Grid>
  
                {selectedBundleOptions.map((option) => {
                  const config = optionFieldMap[option];
                  if (!config) return null;
  
                  return (
                    <Grid item xs={12} sm={6} md={4} key={option}>
                      {config.type === 'text' ? (
                        <MTextField
                          control={control}
                          name={config.name}
                          label={config.label}
                          placeholder={`Enter ${config.label}`}
                          required
                          type={config.inputType}
                        />
                      ) : (
                        <Controller
                          name={config.name}
                          control={control}
                          render={({ field }) => (
                            <FormControlLabel
                              control={
                                <Checkbox
                                  checked={field.value}
                                  onChange={(e) => field.onChange(e.target.checked)}
                                  color="primary"
                                />
                              }
                              label={config.label}
                            />
                          )}
                        />
                      )}
                    </Grid>
                  );
                })}
              </Grid>
  
              <DialogActions>
                <Button
                    onClick={onClose}
                    variant="outlined"
                    sx={{
                        width: '100px',
                        fontWeight: theme.typography.button.fontWeight,
                        fontSize: theme.typography.button.fontSize,
                      }}
                >
                  Cancel
                </Button>
                <Button
                    type="submit"
                    variant="contained"
                    color="primary"
                    sx={{
                        width: '100px',
                        fontWeight: theme.typography.button.fontWeight,
                        fontSize: theme.typography.button.fontSize,
                      }}
                >
                  Update
                </Button>
              </DialogActions>
            </form>
          </Box>
        </DialogContent>
      </Dialog>
    );
  }
  EditBundlesModal.propTypes = {
    open: PropTypes.bool.isRequired,
    onClose: PropTypes.func.isRequired,
    bundle: PropTypes.shape({
      id: PropTypes.number.isRequired,
      bundle_package_name: PropTypes.string.isRequired,
      bundle_package_days: PropTypes.number.isRequired,
      price: PropTypes.number.isRequired,
      package_color: PropTypes.string.isRequired,
      product_count: PropTypes.number,
      banner_count: PropTypes.number,
      feature_product_count: PropTypes.number,
    }),
    onSuccess: PropTypes.func.isRequired,
  };

  export default EditBundlesModal;
  