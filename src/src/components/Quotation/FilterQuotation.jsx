// import { Box, Typography, Grid, Button, useTheme, CircularProgress } from '@mui/material';
// import { useForm, Controller } from 'react-hook-form';
// import { useState, useEffect, useCallback } from 'react';
// import { debounce } from 'lodash';
// import PropTypes from 'prop-types';
// import { useNavigate } from 'react-router-dom';
// import MDropDown from '../MarketDropDown/MDropDown';
// import MDSearchableDropdown from '../MarketDropDown/MDSearchableDropdown';
// import MDateField from '../MarketDateField/MDateField';
// import { apiPost } from '../../api/apiManager';
// import { useUserRole, useShopId } from '../../hooks/useUserData';

// const getDateRange = (dateType) => {
//   const today = new Date();
//   let date_from = '';
//   let date_to = '';

//   switch (dateType) {
//     case 'thisYear':
//       date_from = new Date(today.getFullYear(), 0, 1);
//       date_to = new Date(today.getFullYear(), 11, 31);
//       break;
//     case 'thisMonth':
//       date_from = new Date(today.getFullYear(), today.getMonth(), 1);
//       date_to = new Date(today.getFullYear(), today.getMonth() + 1, 0);
//       break;
//     case 'thisWeek': {
//       const dayOfWeek = today.getDay();
//       const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
//       date_from = new Date(today.getFullYear(), today.getMonth(), diff);
//       date_to = new Date(today.getFullYear(), today.getMonth(), diff + 6);
//       break;
//     }
//     case 'custom':
//       break;
//     default:
//       break;
//   }

//   date_from = date_from ? date_from.toISOString().split('T')[0] : '';
//   date_to = date_to ? date_to.toISOString().split('T')[0] : '';

//   return { date_from, date_to };
// };

// function FilterQuotation({ onFilterSubmit }) {
//   const userRole = useUserRole();
//   const shopId = useShopId();
//   const theme = useTheme();
//   const navigate = useNavigate();
//   const [storeOptions, setStoreOptions] = useState([{ value: '', label: 'In House' }]);
//   const [customerOptions, setCustomerOptions] = useState([{ value: '', label: 'All Customers' }]);
//   const [isLoadingStores, setIsLoadingStores] = useState(false);
//   const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);
//   const [isLoadingUserRole, setIsLoadingUserRole] = useState(true); // Add loading state

//   const defaultValues = userRole === 'Vendor'
//     ? {
//         quotationType: '',
//         store: shopId,
//         customer: '',
//         dateType: '',
//         startDate: '',
//         endDate: '',
//       }
//     : {
//         quotationType: '',
//         store: '',
//         customer: '',
//         dateType: '',
//         startDate: '',
//         endDate: '',
//       };

//   const { control, handleSubmit, reset, watch, setValue } = useForm({
//     defaultValues,
//   });

//   useEffect(() => {
//     if (userRole) {
//       setIsLoadingUserRole(false);
//       if (userRole === 'Vendor') {
//         setValue('store', shopId);
//       } else if (userRole !== 'Admin') {
//         console.log("user roleeee : ", userRole);
//         navigate('/login');
//       }
//     }
//   }, [userRole, shopId, setValue, navigate]);

//   const quotationType = watch('quotationType');
//   const dateType = watch('dateType');

//   const fetchOptions = useCallback(
//     async (searchTerm = '', page = 1, type = 'customer') => {
//       const path = type === 'customer' ? '/user/list' : '/shop/list';
//       const setOptions = type === 'customer' ? setCustomerOptions : setStoreOptions;
//       const setLoading = type === 'customer' ? setIsLoadingCustomers : setIsLoadingStores;

//       setLoading(true);
//       try {
//         const requestBody = {
//           name: searchTerm,
//           page,
//           limit: 10, // Limiting results per page to 10
//         };

//         const response = await apiPost({ path, requestBody });

//         if (response.data.status === 200 || response.data.status === 201) {
//           const options = response.data.data.data.map((item) => ({
//             value: item.id,
//             label: item.name,
//           }));
//           const defaultLabel =
//             type === 'customer' ? { value: '', label: 'All Customers' } : { value: '', label: 'All Stores' };
//           setOptions([defaultLabel, ...options]);
//         }
//       } catch (error) {
//         console.error(`Error fetching ${type} options:`, error);
//       } finally {
//         setLoading(false);
//       }
//     },
//     []
//   );

//   // eslint-disable-next-line react-hooks/exhaustive-deps
//   const debouncedFetchCustomers = useCallback(
//     debounce((searchTerm, page = 1) => {
//       fetchOptions(searchTerm, page, 'customer');
//     }, 300),
//     [fetchOptions]
//   );

