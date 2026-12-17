import { useEffect, useState } from 'react';
import { Container, Box, Typography, Grid, CircularProgress } from '@mui/material';
import { GroupOutlined } from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import CustomerCard from '../../../components/Customers/CustomerCard';
import CustomerSummary from '../../../components/Customers/CustomerSummary';
import CustomerOrdersTable from '../../../components/Customers/CustomerOrdersTable';
import { apiPost } from '../../../api/apiManager';

function CustomerDetailView() {
  const { sl } = useParams();
  const [customerData, setCustomerData] = useState(null);
  const [customerOrderCountData, setCustomerOrderCountData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const BASE_URL = import.meta.env.VITE_BASE_URL;

  useEffect(() => {
    const fetchCustomerDetails = async () => {
      try {
        const response = await apiPost({
          path: '/user/view',
          requestBody: { id: sl },
        });

        if (response.status === 200 || response.status === 201) {
          const data = response.data.data;

          const mappedCustomerData = {
            name: data.name ?? 'N/A',
            phone: data.phone ?? 'N/A',
            email: data.email ?? 'N/A',
            image: `${BASE_URL}/media/${data.image}?type=profile`,
            created_datetime: data.created_datetime,
            user_type: data.user_type,
            customer_status : data.status,
            customer_id : data.id,
          };

          setCustomerData(mappedCustomerData);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching customer details:', err);
        setError(err);
        setLoading(false);
      }
    };

    fetchCustomerDetails();
  }, [sl, BASE_URL]);

  useEffect(() => {
    const fetchCustomerOrderCounts = async () => {
      try {
        const response = await apiPost({
          path: '/order/count',
          requestBody: { user_id: sl },
        });

        if (response.status === 200 || response.status === 201) {
          const data = response.data.data;

          const mappedCustomerOrderCountData = {
            totalOrderCount: data.count.totalOrderCount,
            pendingCount: data.count.pendingCount,
            completedCount: data.count.completedCount,
            canceledCount: data.count.canceledCount,
            returnCount: data.count.returnCount,
            failedToDeliverCount: data.count.failedToDeliverCount,
          };

          setCustomerOrderCountData(mappedCustomerOrderCountData);
          setLoading(false);
        }
      } catch (err) {
        console.error('Error fetching count details:', err);
        setError(err);
        setLoading(false);
      }
    };

    fetchCustomerOrderCounts();
  }, [sl]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)' }}>
        <CircularProgress />
      </Box>
    );
  }
  
  if (error) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)', p: 2 }}>
        <Typography variant="h6" color="error">
          {error.message || 'An error occurred'}
        </Typography>
      </Box>
    );
  }

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2, flexWrap: 'wrap' }}>
        <GroupOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary" sx={{ overflowWrap: 'anywhere' }}>
          Customer Details - {sl}
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12} md={4}>
          <CustomerCard customer={customerData} />
        </Grid>

        <Grid item xs={12} md={8}>
          <CustomerSummary orderCount={customerOrderCountData} />
        </Grid>

        <Grid item xs={12}>
          <CustomerOrdersTable userId={sl} />
        </Grid>
      </Grid>
    </Container>
  );
}

export default CustomerDetailView;
