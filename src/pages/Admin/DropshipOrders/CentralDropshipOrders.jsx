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
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Paper,
  Select,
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
  Storefront as StoreIcon,
  Print as PrintIcon,
  Send as SendIcon,
  Refresh as RefreshIcon,
  Visibility as ViewIcon,
  Close as CloseIcon,
  QrCode as BarcodeIcon,
} from "@mui/icons-material";
import DropshipOrderService, { COURIER_PARTNERS } from "../../../service/DropshipOrderService";
import { showAlterToast } from "../../../utils/swalHelper";

export default function CentralDropshipOrders() {
  const theme = useTheme();

  // State
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [kpis, setKpis] = useState({
    pendingDispatch: 0,
    dispatched: 0,
    delivered: 0,
    totalOrders: 0,
    totalWholesaleVolume: 0,
  });

  const [subVendorOptions, setSubVendorOptions] = useState([]);

  // Filters
  const [statusTab, setStatusTab] = useState("ALL");
  const [selectedSubVendor, setSelectedSubVendor] = useState("ALL");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [totalCount, setTotalCount] = useState(0);

  // Dispatch Dialog State
  const [dispatchDialogOpen, setDispatchDialogOpen] = useState(false);
  const [targetOrder, setTargetOrder] = useState(null);
  const [courierPartner, setCourierPartner] = useState("Pronto Delivery");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [trackingUrl, setTrackingUrl] = useState("");
  const [packingNotes, setPackingNotes] = useState("");
  const [dispatching, setDispatching] = useState(false);

  // Packing Slip Dialog State
  const [packingSlipOpen, setPackingSlipOpen] = useState(false);
  const [slipOrder, setSlipOrder] = useState(null);

  // Load KPI Stats
  const loadKpis = useCallback(async () => {
    try {
      const res = await DropshipOrderService.getFulfillmentKpis();
      if (res.status === 200) {
        setKpis(res.data);
      }
    } catch (err) {
      console.error("Error loading fulfillment KPIs:", err);
    }
  }, []);

  // Load Orders
  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const res = await DropshipOrderService.getAdminDropshipOrders({
        status: statusTab,
        subVendorId: selectedSubVendor,
        search,
        page: page + 1,
        limit: rowsPerPage,
      });

      if (res.status === 200) {
        setOrders(res.data.orders);
        setTotalCount(res.data.totalCount);
      }
    } catch (err) {
      console.error("Error loading dropship orders:", err);
      showAlterToast({ icon: "error", title: "Failed to load dropship orders." });
    } finally {
      setLoading(false);
    }
  }, [statusTab, selectedSubVendor, search, page, rowsPerPage]);

  useEffect(() => {
    setSubVendorOptions(DropshipOrderService.getSubVendorList());
    loadKpis();
  }, [loadKpis]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  // Open Dispatch Modal
  const handleOpenDispatch = (order) => {
    setTargetOrder(order);
    setCourierPartner("Pronto Delivery");
    setTrackingNumber(`TRK-${order.subVendor.shopId}-${Math.floor(100000 + Math.random() * 900000)}`);
    setTrackingUrl("https://tracking.example.com");
    setPackingNotes(order.dispatchDetails?.packingNotes || "");
    setDispatchDialogOpen(true);
  };

  // Submit Dispatch
  const handleConfirmDispatch = async () => {
    if (!targetOrder) return;
    setDispatching(true);
    try {
      const res = await DropshipOrderService.dispatchOrder(targetOrder.id, {
        courierPartner,
        trackingNumber,
        trackingUrl,
        packingNotes,
      });

      if (res.status === 200) {
        showAlterToast({ icon: "success", title: res.message });
        setDispatchDialogOpen(false);
        fetchOrders();
        loadKpis();
      }
    } catch (err) {
      console.error("Dispatch error:", err);
      showAlterToast({ icon: "error", title: "Failed to dispatch order." });
    } finally {
      setDispatching(false);
    }
  };

  // Mark Delivered
  const handleMarkDelivered = async (orderId) => {
    try {
      const res = await DropshipOrderService.updateFulfillmentStatus(orderId, "DELIVERED");
      if (res.status === 200) {
        showAlterToast({ icon: "success", title: res.message });
        fetchOrders();
        loadKpis();
      }
    } catch (err) {
      console.error("Status update error:", err);
    }
  };

  // Open Packing Slip
  const handleOpenPackingSlip = (order) => {
    setSlipOrder(order);
    setPackingSlipOpen(true);
  };

  const getStatusChip = (status) => {
    switch (status) {
      case "PENDING_DISPATCH":
        return (
          <Chip
            label="Pending Dispatch"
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
            label="In Transit"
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
            label="Delivered"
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
      {/* Title & Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 700, color: "text.primary" }}>
            Central Warehouse Dropship Fulfillment
          </Typography>
          <Typography variant="body2" color="text.secondary">
            A-Z Shop Central Dispatch • Fulfill dropshipped customer orders placed across Sub-Vendor storefronts
          </Typography>
        </Box>

        <Button
          variant="outlined"
          startIcon={<RefreshIcon />}
          onClick={() => {
            fetchOrders();
            loadKpis();
          }}
          size="small"
        >
          Refresh Live Orders
        </Button>
      </Stack>

      {/* KPI Metric Cards */}
      <Grid container spacing={2.5} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={1} sx={{ borderRadius: 2 }}>
            <CardContent sx={{ p: 2.5 }}>
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    PENDING WAREHOUSE DISPATCH
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: theme.palette.warning.main, mt: 0.5 }}>
                    {kpis.pendingDispatch}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Requires packaging & courier label
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: alpha(theme.palette.warning.main, 0.12), color: theme.palette.warning.main }}>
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
                    IN TRANSIT / DISPATCHED
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: theme.palette.info.main, mt: 0.5 }}>
                    {kpis.dispatched}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    With courier tracking assigned
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: alpha(theme.palette.info.main, 0.12), color: theme.palette.info.main }}>
                  <ShippingIcon />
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
                    DELIVERED & SETTLED
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: theme.palette.success.main, mt: 0.5 }}>
                    {kpis.delivered}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Successfully completed orders
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: alpha(theme.palette.success.main, 0.12), color: theme.palette.success.main }}>
                  <DeliveredIcon />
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
                    A-Z WHOLESALE BILLED
                  </Typography>
                  <Typography variant="h4" sx={{ fontWeight: 800, color: theme.palette.primary.main, mt: 0.5 }}>
                    ${kpis.totalWholesaleVolume?.toFixed(2)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Total receivable from dropship
                  </Typography>
                </Box>
                <Avatar sx={{ bgcolor: alpha(theme.palette.primary.main, 0.12), color: theme.palette.primary.main }}>
                  <MoneyIcon />
                </Avatar>
              </Stack>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Order Table Card */}
      <Card elevation={1} sx={{ borderRadius: 2.5 }}>
        {/* Filter Tabs */}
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
            <Tab label="All Dropship Orders" value="ALL" sx={{ fontWeight: 600, textTransform: "none" }} />
            <Tab
              label={`Pending Dispatch (${kpis.pendingDispatch})`}
              value="PENDING_DISPATCH"
              sx={{ fontWeight: 600, textTransform: "none" }}
            />
            <Tab label="In Transit" value="DISPATCHED" sx={{ fontWeight: 600, textTransform: "none" }} />
            <Tab label="Delivered" value="DELIVERED" sx={{ fontWeight: 600, textTransform: "none" }} />
          </Tabs>
        </Box>

        {/* Search & Filter Row */}
        <Box sx={{ p: 2, bgcolor: alpha(theme.palette.grey[500], 0.02) }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={4}>
              <TextField
                placeholder="Search Order ID, Customer, Phone, Tracking..."
                fullWidth
                size="small"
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
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel id="sub-vendor-filter-label">Filter by Sub-Vendor</InputLabel>
                <Select
                  labelId="sub-vendor-filter-label"
                  value={selectedSubVendor}
                  label="Filter by Sub-Vendor"
                  onChange={(e) => {
                    setSelectedSubVendor(e.target.value);
                    setPage(0);
                  }}
                >
                  <MenuItem value="ALL">All Sub-Vendor Shops</MenuItem>
                  {subVendorOptions.map((v) => (
                    <MenuItem key={v.shopId} value={v.shopId}>
                      {v.shopName}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>

        {/* Orders Table */}
        <TableContainer>
          <Table sx={{ minWidth: 950 }}>
            <TableHead sx={{ bgcolor: alpha(theme.palette.primary.main, 0.04) }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700 }}>Order ID & Date</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Origin Sub-Vendor</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Customer & City</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Dropship Items</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">
                  A-Z Wholesale
                </TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="right">
                  Retail / Profit
                </TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Fulfillment Status</TableCell>
                <TableCell sx={{ fontWeight: 700 }}>Courier Tracking</TableCell>
                <TableCell sx={{ fontWeight: 700 }} align="center">
                  Actions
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
                      No dropship orders found matching current filters.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                orders.map((order) => {
                  const isPending = order.fulfillmentStatus === "PENDING_DISPATCH";
                  const isDispatched = order.fulfillmentStatus === "DISPATCHED";

                  return (
                    <TableRow key={order.id} hover sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                      {/* Order ID & Date */}
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 700, color: theme.palette.primary.main }}>
                          {order.id}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {new Date(order.createdAt).toLocaleDateString()}
                        </Typography>
                      </TableCell>

                      {/* Origin Sub-Vendor */}
                      <TableCell>
                        <Stack direction="row" alignItems="center" spacing={1}>
                          <StoreIcon fontSize="small" sx={{ color: theme.palette.primary.main }} />
                          <Box>
                            <Typography variant="body2" sx={{ fontWeight: 600 }}>
                              {order.subVendor.shopName}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              Shop #{order.subVendor.shopId}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* Customer & Destination */}
                      <TableCell>
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          {order.customer.name}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          {order.shippingAddress.city}, {order.shippingAddress.district}
                        </Typography>
                      </TableCell>

                      {/* Items */}
                      <TableCell>
                        <Stack spacing={0.5}>
                          {order.items.map((item, idx) => (
                            <Stack direction="row" spacing={1} alignItems="center" key={idx}>
                              <Avatar
                                src={item.primaryImage}
                                variant="rounded"
                                sx={{ width: 28, height: 28 }}
                              />
                              <Typography variant="caption" sx={{ fontWeight: 600 }}>
                                {item.quantity}x {item.subVendorCustomTitle}
                              </Typography>
                            </Stack>
                          ))}
                        </Stack>
                      </TableCell>

                      {/* Wholesale Cost */}
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontWeight: 700, color: theme.palette.primary.main }}>
                          ${order.financialSummary.totalWholesaleCost.toFixed(2)}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          A-Z Cost
                        </Typography>
                      </TableCell>

                      {/* Retail & Margin */}
                      <TableCell align="right">
                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                          ${order.financialSummary.totalCustomerPaid.toFixed(2)}
                        </Typography>
                        <Typography variant="caption" sx={{ color: theme.palette.success.main, fontWeight: 700 }}>
                          +${order.financialSummary.subVendorGrossProfit.toFixed(2)} profit
                        </Typography>
                      </TableCell>

                      {/* Status */}
                      <TableCell>{getStatusChip(order.fulfillmentStatus)}</TableCell>

                      {/* Tracking Info */}
                      <TableCell>
                        {order.dispatchDetails?.trackingNumber ? (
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
                            Not dispatched yet
                          </Typography>
                        )}
                      </TableCell>

                      {/* Actions */}
                      <TableCell align="center">
                        <Stack direction="row" spacing={0.8} justifyContent="center">
                          {isPending && (
                            <Tooltip title="Dispatch from Central Warehouse">
                              <Button
                                variant="contained"
                                size="small"
                                startIcon={<SendIcon />}
                                onClick={() => handleOpenDispatch(order)}
                                sx={{ textTransform: "none", py: 0.4, px: 1.5, fontSize: "0.75rem", fontWeight: 700 }}
                              >
                                Dispatch
                              </Button>
                            </Tooltip>
                          )}

                          <Tooltip title="Print White-Label Packing Slip">
                            <IconButton size="small" color="primary" onClick={() => handleOpenPackingSlip(order)}>
                              <PrintIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          {isDispatched && (
                            <Tooltip title="Mark Order as Delivered">
                              <IconButton
                                size="small"
                                color="success"
                                onClick={() => handleMarkDelivered(order.id)}
                              >
                                <DeliveredIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination */}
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

      {/* DISPATCH ORDER DIALOG */}
      <Dialog open={dispatchDialogOpen} onClose={() => setDispatchDialogOpen(false)} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ fontWeight: 700, pb: 1 }}>
          Dispatch Order #{targetOrder?.id}
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ py: 2.5 }}>
          <Stack spacing={2.5}>
            <Box sx={{ p: 2, bgcolor: alpha(theme.palette.primary.main, 0.05), borderRadius: 2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700 }}>
                Destination & Sub-Vendor:
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Origin Store: <strong>{targetOrder?.subVendor.shopName}</strong> (Shop #{targetOrder?.subVendor.shopId})
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Ship To: {targetOrder?.customer.name} • {targetOrder?.shippingAddress.street}, {targetOrder?.shippingAddress.city}
              </Typography>
            </Box>

            <FormControl fullWidth required>
              <InputLabel id="courier-select-label">Courier Partner</InputLabel>
              <Select
                labelId="courier-select-label"
                value={courierPartner}
                label="Courier Partner"
                onChange={(e) => setCourierPartner(e.target.value)}
              >
                {COURIER_PARTNERS.map((c) => (
                  <MenuItem key={c.id} value={c.name}>
                    {c.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>

            <TextField
              label="Courier Waybill / Tracking Number"
              fullWidth
              required
              value={trackingNumber}
              onChange={(e) => setTrackingNumber(e.target.value)}
              placeholder="e.g. PRN-998822"
              helperText="Tracking identifier given to the customer and sub-vendor"
            />

            <TextField
              label="Tracking URL (Optional)"
              fullWidth
              value={trackingUrl}
              onChange={(e) => setTrackingUrl(e.target.value)}
              placeholder="https://track.courier.com/..."
            />

            <TextField
              label="Warehouse Packing Notes"
              fullWidth
              multiline
              rows={2}
              value={packingNotes}
              onChange={(e) => setPackingNotes(e.target.value)}
            />
          </Stack>
        </DialogContent>
        <DialogActions sx={{ p: 2.5, pt: 1 }}>
          <Button onClick={() => setDispatchDialogOpen(false)} disabled={dispatching}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleConfirmDispatch}
            disabled={dispatching || !trackingNumber.trim()}
            startIcon={dispatching ? <CircularProgress size={18} color="inherit" /> : <SendIcon />}
          >
            Confirm Central Dispatch
          </Button>
        </DialogActions>
      </Dialog>

      {/* WHITE-LABEL PACKING SLIP DIALOG */}
      <Dialog open={packingSlipOpen} onClose={() => setPackingSlipOpen(false)} maxWidth="md" fullWidth>
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="h6" fontWeight={700}>
            Dropship Packing Slip Preview
          </Typography>
          <IconButton onClick={() => setPackingSlipOpen(false)} size="small">
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <Divider />
        <DialogContent sx={{ p: 4, bgcolor: "#FAFAFA" }}>
          {slipOrder && (
            <Paper elevation={2} sx={{ p: 4, borderRadius: 2, bgcolor: "#FFF" }} id="printable-packing-slip">
              {/* Slip Header with Sub-Vendor Branding */}
              <Grid container spacing={3} alignItems="center" sx={{ mb: 3 }}>
                <Grid item xs={6}>
                  <Typography variant="h5" sx={{ fontWeight: 800, color: theme.palette.text.primary }}>
                    {slipOrder.subVendor.shopName}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Email: {slipOrder.subVendor.contactEmail}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Phone: {slipOrder.subVendor.contactPhone}
                  </Typography>
                </Grid>
                <Grid item xs={6} sx={{ textAlign: "right" }}>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: theme.palette.primary.main }}>
                    PACKING SLIP
                  </Typography>
                  <Typography variant="body2">
                    Order Ref: <strong>{slipOrder.id}</strong>
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Date: {new Date(slipOrder.createdAt).toLocaleDateString()}
                  </Typography>
                </Grid>
              </Grid>

              <Divider sx={{ my: 2 }} />

              {/* Shipping Address */}
              <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={6}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                    SHIP TO:
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {slipOrder.customer.name}
                  </Typography>
                  <Typography variant="body2">{slipOrder.shippingAddress.street}</Typography>
                  <Typography variant="body2">
                    {slipOrder.shippingAddress.city}, {slipOrder.shippingAddress.district}{" "}
                    {slipOrder.shippingAddress.postalCode}
                  </Typography>
                  <Typography variant="body2">Phone: {slipOrder.customer.phone}</Typography>
                </Grid>

                <Grid item xs={6} sx={{ textAlign: "right" }}>
                  <Typography variant="subtitle2" sx={{ fontWeight: 700, mb: 0.5 }}>
                    FULFILLMENT COURIER:
                  </Typography>
                  <Typography variant="body2" fontWeight={600}>
                    {slipOrder.dispatchDetails?.courierPartner || "Standard Courier"}
                  </Typography>
                  <Typography variant="body2">
                    Tracking: <strong>{slipOrder.dispatchDetails?.trackingNumber || "Pending"}</strong>
                  </Typography>
                  <BarcodeIcon sx={{ fontSize: 50, color: "text.secondary", mt: 1 }} />
                </Grid>
              </Grid>

              {/* Item Details Table */}
              <TableContainer sx={{ border: "1px solid #E0E0E0", borderRadius: 1.5, mb: 3 }}>
                <Table size="small">
                  <TableHead sx={{ bgcolor: "#F5F5F5" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>SKU</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Item Description</TableCell>
                      <TableCell sx={{ fontWeight: 700 }} align="center">
                        Qty
                      </TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {slipOrder.items.map((item, i) => (
                      <TableRow key={i}>
                        <TableCell sx={{ fontFamily: "monospace" }}>{item.masterSku}</TableCell>
                        <TableCell>
                          <Typography variant="body2" fontWeight={600}>
                            {item.subVendorCustomTitle}
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Category: {item.masterTitle}
                          </Typography>
                        </TableCell>
                        <TableCell align="center" sx={{ fontWeight: 700 }}>
                          {item.quantity}
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Footer Note */}
              <Box sx={{ p: 2, bgcolor: "#FAFAFA", borderRadius: 1.5, textAlign: "center" }}>
                <Typography variant="caption" color="text.secondary">
                  Thank you for shopping with <strong>{slipOrder.subVendor.shopName}</strong>! For returns or support, please
                  contact us at {slipOrder.subVendor.contactEmail}.
                </Typography>
              </Box>
            </Paper>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setPackingSlipOpen(false)}>Close</Button>
          <Button
            variant="contained"
            startIcon={<PrintIcon />}
            onClick={() => window.print()}
          >
            Print Packing Slip
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