//   // eslint-disable-next-line react-hooks/exhaustive-deps
//   const debouncedFetchStores = useCallback(
//     debounce((searchTerm, page = 1) => {
//       fetchOptions(searchTerm, page, 'store');
//     }, 300),
//     [fetchOptions]
//   );

//   useEffect(() => {
//     fetchOptions('', 1, 'customer'); // Load default customers
//     fetchOptions('', 1, 'store'); // Load default stores
//     return () => {
//       debouncedFetchCustomers.cancel();
//       debouncedFetchStores.cancel();
//     };
//   }, [fetchOptions, debouncedFetchCustomers, debouncedFetchStores]);

//   const onSubmit = (data) => {
//     const { customer, quotationType, store, dateType, startDate, endDate } = data;
//     const { date_from, date_to } = getDateRange(dateType);
//     const finalDateFrom = dateType === 'custom' ? startDate : date_from;
//     const finalDateTo = dateType === 'custom' ? endDate : date_to;

//     const formattedData = {
//       user_id: customer,
//       quotation_type: quotationType,
//       shop_id: store,
//       date_from: finalDateFrom,
//       date_to: finalDateTo,
//     };

//     if (onFilterSubmit) {
//       onFilterSubmit(formattedData);
//     }
//   };

//   const handleReset = () => {
//     reset(defaultValues);
//     // Manually call onSubmit with reset values
//     onSubmit(defaultValues);
//   };

//   const quotationTypeOptions = [
//     { value: '', label: 'All' },
//     { value: 'IN_HOUSE', label: 'In House' },
//     { value: 'VENDOR', label: 'Vendor' },
//   ];

//   const dateTypeOptions = [
//     { value: 'thisYear', label: 'This Year' },
//     { value: 'thisMonth', label: 'This Month' },
//     { value: 'thisWeek', label: 'This Week' },
//     { value: 'custom', label: 'Custom Date' },
//   ];

//   if (isLoadingUserRole) {
//     return (
//       <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
//         <CircularProgress />
//       </Box>
//     );
//   }

//   return (
//     <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
//       <Typography variant="h6" color="textPrimary" sx={{ marginBottom: 2 }}>
//         Filter quotation
//       </Typography>

//       <form onSubmit={handleSubmit(onSubmit)}>
//         <Grid container spacing={2} sx={{ marginBottom: dateType === 'custom' ? 1 : 2 }}>
//           {userRole !== 'Vendor' && (
//             <Grid item xs={12} sm={6} md={3}>
//               <MDropDown
//                 control={control}
//                 label="Quotation Type"
//                 name="quotationType"
//                 options={quotationTypeOptions}
//                 placeholder="Select Order Type"
//                 fullWidth
//               />
//             </Grid>
//           )}

//           {userRole !== 'Vendor' && quotationType !== 'IN_HOUSE' && (
//             <Grid item xs={12} sm={6} md={3}>
//               <MDSearchableDropdown
//                 control={control}
//                 label="Store"
//                 name="store"
//                 options={storeOptions}
//                 placeholder="Search Stores"
//                 fullWidth
//                 loading={isLoadingStores}
//                 onInputChange={(value) => debouncedFetchStores(value)}
//               />
//             </Grid>
//           )}

//           <Grid item xs={12} sm={6} md={3}>
//             <MDSearchableDropdown
//               control={control}
//               label="Customer"
//               name="customer"
//               options={customerOptions}
//               placeholder="Search Customers"
//               fullWidth
//               loading={isLoadingCustomers}
//               onInputChange={(value) => debouncedFetchCustomers(value)}
//             />
//           </Grid>

//           <Grid item xs={12} sm={6} md={3}>
//             <MDropDown
//               control={control}
//               label="Date Type"
//               name="dateType"
//               options={dateTypeOptions}
//               placeholder="Select Date Type"
//               fullWidth
//             />
//           </Grid>

//           {dateType === 'custom' && (
//             <>
//               <Grid item xs={12} sm={6} md={3}>
//                 <Controller
//                   name="startDate"
//                   control={control}
//                   render={({ field }) => (
//                     <MDateField
//                       label="Start Date"
//                       value={field.value}
//                       onChange={field.onChange}
//                     />
//                   )}
//                 />
//               </Grid>

//               <Grid item xs={12} sm={6} md={3}>
//                 <Controller
//                   name="endDate"
//                   control={control}
//                   render={({ field }) => (
//                     <MDateField
//                       label="End Date"
//                       value={field.value}
//                       onChange={field.onChange}
//                     />
//                   )}
//                 />
//               </Grid>
//             </>
//           )}
//         </Grid>

