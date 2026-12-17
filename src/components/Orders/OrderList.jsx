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
  { id: 'sl', label: 'SL', align: 'left', sx: { width: 56 } },
  { id: 'orderId', label: 'Order ID', align: 'left' },
  { id: 'waybill', label: 'Waybill', align: 'left' },
  { id: 'provider', label: 'Delivery Provider', align: 'left' },
  { id: 'date', label: 'Order Date', align: 'left' },
  { id: 'customer', label: 'Customer Info', align: 'left' },
  { id: 'shipping', label: 'Shipping Details', align: 'left' },
  { id: 'amount', label: 'Total Amount', align: 'right' },
  { id: 'orderStatus', label: 'Order Status', align: 'center' },
  { id: 'paymentStatus', label: 'Payment Status', align: 'center' },
  { id: 'action', label: 'Action', align: 'center' },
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
          height: 'auto',
          minHeight: 22,
          fontSize: '11px',
          lineHeight: '14px',
          fontWeight: 600,
          borderRadius: '20px',
          bgcolor: isPaid ? '#e9faf3' : isPending ? '#fff7e9' : '#f0f2f5',
          color: isPaid ? '#078d6d' : isPending ? '#b7720d' : '#6b7580',
          '& .MuiChip-label': { px: '9px', py: '2px' },
        }}
      />
    );
  };

  const bodyCellSx = {
    py: '7px',
    px: '14px',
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
          '@container (max-width: 680px)': {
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
            Order Details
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
              {orders.length} {orders.length === 1 ? 'order' : 'orders'}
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
            '@container (max-width: 680px)': {
              width: '100%',
              flexWrap: 'wrap',
              justifyContent: 'stretch',
            },
          }}
        >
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
              '@container (max-width: 680px)': {
                order: 2,
                width: '100%',
              },
            }}
          >
            {isExporting ? 'Exporting...' : 'Export'}
          </Button>

          <TextField
            size="small"
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search orders..."
            inputProps={{ 'aria-label': 'Search orders' }}
            sx={{
              width: 305,
              '@container (max-width: 680px)': {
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
                '& .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#dce1e6',
                },
                '&:hover .MuiOutlinedInput-notchedOutline': {
                  borderColor: '#9ba6b2',
                },
                '&.Mui-focused': {
                  bgcolor: '#FFFFFF',
                  boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.12)}`,
                },
                '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                  borderColor: 'primary.main',
                  borderWidth: '1.5px',
                },
              },
              '& .MuiInputBase-input': {
                py: 0,
              },
              '& .MuiInputBase-input::placeholder': {
                color: '#9ba6b2',
                opacity: 1,
              },
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start" sx={{ mr: 0.75 }}>
                  <SearchIcon sx={{ fontSize: 17, color: '#9ba6b2' }} />
                </InputAdornment>
              ),
              endAdornment: searchTerm ? (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    aria-label="Clear search"
                    onClick={() => onSearchChange('')}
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
                    px: '14px',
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
                  <TableCell sx={bodyCellSx}><Skeleton width={130} /></TableCell>
                  <TableCell sx={bodyCellSx}><Skeleton width={120} /></TableCell>
                  <TableCell sx={bodyCellSx}><Skeleton width={70} /></TableCell>
                  <TableCell sx={bodyCellSx}><Skeleton width={80} /></TableCell>
                  <TableCell sx={bodyCellSx}>
                    <Stack direction="row" spacing={1} alignItems="center">
                      <Skeleton variant="circular" width={28} height={28} />
                      <Box>
                        <Skeleton width={95} height={14} />
                        <Skeleton width={75} height={12} />
                      </Box>
                    </Stack>
                  </TableCell>
                  <TableCell sx={bodyCellSx}>
                    <Skeleton width={95} height={14} />
                    <Skeleton width={75} height={12} />
                  </TableCell>
                  <TableCell align="right" sx={bodyCellSx}><Skeleton width={85} sx={{ ml: 'auto' }} /></TableCell>
                  <TableCell align="center" sx={bodyCellSx}><Skeleton width={80} height={22} sx={{ mx: 'auto', borderRadius: 4 }} /></TableCell>
                  <TableCell align="center" sx={bodyCellSx}><Skeleton width={60} height={22} sx={{ mx: 'auto', borderRadius: 4 }} /></TableCell>
                  <TableCell align="center" sx={bodyCellSx}><Skeleton width={68} height={26} sx={{ mx: 'auto', borderRadius: 2 }} /></TableCell>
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
                      {order.orderId}
                    </TableCell>

                    <TableCell
                      align="left"
                      sx={{
                        ...bodyCellSx,
                        color: order?.waybill_number ? '#526171' : '#9ba6b2',
                        fontWeight: order?.waybill_number ? 500 : 400,
                      }}
                    >
                      {order?.waybill_number || '—'}
                    </TableCell>

                    <TableCell
                      align="left"
                      sx={{
                        ...bodyCellSx,
                        color: order?.delivery_provider ? '#526171' : '#9ba6b2',
                      }}
                    >
                      {order?.delivery_provider || '—'}
                    </TableCell>

                    <TableCell
                      align="left"
                      sx={{
                        ...bodyCellSx,
                        color: '#526171',
                        fontVariantNumeric: 'tabular-nums',
                      }}
                    >
                      {order.orderDate}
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
                          <Stack direction="row" spacing={0.75} alignItems="center">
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
                            {getUserTypeChip(userTypeValue)}
                          </Stack>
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
                            {maskedCustomerPhone}
                          </Typography>
                        </Box>
                      </Stack>
                    </TableCell>

                    <TableCell align="left" sx={bodyCellSx}>
                      {isPickup ? (
                        <Chip
                          size="small"
                          icon={<StorefrontOutlined sx={{ fontSize: '13px !important' }} />}
                          label="Pick Up"
                          sx={{
                            height: 22,
                            fontSize: '10px',
                            fontWeight: 600,
                            borderRadius: '20px',
                            bgcolor: '#fff7e9',
                            color: '#b7720d',
                            '& .MuiChip-icon': { color: '#b7720d' },
                          }}
                        />
                      ) : (
                        <Box>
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
                            {order.shippingInfo?.name}
                          </Typography>
                          {maskedShippingPhone && (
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
                        color: '#17212e',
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

                    <TableCell align="center" sx={bodyCellSx}>
                      <Button
                        variant="outlined"
                        size="small"
                        startIcon={<VisibilityOutlined sx={{ fontSize: 14 }} />}
                        onClick={() => handleViewButtonClick(order)}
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
                  colSpan={11}
                  align="center"
                  sx={{ py: '50px', px: 2, borderBottom: '1px solid #e8ecf0', color: '#85919d' }}
                >
                  <Stack spacing={1} alignItems="center">
                    <Box
                      component="img"
                      src={NoData}
                      alt="No orders found"
                      sx={{ width: 120, opacity: 0.85, mb: 0.5 }}
                    />
                    <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: '14px', color: '#17212e' }}>
                      No orders found
                    </Typography>
                    <Typography variant="body2" sx={{ color: '#85919d', fontSize: '12px' }}>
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
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography
              component="label"
              htmlFor="orders-rows-per-page"
              sx={{ color: '#8993a0', fontSize: '11px', fontWeight: 500, whiteSpace: 'nowrap' }}
            >
              Rows per page:
            </Typography>
            <Select
              id="orders-rows-per-page"
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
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
              <MenuItem value={10} sx={{ fontSize: '12px' }}>10</MenuItem>
              <MenuItem value={25} sx={{ fontSize: '12px' }}>25</MenuItem>
              <MenuItem value={50} sx={{ fontSize: '12px' }}>50</MenuItem>
              <MenuItem value={100} sx={{ fontSize: '12px' }}>100</MenuItem>
            </Select>
          </Stack>

          <Typography
            component="span"
            sx={{ color: '#8993a0', fontSize: '11px', textAlign: { xs: 'center', sm: 'left' } }}
          >
            Showing {orders.length} {orders.length === 1 ? 'order' : 'orders'} · Page {page} of {totalPages}
          </Typography>
        </Box>

        <Pagination
          count={totalPages}
          page={page}
          color="primary"
          shape="rounded"
          size="small"
          onChange={(_, newPage) => setPage(newPage)}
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

