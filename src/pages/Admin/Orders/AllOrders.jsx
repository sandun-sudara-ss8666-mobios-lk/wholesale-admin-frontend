import PropTypes from 'prop-types';
import { formatStatus } from '../../../config/orderStatuses';
import { useEffect, useState, useCallback } from 'react';
import { Container, Box, Typography, Grid, CircularProgress } from '@mui/material';
import { ShoppingBagOutlined } from '@mui/icons-material';
import FilterOrder from '../../../components/Orders/FilterOrder';
import OrderList from '../../../components/Orders/OrderList';
import { apiPost } from '../../../api/apiManager';
import { useUserRole, useVendorId } from '../../../hooks/useUserData';
import { useOrderShopId } from '../../../hooks/useSpecialData';

function AllOrders({ status = '' }) {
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
        setError(response.message || 'Failed to fetch all orders.');
      }
    } catch (err) {
      if (signal.aborted) return;
      console.error('API Fetch Error:', err);
      setError(err.message || 'An error occurred while fetching all orders.');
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
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <ShoppingBagOutlined sx={{ fontSize: 30 }} /> {/* Icon for All Orders */}
        <Typography variant="h5" color="textPrimary">
          {status ? formatStatus(status) + ' Orders' : 'All Orders'}
        </Typography>
      </Box>

      {/* Grid layout for Filter and Order List */}
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <FilterOrder
            showStatus={!status}
            onFilterSubmit={(filters, reset) => {
              setPage(1);
              setFilterData(previous => ({ ...filters, name: reset ? '' : previous.name }));
            }}
          />
        </Grid>
        <Grid item xs={12}>
          {/* Pass loading to OrderList to handle its own spinner */}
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
              setFilterData(prev => ({ ...prev, name: value }));
            }}
            onOrderUpdated={() => setRefreshTick((n) => n + 1)}
          />
        </Grid>
      </Grid>
    </Container>
  );
}

AllOrders.propTypes = { status: PropTypes.string };

export default AllOrders;
