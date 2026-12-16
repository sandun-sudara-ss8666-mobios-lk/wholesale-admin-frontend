import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import { Box, Button, Chip, CircularProgress, Grid, Typography, useTheme } from '@mui/material';
import { Download as DownloadIcon } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { useSelector } from 'react-redux';
import { useUserId } from '../../hooks/useUserData.js';
import MSearchField from '../MarketSearchField/MSearchField';
import MDropDown from '../MarketDropDown/MDropDown';
import NoData from '../../assets/images/nodata.png';
import { apiPost } from '../../api/apiManager.js';
import { showAlterToast } from '../../utils/swalHelper.js';
import { useOrderUserId } from '../../hooks/useSpecialData.js';
import RefundDetailsDrawer from './RefundDetailsDrawer';

function RefundRequestsTable({
  refunds = [],
  searchTerm = '',
  setSearchTerm,
  loading = false,
  vendorId,
  vendor_id,
  status: propStatus = '',
}) {
  const theme = useTheme();
  const userId = useOrderUserId();
  const currentUserId = useUserId();
  const userData = useSelector((state) => state.auth?.userData);

  const resolvedVendorId = useMemo(() => {
    const rawId =
      vendorId ??
      vendor_id ??
      userId ??
      currentUserId ??
      userData?.vendor_id ??
      userData?.id ??
      userData?.shop?.id;

    if (rawId !== null && rawId !== undefined && rawId !== '') {
      const num = Number(rawId);
      return !isNaN(num) ? num : rawId;
    }
    return '';
  }, [vendorId, vendor_id, userId, currentUserId, userData]);
  const methods = useForm();
  const { control } = methods;

  const [isExporting, setIsExporting] = useState(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [localSearchTerm, setLocalSearchTerm] = useState('');
  const [selectedRefund, setSelectedRefund] = useState(null);

  const activeSearchTerm = setSearchTerm ? (searchTerm ?? '') : localSearchTerm;

  const handleSearchChange = (event) => {
    if (setSearchTerm) {
      setSearchTerm(event.target.value);
    } else {
      setLocalSearchTerm(event.target.value);
    }
  };

  const handleViewClick = (refund) => {
    setSelectedRefund(refund);
  };

  const dropdownOptions = [
    { value: '', label: 'All' },
    { value: 'PENDING', label: 'Pending' },
    { value: 'APPROVED', label: 'Approved' },
    { value: 'REJECTED', label: 'Rejected' },
  ];

  const filteredRefunds = useMemo(() => {
    let result = refunds;
    if (selectedStatus) {
      result = result.filter(
        (r) => String(r.status).toUpperCase() === selectedStatus.toUpperCase()
      );
    }
    if (!setSearchTerm && activeSearchTerm.trim()) {
      const q = activeSearchTerm.toLowerCase();
      result = result.filter(
        (r) =>
          String(r.refundId ?? '').toLowerCase().includes(q) ||
          String(r.orderId ?? '').toLowerCase().includes(q) ||
          String(r.productInfo ?? '').toLowerCase().includes(q) ||
          String(r.customerInfo?.name ?? '').toLowerCase().includes(q) ||
          String(r.customerInfo?.phone ?? '').toLowerCase().includes(q)
      );
    }
    return result;
  }, [refunds, selectedStatus, setSearchTerm, activeSearchTerm]);

  const handleExport = async () => {
    if (isExporting) return;
    setIsExporting(true);

    try {
      // 1. Attempt backend export
      try {
        const response = await apiPost({
          path: '/refund-request/export',
          requestBody: {
            vendor_id: resolvedVendorId !== '' ? resolvedVendorId : (userId || ''),
            status: selectedStatus || propStatus || '',
            name: activeSearchTerm || '',
          },
          responseType: 'blob',
        });

        const blobData = response?.data || response;
        if (blobData && (blobData instanceof Blob || blobData.size > 0)) {
          const blob = new Blob([blobData], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `refund_requests_${new Date().toISOString().slice(0, 10)}.xlsx`;
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          URL.revokeObjectURL(url);

          showAlterToast({
            icon: 'success',
            title: 'Refund requests report downloaded successfully',
          });
          return;
        }
      } catch (backendErr) {
        console.warn('Backend refund export API not available, falling back to client CSV export:', backendErr);
      }

      // 2. Client-side CSV fallback
      const dataToExport = filteredRefunds.length > 0 ? filteredRefunds : refunds;
      if (!dataToExport || dataToExport.length === 0) {
        showAlterToast({
          icon: 'warning',
          title: 'No refund requests to export',
        });
        return;
      }

      const headers = [
        'SL',
        'Refund ID',
        'Order ID',
        'Product Info',
        'Customer Name',
        'Customer Phone',
        'Total Amount',
        'Status',
      ];

      const csvRows = [headers.join(',')];

      dataToExport.forEach((refund, idx) => {
        const sl = idx + 1;
        const refundId = `"${String(refund.refundId ?? refund.id ?? '').replace(/"/g, '""')}"`;
        const orderId = `"${String(refund.orderId ?? '').replace(/"/g, '""')}"`;
        const productInfo = `"${String(refund.productInfo ?? '').replace(/"/g, '""')}"`;
        const customerName = `"${String(refund.customerInfo?.name ?? '').replace(/"/g, '""')}"`;
        const customerPhone = `"${String(refund.customerInfo?.phone ?? '').replace(/"/g, '""')}"`;
        const totalAmount = `"${String(refund.totalAmount ?? 0).replace(/"/g, '""')}"`;
        const status = `"${String(refund.status ?? '').replace(/"/g, '""')}"`;

        csvRows.push([sl, refundId, orderId, productInfo, customerName, customerPhone, totalAmount, status].join(','));
      });

      const csvContent = '\uFEFF' + csvRows.join('\n');
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `refund_requests_${new Date().toISOString().slice(0, 10)}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      showAlterToast({
        icon: 'success',
        title: 'Refund requests report exported successfully',
      });
    } catch (err) {
      console.error('Export error:', err);
      showAlterToast({
        icon: 'error',
        title: 'Failed to export refund requests',
      });
    } finally {
      setIsExporting(false);
    }
  };

  const formatPrice = (price) => {
    if (typeof price !== 'number') return 'N/A';
    return new Intl.NumberFormat('en-LK', {
      style: 'currency',
      currency: 'LKR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  const getStatusChip = (status) => {
    const formatStatus = (st) =>
      String(st || '')
        .replace(/_/g, ' ')
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());

    let color;
    switch (status) {
      case 'PENDING':
        color = theme.palette.warning.light;
        break;
      case 'APPROVED':
        color = theme.palette.success.light;
        break;
      case 'REJECTED':
        color = theme.palette.warning.dark;
        break;
      default:
        color = 'default';
        break;
    }

    return (
      <Chip
        label={formatStatus(status)}
        size="small"
        sx={{ textTransform: 'none', color: 'white', bgcolor: `${color}` }}
      />
    );
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container alignItems="center" justifyContent="space-between" sx={{ marginBottom: 2 }}>
        <Grid item sx={{ display: 'flex', alignItems: 'center' }}>
          <MSearchField
            value={activeSearchTerm}
            onChange={handleSearchChange}
            placeholder="Search"
            fullWidth
          />
        </Grid>
        <Grid item sx={{ ml: 'auto', display: 'flex', alignItems: 'center' }}>
          <MDropDown
            control={control}
            name="dropdown"
            placeholder={'All'}
            options={dropdownOptions}
            fullWidth={false}
            onChange={(val) => setSelectedStatus(val)}
          />
          <Button
            variant="outlined"
            onClick={handleExport}
            disabled={isExporting}
            sx={{
              marginLeft: 2,
              paddingRight: 2,
              display: 'flex',
              height: '36px',
              alignItems: 'center',
              justifyContent: 'center',
              width: '130px',
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
              '&:focus': { outline: 'none' },
            }}
          >
            {isExporting ? (
              <CircularProgress size={16} />
            ) : (
              <>
                <DownloadIcon
                  sx={{
                    fontSize: '16px',
                    marginRight: 0.5,
                    color: 'inherit',
                  }}
                />
                Export
              </>
            )}
          </Button>
        </Grid>
      </Grid>

      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>SL</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Refund ID</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Order ID</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Product Info</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Customer Info</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Total Amount</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Status</th>
                <th style={{ padding: '10px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '20px' }}>
                    <CircularProgress />
                  </td>
                </tr>
              ) : filteredRefunds.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '20px' }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <img src={NoData} alt="No Data" style={{ width: '135px', marginBottom: '5px', marginTop: '5px' }} />
                      <Typography variant="body2" color="textSecondary">
                        No Data Found
                      </Typography>
                    </Box>
                  </td>
                </tr>
              ) : (
                filteredRefunds.map((refund, index) => (
                  <tr key={refund.id || refund.refundId || index} style={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{index + 1}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{refund.refundId}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{refund.orderId}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{refund.productInfo}</td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>
                      <Typography variant="body2">{refund.customerInfo?.name}</Typography>
                      <Typography variant="body2" color="textSecondary">
                        {refund.customerInfo?.phone ? refund.customerInfo.phone.replace(/(\d{3})\d{4}(\d{3})/, '$1****$2') : ''}
                      </Typography>
                    </td>
                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize }}>{formatPrice(refund.totalAmount)}</td>
                    <td style={{ padding: '10px', fontSize: theme.typography.body2.fontSize }}>{getStatusChip(refund.status)}</td>

                    <td style={{ padding: '12px', borderBottom: '1px solid #f0f0f0' }}>
                      <Button
                        variant="contained"
                        size="small"
                        onClick={() => handleViewClick(refund)}
                      >
                        View
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Box>
      </Box>

      <RefundDetailsDrawer
        open={Boolean(selectedRefund)}
        refund={selectedRefund}
        onClose={() => setSelectedRefund(null)}
      />
    </Box>
  );
}

RefundRequestsTable.propTypes = {
  refunds: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      refundId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      orderId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
      productInfo: PropTypes.string,
      customerInfo: PropTypes.shape({
        name: PropTypes.string,
        phone: PropTypes.string,
      }),
      totalAmount: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    }),
  ),
  searchTerm: PropTypes.string,
  setSearchTerm: PropTypes.func,
  loading: PropTypes.bool,
  vendorId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  vendor_id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  status: PropTypes.string,
};

export default RefundRequestsTable;
