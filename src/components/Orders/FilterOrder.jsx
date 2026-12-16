import { statusOptions } from '../../config/orderStatuses';
import { Box, Typography, Grid, Button, useTheme, CircularProgress } from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import { useState, useEffect, useCallback, useRef } from 'react';
import { debounce } from 'lodash';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import MDropDown from '../MarketDropDown/MDropDown';
import MDSearchableDropdown from '../MarketDropDown/MDSearchableDropdown';
import MDateField from '../MarketDateField/MDateField';
import { apiPost } from '../../api/apiManager';
import { useUserRole, useShopId, useVendorId } from '../../hooks/useUserData';

const formatLocalDate = (date) => {
  if (!date) return '';

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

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

  date_from = formatLocalDate(date_from);
  date_to = formatLocalDate(date_to);

  return { date_from, date_to };
};

function FilterOrder({ onFilterSubmit, showStatus = false }) {
  const userRole = useUserRole();
  const shopId = useShopId();
  const loggedInVendorId = useVendorId();
  const theme = useTheme();
  const navigate = useNavigate();
  const [storeOptions, setStoreOptions] = useState([{ value: '', label: 'In House' }]);
  const [customerOptions, setCustomerOptions] = useState([{ value: '', label: 'All Customers' }]);
  const [isLoadingStores, setIsLoadingStores] = useState(false);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);
  const [isLoadingUserRole, setIsLoadingUserRole] = useState(true); // Add loading state
  const selectedStoreVendorIdRef = useRef('');

  const defaultValues = userRole === 'Vendor'
    ? {
        store: shopId,
        customer: '',
        status: '',
        dateType: '',
        startDate: '',
        endDate: '',
      }
    : {
        store: '',
        customer: '',
        status: '',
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
        setValue('store', shopId);
      } else if (userRole !== 'Admin') {
        console.log("user roleeee : ", userRole);
        navigate('/login');
      }
    }
  }, [userRole, shopId, setValue, navigate]);

  const dateType = watch('dateType');

  const fetchOptions = useCallback(
    async (searchTerm = '', page = 1, type = 'customer', vendorIdOverride) => {
      const path = type === 'customer' ? '/user/list' : '/vendor/list';
      const setOptions = type === 'customer' ? setCustomerOptions : setStoreOptions;
      const setLoading = type === 'customer' ? setIsLoadingCustomers : setIsLoadingStores;

      setLoading(true);
      try {
        const requestBody = {
          page,
          limit: 10, // Limiting results per page to 10
          ...(type === 'customer' ? { name: searchTerm } : { shop_name: searchTerm }),
        };

        if (type === 'customer') {
          requestBody.vendor_id =
            userRole === 'Vendor'
              ? loggedInVendorId || ''
              : vendorIdOverride ?? selectedStoreVendorIdRef.current;
        }

        const response = await apiPost({ path, requestBody });

        if (response.data.status === 200 || response.data.status === 201) {
          const options = response.data.data.data
            .map((item) =>
              type === 'customer'
                ? { value: item.id, label: item.name }
                : {
                    value: item.shop?.id,
                    vendorId: item.id,
                    label: item.shop?.name,
                  }
            )
            .filter((option) => option.value && option.label);
          const defaultLabel =
            type === 'customer' ? { value: '', label: 'All Customers' } : { value: '', label: 'All Stores' };
          setOptions([defaultLabel, ...options]);
        }
      } catch (error) {
        console.error(`Error fetching ${type} options:`, error);
      } finally {
        setLoading(false);
      }
    },
    [loggedInVendorId, userRole]
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedFetchCustomers = useCallback(
    debounce((searchTerm, page = 1) => {
      fetchOptions(searchTerm, page, 'customer');
    }, 300),
    [fetchOptions]
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const debouncedFetchStores = useCallback(
    debounce((searchTerm, page = 1) => {
      fetchOptions(searchTerm, page, 'store');
    }, 300),
    [fetchOptions]
  );

  useEffect(() => {
    if (!userRole) return undefined;

    if (userRole === 'Vendor') {
      fetchOptions('', 1, 'customer');
    } else {
      fetchOptions('', 1, 'store');
      fetchOptions('', 1, 'customer');
    }

    return () => {
      debouncedFetchCustomers.cancel();
      debouncedFetchStores.cancel();
    };
  }, [userRole, fetchOptions, debouncedFetchCustomers, debouncedFetchStores]);

  const onSubmit = (data, resetFilters = false) => {
    const { customer, store, dateType, startDate, endDate } = data;
    const { date_from, date_to } = getDateRange(dateType);
    const finalDateFrom = dateType === 'custom' ? startDate : date_from;
    const finalDateTo = dateType === 'custom' ? endDate : date_to;

    const formattedData = {
      status: data.status || '',
      user_id: customer,
      order_type: userRole === 'Vendor' || selectedStoreVendorIdRef.current ? 'VENDOR' : '',
      vendor_id: userRole === 'Admin' ? selectedStoreVendorIdRef.current : '',
      shop_id: store,
      date_from: finalDateFrom,
      date_to: finalDateTo,
    };

    if (onFilterSubmit) {
      onFilterSubmit(formattedData, resetFilters);
    }
  };

  const handleReset = () => {
    reset(defaultValues);
    selectedStoreVendorIdRef.current = '';
    fetchOptions('', 1, 'customer');
    // Manually call onSubmit with reset values
    onSubmit(defaultValues, true);
  };

  const dateTypeOptions = [
    { value: 'thisYear', label: 'This Year' },
    { value: 'thisMonth', label: 'This Month' },
    { value: 'thisWeek', label: 'This Week' },
    { value: 'custom', label: 'Custom Date' },
  ];

  if (isLoadingUserRole) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Typography variant="h6" color="textPrimary" sx={{ marginBottom: 2 }}>
        Filter order
      </Typography>

      <form onSubmit={handleSubmit(data => onSubmit(data))}>
        <Grid container spacing={2} sx={{ marginBottom: dateType === 'custom' ? 1 : 2 }}>
          {/* Order Type is fixed to VENDOR in the API request, so this selector is no longer needed. */}
          {/* {userRole !== 'Vendor' && (
            <Grid item xs={12} sm={6} md={3}>
              <MDropDown
                control={control}
                label="Order Type"
                name="orderType"
                options={orderTypeOptions}
                placeholder="Select Order Type"
                fullWidth
              />
            </Grid>
          )} */}

          {userRole !== 'Vendor' && (
            <Grid item xs={12} sm={6} md={3}>
              <MDSearchableDropdown
                control={control}
                label="Store"
                name="store"
                options={storeOptions}
                placeholder="Search Stores"
                fullWidth
                loading={isLoadingStores}
                onInputChange={(value) => debouncedFetchStores(value)}
                onChange={(selectedStore) => {
                  const vendorId = selectedStore?.vendorId || '';
                  debouncedFetchCustomers.cancel();
                  selectedStoreVendorIdRef.current = vendorId;
                  setValue('customer', '');
                  setCustomerOptions([{ value: '', label: 'All Customers' }]);
                  fetchOptions('', 1, 'customer', vendorId);
                }}
              />
            </Grid>
          )}

          <Grid item xs={12} sm={6} md={3}>
            <MDSearchableDropdown
              control={control}
              label="Customer"
              name="customer"
              options={customerOptions}
              placeholder="Search Customers"
              fullWidth
              loading={isLoadingCustomers}
              onInputChange={(value) => debouncedFetchCustomers(value)}
            />
          </Grid>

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

          {showStatus && (
            <Grid item xs={12} sm={6} md={3}>
              <MDropDown control={control} label="Order Status" name="status"
                options={statusOptions} placeholder="All statuses" fullWidth />
            </Grid>
          )}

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

        <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
          <Button
            variant="outlined"
            sx={{
              marginRight: 2,
              width: 'fit-content',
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
              width: 'fit-content',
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
  showStatus: PropTypes.bool,
  onFilterSubmit: PropTypes.func.isRequired,
};

export default FilterOrder;
