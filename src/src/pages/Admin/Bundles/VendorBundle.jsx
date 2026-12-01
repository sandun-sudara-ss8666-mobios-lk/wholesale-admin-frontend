import { useEffect, useState } from 'react';
import { Container, Box, Typography, Grid } from '@mui/material';
import { ViewCompactAlt } from '@mui/icons-material';
import VendorBundlesTable from '../../../components/Bundles/VendorBundlesTable';
import { apiPost } from '../../../api/apiManager';
import { useForm } from 'react-hook-form'; 
import {  useUserId,useUserType } from '../../../hooks/useUserData';

function VendorBundle() {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [paymentStatus, setPaymentStatus] = useState(''); 

  const { control } = useForm(); 
  const userId = useUserId();
  const userType = useUserType();

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const response = await apiPost({
          path: '/payments/list',
          // path :'vendor/subscription/list',
          requestBody: {
            name: '',
            page,
            limit: 10,
            payment_status: paymentStatus, 
            data_type:"BUNDLE_BUY",
            sub_admin_id: userType ==="Sub Admin"? userId: null,
          },
          // requestBody: {
          //     "status":"",
          //     "sub_admin_id": "",
          //     "shop_name": "",
          //     "sort_by": "LATEST_SELLER",
          //     "page": "1",
          //     "limit": "20"
          // },
        });

        if (response.status === 200 || response.status === 201) {
          const result = response.data?.data || {};
          const data = Array.isArray(result.data) ? result.data : [];
          setPackages(data);
          setTotalPages(Math.ceil((result.total || 0) / 10));
        }
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [page, paymentStatus]); 

  const handlePageChange = (newPage) => {
    setPage(newPage);
  };

  const handlePaymentStatusChange = (newStatus) => {
    setPaymentStatus(newStatus);
    setPage(1);
  };

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2 }}>
        <ViewCompactAlt sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Vendor Bundle
        </Typography>
      </Box>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <VendorBundlesTable
            packages={packages}
            loading={loading}
            totalPages={totalPages}
            page={page}
            onPageChange={handlePageChange}
            control={control} 
            paymentStatus={paymentStatus} 
            onPaymentStatusChange={handlePaymentStatusChange} 
          />
        </Grid>
      </Grid>
    </Container>
  );
}

export default VendorBundle;
