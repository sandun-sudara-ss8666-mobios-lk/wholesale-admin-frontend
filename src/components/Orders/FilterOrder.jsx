import { statusOptions } from '../../config/orderStatuses';
import {
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Select,
  Skeleton,
  Stack,
  TextField,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import {
  Close as CloseIcon,
  ExpandMore as ExpandMoreIcon,
  FilterAltOutlined,
  RestartAltOutlined,
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { useState, useEffect, useCallback, useRef } from 'react';
import { debounce } from 'lodash';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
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

const fieldLabelSx = {
  fontSize: '0.78rem',
  fontWeight: 600,
  color: '#334155',
  mb: 0.75,
  lineHeight: 1.25,
};

const getFieldOutlineSx = (theme) => ({
  borderRadius: '8px',
  bgcolor: '#FFFFFF',
  fontSize: '0.84rem',
  color: '#0F172A',
  height: 40,
  transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
  '& .MuiOutlinedInput-notchedOutline': {
    borderColor: '#CBD5E1',
  },
  '&:hover .MuiOutlinedInput-notchedOutline': {
    borderColor: '#94A3B8',
  },
  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
    borderColor: theme.palette.primary.main,
    borderWidth: '1.5px',
  },
  '&.Mui-focused': {
    boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.14)}`,
  },
});

function SearchableFilterSelect({
  control,
  name,
  label,
  placeholder,
  options,
  loading = false,
  onChange,
  onInputChange,
}) {
  const theme = useTheme();
  const safeOptions = Array.isArray(options) ? options : [];

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { onChange: fieldOnChange, value: fieldValue } }) => (
        <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
          <Typography sx={fieldLabelSx}>{label}</Typography>
          <Autocomplete
            fullWidth
            size="small"
            loading={loading}
            options={safeOptions}
            value={safeOptions.find((option) => option.value === fieldValue) || null}
            getOptionLabel={(option) => option.label || ''}
            isOptionEqualToValue={(option, value) => option?.value === value?.value}
            onChange={(_, selectedValue) => {
              fieldOnChange(selectedValue ? selectedValue.value : null);
              onChange?.(selectedValue);
            }}
            onInputChange={(_, value, reason) => {
              // Search only for text entered by the user. Selecting or clearing
              // an option must not trigger another API request.
              if (reason === 'input' && onInputChange) {
                onInputChange(value);
              }
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                placeholder={placeholder}
                variant="outlined"
                fullWidth
                InputProps={{
                  ...params.InputProps,
                  endAdornment: (
                    <>
                      {loading ? <CircularProgress size={15} sx={{ color: 'primary.main', mr: 0.5 }} /> : null}
                      {params.InputProps.endAdornment}
                    </>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    ...getFieldOutlineSx(theme),
                    py: 0,
                    pl: 1.25,
                  },
                  '& .MuiAutocomplete-input': {
                    py: '0 !important',
                    fontSize: '0.84rem',
                    color: '#0F172A',
                    '&::placeholder': {
                      color: '#94A3B8',
                      opacity: 1,
                    },
                  },
                }}
              />
            )}
            renderOption={(props, option) => {
              const optionProps = { ...props };
              delete optionProps.key;
              return (
                <MenuItem
                  {...optionProps}
                  key={option.value === '' ? 'all-option' : option.value}
                  sx={{ fontSize: '0.84rem', color: '#0F172A', py: 0.9 }}
                >
                  {option.label}
                </MenuItem>
              );
            }}
          />
        </Box>
      )}
    />
  );
}

SearchableFilterSelect.propTypes = {
  control: PropTypes.object.isRequired,
  name: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  placeholder: PropTypes.string,
  options: PropTypes.array,
  loading: PropTypes.bool,
  onChange: PropTypes.func,
  onInputChange: PropTypes.func,
};

function FilterSelect({ control, name, label, placeholder, options }) {
  const theme = useTheme();
  const safeOptions = Array.isArray(options) ? options : [];

  return (
    <Controller
      name={name}
      control={control}
      render={({ field }) => {
        const hasValue = field.value !== '' && field.value !== null && field.value !== undefined;

        return (
          <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
            <Typography sx={fieldLabelSx}>{label}</Typography>
            <FormControl fullWidth size="small">
              <Select
                {...field}
                value={field.value ?? ''}
                IconComponent={ExpandMoreIcon}
                displayEmpty
                onChange={(event) => {
                  const rawValue = event.target.value;
                  const finalValue = rawValue === 0 ? 0 : rawValue ?? '';
                  field.onChange(finalValue);
                }}
                sx={{
                  ...getFieldOutlineSx(theme),
                  '& .MuiSelect-select': {
                    py: 0,
                    display: 'flex',
                    alignItems: 'center',
                    height: '40px',
                    boxSizing: 'border-box',
                  },
                  '& .MuiSelect-icon': {
                    color: '#64748B',
                    right: '10px',
                    ...(hasValue && { display: 'none' }),
                  },
                }}
                renderValue={(selected) => {
                  if (selected === '' || selected === null || selected === undefined) {
                    return <Box component="span" sx={{ color: '#94A3B8' }}>{placeholder}</Box>;
                  }
                  const option = safeOptions.find(
                    (opt) => opt.value === selected || opt.title === selected
                  );
                  return option?.label ?? option?.title ?? '';
                }}
                endAdornment={
                  hasValue ? (
                    <InputAdornment position="end" sx={{ position: 'absolute', right: 6 }}>
                      <IconButton
                        size="small"
                        aria-label={`Clear ${label}`}
                        onClick={(e) => {
                          e.stopPropagation();
                          field.onChange('');
                        }}
                        sx={{ p: 0.4, color: '#64748B', '&:hover': { color: '#0F172A' } }}
                      >
                        <CloseIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </InputAdornment>
                  ) : null
                }
              >
                {safeOptions.map((option) => {
                  const optionValue = option.value === 0 ? 0 : option.value ?? option.title;
                  return (
                    <MenuItem
                      key={optionValue}
                      value={optionValue}
                      sx={{ fontSize: '0.84rem', color: '#0F172A', py: 0.9 }}
                    >
                      {option.label ?? option.title}
                    </MenuItem>
                  );
                })}
              </Select>
            </FormControl>
          </Box>
        );
      }}
    />
  );
}

FilterSelect.propTypes = {
  control: PropTypes.object.isRequired,
  name: PropTypes.string.isRequired,
  label: PropTypes.string.isRequired,
  placeholder: PropTypes.string,
  options: PropTypes.array,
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
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 2.5 },
          borderRadius: 2.5,
          border: '1px solid #E2E8F0',
          bgcolor: '#FFFFFF',
        }}
      >
        <Grid container spacing={2}>
          {[1, 2, 3, 4].map((item) => (
            <Grid item xs={12} sm={6} md={3} key={item}>
              <Skeleton variant="text" width={80} height={18} sx={{ mb: 0.75 }} />
              <Skeleton variant="rounded" height={40} sx={{ borderRadius: '8px' }} />
            </Grid>
          ))}
        </Grid>
      </Paper>
    );
  }

  const maxDateToday = new Date().toISOString().split('T')[0];

  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, sm: 2.5 },
        borderRadius: 2.5,
        border: '1px solid #E2E8F0',
        bgcolor: '#FFFFFF',
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
      }}
    >
      {/* Header */}
      <Typography
        variant="subtitle1"
        sx={{ fontWeight: 700, color: '#0F172A', lineHeight: 1.2, mb: 1.75 }}
      >
        Filter Orders
      </Typography>

      <Divider sx={{ borderColor: '#F1F5F9', mb: 2.25 }} />

      <form onSubmit={handleSubmit((data) => onSubmit(data))}>
        <Grid container spacing={2}>
          {userRole !== 'Vendor' && (
            <Grid item xs={12} sm={6} md={3}>
              <SearchableFilterSelect
                control={control}
                label="Store"
                name="store"
                options={storeOptions}
                placeholder="Search stores..."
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
            <SearchableFilterSelect
              control={control}
              label="Customer"
              name="customer"
              options={customerOptions}
              placeholder="Search customers..."
              loading={isLoadingCustomers}
              onInputChange={(value) => debouncedFetchCustomers(value)}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <FilterSelect
              control={control}
              label="Date Range"
              name="dateType"
              options={dateTypeOptions}
              placeholder="Select date range"
            />
          </Grid>

          {showStatus && (
            <Grid item xs={12} sm={6} md={3}>
              <FilterSelect
                control={control}
                label="Order Status"
                name="status"
                options={statusOptions}
                placeholder="All statuses"
              />
            </Grid>
          )}

          {dateType === 'custom' && (
            <>
              <Grid item xs={12} sm={6} md={3}>
                <Controller
                  name="startDate"
                  control={control}
                  render={({ field }) => (
                    <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                      <Typography sx={fieldLabelSx}>Start Date</Typography>
                      <TextField
                        name="startDate"
                        type="date"
                        size="small"
                        value={field.value}
                        onChange={field.onChange}
                        fullWidth
                        inputProps={{ max: maxDateToday }}
                        sx={{
                          '& .MuiOutlinedInput-root': getFieldOutlineSx(theme),
                          '& .MuiInputBase-input': {
                            fontSize: '0.84rem',
                            color: '#0F172A',
                          },
                        }}
                      />
                    </Box>
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Controller
                  name="endDate"
                  control={control}
                  render={({ field }) => (
                    <Box sx={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                      <Typography sx={fieldLabelSx}>End Date</Typography>
                      <TextField
                        name="endDate"
                        type="date"
                        size="small"
                        value={field.value}
                        onChange={field.onChange}
                        fullWidth
                        inputProps={{ max: maxDateToday }}
                        sx={{
                          '& .MuiOutlinedInput-root': getFieldOutlineSx(theme),
                          '& .MuiInputBase-input': {
                            fontSize: '0.84rem',
                            color: '#0F172A',
                          },
                        }}
                      />
                    </Box>
                  )}
                />
              </Grid>
            </>
          )}
        </Grid>

        <Stack
          direction={{ xs: 'column-reverse', sm: 'row' }}
          spacing={1.25}
          justifyContent="flex-end"
          alignItems={{ xs: 'stretch', sm: 'center' }}
          sx={{
            mt: 2.5,
            pt: 2,
            borderTop: '1px solid #F1F5F9',
          }}
        >
          <Button
            variant="outlined"
            startIcon={<RestartAltOutlined sx={{ fontSize: 17 }} />}
            onClick={handleReset}
            sx={{
              height: 38,
              px: 2,
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.84rem',
              borderColor: '#CBD5E1',
              color: '#475569',
              bgcolor: '#FFFFFF',
              '&:hover': {
                borderColor: '#94A3B8',
                bgcolor: '#F8FAFC',
                color: '#0F172A',
              },
              '&:focus': { outline: 'none' },
            }}
          >
            Reset
          </Button>
          <Button
            variant="contained"
            type="submit"
            startIcon={<FilterAltOutlined sx={{ fontSize: 17 }} />}
            sx={{
              height: 38,
              px: 2.5,
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '0.84rem',
              bgcolor: 'primary.main',
              color: 'primary.contrastText',
              boxShadow: `0 2px 6px ${alpha(theme.palette.primary.main, 0.25)}`,
              '&:hover': {
                bgcolor: 'primary.dark',
                boxShadow: `0 4px 10px ${alpha(theme.palette.primary.main, 0.3)}`,
              },
              '&:focus': { outline: 'none' },
            }}
          >
            Apply Filters
          </Button>
        </Stack>
      </form>
    </Paper>
  );
}

FilterOrder.propTypes = {
  showStatus: PropTypes.bool,
  onFilterSubmit: PropTypes.func.isRequired,
};

export default FilterOrder;
