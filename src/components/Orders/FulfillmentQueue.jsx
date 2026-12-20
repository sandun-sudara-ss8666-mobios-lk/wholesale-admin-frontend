import { useSelector } from 'react-redux';
import OrderStatusChip from './OrderStatusChip';
import { availableStatuses, formatStatus, orderStatuses } from '../../config/orderStatuses';
import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Divider,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TableCell,
  TableRow,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { Close, SearchOutlined, VisibilityOutlined } from "@mui/icons-material";
import PropTypes from "prop-types";
import { apiGet, apiPost } from "../../api/apiManager";
import ReusableDrawer from "../Drawer/ReusableDrawer";
import ReusableDataTable from "../Tables/ReusableDataTable";
import CategorySetupTable from "../CategorySetup/CategorySetupTable";
import OrderDetailsDrawer from "./OrderDetailsDrawer";

const labels = {
  CONFIRMED: "Confirm",
  PROCESSING: "Accept for processing",
  CANCELED: "Cancel",
  DISPATCHED: "Dispatch",
  DELIVERED: "Mark delivered",
  FAILED_TO_DELIVER: "Mark failed",
  DELIVERY_NOT_COMPLETE: "Delivery Not Complete",
  HAND_OVER: "Record cash handover",
  RETURNED: "Record return",
};

function Detail({ label, children }) {
  return (
    <Box>
      <Typography variant="caption" color="text.secondary" display="block">{label}</Typography>
      <Typography variant="body2" sx={{ overflowWrap: "anywhere" }}>{children || "—"}</Typography>
    </Box>
  );
}
Detail.propTypes = {
  label: PropTypes.string.isRequired,
  children: PropTypes.node,
};

function OrderProgress({ order }) {
  const history = order.status_history || [];
  return (
    <DrawerCard>
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
        <Typography variant="subtitle1" fontWeight={700}>Order progress</Typography>
        <OrderStatusChip status={order.status} />
      </Stack>
      <Stack component="ol" spacing={1} sx={{ pl: 2.5, mb: 0 }}>
        {history.map(({ status, at, note }, index) => (
          <li key={index}>
            <Typography variant="body2" fontWeight={600}>{formatStatus(status)}</Typography>
            <Typography variant="caption" color="text.secondary">{new Date(at).toLocaleString()}</Typography>
            {note && <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>{note}</Typography>}
          </li>
        ))}
      </Stack>
    </DrawerCard>
  );
}
OrderProgress.propTypes = { order: PropTypes.object.isRequired };

function DrawerCard({ children }) {
  return <Box sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 3, bgcolor: "background.paper", border: 1, borderColor: "divider" }}>{children}</Box>;
}
DrawerCard.propTypes = { children: PropTypes.node };

