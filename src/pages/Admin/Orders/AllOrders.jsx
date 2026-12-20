import PropTypes from 'prop-types';
import { formatStatus } from '../../../config/orderStatuses';
import { useEffect, useState, useCallback } from 'react';
import {
  Alert,
  Box,
  CircularProgress,
  Paper,
  Stack,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import { ShoppingBagOutlined } from '@mui/icons-material';
import FilterOrder from '../../../components/Orders/FilterOrder';
import OrderList from '../../../components/Orders/OrderList';
import OrderStatusChip from '../../../components/Orders/OrderStatusChip';
import { apiPost } from '../../../api/apiManager';
import { useUserRole, useVendorId } from '../../../hooks/useUserData';
import { useOrderShopId } from '../../../hooks/useSpecialData';

function AllOrders({ status = '' }) {
  const theme = useTheme();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterData, setFilterData] = useState({});
  const [isLoadingUserRole, setIsLoadingUserRole] = useState(true);
  const [isLoadingShopId, setIsLoadingShopId] = useState(true);
  const activeStatus = status || filterData.status || '';
  const [limit, setLimit] = useState(10);
  const [refreshTick, setRefreshTick] = useState(0);

  const userRole = useUserRole();
  const shopId = useOrderShopId();
  const userId = useVendorId();

  useEffect(() => {
    if (userRole) {
      setIsLoadingUserRole(false);
      if (userRole === 'Admin') {
        setFilterData((prevData) => ({ ...prevData, shop_id: shopId }));
      }
    }
  }, [userRole, shopId]);

  useEffect(() => {
    if (shopId !== null && userId !== null) {
      setIsLoadingShopId(false); // Set loading state to false once shopId is fetched and not null
    }
  }, [shopId, userId]);

  const formatPrice = (price) => {
    if (typeof price !== "number") return "N/A";
    return new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  // Fetch all orders from API
  const fetchAllOrders = useCallback(async (pageNumber, signal) => {
    setLoading(true);
    setError(null);

    const requestBody = {
      limit: limit,
      page: pageNumber,
      status: activeStatus,
      user_id: filterData.user_id || '',
      order_type: filterData.order_type || (userId ? 'VENDOR' : ''),
      vendor_id: filterData.vendor_id || userId,
      date_from: filterData.date_from || '',
      date_to: filterData.date_to || '',
      name: filterData.name || '',
    };

    // Conditionally add shop_id to requestBody if userId is not available
    if (!userId) {
      requestBody.shop_id = filterData.shop_id || shopId;
    }

    try {
      const response = await apiPost({
        path: '/order/list',
        requestBody,
        signal,
      });

      if (signal.aborted) return;
      if (response.data.status === 201 && Array.isArray(response.data.data.data)) {
        const formattedOrders = response.data.data.data.map((item) => ({
          id: item.id,
          orderId: item.order_id ? item.order_id : 'N/A',
          orderDate: item.created_datetime
            ? new Date(item.created_datetime).toLocaleDateString()
            : 'N/A',
          customerInfo: {
            name: item.user?.name || 'Unknown',
            phone: item.user?.phone || 'N/A',
            checkout_type: item.checkout_type || item.user?.checkout_type || '',
            userType: item.checkout_type || item.user?.checkout_type || '',
          },
          shippingInfo: {
            name: item.shippingAddress?.contact_name || (item.shipping_method === 'PICK_UP' ? 'Pick Up' : 'Unknown'),
            phone: item.shippingAddress?.contact_phone || (item.shipping_method === 'PICK_UP' ? '' : 'N/A'),
          },
          totalAmount: item.total ? formatPrice(item.total) : formatPrice(0),
          orderStatus: item.status || '',
          paymentStatus: item.payment_status,
          waybill_number: item.waybill_number,
          checkout_type: item.checkout_type || item.user?.checkout_type || '',
        }));
        setOrders(formattedOrders);
        setTotalPages(response.data.data.totalPages || 1);
      } else {
        setError(response.message || 'Unable to load orders right now.');
      }
    } catch (err) {
      if (signal.aborted) return;
      console.error('API Fetch Error:', err);
      setError(err.message || 'Something went wrong while loading orders.');
    } finally {
      if (!signal.aborted) setLoading(false);
    }
  }, [filterData, shopId, userId, limit, activeStatus]);

  // Fetch data on component mount and when page or filterData changes
  useEffect(() => {
    if (!isLoadingShopId && shopId !== null) {
      const controller = new AbortController();
      fetchAllOrders(page, controller.signal);
      return () => controller.abort();
    }
  }, [page, filterData, fetchAllOrders, isLoadingShopId, shopId, refreshTick]);

  if (isLoadingUserRole || isLoadingShopId) {
    return (
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 1.5,
          minHeight: 'calc(100vh - 64px)',
          bgcolor: '#F8FAFC',
        }}
      >
        <CircularProgress size={34} sx={{ color: 'primary.main' }} />
        <Typography variant="body2" sx={{ color: '#64748B', fontSize: '0.875rem' }}>
          Loading orders...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Box
        sx={{
          p: { xs: 2, sm: 3 },
          minHeight: 'calc(100vh - 64px)',
          bgcolor: '#F8FAFC',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <Paper
          elevation={0}
          sx={{
            maxWidth: 480,
            width: '100%',
            p: 3,
            borderRadius: 2.5,
            border: '1px solid #E2E8F0',
            bgcolor: '#FFFFFF',
          }}
        >
          <Alert severity="error" sx={{ borderRadius: 2 }}>
            {error}
          </Alert>
        </Paper>
      </Box>
    );
  }

  const pageTitle = status ? `${formatStatus(status)} Orders` : 'All Orders';

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3 },
        minHeight: 'calc(100vh - 64px)',
        bgcolor: '#F8FAFC',
      }}
    >
      <Stack spacing={2.5}>
        {/* Page Header */}
        <Box
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'flex-start', sm: 'center' },
            justifyContent: 'space-between',
            gap: 1.5,
          }}
        >
          <Stack direction="row" spacing={1.75} alignItems="center">
            <Box
              sx={{
                width: 44,
                height: 44,
                borderRadius: 2.5,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                bgcolor: alpha(theme.palette.primary.main, 0.12),
                border: '1px solid',
                borderColor: alpha(theme.palette.primary.main, 0.24),
                color: 'primary.dark',
                flexShrink: 0,
              }}
            >
              <ShoppingBagOutlined sx={{ fontSize: 22 }} />
            </Box>
            <Stack direction="row" spacing={1.25} alignItems="center" flexWrap="wrap">
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 700,
                  color: '#0F172A',
                  letterSpacing: '-0.02em',
                  lineHeight: 1.25,
                }}
              >
                {pageTitle}
              </Typography>
              {status && <OrderStatusChip status={status} />}
            </Stack>
          </Stack>
        </Box>

        {/* Filter Card */}
        <FilterOrder
          showStatus={!status}
          onFilterSubmit={(filters, reset) => {
            setPage(1);
            setFilterData((previous) => ({ ...filters, name: reset ? '' : previous.name }));
          }}
        />

        {/* Order List Card */}
        <OrderList
          orders={orders}
          page={page}
          setPage={setPage}
          totalPages={totalPages}
          loading={loading}
          limit={limit}
          setLimit={setLimit}
          status={activeStatus}
          filterData={filterData}
          searchTerm={filterData.name || ''}
          onSearchChange={(value) => {
            setPage(1);
            setFilterData((prev) => ({ ...prev, name: value }));
          }}
          onOrderUpdated={() => setRefreshTick((n) => n + 1)}
        />
      </Stack>
    </Box>
  );
}

AllOrders.propTypes = { status: PropTypes.string };

export default AllOrders;
