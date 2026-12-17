import { formatStatus } from '../../config/orderStatuses';
import OrderStatusChip from './OrderStatusChip';
import PropTypes from 'prop-types';
import { useState } from 'react';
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
  DownloadOutlined,
  Search as SearchIcon,
  StorefrontOutlined,
  VisibilityOutlined,
} from '@mui/icons-material';
import NoData from '../../assets/images/nodata.png';
import OrderService from "../../service/OrderService.js";
import { useUserId, useUserRole, useUserType, useVendorId } from "../../hooks/useUserData.js";
import OrderDetailsDrawer from './OrderDetailsDrawer';

const TABLE_COLUMNS = [
  { id: 'sl', label: 'SL', align: 'left', sx: { pl: 2.5, width: 56 } },
  { id: 'orderId', label: 'Order ID', align: 'left' },
  { id: 'waybill', label: 'Waybill', align: 'left' },
  { id: 'provider', label: 'Delivery Provider', align: 'left' },
  { id: 'date', label: 'Order Date', align: 'left' },
  { id: 'customer', label: 'Customer Info', align: 'left' },
  { id: 'shipping', label: 'Shipping Details', align: 'left' },
  { id: 'amount', label: 'Total Amount', align: 'right' },
  { id: 'orderStatus', label: 'Order Status', align: 'center' },
  { id: 'paymentStatus', label: 'Payment Status', align: 'center' },
  { id: 'action', label: 'Action', align: 'center', sx: { pr: 2.5 } },
];

