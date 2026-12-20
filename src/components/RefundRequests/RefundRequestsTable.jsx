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
  { id: 'sl', label: 'SL', align: 'left', sx: { width: 56 } },
  { id: 'refundId', label: 'Refund ID', align: 'left' },
  { id: 'orderId', label: 'Order ID', align: 'left' },
  { id: 'product', label: 'Product Info', align: 'left' },
  { id: 'customer', label: 'Customer Info', align: 'left' },
  { id: 'amount', label: 'Total Amount', align: 'right' },
  { id: 'status', label: 'Status', align: 'center' },
  { id: 'action', label: 'Action', align: 'center' },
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
          fontSize: '11px',
          lineHeight: '14px',
          height: 'auto',
          minHeight: 22,
          borderRadius: '20px',
          '& .MuiChip-label': { whiteSpace: 'nowrap', textAlign: 'center', py: '2px', px: '9px' },
        }}
      />
    );
  };

  const bodyCellSx = {
    py: '7px',
    px: '16px',
    fontSize: '11px',
    lineHeight: '15px',
    color: '#526171',
    borderBottom: '1px solid #e8ecf0',
    verticalAlign: 'middle',
    whiteSpace: 'nowrap',
    '@container (min-width: 961px)': {
      fontSize: '12.5px',
    },
  };

  const searchFieldSx = {
    width: 305,
    '@container (max-width: 820px)': {
      order: 1,
      width: '100%',
    },
    '& .MuiOutlinedInput-root': {
      height: 38,
      borderRadius: '24px',
      bgcolor: '#FFFFFF',
      fontSize: '12px',
      color: '#17212e',
      transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
      '& .MuiOutlinedInput-notchedOutline': { borderColor: '#dce1e6' },
      '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#9ba6b2' },
      '&.Mui-focused': {
        bgcolor: '#FFFFFF',
        boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.12)}`,
      },
      '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
        borderColor: 'primary.main',
        borderWidth: '1.5px',
      },
    },
    '& .MuiInputBase-input': { py: 0 },
    '& .MuiInputBase-input::placeholder': { color: '#9ba6b2', opacity: 1 },
  };

  const statusSelectSx = {
    height: 38,
    borderRadius: '11px',
    bgcolor: '#FFFFFF',
    fontSize: '12px',
    fontWeight: 600,
    color: '#43505d',
    '& .MuiOutlinedInput-notchedOutline': { borderColor: '#d9dfe5' },
    '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#cbd5e1' },
    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
      borderColor: 'primary.main',
      borderWidth: '1.5px',
    },
  };

  return (
    <Paper
      elevation={0}
      sx={{
        containerType: 'inline-size',
        borderRadius: '21px',
        border: '1px solid #e4e8ed',
        bgcolor: '#FFFFFF',
        boxShadow: 'none',
        overflow: 'hidden',
      }}
    >
      {/* Toolbar */}
      <Box
        sx={{
          px: '20px',
          py: '14px',
          display: 'flex',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: '16px',
          '@container (max-width: 820px)': {
            flexDirection: 'column',
            alignItems: 'stretch',
            gap: '12px',
          },
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            flexWrap: 'wrap',
          }}
        >
          <Typography
            component="h2"
            sx={{
              fontSize: '19px',
              fontWeight: 700,
              color: '#17212e',
              m: 0,
              lineHeight: 1.3,
            }}
          >
            Refund Requests
          </Typography>
          {!loading && (
            <Box
              component="span"
              sx={{
                display: 'inline-block',
                borderRadius: '20px',
                fontSize: '10px',
                px: '8px',
                py: '4px',
                lineHeight: '15px',
                fontWeight: 600,
                whiteSpace: 'nowrap',
                bgcolor: '#fff7e9',
                color: '#b7720d',
              }}
            >
              {filteredRefunds.length} {filteredRefunds.length === 1 ? 'request' : 'requests'}
            </Box>
          )}
        </Box>

        <Stack
          direction="row"
          spacing={1.25}
          useFlexGap
          alignItems="center"
          justifyContent="flex-end"
          sx={{
            flexShrink: 0,
            '@container (max-width: 820px)': {
              width: '100%',
              flexWrap: 'wrap',
              justifyContent: 'space-between',
            },
          }}
        >
          <Select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            displayEmpty
            size="small"
            inputProps={{ 'aria-label': 'Filter by refund status' }}
            sx={{
              ...statusSelectSx,
              minWidth: 110,
              '@container (max-width: 820px)': {
                order: 2,
                flex: '1 1 130px',
                minWidth: 0,
              },
            }}
          >
            {dropdownOptions.map((option) => (
              <MenuItem key={option.value} value={option.value} sx={{ fontSize: '12px' }}>
                {option.label}
              </MenuItem>
            ))}
          </Select>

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
              px: '14px',
              borderRadius: '11px',
              textTransform: 'none',
              fontWeight: 600,
              fontSize: '12px',
              whiteSpace: 'nowrap',
              borderColor: '#d9dfe5',
              color: '#43505d',
              bgcolor: '#FFFFFF',
              '&:hover': {
                borderColor: '#cbd5e1',
                bgcolor: '#f8fafc',
                color: '#17212e',
              },
              '&:focus': { outline: 'none' },
              '@container (max-width: 820px)': {
                order: 3,
                flex: '1 1 130px',
              },
            }}
          >
            {isExporting ? 'Exporting...' : 'Export'}
          </Button>

          <TextField
            size="small"
            value={activeSearchTerm}
            onChange={handleSearchChange}
            placeholder="Search refund requests..."
            inputProps={{ 'aria-label': 'Search refund requests' }}
            sx={searchFieldSx}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start" sx={{ mr: 0.75 }}>
                  <SearchIcon sx={{ fontSize: 17, color: '#9ba6b2' }} />
                </InputAdornment>
              ),
              endAdornment: activeSearchTerm ? (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    aria-label="Clear search"
                    onClick={() => handleSearchChange({ target: { value: '' } })}
                    sx={{ p: 0.35, color: '#76818c', '&:hover': { color: '#17212e' } }}
                  >
                    <CloseIcon sx={{ fontSize: 15 }} />
                  </IconButton>
                </InputAdornment>
              ) : null,
            }}
          />
        </Stack>
      </Box>

      {/* Table Section */}
      <TableContainer
        sx={{
          overflowX: 'auto',
          scrollbarColor: '#bfc6cd #f4f5f7',
          scrollbarWidth: 'thin',
        }}
      >
        <Table sx={{ minWidth: 850, tableLayout: 'auto' }}>
          <TableHead>
            <TableRow sx={{ bgcolor: '#f8fafc' }}>
              {TABLE_COLUMNS.map((col) => (
                <TableCell
                  key={col.id}
                  align={col.align}
                  sx={{
                    py: '10px',
                    px: '16px',
                    fontWeight: 600,
                    fontSize: '11px',
                    letterSpacing: '0.15px',
                    lineHeight: '16px',
                    color: '#596575',
                    bgcolor: '#f8fafc',
                    whiteSpace: 'nowrap',
                    borderTop: '1px solid #f0f2f5',
                    borderBottom: '1px solid #e1e6ec',
                    '@container (min-width: 961px)': {
                      fontSize: '12px',
                    },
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
                  <TableCell sx={bodyCellSx}><Skeleton width={20} /></TableCell>
                  <TableCell sx={bodyCellSx}><Skeleton width={40} /></TableCell>
                  <TableCell sx={bodyCellSx}><Skeleton width={130} /></TableCell>
                  <TableCell sx={bodyCellSx}><Skeleton width={140} /></TableCell>
                  <TableCell sx={bodyCellSx}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Skeleton variant="circular" width={28} height={28} />
                      <Box>
                        <Skeleton width={95} height={14} />
                        <Skeleton width={75} height={12} />
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell align="right" sx={bodyCellSx}><Skeleton width={85} sx={{ ml: 'auto' }} /></TableCell>
                  <TableCell align="center" sx={bodyCellSx}><Skeleton width={70} height={22} sx={{ mx: 'auto', borderRadius: 4 }} /></TableCell>
                  <TableCell align="center" sx={bodyCellSx}><Skeleton width={68} height={26} sx={{ mx: 'auto', borderRadius: 2 }} /></TableCell>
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
                      '&:hover': { bgcolor: '#f7fbfc' },
                    }}
                  >
                    <TableCell
                      align="left"
                      sx={{
                        ...bodyCellSx,
                        color: '#526171',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {(page - 1) * limit + index + 1}
                    </TableCell>

                    <TableCell
                      align="left"
                      sx={{
                        ...bodyCellSx,
                        fontFamily: 'Consolas, monospace',
                        fontWeight: 700,
                        letterSpacing: '0.3px',
                        color: '#28528e',
                      }}
                    >
                      {refund.refundId}
                    </TableCell>

                    <TableCell
                      align="left"
                      sx={{
                        ...bodyCellSx,
                        fontFamily: 'Consolas, monospace',
                        fontWeight: 700,
                        letterSpacing: '0.3px',
                        color: '#28528e',
                      }}
                    >
                      {refund.orderId}
                    </TableCell>

                    <TableCell
                      align="left"
                      sx={{
                        ...bodyCellSx,
                        fontWeight: 600,
                        color: '#253444',
                      }}
                    >
                      {refund.productInfo}
                    </TableCell>

                    <TableCell align="left" sx={bodyCellSx}>
                      <Stack direction="row" spacing={1} alignItems="center">
                        <Avatar
                          sx={{
                            width: 28,
                            height: 28,
                            fontSize: '0.7rem',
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
                              fontSize: 'inherit',
                              fontWeight: 600,
                              color: '#253444',
                              whiteSpace: 'nowrap',
                              lineHeight: '15px',
                            }}
                          >
                            {customerName}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{
                              display: 'block',
                              fontSize: '11px',
                              lineHeight: '14px',
                              color: '#76818c',
                              fontVariantNumeric: 'tabular-nums',
                              whiteSpace: 'nowrap',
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
                        color: '#17212e',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {formatPrice(refund.totalAmount)}
                    </TableCell>

                    <TableCell align="center" sx={bodyCellSx}>
                      {getStatusChip(refund.status)}
                    </TableCell>

                    <TableCell align="center" sx={bodyCellSx}>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<VisibilityOutlined sx={{ fontSize: 14 }} />}
                        onClick={() => handleViewClick(refund)}
                        sx={{
                          borderRadius: '8px',
                          textTransform: 'none',
                          fontWeight: 600,
                          fontSize: '11.5px',
                          lineHeight: 1.3,
                          minHeight: 26,
                          px: 1.25,
                          py: '3px',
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
                <TableCell
                  colSpan={TABLE_COLUMNS.length}
                  align="center"
                  sx={{ py: '50px', px: 2, borderBottom: '1px solid #e8ecf0', color: '#85919d' }}
                >
                  <Stack spacing={1} alignItems="center">
                    <Box
                      component="img"
                      src={NoData}
                      alt="No refund requests found"
                      sx={{ width: 120, opacity: 0.85, mb: 0.5 }}
                    />
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: '14px', color: '#17212e' }}>
                      No refund requests found
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#85919d', fontSize: '12px' }}>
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
          px: '20px',
          py: '11px',
          bgcolor: '#fbfcfe',
          color: '#8993a0',
          fontSize: '11px',
          display: 'flex',
          flexWrap: 'wrap',
          flexDirection: { xs: 'column', sm: 'row' },
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '12px',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            justifyContent: { xs: 'center', sm: 'flex-start' },
          }}
        >
          {setLimit && (
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography
                component="label"
                htmlFor="refunds-rows-per-page"
                sx={{ color: '#8993a0', fontSize: '11px', fontWeight: 500, whiteSpace: 'nowrap' }}
              >
                Rows per page:
              </Typography>
              <Select
                id="refunds-rows-per-page"
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage?.(1);
                }}
                size="small"
                sx={{
                  height: 30,
                  minWidth: 64,
                  borderRadius: '14px',
                  bgcolor: '#FFFFFF',
                  fontSize: '11px',
                  fontWeight: 600,
                  color: '#536172',
                  '& .MuiSelect-select': {
                    py: '5px',
                    pl: '12px',
                    pr: '28px !important',
                  },
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#dce1e6',
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#9ba6b2',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'primary.main',
                    borderWidth: '1.5px',
                  },
                }}
              >
                {[10, 25, 50, 100].map((n) => (
                  <MenuItem key={n} value={n} sx={{ fontSize: '12px' }}>
                    {n}
                  </MenuItem>
                ))}
              </Select>
            </Stack>
          )}

          <Typography
            component="span"
            sx={{ color: '#8993a0', fontSize: '11px', textAlign: { xs: 'center', sm: 'left' } }}
          >
            Showing {filteredRefunds.length} {filteredRefunds.length === 1 ? 'request' : 'requests'} · Page {page} of {totalPages}
          </Typography>
        </Box>

        <Pagination
          count={totalPages}
          page={page}
          color="primary"
          shape="rounded"
          size="small"
          onChange={(_, newPage) => setPage?.(newPage)}
          sx={{
            '& .MuiPagination-ul': {
              flexWrap: 'wrap',
              justifyContent: 'center',
              gap: '4px',
            },
            '& .MuiPaginationItem-root': {
              fontSize: '11px',
              fontWeight: 600,
              minWidth: 28,
              height: 28,
              borderRadius: '8px',
              color: '#536172',
              '&:hover': {
                bgcolor: '#eff8fa',
                color: '#17212e',
              },
              '&.Mui-selected': {
                color: 'primary.contrastText',
              },
            },
            '& .MuiPaginationItem-previousNext': {
              bgcolor: '#eff8fa',
              color: '#2592a3',
              '&:hover': {
                bgcolor: '#e1f2f5',
              },
              '&.Mui-disabled': {
                opacity: 0.45,
                bgcolor: '#eff8fa',
              },
            },
          }}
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
