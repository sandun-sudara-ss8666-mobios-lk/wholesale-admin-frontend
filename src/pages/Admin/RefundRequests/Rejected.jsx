import { useEffect, useState } from 'react';
import { Box, CircularProgress, Stack, Typography, alpha, useTheme } from '@mui/material';
import { History } from '@mui/icons-material';
import RefundRequestsTable from '../../../components/RefundRequests/RefundRequestsTable.jsx';
import { apiPost } from '../../../api/apiManager.js';
import { useOrderUserId } from '../../../hooks/useSpecialData';
import { showAlterToast } from '../../../utils/swalHelper.js';

function RejectedRefundRequests() {
  const [refundRequests, setRefundRequests] = useState({ data: [] });
  const [isLoadingUserId, setIsLoadingUserId] = useState(true);
  const theme = useTheme();
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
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
    const fetchRejectedRefundRequests = async () => {
      try {
        setLoading(true);
        const response = await apiPost({
          path: '/refund-request/list',
          requestBody: {
            vendor_id: userId,
            status: "REJECTED",
            page,
            limit,
            name: searchTerm,
          },
        });

        if (response.status === 200 || response.status === 201) {
          const { data } = response.data;
          console.log('Fetched Refund Requests:', data);
          setRefundRequests(data);
          setTotalPages(data?.totalPages || 1);
        } else {
          console.error('Unexpected response status:', response.status);
        }
      } catch (error) {
        setError(error.message || 'Error fetching rejected refund requests');
      } finally {
        setLoading(false);
      }
    };

    if (userId !== null) {
      fetchRejectedRefundRequests();
    }
  }, [userId, searchTerm, page, limit]);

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
      totalAmount: request.order_product?.purchase_price || 0,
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
          status: 'REJECTED',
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
      a.download = 'rejected_refund_requests.xlsx';
      a.click();
      a.remove();
      URL.revokeObjectURL(url);

      showAlterToast({ icon: 'success', title: 'Export downloaded successfully!' });
    } catch (err) {
      console.error('Export Error:', err);
      showAlterToast({ icon: 'error', title: 'Failed to export rejected refund requests' });
    } finally {
      setIsExporting(false);
    }
  };

  if (isLoadingUserId) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)', p: { xs: 2, sm: 3 } }}>
        <Typography color="error">{error}</Typography>
      </Box>
    );
  }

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
            <History sx={{ fontSize: 22 }} />
          </Box>
          <Typography
            variant="h5"
            sx={{
              fontWeight: 700,
              color: '#0F172A',
              letterSpacing: '-0.02em',
              lineHeight: 1.25,
            }}
          >
            Rejected Refund Requests
          </Typography>
        </Stack>

        {/* Refund Requests Card */}
        <RefundRequestsTable
          refunds={formattedRefundRequests}
          searchTerm={searchTerm}
          setSearchTerm={(value) => {
            setPage(1);
            setSearchTerm(value);
          }}
          loading={loading}
          onExport={handleExport}
          isExporting={isExporting}
          page={page}
          setPage={setPage}
          totalPages={totalPages}
          limit={limit}
          setLimit={setLimit}
        />
      </Stack>
    </Box>
  );
}

export default RejectedRefundRequests;