//         <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
//           <Button
//             variant="outlined"
//             sx={{
//               marginRight: 2,
//               width: 'fit-content',
//               minWidth: '100px',
//               '&:focus': { outline: 'none' },
//               fontWeight: theme.typography.button.fontWeight,
//               fontSize: theme.typography.button.fontSize,
//             }}
//             onClick={handleReset}
//           >
//             Reset
//           </Button>
//           <Button
//             variant="contained"
//             sx={{
//               width: 'fit-content',
//               minWidth: '100px',
//               '&:focus': { outline: 'none' },
//               fontWeight: theme.typography.button.fontWeight,
//               fontSize: theme.typography.button.fontSize,
//             }}
//             type="submit"
//           >
//             Show Data
//           </Button>
//         </Box>
//       </form>
//     </Box>
//   );
// }

// FilterQuotation.propTypes = {
//   onFilterSubmit: PropTypes.func.isRequired,
// };

// export default FilterQuotation;
import {
  Box,
  Typography,
  Grid,
  Button,
  useTheme,
  CircularProgress,
} from "@mui/material";
import { useForm, Controller } from "react-hook-form";
import { useState, useEffect, useCallback } from "react";
import { debounce } from "lodash";
import PropTypes from "prop-types";
import { useNavigate } from "react-router-dom";
import MDropDown from "../MarketDropDown/MDropDown";
import MDSearchableDropdown from "../MarketDropDown/MDSearchableDropdown";
import MDateField from "../MarketDateField/MDateField";
import { apiPost } from "../../api/apiManager";
import { useUserRole, useShopId } from "../../hooks/useUserData";
import { useRef } from "react";
 
const getDateRange = (dateType) => {
  const today = new Date();
  let date_from = "";
  let date_to = "";
 
  switch (dateType) {
    case "thisYear":
      date_from = new Date(today.getFullYear(), 0, 1);
      date_to = new Date(today.getFullYear(), 11, 31);
      break;
    case "thisMonth":
      date_from = new Date(today.getFullYear(), today.getMonth(), 1);
      date_to = new Date(today.getFullYear(), today.getMonth() + 1, 0);
      break;
    case "thisWeek": {
      const dayOfWeek = today.getDay();
      const diff = today.getDate() - dayOfWeek + (dayOfWeek === 0 ? -6 : 1);
      date_from = new Date(today.getFullYear(), today.getMonth(), diff);
      date_to = new Date(today.getFullYear(), today.getMonth(), diff + 6);
      break;
    }
    case "custom":
      break;
    default:
      break;
  }
 
  date_from = date_from ? date_from.toISOString().split("T")[0] : "";
  date_to = date_to ? date_to.toISOString().split("T")[0] : "";
 
  return { date_from, date_to };
};
 
