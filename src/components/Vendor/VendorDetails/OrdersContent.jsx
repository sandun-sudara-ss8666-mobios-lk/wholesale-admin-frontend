import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Box } from "@mui/material";
import ShopDetails from "./ShopDetails";
import OrderInfo from "./OrderInfo";
import { apiPost } from '../../../api/apiManager';

function OrdersContent({ vendorInfo }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [orderCounts, setOrderCounts] = useState({});

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const response = await apiPost({
          path: '/order/list',
          requestBody: {
            vendor_id: vendorInfo.id,
            page: currentPage,
            limit: 10,
            order_type: "VENDOR"
          },
        });

        if (response.data.status === 201 && Array.isArray(response.data.data.data)) {
          const formattedOrders = response.data.data.data.map((item) => {
            const date = new Date(item.created_datetime);
            const formattedDate = date.toISOString().split('T')[0];

            return {
              id: item.id,
              orderName: item.tracking_id,
              date: formattedDate,
              customerName: item.user?.name || 'Unknown',
              paymentStatus: item.payment_status,
              total: item.total,
              orderStatus: item.status,
            };
          });
          setOrders(formattedOrders);
          setTotalPages(response.data.data.totalPages); // Assuming the API returns totalPages
        } else {
          console.error(response.data.message || 'Failed to fetch orders.');
        }
      } catch (err) {
        console.error('API Fetch Error:', err);
      } finally {
        setLoading(false);
      }
    };

    const fetchOrderCounts = async () => {
      try {
        const response = await apiPost({
          path: '/order/count',
          requestBody: {
            vendor_id: vendorInfo.id,
          },
        });

        if (response.data.status === 200) {
          setOrderCounts(response.data.data.count);
        } else {
          console.error(response.data.message || 'Failed to fetch order counts.');
        }
      } catch (err) {
        console.error('API Fetch Error:', err);
      }
    };

    fetchOrders();
    fetchOrderCounts();
  }, [currentPage, vendorInfo.id]);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <ShopDetails vendorInfo={vendorInfo} />
      <OrderInfo
        Orders={orders}
        currentPage={currentPage}
        totalPages={totalPages}
        onPageChange={handlePageChange}
        loading={loading}
        orderCounts={orderCounts}
      />
    </Box>
  );
}
OrdersContent.propTypes = {
  vendorInfo: PropTypes.shape({
    id: PropTypes.string.isRequired,
  }).isRequired,
};

export default OrdersContent;