import { useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import {
  Avatar,
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  InputAdornment,
  MenuItem,
  Pagination,
  Paper,
  Select,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import {
  Close as CloseIcon,
  DownloadOutlined as DownloadIcon,
  Search as SearchIcon,
  VisibilityOutlined,
} from '@mui/icons-material';
import { useSelector } from 'react-redux';
import { useUserId } from '../../hooks/useUserData.js';
import NoData from '../../assets/images/nodata.png';
import { apiPost } from '../../api/apiManager.js';
import { showAlterToast } from '../../utils/swalHelper.js';
import { useOrderUserId } from '../../hooks/useSpecialData.js';
import RefundDetailsDrawer from './RefundDetailsDrawer';
import { formatStatus, orderStatuses } from '../../config/orderStatuses';

const TABLE_COLUMNS = [
  { id: 'sl', label: 'SL', align: 'left', sx: { pl: 2.5, width: 56 } },
  { id: 'refundId', label: 'Refund ID', align: 'left' },
  { id: 'orderId', label: 'Order ID', align: 'left' },
  { id: 'product', label: 'Product Info', align: 'left' },
  { id: 'customer', label: 'Customer Info', align: 'left' },
  { id: 'amount', label: 'Total Amount', align: 'right' },
  { id: 'status', label: 'Status', align: 'center' },
  { id: 'action', label: 'Action', align: 'center', sx: { pr: 2.5 } },
];

function getInitials(name) {
  if (!name) return 'U';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function RefundRequestsTable({
  refunds = [],
  searchTerm = '',
  setSearchTerm,
  loading = false,
  vendorId,
  vendor_id,
  status: propStatus = '',
  page = 1,
  setPage,
  totalPages = 1,
  limit = 10,
  setLimit,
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
    const key = String(status || '').toUpperCase();
    const palette = {
      PENDING: orderStatuses.PENDING,
      APPROVED: orderStatuses.DELIVERED,
      REJECTED: orderStatuses.FAILED_TO_DELIVER,
    }[key];

    return (
      <Chip
        label={formatStatus(key)}
        size="small"
        sx={{
          color: palette?.color || '#334155',
          bgcolor: palette?.background || '#e2e8f0',
          fontWeight: 600,
          height: 'auto',
          minHeight: 26,
          '& .MuiChip-label': { whiteSpace: 'nowrap', textAlign: 'center', py: 0.5, px: 1.25 },
        }}
      />
    );
  };

  const bodyCellSx = {
    py: 1.6,
    px: 1.5,
    fontSize: '0.8125rem',
    color: '#334155',
    borderBottom: '1px solid #F1F5F9',
    verticalAlign: 'middle',
  };

  const searchFieldSx = {
    width: '100%',
    flex: '0 1 320px',
    minWidth: 220,
    '@container (max-width: 780px)': {
      flex: '1 1 auto',
      minWidth: 0,
    },
    '& .MuiOutlinedInput-root': {
      height: 38,
      borderRadius: '8px',
      bgcolor: '#F8FAFC',
      fontSize: '0.84rem',
      color: '#0F172A',
      transition: 'border-color 0.15s ease, box-shadow 0.15s ease, background-color 0.15s ease',
      '& .MuiOutlinedInput-notchedOutline': { borderColor: '#CBD5E1' },
      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#94A3B8' },
      '&.Mui-focused': {
        bgcolor: '#FFFFFF',
        boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.14)}`,
      },
      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
        borderColor: 'primary.main',
        borderWidth: '1.5px',
      },
    },
    '& .MuiInputBase-input::placeholder': { color: '#94A3B8', opacity: 1 },
  };

  const selectSx = {
    height: 38,
    borderRadius: '8px',
    bgcolor: '#FFFFFF',
    fontSize: '0.84rem',
    fontWeight: 600,
    color: '#0F172A',
    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#CBD5E1' },
    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#94A3B8' },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: 'primary.main',
      borderWidth: '1.5px',
    },
  };

  return (
    <Paper
      elevation={0}
      sx={{
        borderRadius: 2.5,
        border: '1px solid #E2E8F0',
        bgcolor: '#FFFFFF',
        boxShadow: '0 1px 3px rgba(15, 23, 42, 0.04)',
        overflow: 'hidden',
      }}
    >
      {/* Toolbar */}
      <Box sx={{ containerType: 'inline-size' }}>
        <Box
          sx={{
            px: { xs: 2, sm: 2.5 },
            py: 2,
            display: 'flex',
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 1.5,
            '@container (max-width: 780px)': {
              flexDirection: 'column',
              alignItems: 'stretch',
            },
          }}
        >
          <TextField
            size="small"
            value={activeSearchTerm}
            onChange={handleSearchChange}
            placeholder="Search refund requests..."
            sx={searchFieldSx}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 18, color: '#94A3B8' }} />
                </InputAdornment>
              ),
              endAdornment: activeSearchTerm ? (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    aria-label="Clear search"
                    onClick={() => handleSearchChange({ target: { value: '' } })}
                    sx={{ p: 0.35, color: '#64748B', '&:hover': { color: '#0F172A' } }}
                  >
                    <CloseIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />

          <Stack
            direction="row"
            spacing={1.5}
            alignItems="center"
            justifyContent="flex-end"
            sx={{
              flexShrink: 0,
              '@container (max-width: 780px)': {
                width: '100%',
                justifyContent: 'space-between',
              },
              '@container (max-width: 480px)': {
                display: 'grid',
                gridTemplateColumns: 'minmax(0, 1fr) auto',
                gap: 1.25,
                '& > *': { marginLeft: '0 !important' },
              },
            }}
          >
            <Select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              displayEmpty
              size="small"
              sx={{
                ...selectSx,
                minWidth: 110,
                '@container (max-width: 480px)': { minWidth: 0, width: '100%' },
              }}
            >
              {dropdownOptions.map((option) => (
                <MenuItem key={option.value} value={option.value} sx={{ fontSize: '0.84rem' }}>
                  {option.label}
                </MenuItem>
              ))}
            </Select>

            {setLimit && (
              <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
                <Typography
                  variant="body2"
                  sx={{ color: '#64748B', fontSize: '0.8125rem', fontWeight: 500, whiteSpace: 'nowrap' }}
                >
                  Rows per page:
                </Typography>
                <Select
                  value={limit}
                  onChange={(e) => {
                    setLimit(Number(e.target.value));
                    setPage?.(1);
                  }}
                  size="small"
                  sx={{ ...selectSx, minWidth: 74 }}
                >
                  {[10, 25, 50, 100].map((n) => (
                    <MenuItem key={n} value={n} sx={{ fontSize: '0.84rem' }}>
                      {n}
                    </MenuItem>
                  ))}
                </Select>
              </Stack>
            )}

            <Button
              variant="outlined"
              onClick={handleExport}
              disabled={isExporting}
              startIcon={
                isExporting ? (
                  <CircularProgress size={15} color="inherit" />
                ) : (
                  <DownloadIcon sx={{ fontSize: 17 }} />
                )
              }
              sx={{
                height: 38,
                px: 2,
                minWidth: 112,
                borderRadius: '8px',
                textTransform: 'none',
                fontWeight: 600,
                fontSize: '0.84rem',
                whiteSpace: 'nowrap',
                borderColor: '#CBD5E1',
                color: '#334155',
                bgcolor: '#FFFFFF',
                '&:hover': {
                  borderColor: '#94A3B8',
                  bgcolor: '#F8FAFC',
                  color: '#0F172A',
                },
                '&:focus': { outline: 'none' },
                '@container (max-width: 480px)': setLimit
                  ? { gridColumn: '1 / -1', width: '100%' }
                  : {},
              }}
            >
              {isExporting ? 'Exporting...' : 'Export'}
            </Button>
          </Stack>
        </Box>
      </Box>

      {/* Table Section */}
      <TableContainer sx={{ overflowX: 'auto' }}>
        <Table sx={{ minWidth: 900 }}>
          <TableHead>
            <TableRow sx={{ bgcolor: '#F8FAFC' }}>
              {TABLE_COLUMNS.map((col) => (
                <TableCell
                  key={col.id}
                  align={col.align}
                  sx={{
                    py: 1.5,
                    px: 1.5,
                    fontWeight: 700,
                    fontSize: '0.72rem',
                    textTransform: 'uppercase',
                    letterSpacing: '0.04em',
                    color: '#475569',
                    whiteSpace: 'nowrap',
                    borderTop: '1px solid #F1F5F9',
                    borderBottom: '1px solid #E2E8F0',
                    ...col.sx,
                  }}
                >
                  {col.label}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>

          <TableBody>
            {loading ? (
              Array.from({ length: 5 }).map((_, rowIdx) => (
                <TableRow key={rowIdx}>
                  <TableCell sx={{ ...bodyCellSx, pl: 2.5 }}><Skeleton width={20} /></TableCell>
                  <TableCell sx={bodyCellSx}><Skeleton width={40} /></TableCell>
                  <TableCell sx={bodyCellSx}><Skeleton width={130} /></TableCell>
                  <TableCell sx={bodyCellSx}><Skeleton width={140} /></TableCell>
                  <TableCell sx={bodyCellSx}>
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <Skeleton variant="circular" width={30} height={30} />
                      <Box>
                        <Skeleton width={95} height={16} />
                        <Skeleton width={75} height={14} />
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell align="right" sx={bodyCellSx}><Skeleton width={85} sx={{ ml: 'auto' }} /></TableCell>
                  <TableCell align="center" sx={bodyCellSx}><Skeleton width={70} height={24} sx={{ mx: 'auto', borderRadius: 4 }} /></TableCell>
                  <TableCell align="center" sx={{ ...bodyCellSx, pr: 2.5 }}><Skeleton width={70} height={30} sx={{ mx: 'auto', borderRadius: 2 }} /></TableCell>
                </TableRow>
              ))
            ) : filteredRefunds.length > 0 ? (
              filteredRefunds.map((refund, index) => {
                const customerName = refund.customerInfo?.name || 'Unknown';
                const phone = refund.customerInfo?.phone;
                const maskedPhone = phone
                  ? String(phone).replace(/(\d{3})\d{4}(\d{3})/, '$1****$2')
                  : '—';

                return (
                  <TableRow
                    key={refund.id || refund.refundId || index}
                    hover
                    sx={{
                      transition: 'background-color 0.15s ease',
                      '&:hover': { bgcolor: '#F8FAFC' },
                      '&:last-child td': { borderBottom: 0 },
                    }}
                  >
                    <TableCell
                      align="left"
                      sx={{
                        ...bodyCellSx,
                        pl: 2.5,
                        color: '#64748B',
                        fontWeight: 600,
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {(page - 1) * limit + index + 1}
                    </TableCell>

                    <TableCell
                      align="left"
                      sx={{ ...bodyCellSx, fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap' }}
                    >
                      {refund.refundId}
                    </TableCell>

                    <TableCell align="left" sx={{ ...bodyCellSx, fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap' }}>
                      {refund.orderId}
                    </TableCell>

                    <TableCell align="left" sx={{ ...bodyCellSx, color: '#334155' }}>
                      {refund.productInfo}
                    </TableCell>

                    <TableCell align="left" sx={bodyCellSx}>
                      <Stack direction="row" spacing={1.25} alignItems="center">
                        <Avatar
                          sx={{
                            width: 30,
                            height: 30,
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            bgcolor: alpha(theme.palette.primary.main, 0.12),
                            color: 'primary.dark',
                            flexShrink: 0,
                          }}
                        >
                          {getInitials(customerName)}
                        </Avatar>
                        <Box sx={{ minWidth: 0 }}>
                          <Typography
                            variant="body2"
                            sx={{
                              fontSize: '0.8125rem',
                              fontWeight: 600,
                              color: '#0F172A',
                              whiteSpace: 'nowrap',
                              lineHeight: 1.3,
                            }}
                          >
                            {customerName}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              display: 'block',
                              fontSize: '0.75rem',
                              color: '#64748B',
                              fontVariantNumeric: 'tabular-nums',
                              whiteSpace: 'nowrap',
                              mt: 0.15,
                            }}
                          >
                            {maskedPhone}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    <TableCell
                      align="right"
                      sx={{
                        ...bodyCellSx,
                        fontWeight: 700,
                        color: '#0F172A',
                        whiteSpace: 'nowrap',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {formatPrice(refund.totalAmount)}
                    </TableCell>

                    <TableCell align="center" sx={bodyCellSx}>
                      {getStatusChip(refund.status)}
                    </TableCell>

                    <TableCell align="center" sx={{ ...bodyCellSx, pr: 2.5 }}>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<VisibilityOutlined sx={{ fontSize: 15 }} />}
                        onClick={() => handleViewClick(refund)}
                        sx={{
                          borderRadius: '8px',
                          textTransform: 'none',
                          fontWeight: 600,
                          fontSize: '0.78rem',
                          px: 1.5,
                          py: 0.45,
                          whiteSpace: 'nowrap',
                          borderColor: alpha(theme.palette.primary.main, 0.4),
                          color: 'primary.dark',
                          bgcolor: alpha(theme.palette.primary.main, 0.06),
                          '&:hover': {
                            borderColor: 'primary.main',
                            bgcolor: 'primary.main',
                            color: 'primary.contrastText',
                          },
                          '&:focus': { outline: 'none' },
                        }}
                      >
                        View
                      </Button>
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={TABLE_COLUMNS.length} align="center" sx={{ py: 6, px: 2, borderBottom: 0 }}>
                  <Stack spacing={1} alignItems="center">
                    <Box
                      component="img"
                      src={NoData}
                      alt="No refund requests found"
                      sx={{ width: 120, opacity: 0.85, mb: 0.5 }}
                    />
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#334155' }}>
                      No refund requests found
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#64748B', fontSize: '0.84rem' }}>
                      Try adjusting your search criteria to find matching refund requests.
                    </Typography>
                  </Stack>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>

      {/* Pagination Footer */}
      <Box
        sx={{
          px: { xs: 2, sm: 2.5 },
          py: 1.75,
          borderTop: '1px solid #E2E8F0',
          bgcolor: '#FFFFFF',
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: 1.5,
        }}
      >
        <Typography variant="body2" sx={{ color: '#64748B', fontSize: '0.8125rem', textAlign: { xs: 'center', sm: 'left' } }}>
          Showing {filteredRefunds.length} {filteredRefunds.length === 1 ? 'request' : 'requests'} · Page {page} of {totalPages}
        </Typography>

        <Pagination
          count={totalPages}
          page={page}
          color="primary"
          shape="rounded"
          size="small"
          onChange={(_, newPage) => setPage?.(newPage)}
          sx={{ '& .MuiPagination-ul': { flexWrap: 'wrap', justifyContent: 'center' } }}
        />
      </Box>

      <RefundDetailsDrawer
        open={Boolean(selectedRefund)}
        refund={selectedRefund}
        onClose={() => setSelectedRefund(null)}
      />
    </Paper>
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
  page: PropTypes.number,
  setPage: PropTypes.func,
  totalPages: PropTypes.number,
  limit: PropTypes.number,
  setLimit: PropTypes.func,
};

export default RefundRequestsTable;
