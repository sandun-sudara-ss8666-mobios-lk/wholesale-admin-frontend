import {useEffect, useState} from 'react';
import {Box, CircularProgress, Container, Grid, Typography} from '@mui/material';
import {History} from '@mui/icons-material';
import RefundRequestsTable from '../../../components/RefundRequests/RefundRequestsTable.jsx';
import {apiPost} from '../../../api/apiManager.js';
import {useOrderUserId} from '../../../hooks/useSpecialData';
import {showAlterToast} from '../../../utils/swalHelper.js';

function PendingRefundRequests() {
  const [refundRequests, setRefundRequests] = useState({ data: [] });
  const [isLoadingUserId, setIsLoadingUserId] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState(null);
  const userId = useOrderUserId();

  useEffect(() => {
      if (userId !== null) {
        setIsLoadingUserId(false);
      }
    }, [userId]);

    useEffect(() => {
      const fetchPendingRefundRequests = async () => {
        try {
          setLoading(true)
          const response = await apiPost({
            path: '/refund-request/list',
            requestBody: {
              vendor_id: userId,
              status: "PENDING",
              page: 1,
              limit: 10,
              name: searchTerm,
            },
          });
    
          if (response.status === 200 || response.status === 201) {
            const { data } = response.data;
            console.log('Fetched Refund Requests:', data);
            setRefundRequests(data);
          } else {
            console.error('Unexpected response status:', response.status);
          }
        } catch (error) {
          setError(error.message || 'Error fetching pending refund requests');
        } finally {
          setLoading(false);
        }
      };
    
      // Only call the function if userId is not null
      if (userId !== null) {
        fetchPendingRefundRequests();
      }
    }, [userId, searchTerm]);

  // Map the refund requests to the required format
  const formattedRefundRequests = refundRequests.data.map((request) => {
    console.log('Processing request:', request); 
    return {
      refundId: request.id,
      orderId: request.order_product?.orders?.order_id || 'N/A',
      productInfo: request.order_product?.product?.name || 'N/A',
      customerInfo: {
        name: request.order_product?.orders?.user?.name || 'N/A',
        phone: request.order_product?.orders?.user?.phone || 'N/A',
      },
      totalAmount: request.order_product?.orders?.total || 0,
      status: request.status,
    };
  });

  console.log('Formatted Refund Requests:', formattedRefundRequests); 

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const response = await apiPost({
        path: '/refund-request/export',
        requestBody: {
          vendor_id: userId,
          status: 'PENDING',
          name: searchTerm || '',
        },
        responseType: 'blob',
      });

      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });

      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'pending_refund_requests.xlsx';
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      showAlterToast({ icon: 'success', title: 'Export downloaded successfully!' });
    } catch (err) {
      console.error('Export Error:', err);
      showAlterToast({ icon: 'error', title: 'Failed to export pending refund requests' });
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoadingUserId) {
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
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2 }}>
        <History sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Pending Refund Requests
        </Typography>
      </Box>
      <Grid item xs={12}>
        <RefundRequestsTable
            refunds={formattedRefundRequests}
            searchTerm={searchTerm}
            setSearchTerm={setSearchTerm}
            loading={loading}
            onExport={handleExport}
            isExporting={isExporting}/>
      </Grid>
    </Container>
  );
}

export default PendingRefundRequests;