function getInitials(name) {
  if (!name) return 'U';
  const parts = String(name).trim().split(/\s+/);
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

function maskPhone(phone) {
  if (!phone) return '';
  if (phone.length > 4) {
    return phone.slice(0, 2) + '*'.repeat(phone.length - 4) + phone.slice(-2);
  }
  return phone;
}

function OrderList({
  orders,
  loading,
  page,
  setPage,
  totalPages,
  limit,
  setLimit,
  searchTerm,
  onSearchChange,
  status = '',
  filterData = {},
  onOrderUpdated,
}) {
  const theme = useTheme();
  const userRole = useUserRole();
  const userId = useUserId();
  const userType = useUserType();
  const vendorId = useVendorId();
  const [isExporting, setIsExporting] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);

  const handleSearchChange = (event) => {
    onSearchChange(event.target.value);
  };

  const handleViewButtonClick = (order) => {
    setSelectedOrder(order);
  };

  const handleExport = async () => {
    try {
      setIsExporting(true);
      // Here we tell API we want a blob back
      const response = await OrderService.exportOrderDetails({
        searchTerm: searchTerm || "",
        user_id: filterData.user_id || "",
        vendor_id: filterData.vendor_id || vendorId || "",
        shop_id: userRole === "Admin" ? filterData.shop_id || "" : "",
        sub_admin_id: userType === "Sub Admin" ? userId : "",
        order_type: filterData.order_type || (userRole === "Admin" ? "" : "VENDOR"),
        status,
        date_from: filterData.date_from || "",
        date_to: filterData.date_to || "",
      });

      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      });

      // Download it
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "exported_report.xlsx";
      a.click();

      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("API Error:", err);
    } finally {
      setIsExporting(false);
    }
  };

  const getUserTypeChip = (typeValue) => {
    if (!typeValue) return null;

    const formatType = (type) =>
      String(type)
        .replace(/_/g, ' ')
        .toLowerCase()
        .replace(/\b\w/g, (char) => char.toUpperCase());

    const isGuest = String(typeValue).toUpperCase().includes('GUEST');

    return (
      <Chip
        label={formatType(typeValue)}
        size="small"
        sx={{
          height: 20,
          fontSize: '0.68rem',
          fontWeight: 600,
          borderRadius: '6px',
          bgcolor: isGuest ? '#FEF3C7' : alpha(theme.palette.primary.main, 0.12),
          color: isGuest ? '#92400E' : 'primary.dark',
          '& .MuiChip-label': { px: 0.9 },
        }}
      />
    );
  };

  const getPaymentStatusChip = (paymentStatus) => {
    const normalized = String(paymentStatus || '').toUpperCase();
    const isPaid = normalized === 'PAID';
    const isPending = normalized === 'PENDING' || normalized === 'PARTIALLY_PAID';

    return (
      <Chip
        size="small"
        label={formatStatus(paymentStatus)}
        sx={{
          height: 24,
          fontSize: '0.72rem',
          fontWeight: 600,
          borderRadius: '999px',
          bgcolor: isPaid ? '#DCFCE7' : isPending ? '#FEF3C7' : '#F1F5F9',
          color: isPaid ? '#166534' : isPending ? '#92400E' : '#475569',
          border: '1px solid',
          borderColor: isPaid ? '#BBF7D0' : isPending ? '#FDE68A' : '#E2E8F0',
          '& .MuiChip-label': { px: 1.25 },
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
            '@container (max-width: 650px)': {
              flexDirection: 'column',
              alignItems: 'stretch',
            },
          }}
        >
          <TextField
            size="small"
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search orders..."
            sx={{
              width: '100%',
              flex: '0 1 320px',
              minWidth: 220,
              '@container (max-width: 650px)': {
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
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#CBD5E1',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#94A3B8',
                },
                '&.Mui-focused': {
                  bgcolor: '#FFFFFF',
                  boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.14)}`,
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'primary.main',
                  borderWidth: '1.5px',
                },
              },
              '& .MuiInputBase-input::placeholder': {
                color: '#94A3B8',
                opacity: 1,
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ fontSize: 18, color: '#94A3B8' }} />
                </InputAdornment>
              ),
              endAdornment: searchTerm ? (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    aria-label="Clear search"
                    onClick={() => onSearchChange('')}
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
              '@container (max-width: 650px)': {
                width: '100%',
                justifyContent: 'space-between',
                flexWrap: 'wrap',
              },
              '@container (max-width: 340px)': {
                gap: 1.25,
                '& > *': { marginLeft: '0 !important' },
              },
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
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
                  setPage(1);
                }}
                size="small"
                sx={{
                  height: 38,
                  minWidth: 74,
                  borderRadius: '8px',
                  bgcolor: '#FFFFFF',
                  fontSize: '0.84rem',
                  fontWeight: 600,
                  color: '#0F172A',
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#CBD5E1',
                  },
                  '&:hover .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#94A3B8',
                  },
                  '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                    borderColor: 'primary.main',
                    borderWidth: '1.5px',
                  },
                }}
              >
                <MenuItem value={10} sx={{ fontSize: '0.84rem' }}>10</MenuItem>
                <MenuItem value={25} sx={{ fontSize: '0.84rem' }}>25</MenuItem>
                <MenuItem value={50} sx={{ fontSize: '0.84rem' }}>50</MenuItem>
                <MenuItem value={100} sx={{ fontSize: '0.84rem' }}>100</MenuItem>
              </Select>
            </Stack>

            <Button
              variant="outlined"
              onClick={handleExport}
              disabled={isExporting}
              startIcon={
                isExporting ? (
                  <CircularProgress size={15} color="inherit" />
                ) : (
                  <DownloadOutlined sx={{ fontSize: 17 }} />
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
                '@container (max-width: 340px)': {
                  width: '100%',
                },
              }}
            >
              {isExporting ? 'Exporting...' : 'Export'}
            </Button>
          </Stack>
        </Box>
      </Box>

      {/* Table Section */}
      <TableContainer sx={{ overflowX: 'auto' }}>
        <Table sx={{ minWidth: 1040 }}>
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
                  <TableCell sx={bodyCellSx}><Skeleton width={130} /></TableCell>
                  <TableCell sx={bodyCellSx}><Skeleton width={120} /></TableCell>
                  <TableCell sx={bodyCellSx}><Skeleton width={70} /></TableCell>
                  <TableCell sx={bodyCellSx}><Skeleton width={80} /></TableCell>
                  <TableCell sx={bodyCellSx}>
                    <Stack direction="row" spacing={1.25} alignItems="center">
                      <Skeleton variant="circular" width={30} height={30} />
                      <Box>
                        <Skeleton width={95} height={16} />
                        <Skeleton width={75} height={14} />
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell sx={bodyCellSx}>
                    <Skeleton width={95} height={16} />
                    <Skeleton width={75} height={14} />
                  </TableCell>
                  <TableCell align="right" sx={bodyCellSx}><Skeleton width={85} sx={{ ml: 'auto' }} /></TableCell>
                  <TableCell align="center" sx={bodyCellSx}><Skeleton width={80} height={24} sx={{ mx: 'auto', borderRadius: 4 }} /></TableCell>
                  <TableCell align="center" sx={bodyCellSx}><Skeleton width={60} height={24} sx={{ mx: 'auto', borderRadius: 4 }} /></TableCell>
                  <TableCell align="center" sx={{ ...bodyCellSx, pr: 2.5 }}><Skeleton width={70} height={30} sx={{ mx: 'auto', borderRadius: 2 }} /></TableCell>
                </TableRow>
              ))
            ) : orders.length > 0 ? (
              orders.map((order, index) => {
                const customerName = order.customerInfo?.name || 'Unknown';
                const maskedCustomerPhone = maskPhone(order.customerInfo?.phone) || '—';
                const maskedShippingPhone = maskPhone(order.shippingInfo?.phone);
                const isPickup = order.shippingInfo?.name === 'Pick Up';
                const userTypeValue =
                  order.customerInfo?.checkout_type ||
                  order.customerInfo?.userType ||
                  order.checkout_type;

                return (
                  <TableRow
                    key={order.id}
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
                      sx={{
                        ...bodyCellSx,
                        fontWeight: 700,
                        color: '#0F172A',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {order.orderId}
                    </TableCell>

                    <TableCell
                      align="left"
                      sx={{
                        ...bodyCellSx,
                        whiteSpace: 'nowrap',
                        color: order?.waybill_number ? '#334155' : '#94A3B8',
                        fontWeight: order?.waybill_number ? 500 : 400,
                      }}
                    >
                      {order?.waybill_number || '—'}
                    </TableCell>

                    <TableCell
                      align="left"
                      sx={{
                        ...bodyCellSx,
                        whiteSpace: 'nowrap',
                        color: order?.delivery_provider ? '#334155' : '#94A3B8',
                      }}
                    >
                      {order?.delivery_provider || '—'}
                    </TableCell>

                    <TableCell
                      align="left"
                      sx={{
                        ...bodyCellSx,
                        whiteSpace: 'nowrap',
                        color: '#475569',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {order.orderDate}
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
                          <Stack direction="row" spacing={0.75} alignItems="center">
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
                            {getUserTypeChip(userTypeValue)}
                          </Stack>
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
                            {maskedCustomerPhone}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    <TableCell align="left" sx={bodyCellSx}>
                      {isPickup ? (
                        <Chip
                          size="small"
                          icon={<StorefrontOutlined sx={{ fontSize: '14px !important' }} />}
                          label="Pick Up"
                          sx={{
                            height: 24,
                            fontSize: '0.72rem',
                            fontWeight: 600,
                            borderRadius: '6px',
                            bgcolor: '#FEF3C7',
                            color: '#B45309',
                            '& .MuiChip-icon': { color: '#B45309' },
                          }}
                        />
                      ) : (
                        <Box>
                          <Typography
                            variant="body2"
                            sx={{
                              fontSize: '0.8125rem',
                              fontWeight: 500,
                              color: '#0F172A',
                              whiteSpace: 'nowrap',
                              lineHeight: 1.3,
                            }}
                          >
                            {order.shippingInfo?.name}
                          </Typography>
                          {maskedShippingPhone && (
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
                              {maskedShippingPhone}
                            </Typography>
                          )}
                        </Box>
                      )}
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
                      {order.totalAmount}
                    </TableCell>

                    <TableCell align="center" sx={bodyCellSx}>
                      <OrderStatusChip status={order.orderStatus} />
                    </TableCell>

                    <TableCell align="center" sx={bodyCellSx}>
                      {getPaymentStatusChip(order.paymentStatus)}
                    </TableCell>

                    <TableCell align="center" sx={{ ...bodyCellSx, pr: 2.5 }}>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<VisibilityOutlined sx={{ fontSize: 15 }} />}
                        onClick={() => handleViewButtonClick(order)}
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
                <TableCell colSpan={11} align="center" sx={{ py: 6, px: 2, borderBottom: 0 }}>
                  <Stack spacing={1} alignItems="center">
                    <Box
                      component="img"
                      src={NoData}
                      alt="No orders found"
                      sx={{ width: 120, opacity: 0.85, mb: 0.5 }}
                    />
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, color: '#334155' }}>
                      No orders found
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#64748B', fontSize: '0.84rem' }}>
                      Try adjusting your filters or search criteria to find matching orders.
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
          Showing {orders.length} {orders.length === 1 ? 'order' : 'orders'} · Page {page} of {totalPages}
        </Typography>

        <Pagination
          count={totalPages}
          page={page}
          color="primary"
          shape="rounded"
          size="small"
          onChange={(_, newPage) => setPage(newPage)}
          sx={{ '& .MuiPagination-ul': { flexWrap: 'wrap', justifyContent: 'center' } }}
        />
      </Box>

      <OrderDetailsDrawer
        open={Boolean(selectedOrder)}
        order={selectedOrder}
        onClose={() => setSelectedOrder(null)}
        onOrderUpdated={onOrderUpdated}
      />
    </Paper>
  );
}

OrderList.propTypes = {
  orders: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  page: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  totalPages: PropTypes.number.isRequired,
  status: PropTypes.string,
  filterData: PropTypes.object,
  limit: PropTypes.number.isRequired,
  setLimit: PropTypes.func.isRequired,
  searchTerm: PropTypes.string,
  onSearchChange: PropTypes.func,
  onOrderUpdated: PropTypes.func,
};

export default OrderList;

