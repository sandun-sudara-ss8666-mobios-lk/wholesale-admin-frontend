import {Box, Button, Checkbox, FormControlLabel, Grid, useTheme} from '@mui/material';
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

function AddBundle({ onBundleCreated }) {
  const defaultValues = {
    BundleName: '',
    BundleDuration: '',
    StartDate: '',
    EndDate: '',
    BundlePrice: '',
    BundleColor: '',
    BundleOptions: [],
    ProductCount: '',
    BannerCount: '',
    FeatureProductCount: '',
    SmsCreditCount: '',
    isQuotationEnabled: false,
    isSearchPriorityEnabled: false,
  };


  const { control, reset, setValue, handleSubmit } = useForm({
    defaultValues,
    resolver: yupResolver(bundleSchema),
  });
  const theme = useTheme();
  const selectedBundleOptions = useWatch({ control, name: 'BundleOptions', defaultValue: [] });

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
    sms_credit_count: {
      type: 'text', name: 'SmsCreditCount', label: 'SMS Credits', inputType: 'number',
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
    console.log('Form Data:', data);

    const requestBody = {
      bundle_package_name: data.BundleName,
      package_color: data.BundleColor,
      price: Number(data.BundlePrice.replace(/,/g, '')),
      bundle_package_days: parseInt(data.BundleDuration, 10),
    };

    if (data.ProductCount !== null && data.ProductCount !== '') {
      requestBody.product_count = parseInt(data.ProductCount, 10);
    }

    if (data.FeatureProductCount !== null && data.FeatureProductCount !== '') {
      requestBody.feature_product_count = parseInt(data.FeatureProductCount, 10);
    }

    if (data.BannerCount !== null && data.BannerCount !== '') {
      requestBody.banner_count = parseInt(data.BannerCount, 10);
    }
    if (data.SmsCreditCount !== null && data.SmsCreditCount !== '') {
      requestBody.sms_credit_count = parseInt(data.SmsCreditCount, 10);
    }

    console.log('Request Body:', requestBody);

    try {
      const response = await apiPost({ path: '/bundle-package/create', requestBody });
      console.log('API Response:', response);

      if (response.status === 200 || response.status === 201) {
        showAlterToast({
          icon: 'success',
          title: 'Bundle added successfully!',
        });
        reset(defaultValues);
        onBundleCreated();
      } else {
        showAlterToast({
          icon: 'error',
          title: 'Failed to add bundle. Please try again.',
        });
      }
    } catch (error) {
      console.error('API Error:', error);

      showAlterToast({
        icon: 'error',
        title: 'Failed to add bundle. Please try again.',
      });
    }
  };

  // Prevent form submission on Enter key
  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
    }
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      {/* Remove the form tag and use a div instead */}
      <div onKeyDown={handleKeyDown}>
        <Grid container spacing={2} sx={{ marginBottom: 2 }}>
          <Grid item xs={12} sm={6} md={4}>
            <MTextField
              control={control}
              name="BundleName"
              label="Bundle Name"
              placeholder="Enter Bundle Name"
              required
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <MTextField
              control={control}
              name="BundleDuration"
              label="Bundle Duration (Days)"
              placeholder="Enter Bundle Duration"
              required
              type="number"
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <FormattedNumberInputTextField
              control={control}
              name="BundlePrice"
              label="Bundle Price"
              placeholder="Enter Bundle Price"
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
              placeholder="Select Bundle Color"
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
                { value: 'sms_credit_count', label: 'SMS Credits' },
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
        <Grid item xs={12} container justifyContent="flex-end" spacing={2}>
          <Grid item>
            <Button
              variant="outlined"
              sx={{
                width: '100px',
                fontWeight: theme.typography.button.fontWeight,
                fontSize: theme.typography.button.fontSize,
              }}
              onClick={() => reset(defaultValues)}
            >
              Reset
            </Button>
          </Grid>
          <Grid item>
            <Button
              variant="contained"
              color="primary"
              sx={{
                width: '100px',
                fontWeight: theme.typography.button.fontWeight,
                fontSize: theme.typography.button.fontSize,
              }}
              onClick={handleSubmit(onSubmit)}  
            >
              Submit
            </Button>
          </Grid>
        </Grid>
      </div>
    </Box>
  );
}

AddBundle.propTypes = {
  onBundleCreated: PropTypes.func.isRequired,
};

export default AddBundle;
