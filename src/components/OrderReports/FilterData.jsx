import { Box, Typography, Grid, Button, useTheme, CircularProgress } from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { useState, useEffect, useCallback } from 'react';
import { debounce } from 'lodash';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';


import { apiPost } from '../../api/apiManager';
import { useUserRole, useShopId } from '../../hooks/useUserData';
import MDropDown from '../MarketDropDown/MDropDown';
import MDateField from '../MarketDateField/MDateField';
import MDSearchableDropdown from '../MarketDropDown/MDSearchableDropdown';

const getDateRange = (dateType) => {
  const today = new Date();
  let date_from = '';
  let date_to = '';

  switch (dateType) {
    case 'thisYear':
      date_from = new Date(today.getFullYear(), 0, 1);
      date_to = new Date(today.getFullYear(), 11, 31);
      break;
    case 'thisMonth':
      date_from = new Date(today.getFullYear(), today.getMonth(), 1);
      date_to = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      break;
    case 'thisWeek': {
      const dayOfWeek = today.getDay();
      const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      date_from = new Date(today.getFullYear(), today.getMonth(), diff);
      date_to = new Date(today.getFullYear(), today.getMonth(), diff + 6);
      break;
    }
    case 'custom':
      break;
    default:
      break;
  }

  date_from = date_from ? date_from.toISOString().split('T')[0] : '';
  date_to = date_to ? date_to.toISOString().split('T')[0] : '';

  return { date_from, date_to };
};

function FilterOrder({ onFilterSubmit }) {
  const userRole = useUserRole();
  const shopId = useShopId();
  const theme = useTheme();
  const navigate = useNavigate();
  const [vendorOptions, setVendorOptions] = useState([{ value: '', label: 'All' }]);
  const [isLoadingVendors, setIsLoadingVendors] = useState(false);
  const [isLoadingUserRole, setIsLoadingUserRole] = useState(true); // Add loading state

  const defaultValues = userRole === 'Vendor'
    ? {
        vendor: shopId,
        dateType: '',
        startDate: '',
        endDate: '',
      }
    : {
        vendor: '',
        dateType: '',
        startDate: '',
        endDate: '',
      };

  const { control, handleSubmit, reset, watch, setValue } = useForm({
    defaultValues,
  });

  useEffect(() => {
    if (userRole) {
      setIsLoadingUserRole(false);
      if (userRole === 'Vendor') {
        setValue('vendor', shopId);
      } else if (userRole !== 'Admin') {
        console.log("user roleeee : ", userRole);
        navigate('/login');
      }
    }
  }, [userRole, shopId, setValue, navigate]);

  const dateType = watch('dateType');

  const fetchOptions = useCallback(
    async (searchTerm = '', page = 1) => {
      const path = '/shop/list';
      const setOptions = setVendorOptions;
      const setLoading = setIsLoadingVendors;

      setLoading(true);
      try {
        const requestBody = {
          name: searchTerm,
          page,
          limit: 10, // Limiting results per page to 10
        };

        const response = await apiPost({ path, requestBody });

        if (response.data.status === 200 || response.data.status === 201) {
          const options = response.data.data.data.map((item) => ({
            value: item.id,
            label: item.name,
          }));
          const defaultLabel = { value: '', label: 'All' };
          setOptions([defaultLabel, ...options]);
        }
      } catch (error) {
        console.error('Error fetching vendor options:', error);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedFetchVendors = useCallback(
    debounce((searchTerm, page = 1) => {
      fetchOptions(searchTerm, page);
    }, 300),
    [fetchOptions]
  );

  useEffect(() => {
    fetchOptions('', 1); // Load default vendors
    return () => {
      debouncedFetchVendors.cancel();
    };
  }, [fetchOptions, debouncedFetchVendors]);

  const onSubmit = (data) => {
    const { vendor, dateType, startDate, endDate } = data;
    const { date_from, date_to } = getDateRange(dateType);
    const finalDateFrom = dateType === 'custom' ? startDate : date_from;
    const finalDateTo = dateType === 'custom' ? endDate : date_to;

    const formattedData = {
      shop_id: vendor,
      date_from: finalDateFrom,
      date_to: finalDateTo,
    };

    if (onFilterSubmit) {
      onFilterSubmit(formattedData);
    }
  };

  const handleReset = () => {
    reset(defaultValues);
    // Manually call onSubmit with reset values
    onSubmit(defaultValues);
  };

  const dateTypeOptions = [
    { value: 'thisYear', label: 'This Year' },
    { value: 'thisMonth', label: 'This Month' },
    { value: 'thisWeek', label: 'This Week' },
    { value: 'custom', label: 'Custom Date' },
  ];

  if (isLoadingUserRole) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Typography variant="h6" color="textPrimary" sx={{ marginBottom: 2 }}>
        Filter Data
      </Typography>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2} sx={{ marginBottom: dateType === 'custom' ? 1 : 2 }}>
          {userRole !== 'Vendor' && (
            <Grid item xs={12} sm={6} md={3}>
              <MDSearchableDropdown
                control={control}
                label="Vendor"
                name="vendor"
                options={vendorOptions}
                placeholder="Search Vendors"
                fullWidth
                loading={isLoadingVendors}
                onInputChange={(value) => debouncedFetchVendors(value)}
              />
            </Grid>
          )}

          <Grid item xs={12} sm={6} md={3}>
            <MDropDown
              control={control}
              label="Date Type"
              name="dateType"
              options={dateTypeOptions}
              placeholder="Select Date Type"
              fullWidth
            />
          </Grid>

          {dateType === 'custom' && (
            <>
              <Grid item xs={12} sm={6} md={3}>
                <Controller
                  name="startDate"
                  control={control}
                  render={({ field }) => (
                    <MDateField
                      label="Start Date"
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Controller
                  name="endDate"
                  control={control}
                  render={({ field }) => (
                    <MDateField
                      label="End Date"
                      value={field.value}
                      onChange={field.onChange}
                    />
                  )}
                />
              </Grid>
            </>
          )}
        </Grid>

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column-reverse', sm: 'row' }, justifyContent: 'flex-end', gap: { xs: 1.25, sm: 0 } }}>
          <Button
            variant="outlined"
            sx={{
              marginRight: { xs: 0, sm: 2 },
              width: { xs: '100%', sm: 'fit-content' },
              minWidth: '100px',
              '&:focus': { outline: 'none' },
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
            onClick={handleReset}
          >
            Reset
          </Button>
          <Button
            variant="contained"
            sx={{
              width: { xs: '100%', sm: 'fit-content' },
              minWidth: '100px',
              '&:focus': { outline: 'none' },
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
            type="submit"
          >
            Show Data
          </Button>
        </Box>
      </form>
    </Box>
  );
}

FilterOrder.propTypes = {
  onFilterSubmit: PropTypes.func.isRequired,
};

export default FilterOrder;