import React, { useState, useEffect, useCallback } from "react";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TablePagination,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import {
  Search as SearchIcon,
  LocalShipping as ShippingIcon,
  Inventory as InventoryIcon,
  CheckCircle as DeliveredIcon,
  AttachMoney as MoneyIcon,
  Refresh as RefreshIcon,
  Visibility as ViewIcon,
  TrendingUp as TrendingUpIcon,
  OpenInNew as OpenInNewIcon,
  Close as CloseIcon,
} from "@mui/icons-material";
import DropshipOrderService from "../../../service/DropshipOrderService";
import { useShopId, useShopName } from "../../../hooks/useUserData";
import { showAlterToast } from "../../../utils/swalHelper";

export default function VendorDropshipOrders() {
  const theme = useTheme();
  const shopId = useShopId() || 5;
  const shopName = useShopName() || "My Dropship Shop";

  // State
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusTab, setStatusTab] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  // Selected Order for Detail Modal
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [detailOpen, setDetailOpen] = useState(false);

  // Summary Metrics for this sub-vendor
  const [metrics, setMetrics] = useState({
    totalCustomerPaid: 0,
    totalWholesaleCost: 0,
    totalProfit: 0,
    pendingDispatchCount: 0,
  });

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await DropshipOrderService.getVendorDropshipOrders({
        shopId,
        status: statusTab,
        search,
        page: page + 1,
        limit: rowsPerPage,
      });

      if (res.status === 200) {
        setOrders(res.data.orders);
        setTotalCount(res.data.totalCount);

        // Compute local metrics from all orders for this shop
        const allRes = await DropshipOrderService.getVendorDropshipOrders({ shopId, limit: 100 });
        if (allRes.status === 200) {
          const allOrders = allRes.data.orders;
          const totalPaid = allOrders.reduce((sum, o) => sum + (o.financialSummary.totalCustomerPaid || 0), 0);
          const totalWholesale = allOrders.reduce((sum, o) => sum + (o.financialSummary.totalWholesaleCost || 0), 0);
          const totalProfit = allOrders.reduce((sum, o) => sum + (o.financialSummary.subVendorGrossProfit || 0), 0);
          const pendingCount = allOrders.filter((o) => o.fulfillmentStatus === "PENDING_DISPATCH").length;

          setMetrics({
            totalCustomerPaid: totalPaid,
            totalWholesaleCost: totalWholesale,
            totalProfit: totalProfit,
            pendingDispatchCount: pendingCount,
          });
        }
      }
    } catch (err) {
      console.error("Error fetching vendor dropship orders:", err);
      showAlterToast({ icon: "error", title: "Could not load your dropship orders." });
    } finally {
      setLoading(false);
    }
  }, [shopId, statusTab, search, page, rowsPerPage]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleOpenDetail = (order) => {
    setSelectedOrder(order);
    setDetailOpen(true);
  };

  const getStatusChip = (status) => {
    switch (status) {
      case "PENDING_DISPATCH":
        return (
          <Chip
            label="Pending Central Dispatch"
            size="small"
            sx={{
              bgcolor: alpha(theme.palette.warning.main, 0.12),
              color: theme.palette.warning.dark,
              fontWeight: 700,
              fontSize: "0.75rem",
            }}
          />
        );
      case "DISPATCHED":
        return (
          <Chip
            label="Dispatched / In Transit"
            size="small"
            sx={{
              bgcolor: alpha(theme.palette.info.main, 0.12),
              color: theme.palette.info.dark,
              fontWeight: 700,
              fontSize: "0.75rem",
            }}
          />
        );
      case "DELIVERED":
        return (
          <Chip
            label="Delivered & Settled"
            size="small"
            sx={{
              bgcolor: alpha(theme.palette.success.main, 0.12),
              color: theme.palette.success.dark,
              fontWeight: 700,
              fontSize: "0.75rem",
            }}
          />
        );
      default:
        return <Chip label={status} size="small" />;
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      {/* Title & Navigation */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: "text.primary" }}>
            My Dropship Customer Orders
          </Typography>
          <Typography variant="body2" color="text.secondary">
            {shopName} • Orders fulfilled directly from the Central Warehouse with real-time tracking
          </Typography>
        </Box>

        <Button variant="outlined" startIcon={<RefreshIcon />} onClick={fetchOrders} size="small">
          Refresh Orders
        </Button>
      </Stack>

      {/* Financial & Fulfillment KPI Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={1} sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    TOTAL REVENUE COLLECTED
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: theme.palette.text.primary, mt: 0.5 }}>
                    ${metrics.totalCustomerPaid.toFixed(2)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    From customer checkout sales
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.1), color: theme.palette.primary.main }}>
                  <MoneyIcon />
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={1} sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    WHOLESALE COST
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: theme.palette.info.main, mt: 0.5 }}>
                    ${metrics.totalWholesaleCost.toFixed(2)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Wholesale supplier deductions
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: alpha(theme.palette.info.main, 0.1), color: theme.palette.info.main }}>
                  <InventoryIcon />
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={1} sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    YOUR NET PROFIT MARGIN
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: theme.palette.success.main, mt: 0.5 }}>
                    +${metrics.totalProfit.toFixed(2)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Kept as your store profit
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: alpha(theme.palette.success.main, 0.1), color: theme.palette.success.main }}>
                  <TrendingUpIcon />
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={1} sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    PENDING CENTRAL PACKING
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: theme.palette.warning.main, mt: 0.5 }}>
                    {metrics.pendingDispatchCount}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Being prepared at central warehouse
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: alpha(theme.palette.warning.main, 0.1), color: theme.palette.warning.main }}>
                  <ShippingIcon />
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Orders Table Card */}
      <Card elevation={1} sx={{ borderRadius: 2.5 }}>
        {/* Tabs */}
        <Box sx={{ borderBottom: 1, borderColor: "divider", px: 2, pt: 1 }}>
          <Tabs
            value={statusTab}
            onChange={(_, val) => {
              setStatusTab(val);
              setPage(0);
            }}
            indicatorColor="primary"
            textColor="primary"
          >
            <Tab label="All Store Orders" value="ALL" sx={{ fontWeight: 600, textTransform: "none" }} />
            <Tab
              label={`Pending Central Packing (${metrics.pendingDispatchCount})`}
              value="PENDING_DISPATCH"
              sx={{ fontWeight: 600, textTransform: "none" }}
            />
            <Tab label="In Transit" value="DISPATCHED" sx={{ fontWeight: 600, textTransform: "none" }} />
            <Tab label="Delivered" value="DELIVERED" sx={{ fontWeight: 600, textTransform: "none" }} />
          </Tabs>
        </Box>

        {/* Search */}
        <Box sx={{ p: 2, bgcolor: alpha(theme.palette.grey[500], 0.02) }}>
          <TextField
            placeholder="Search by Order ID, Customer Name, Tracking Number..."
            size="small"
            sx={{ maxWidth: 400 }}
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(0);
            }}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon fontSize="small" color="action" />
                </InputAdornment>
              ),
            }}
          />
        </Box>

        {/* Table */}
        <TableContainer>
          <Table sx={{ minWidth: 900 }}>
            <TableHead sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Order ID & Date</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Customer</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Dropship Items</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">
                  Customer Paid
                </TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">
                  Wholesale Cost
                </TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">
                  Your Net Margin
                </TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Central Fulfillment</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Courier Tracking</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="center">
                  Action
                </TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={36} />
                  </TableCell>
                </TableRow>
              ) : orders.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                    <Typography variant="body1" color="text.secondary">
                      No customer orders found matching current filters.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => {
                  const hasTracking = Boolean(order.dispatchDetails?.trackingNumber);

                  return (
                    <TableRow key={order.id} hover sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                      {/* Order ID */}
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: theme.palette.primary.main }}>
                          {order.id}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </Typography>
                      </TableCell>

                      {/* Customer */}
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {order.customer.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {order.shippingAddress.city}
                        </Typography>
                      </TableCell>

                      {/* Items */}
                      <TableCell>
                        <Stack spacing={0.5}>
                          {order.items.map((item, idx) => (
                            <Stack direction="row" spacing={1} alignItems="center" key={idx}>
                              <Avatar src={item.primaryImage} variant="rounded" sx={{ width: 28, height: 28 }} />
                              <Box>
                                <Typography variant="caption" sx={{ fontWeight: 600, display: "block" }}>
                                  {item.quantity}x {item.subVendorCustomTitle}
                                </Typography>
                              </Box>
                            </Stack>
                          ))}
                        </Stack>
                      </TableCell>

                      {/* Customer Paid */}
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontWeight: 700 }}>
                          ${order.financialSummary.totalCustomerPaid.toFixed(2)}
                        </Typography>
                      </TableCell>

                      {/* Wholesale Cost */}
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ color: "text.secondary" }}>
                          ${order.financialSummary.totalWholesaleCost.toFixed(2)}
                        </Typography>
                      </TableCell>

                      {/* Net Margin */}
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontWeight: 800, color: theme.palette.success.main }}>
                          +${order.financialSummary.subVendorGrossProfit.toFixed(2)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          ({order.financialSummary.marginPercent}%)
                        </Typography>
                      </TableCell>

                      {/* Fulfillment Status */}
                      <TableCell>{getStatusChip(order.fulfillmentStatus)}</TableCell>

                      {/* Tracking */}
                      <TableCell>
                        {hasTracking ? (
                          <Box>
                            <Chip
                              label={order.dispatchDetails.trackingNumber}
                              size="small"
                              sx={{ fontWeight: 600, fontSize: "0.72rem" }}
                            />
                            <Typography variant="caption" color="text.secondary" sx={{ display: "block", mt: 0.3 }}>
                              via {order.dispatchDetails.courierPartner}
                            </Typography>
                          </Box>
                        ) : (
                          <Typography variant="caption" color="text.disabled">
                            Awaiting Central Dispatch
                          </Typography>
                        )}
                      </TableCell>

                      {/* Action */}
                      <TableCell align="center">
                        <Tooltip title="View Order Breakdown & Tracking">
                          <IconButton size="small" color="primary" onClick={() => handleOpenDetail(order)}>
                            <ViewIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        <TablePagination
          rowsPerPageOptions={[5, 10, 25]}
          component="div"
          count={totalCount}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={(_, newPage) => setPage(newPage)}
          onRowsPerPageChange={(e) => {
            setRowsPerPage(parseInt(e.target.value, 10));
            setPage(0);
          }}
        />
      </Card>

      {/* ORDER BREAKDOWN DIALOG */}
      <Dialog open={detailOpen} onClose={() => setDetailOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="h6" fontWeight={700}>
            Order Breakdown #{selectedOrder?.id}
          </Typography>
          <IconButton onClick={() => setDetailOpen(false)} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ py: 2.5 }}>
          {selectedOrder && (
            <Stack spacing={2.5}>
              {/* Central Fulfillment Status Callout */}
              <Box
                sx={{
                  p: 2,
                  borderRadius: 2,
                  bgcolor: alpha(theme.palette.primary.main, 0.05),
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                }}
              >
                <Stack direction="row" justifyContent="space-between" alignItems="center">
                  <Box>
                    <Typography variant="caption" color="text.secondary" fontWeight={600}>
                      FULFILLMENT STATUS:
                    </Typography>
                    <Box sx={{ mt: 0.5 }}>{getStatusChip(selectedOrder.fulfillmentStatus)}</Box>
                  </Box>
                  {selectedOrder.dispatchDetails?.trackingNumber && (
                    <Box sx={{ textAlign: "right" }}>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        COURIER TRACKING:
                      </Typography>
                      <Typography variant="body2" fontWeight={700}>
                        {selectedOrder.dispatchDetails.trackingNumber} ({selectedOrder.dispatchDetails.courierPartner})
                      </Typography>
                    </Box>
                  )}
                </Stack>
              </Box>

              {/* Customer & Shipping */}
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                  Customer Shipping Address:
                </Typography>
                <Typography variant="body2">
                  <strong>{selectedOrder.customer.name}</strong> • {selectedOrder.customer.phone}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  {selectedOrder.shippingAddress.street}, {selectedOrder.shippingAddress.city},{" "}
                  {selectedOrder.shippingAddress.district} {selectedOrder.shippingAddress.postalCode}
                </Typography>
              </Box>

              <Divider />

              {/* Items */}
              <Box>
                <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 1 }}>
                  Ordered Items:
                </Typography>
                <Stack spacing={1.5}>
                  {selectedOrder.items.map((item, idx) => (
                    <Stack direction="row" justifyContent="space-between" alignItems="center" key={idx}>
                      <Stack direction="row" spacing={1.5} alignItems="center">
                        <Avatar src={item.primaryImage} variant="rounded" sx={{ width: 44, height: 44 }} />
                        <Box>
                          <Typography variant="body2" fontWeight={600}>
                            {item.subVendorCustomTitle}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Qty: {item.quantity} • Master SKU: {item.masterSku}
                          </Typography>
                        </Box>
                      </Stack>
                      <Box sx={{ textAlign: "right" }}>
                        <Typography variant="body2" fontWeight={700}>
                          ${(item.subVendorSellingPrice * item.quantity).toFixed(2)}
                        </Typography>
                        <Typography variant="caption" sx={{ color: theme.palette.success.main, fontWeight: 700 }}>
                          +${(item.unitProfit * item.quantity).toFixed(2)} profit
                        </Typography>
                      </Box>
                    </Stack>
                  ))}
                </Stack>
              </Box>

              <Divider />

              {/* Economics Summary */}
              <Box sx={{ p: 2, bgcolor: alpha(theme.palette.grey[500], 0.05), borderRadius: 2 }}>
                <Stack spacing={1}>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">
                      Customer Retail Payment:
                    </Typography>
                    <Typography variant="body2" fontWeight={700}>
                      ${selectedOrder.financialSummary.totalCustomerPaid.toFixed(2)}
                    </Typography>
                  </Stack>
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="body2" color="text.secondary">
                      Wholesale Cost (Payable to Central Warehouse):
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      -${selectedOrder.financialSummary.totalWholesaleCost.toFixed(2)}
                    </Typography>
                  </Stack>
                  <Divider />
                  <Stack direction="row" justifyContent="space-between">
                    <Typography variant="subtitle2" sx={{ fontWeight: 800 }}>
                      Your Net Profit Margin:
                    </Typography>
                    <Typography variant="subtitle2" sx={{ fontWeight: 800, color: theme.palette.success.main }}>
                      +${selectedOrder.financialSummary.subVendorGrossProfit.toFixed(2)} (
                      {selectedOrder.financialSummary.marginPercent}%)
                    </Typography>
                  </Stack>
                </Stack>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setDetailOpen(false)}>Close</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
