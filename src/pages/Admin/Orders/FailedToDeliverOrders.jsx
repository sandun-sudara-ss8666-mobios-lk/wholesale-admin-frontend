import { useEffect, useState, useCallback } from 'react';
import { Container, Box, Typography, Grid, CircularProgress } from '@mui/material';
import { ReportGmailerrorredOutlined } from '@mui/icons-material';
import FilterOrder from '../../../components/Orders/FilterOrder';
import OrderList from '../../../components/Orders/OrderList';
import { apiPost } from '../../../api/apiManager';
import { useUserRole, useVendorId } from '../../../hooks/useUserData';
import { useOrderShopId } from '../../../hooks/useSpecialData';

function FailedToDeliverOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterData, setFilterData] = useState({});
  const [isLoadingUserRole, setIsLoadingUserRole] = useState(true);
  const [isLoadingShopId, setIsLoadingShopId] = useState(true);
  const [limit, setLimit] = useState(10);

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

  // Fetch failed to deliver orders from API
  const fetchFailedToDeliverOrders = useCallback(async (pageNumber = 1) => {
    setLoading(true);
    setError(null);

    const requestBody = {
      limit: limit,
      page: pageNumber,
      status: 'FAILED_TO_DELIVER',
      user_id: filterData.user_id || '',
      order_type: filterData.order_type || (userId ? 'VENDOR' : ''),
      date_from: filterData.date_from || '',
      date_to: filterData.date_to || '',
      vendor_id: filterData.vendor_id || userId,
      name: filterData.name || '',
    };

    // Conditionally add shop_id to requestBody if userId is not available
    if (!userId) {
      requestBody.shop_id = filterData.shop_id || shopId;
    }

    try {
      const response = await apiPost({
        path: '/order/list',
        requestBody: requestBody,
      });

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
          orderStatus: item.status || 'FAILED_TO_DELIVER',
          koombiyo_waybill: item.koombiyo_waybill,
          delivery_provider: item.delivery_provider,
          checkout_type: item.checkout_type || item.user?.checkout_type || '',
        }));
        setOrders(formattedOrders);
        setTotalPages(response.data.data.totalPages || 1);
      } else {
        setError(response.message || 'Failed to fetch failed to deliver orders.');
      }
    } catch (err) {
      console.error('API Fetch Error:', err);
      setError(err.message || 'An error occurred while fetching failed to deliver orders.');
    } finally {
      setLoading(false);
    }
  }, [filterData, shopId, userId, limit]);

  // Fetch data on component mount and when page or filterData changes
  useEffect(() => {
    if (!isLoadingShopId && shopId !== null) {
      fetchFailedToDeliverOrders(page);
    }
  }, [page, filterData, fetchFailedToDeliverOrders, isLoadingShopId, shopId]);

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
        <ReportGmailerrorredOutlined sx={{ fontSize: 30 }} /> {/* Icon for Failed To Deliver Orders */}
        <Typography variant="h5" color="textPrimary">
          Failed To Deliver Orders
        </Typography>
      </Box>

      {/* Grid layout for Filter and Order List */}
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <FilterOrder onFilterSubmit={setFilterData} />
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
            status="FAILED_TO_DELIVER"
            filterData={filterData}
            searchTerm={filterData.name || ''}
            onSearchChange={(value) => setFilterData(prev => ({ ...prev, name: value }))}
          />
        </Grid>
      </Grid>
    </Container>
  );
}

export default FailedToDeliverOrders;