export default function FulfillmentQueue({ central = false }) {
  const [page, setPage] = useState(1);
  const [vendor, setVendor] = useState("");
  const [vendors, setVendors] = useState([]);
  const [status, setStatus] = useState("");
  const [searchTerm, setSearchTerm] = useState("");
  const [result, setResult] = useState({ orders: [], total: 0 });
  const [loading, setLoading] = useState(true);
  const [revision, refresh] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError("");
    setResult({ orders: [], total: 0 });
    apiGet({ path: "/order/fulfillment?" + new URLSearchParams({ page, vendor, status }) })
      .then(({ data }) => {
        if (active) {
          setResult(data);
          setError("");
        }
      })
      .catch((e) => { if (active) { setError(e.response?.data?.message || e.message || "Unable to load orders."); setResult({ orders: [], total: 0 }); } })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [page, vendor, status, revision]);

  useEffect(() => {
    if (central) {
      apiGet({ path: "/order/fulfillment/vendors" })
        .then(({ data }) => setVendors(data))
        .catch((e) => setError(e.message));
    }
  }, [central]);

  function printWaybill(order) {
    const printPage = window.open("", "_blank", "width=700,height=600");
    if (!printPage) {
      setError("Allow pop-ups to print the waybill.");
      return;
    }
    printPage.opener = null;
    printPage.document.title = order.waybill_number;
    const heading = printPage.document.createElement("h1");
    heading.textContent = "Waybill " + order.waybill_number;
    const details = printPage.document.createElement("div");
    details.style.whiteSpace = "pre-line";
    details.textContent = [
      order.shop?.name,
      "Order " + order.order_id,
      "Tracking " + order.tracking_id,
      order.shippingAddress?.contact_name,
      order.shippingAddress?.contact_phone,
      order.shippingAddress?.address,
      order.shippingAddress?.city,
      order.shippingAddress?.zip_code,
      ...(order.orderProducts || []).map((item) =>
        [item.qty + " × " + item.product?.name, item.productAttributeCombination?.variation].filter(Boolean).join(" — "),
      ),
      "Cash on delivery: " + order.currency + " " + order.total,
    ].filter(Boolean).join("\n");
    printPage.document.body.append(heading, details);
    printPage.focus();
    printPage.print();
  }

  async function update(order, nextStatus) {
    const note = nextStatus === "CANCELED" ? window.prompt("Cancellation reason")?.trim() : undefined;
    if (nextStatus === "CANCELED" && !note) return;
    setBusy(true);
    try {
      await apiPost({ path: "/order/status/update", requestBody: { order_id: order.id, status: nextStatus, note } });
      window.dispatchEvent(new Event('order-status-changed'));
      setSelectedOrder(null);
      refresh((n) => n + 1);
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setBusy(false);
    }
  }

  const columns = useMemo(() => [
    {
      id: "order", label: "Order", field: "order_id", skeleton: "name",
      render: (value, order) => (
        <Stack spacing={0.35}>
          <Typography variant="body2" fontWeight={700}>{value}</Typography>
          <Typography variant="caption" color="text.secondary">{order.created_datetime ? new Date(order.created_datetime).toLocaleDateString() : ""}</Typography>
        </Stack>
      ),
    },
    { id: "shop", label: "Shop", field: "shop.name", skeleton: "name" },
    {
      id: "customer", label: "Customer", skeleton: "name",
      render: (_, order) => <Stack spacing={0.35}><Typography variant="body2">{order.shippingAddress?.contact_name || "—"}</Typography><Typography variant="caption" color="text.secondary">{order.shippingAddress?.contact_phone || "—"}</Typography></Stack>,
    },
    { id: "amount", label: "COD amount", align: "right", skeleton: "text", render: (_, order) => <Typography variant="body2" fontWeight={600}>{order.currency} {Number(order.total || 0).toLocaleString()}</Typography> },
    { id: "status", label: "Status", align: "center", skeleton: "text", render: (_, order) => <OrderStatusChip status={order.status} /> },
    { id: "tracking", label: "Waybill / Tracking", skeleton: "name", render: (_, order) => <Stack spacing={0.35}><Typography variant="body2">{order.waybill_number || "—"}</Typography><Typography variant="caption" color="text.secondary">{order.tracking_id || "No tracking yet"}</Typography></Stack> },
    { id: "actions", label: "Actions", align: "center", skeleton: "action", headerSx: { width: 80 }, render: (_, order) => <Tooltip title="View order"><IconButton aria-label={`View order ${order.order_id}`} color="primary" onClick={() => setSelectedOrder(order)}><VisibilityOutlined /></IconButton></Tooltip> },
  ], []);

  const visibleOrders = result.orders.filter((order) => {
    const searchValue = [
      order.order_id,
      order.shop?.name,
      order.shippingAddress?.contact_name,
      order.shippingAddress?.contact_phone,
      order.total,
      order.status,
      order.waybill_number,
      order.tracking_id,
    ].filter(Boolean).join(" ").toLowerCase();
    return searchValue.includes(searchTerm.trim().toLowerCase());
  });
  const totalPages = Math.ceil(result.total / 25);
  const footerText = searchTerm.trim()
    ? `Showing ${visibleOrders.length} of ${result.orders.length} orders on this page · ${result.total} total · Page ${page} of ${Math.max(totalPages, 1)}`
    : `Showing ${result.orders.length} of ${result.total} orders · Page ${page} of ${Math.max(totalPages, 1)}`;

  const vendorToolbar = (
    <Stack direction={{ xs: "column", sm: "row" }} spacing={1} sx={{ width: { xs: "100%", sm: "auto" } }}>
      <TextField
        select
        size="small"
        label="Status"
        value={status}
        onChange={(event) => { setStatus(event.target.value); setPage(1); }}
        sx={{ width: { xs: "100%", sm: 170 } }}
      >
        <MenuItem value="">All statuses</MenuItem>
        {Object.keys(orderStatuses).map((value) => (
          <MenuItem key={value} value={value}>{formatStatus(value)}</MenuItem>
        ))}
      </TextField>
      <TextField
        size="small"
        value={searchTerm}
        onChange={(event) => setSearchTerm(event.target.value)}
        placeholder="Search this page..."
        inputProps={{ "aria-label": "Search orders on this page" }}
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchOutlined fontSize="small" /></InputAdornment> }}
        sx={{ width: { xs: "100%", sm: 220 } }}
      />
    </Stack>
  );

  const user = useSelector(state => state.auth.userData);
  const availableActions = availableStatuses(selectedOrder?.status, user);
  const selectedAddress = selectedOrder?.shippingAddress;
  const selectedAddressText = [selectedAddress?.address, selectedAddress?.city, selectedAddress?.zip_code].filter(Boolean).join(", ");

  return (
    <Stack spacing={2.5} sx={{ p: { xs: 2, md: 3 }, minWidth: 0 }}>
      {central ? (
        <>
          <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
            <Typography variant="h4">Dropship orders</Typography>
            <Stack direction={{ xs: "column", sm: "row" }} gap={{ xs: 1, sm: 2 }}>
              <TextField select label="Shop" value={vendor} onChange={(event) => { setVendor(event.target.value); setPage(1); }} sx={{ width: { xs: 120, sm: 180 } }}>
                <MenuItem value="">All vendors</MenuItem>
                {vendors.map((item) => <MenuItem value={item.id} key={item.id}>{item.name}</MenuItem>)}
              </TextField>
              <TextField select label="Status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }} sx={{ width: { xs: 120, sm: 180 } }}>
                <MenuItem value="">All statuses</MenuItem>
                {Object.keys(orderStatuses).map((value) => <MenuItem key={value} value={value}>{formatStatus(value)}</MenuItem>)}
              </TextField>
            </Stack>
          </Stack>
          <ReusableDataTable columns={columns} rows={result.orders} getRowId={(order) => order.id} loading={loading} error={error} emptyMessage="No data found" />
          <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" useFlexGap spacing={1}>
            <Typography variant="body2" color="text.secondary">{result.total} orders</Typography>
            <Stack direction="row" spacing={1}>
              <Button variant="outlined" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</Button>
              <Button variant="outlined" disabled={page * 25 >= result.total} onClick={() => setPage((current) => current + 1)}>Next</Button>
            </Stack>
          </Stack>
        </>
      ) : (
        <CategorySetupTable
          title="Dropship orders"
          countLabel={`${result.total} ${result.total === 1 ? "order" : "orders"}`}
          toolbar={vendorToolbar}
          columns={columns}
          loading={loading}
          skeletonRows={5}
          page={page}
          totalPages={totalPages}
          onPageChange={setPage}
          footerText={footerText}
        >
          {error ? (
            <TableRow>
              <TableCell colSpan={columns.length} align="center" role="alert" sx={{ py: 5, color: "error.main" }}>
                {error}
              </TableCell>
            </TableRow>
          ) : visibleOrders.length ? visibleOrders.map((order) => (
            <TableRow key={order.id} hover sx={{ transition: "background-color 0.15s ease", "&:hover": { bgcolor: "#f7fbfc" } }}>
              <TableCell>
                <Stack spacing={0.25}>
                  <Typography sx={{ fontSize: "inherit", lineHeight: "inherit", fontWeight: 600, color: "#253444" }}>{order.order_id}</Typography>
                  <Typography sx={{ fontSize: "10px", lineHeight: 1.4, color: "#8993a0" }}>{order.created_datetime ? new Date(order.created_datetime).toLocaleDateString() : ""}</Typography>
                </Stack>
              </TableCell>
              <TableCell>{order.shop?.name || "—"}</TableCell>
              <TableCell>
                <Stack spacing={0.25}>
                  <Typography sx={{ fontSize: "inherit", lineHeight: "inherit" }}>{order.shippingAddress?.contact_name || "—"}</Typography>
                  <Typography sx={{ fontSize: "10px", lineHeight: 1.4, color: "#8993a0" }}>{order.shippingAddress?.contact_phone || "—"}</Typography>
                </Stack>
              </TableCell>
              <TableCell align="right" sx={{ fontVariantNumeric: "tabular-nums", fontWeight: 600, color: "#253444" }}>
                {order.currency} {Number(order.total || 0).toLocaleString()}
              </TableCell>
              <TableCell align="center"><OrderStatusChip status={order.status} /></TableCell>
              <TableCell>
                <Stack spacing={0.25}>
                  <Typography sx={{ fontSize: "inherit", lineHeight: "inherit", fontFamily: "monospace" }}>{order.waybill_number || "—"}</Typography>
                  <Typography sx={{ fontSize: "10px", lineHeight: 1.4, color: "#8993a0", fontFamily: "monospace" }}>{order.tracking_id || "No tracking yet"}</Typography>
                </Stack>
              </TableCell>
              <TableCell align="center">
                <Tooltip title="View order">
                  <IconButton aria-label={`View order ${order.order_id}`} color="primary" size="small" onClick={() => setSelectedOrder(order)}>
                    <VisibilityOutlined fontSize="small" />
                  </IconButton>
                </Tooltip>
              </TableCell>
            </TableRow>
          )) : (
            <TableRow>
              <TableCell colSpan={columns.length} align="center" sx={{ py: 5 }}>
                <Typography sx={{ fontSize: "14px", fontWeight: 600, color: "#17212e" }}>No orders found</Typography>
                <Typography sx={{ fontSize: "12px", color: "#8993a0" }}>
                  {searchTerm ? "Try a different search on this page." : "There are no orders to show here yet."}
                </Typography>
              </TableCell>
            </TableRow>
          )}
        </CategorySetupTable>
      )}

        {central && (
        <ReusableDrawer
            open={Boolean(selectedOrder)}
            onClose={() => setSelectedOrder(null)}
            busy={busy}
            title="Order details"
            subtitle={selectedOrder?.order_id}
            width={{ xs: "100%", sm: 520 }}
            ModalProps={{ BackdropProps: { sx: { bgcolor: "rgba(0, 0, 0, 0.65)" } } }}
            footer={selectedOrder && (
                <Stack direction={{ xs: "column-reverse", sm: "row" }} justifyContent="flex-end" spacing={1.25}>
                    {central && selectedOrder.waybill_number && <Button variant="outlined" onClick={() => printWaybill(selectedOrder)}>Print waybill</Button>}
                    {availableActions.includes("CANCELED") && <Button color="error" variant="outlined" disabled={busy} onClick={() => update(selectedOrder, "CANCELED")}>Cancel</Button>}
                    {availableActions.includes("CONFIRMED") && <Button variant="contained" disabled={busy} onClick={() => update(selectedOrder, "CONFIRMED")}>Confirm</Button>}
                    {availableActions.filter((action) => !["CANCELED", "CONFIRMED"].includes(action)).map((action) => <Button key={action} variant="contained" disabled={busy} onClick={() => update(selectedOrder, action)}>{labels[action]}</Button>)}
                </Stack>
            )}
        >
        {selectedOrder && <>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2} sx={{ p: { xs: 2, sm: 2.5 } }}>
            <Box sx={{ minWidth: 0 }}><Typography variant="h6" fontWeight={700}>Order details</Typography><Typography variant="body2" color="text.secondary" sx={{ overflowWrap: "anywhere" }}>{selectedOrder.order_id}</Typography></Box>
            <IconButton aria-label="Close order details" onClick={() => setSelectedOrder(null)} disabled={busy}><Close /></IconButton>
          </Stack>
          <Divider />
          <Box sx={{ flex: 1, overflowY: "auto", p: { xs: 2, sm: 2.5 }, bgcolor: "action.hover" }}>
            <Stack spacing={2}>
              <DrawerCard>
                <Typography variant="h5" fontWeight={700} mb={0.4}>Order summary</Typography>
                <Typography variant="body2" color="text.secondary" mb={2.5}>{selectedOrder.shop?.name}{selectedOrder.created_datetime ? ` · ${new Date(selectedOrder.created_datetime).toLocaleString()}` : ""}</Typography>
                <OrderProgress order={selectedOrder} />
              </DrawerCard>

              <DrawerCard>
                <Typography variant="subtitle1" fontWeight={700} mb={1.5}>Products</Typography>
                <Stack spacing={1.5} divider={<Divider flexItem />}>
                  {(selectedOrder.orderProducts || []).map((item) => <Stack key={item.id} direction="row" alignItems="center" spacing={1.75} sx={{ py: 0.5 }}>
                    <Box sx={{ width: 64, height: 64, flexShrink: 0, borderRadius: 2, bgcolor: "action.hover", display: "grid", placeItems: "center", color: "text.secondary", typography: "caption" }}>Product</Box>
                    <Box sx={{ flex: 1, minWidth: 0 }}><Typography variant="body1" fontWeight={700} sx={{ overflowWrap: "anywhere" }}>{item.product?.name || "Product"}</Typography><Typography variant="body2" color="text.secondary">{item.productAttributeCombination?.variation || "Standard"} · Qty {item.qty}</Typography></Box>
                  </Stack>)}
                  {!selectedOrder.orderProducts?.length && <Typography variant="body2" color="text.secondary">No product details available.</Typography>}
                </Stack>
                <Divider sx={{ my: 2 }} />
                <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2} flexWrap="wrap" useFlexGap>
                  <Typography variant="body2" color="text.secondary">Cash on delivery</Typography>
                  <Typography variant="h5" fontWeight={700}>{selectedOrder.currency} {Number(selectedOrder.total || 0).toLocaleString()}</Typography>
                </Stack>
              </DrawerCard>

              <DrawerCard>
                <Typography variant="subtitle1" fontWeight={700} mb={1.25}>Deliver to</Typography>
                <Typography variant="body1" fontWeight={700}>{selectedAddress?.contact_name || "Customer"}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35, overflowWrap: "anywhere" }}>{selectedAddressText || "Address not provided"}</Typography>
                {selectedAddress?.contact_phone && <Typography component="a" href={`tel:${selectedAddress.contact_phone}`} variant="body2" color="primary.main" fontWeight={700} sx={{ display: "inline-block", mt: 1 }}>{selectedAddress.contact_phone}</Typography>}
              </DrawerCard>

              <DrawerCard>
                <Typography variant="subtitle1" fontWeight={700} mb={1.25}>Shipping</Typography>
                <Stack spacing={1.25}>
                  <Stack direction="row" justifyContent="space-between" gap={2}><Typography variant="body2" color="text.secondary" sx={{ flexShrink: 0 }}>Waybill</Typography><Typography variant="body2" fontWeight={700} textAlign="right" sx={{ overflowWrap: "anywhere" }}>{selectedOrder.waybill_number || "Not assigned"}</Typography></Stack>
                  <Stack direction="row" justifyContent="space-between" gap={2}><Typography variant="body2" color="text.secondary" sx={{ flexShrink: 0 }}>Tracking</Typography><Typography variant="body2" fontWeight={700} textAlign="right" sx={{ overflowWrap: "anywhere" }}>{selectedOrder.tracking_id || "Not assigned"}</Typography></Stack>
                </Stack>
              </DrawerCard>
            </Stack>
          </Box>
          <Divider />
          <Stack direction={{ xs: "column-reverse", sm: "row" }} justifyContent="flex-end" spacing={1.25} sx={{ p: { xs: 2, sm: 2.5 } }}>
            {central && selectedOrder.waybill_number && <Button variant="outlined" onClick={() => printWaybill(selectedOrder)}>Print waybill</Button>}
            {availableActions.includes("CANCELED") && <Button color="error" variant="outlined" disabled={busy} onClick={() => update(selectedOrder, "CANCELED")}>Cancel</Button>}
            {availableActions.includes("CONFIRMED") && <Button variant="contained" disabled={busy} onClick={() => update(selectedOrder, "CONFIRMED")}>Confirm</Button>}
            {availableActions.filter((action) => !["CANCELED", "CONFIRMED"].includes(action)).map((action) => <Button key={action} variant="contained" disabled={busy} onClick={() => update(selectedOrder, action)}>{labels[action]}</Button>)}
          </Stack>
        </>}
        </ReusableDrawer>
        )}
        {!central && (
          <OrderDetailsDrawer
            open={Boolean(selectedOrder)}
            order={
              selectedOrder
                ? {
                    id: selectedOrder.id,
                    orderId: selectedOrder.order_id,
                    orderDate: selectedOrder.created_datetime,
                    orderStatus: selectedOrder.status,
                  }
                : null
            }
            onClose={() => setSelectedOrder(null)}
            onOrderUpdated={() => refresh((n) => n + 1)}
            allowedStatusTargets={["CONFIRMED"]}
            confirmStatusUpdates
          />
        )}
    </Stack>
  );
}

FulfillmentQueue.propTypes = {
  central: PropTypes.bool,
};