function FilterQuotation({ onFilterSubmit }) {
  const userRole = useUserRole();
  const shopId = useShopId();
  const theme = useTheme();
  const navigate = useNavigate();
  const [storeOptions, setStoreOptions] = useState([
    { value: "", label: "In House" },
  ]);
  const [customerOptions, setCustomerOptions] = useState([
    { value: "", label: "All Customers" },
  ]);
  const [isLoadingStores, setIsLoadingStores] = useState(false);
  const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);
  const [isLoadingUserRole, setIsLoadingUserRole] = useState(true); // Add loading state
 
  const defaultValues =
    userRole === "Vendor"
      ? {
          quotationType: "",
          store: shopId,
          customer: "",
          dateType: "",
          startDate: "",
          endDate: "",
        }
      : {
          quotationType: "",
          store: "",
          customer: "",
          dateType: "",
          startDate: "",
          endDate: "",
        };
 
  const { control, handleSubmit, reset, watch, setValue } = useForm({
    defaultValues,
  });
 
  useEffect(() => {
    if (userRole) {
      setIsLoadingUserRole(false);
      if (userRole === "Vendor") {
        setValue("store", shopId);
      } else if (userRole !== "Admin") {
        console.log("user roleeee : ", userRole);
        navigate("/login");
      }
    }
  }, [userRole, shopId, setValue, navigate]);
 
  const quotationType = watch("quotationType");
  const dateType = watch("dateType");
 
  const fetchOptions = useCallback(
    async (searchTerm = "", page = 1, type = "customer") => {
      const path = type === "customer" ? "/user/list" : "/shop/list";
      const setOptions =
        type === "customer" ? setCustomerOptions : setStoreOptions;
      const setLoading =
        type === "customer" ? setIsLoadingCustomers : setIsLoadingStores;
 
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
          const defaultLabel =
            type === "customer"
              ? { value: "", label: "All Customers" }
              : { value: "", label: "All Stores" };
          setOptions([defaultLabel, ...options]);
        }
      } catch (error) {
        console.error(`Error fetching ${type} options:`, error);
      } finally {
        setLoading(false);
      }
    },
    []
  );
 
  // // eslint-disable-next-line react-hooks/exhaustive-deps
  // const debouncedFetchCustomers = useCallback(
  //   debounce((searchTerm, page = 1) => {
  //     fetchOptions(searchTerm, page, 'customer');
  //   }, 300),
  //   [fetchOptions]
  // );
 
  // // eslint-disable-next-line react-hooks/exhaustive-deps
  // const debouncedFetchStores = useCallback(
  //   debounce((searchTerm, page = 1) => {
  //     fetchOptions(searchTerm, page, 'store');
  //   }, 300),
  //   [fetchOptions]
  // );
 
  // useEffect(() => {
  //   fetchOptions('', 1, 'customer'); // Load default customers
  //   fetchOptions('', 1, 'store'); // Load default stores
  //   return () => {
  //     debouncedFetchCustomers.cancel();
  //     debouncedFetchStores.cancel();
  //   };
  // }, [fetchOptions, debouncedFetchCustomers, debouncedFetchStores]);
 
  const debouncedFetchCustomersRef = useRef();
  const debouncedFetchStoresRef = useRef();
 
  useEffect(() => {
    debouncedFetchCustomersRef.current = debounce((searchTerm, page = 1) => {
      fetchOptions(searchTerm, page, "customer");
    }, 300);
 
    debouncedFetchStoresRef.current = debounce((searchTerm, page = 1) => {
      fetchOptions(searchTerm, page, "store");
    }, 300);
  }, [fetchOptions]);
 
  useEffect(() => {
    fetchOptions("", 1, "customer");
    fetchOptions("", 1, "store");
 
    return () => {
      if (debouncedFetchCustomersRef.current?.cancel) {
        debouncedFetchCustomersRef.current.cancel();
      }
      if (debouncedFetchStoresRef.current?.cancel) {
        debouncedFetchStoresRef.current.cancel();
      }
    };
  }, [fetchOptions]);
 
  const onSubmit = (data) => {
    const { customer, quotationType, store, dateType, startDate, endDate } =
      data;
    const { date_from, date_to } = getDateRange(dateType);
    const finalDateFrom = dateType === "custom" ? startDate : date_from;
    const finalDateTo = dateType === "custom" ? endDate : date_to;
 
    const formattedData = {
      user_id: customer,
      quotation_type: quotationType,
      shop_id: store,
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
 
  const quotationTypeOptions = [
    { value: "", label: "All" },
    { value: "IN_HOUSE", label: "In House" },
    { value: "VENDOR", label: "Vendor" },
  ];
 
  const dateTypeOptions = [
    { value: "thisYear", label: "This Year" },
    { value: "thisMonth", label: "This Month" },
    { value: "thisWeek", label: "This Week" },
    { value: "custom", label: "Custom Date" },
  ];
 
  if (isLoadingUserRole) {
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
        borderRadius: 2,
        padding: 2,
      }}
    >
      <Typography variant="h6" color="textPrimary" sx={{ marginBottom: 2 }}>
        Filter quotation
      </Typography>
 
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid
          container
          spacing={2}
          sx={{ marginBottom: dateType === "custom" ? 1 : 2 }}
        >
          {userRole !== "Vendor" && (
            <Grid item xs={12} sm={6} md={3}>
              <MDropDown
                control={control}
                label="Quotation Type"
                name="quotationType"
                options={quotationTypeOptions}
                placeholder="Select Order Type"
                fullWidth
              />
            </Grid>
          )}
 
          {userRole !== "Vendor" && quotationType !== "IN_HOUSE" && (
            <Grid item xs={12} sm={6} md={3}>
              <MDSearchableDropdown
                control={control}
                label="Store"
                name="store"
                options={storeOptions}
                placeholder="Search Stores"
                fullWidth
                loading={isLoadingStores}
                onInputChange={(value) =>
                  debouncedFetchStoresRef.current(value)
                }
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
              onInputChange={(value) =>
                debouncedFetchCustomersRef.current(value)
              }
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
 
          {dateType === "custom" && (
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
 
        <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
          <Button
            variant="outlined"
            sx={{
              marginRight: 2,
              width: "fit-content",
              minWidth: "100px",
              "&:focus": { outline: "none" },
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
              width: "fit-content",
              minWidth: "100px",
              "&:focus": { outline: "none" },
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
 
FilterQuotation.propTypes = {
  onFilterSubmit: PropTypes.func.isRequired,
};
 
export default FilterQuotation;