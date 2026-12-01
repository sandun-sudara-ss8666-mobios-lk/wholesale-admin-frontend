import { useEffect, useState } from 'react';
import { Container, Box, Typography, Grid } from '@mui/material';
import { MarkUnreadChatAltOutlined } from '@mui/icons-material';
import CustomerReviewTable from '../../../components/Customers/CustomerReviewTable';
import { apiPost } from '../../../api/apiManager';

function CustomerReviews() {
  const [customerReviews, setCustomerReviews] = useState([]);

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const response = await apiPost({ path: '/review/get' });
        if (response.status === 200 || response.status === 201) {
          const data = response.data.data;
          setCustomerReviews(Array.isArray(data) ? data : []);
        } else {
          console.error('Expected an array in response.data but received:', response.data);
        }
      } catch (error) {
        console.error('Error fetching reviews:', error);
      }
    };

    fetchReviews();
  }, []);

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <MarkUnreadChatAltOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Customer Reviews
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <CustomerReviewTable customerReviews={customerReviews} />
        </Grid>
      </Grid>
    </Container>
  );
}

export default CustomerReviews;
