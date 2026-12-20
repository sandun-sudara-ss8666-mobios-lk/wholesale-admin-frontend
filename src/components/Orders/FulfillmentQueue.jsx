import { useSelector } from 'react-redux';
import OrderStatusChip from './OrderStatusChip';
import { availableStatuses, formatStatus, orderStatuses } from '../../config/orderStatuses';
import { useEffect, useMemo, useState } from "react";
import {
  Box,
  Button,
  Divider,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import { Close, VisibilityOutlined } from "@mui/icons-material";
import PropTypes from "prop-types";
import { apiGet, apiPost } from "../../api/apiManager";
import ReusableDrawer from "../Drawer/ReusableDrawer";
import ReusableDataTable from "../Tables/ReusableDataTable";

const labels = {
  CONFIRMED: "Confirm",
  PROCESSING: "Accept for processing",
  CANCELED: "Cancel",
  DISPATCHED: "Dispatch",
  DELIVERED: "Mark delivered",
  FAILED_TO_DELIVER: "Mark failed",
  DELIVERY_NOT_COMPLETE: "Delivery Not Complete",
  HAND_OVER: "Hand Over",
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
      id: "order", label: "Order", field: "order_id",
      render: (value, order) => (
        <Stack spacing={0.35}>
          <Typography variant="body2" fontWeight={700}>{value}</Typography>
          <Typography variant="caption" color="text.secondary">{order.created_datetime ? new Date(order.created_datetime).toLocaleDateString() : ""}</Typography>
        </Stack>
      ),
    },
    { id: "shop", label: "Shop", field: "shop.name" },
    {
      id: "customer", label: "Customer",
      render: (_, order) => <Stack spacing={0.35}><Typography variant="body2">{order.shippingAddress?.contact_name || "—"}</Typography><Typography variant="caption" color="text.secondary">{order.shippingAddress?.contact_phone || "—"}</Typography></Stack>,
    },
    { id: "amount", label: "COD amount", align: "right", render: (_, order) => <Typography variant="body2" fontWeight={600}>{order.currency} {Number(order.total || 0).toLocaleString()}</Typography> },
    { id: "status", label: "Status", render: (_, order) => <OrderStatusChip status={order.status} /> },
    { id: "tracking", label: "Waybill / Tracking", render: (_, order) => <Stack spacing={0.35}><Typography variant="body2">{order.waybill_number || "—"}</Typography><Typography variant="caption" color="text.secondary">{order.tracking_id || "No tracking yet"}</Typography></Stack> },
    { id: "actions", label: "Actions", align: "center", render: (_, order) => <Tooltip title="View order"><IconButton aria-label={`View order ${order.order_id}`} color="primary" onClick={() => setSelectedOrder(order)}><VisibilityOutlined /></IconButton></Tooltip> },
  ], []);

  const user = useSelector(state => state.auth.userData);
  const availableActions = availableStatuses(selectedOrder?.status, user);
  const selectedAddress = selectedOrder?.shippingAddress;
  const selectedAddressText = [selectedAddress?.address, selectedAddress?.city, selectedAddress?.zip_code].filter(Boolean).join(", ");

  return (
    <Stack spacing={2.5} sx={{ p: { xs: 2, md: 3 }, minWidth: 0 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" gap={1}>
        <Typography variant="h4">Dropship orders</Typography>
        <Stack direction={{ xs: "column", sm: "row" }} gap={{ xs: 1, sm: 2 }}>
          {central && <TextField select label="Shop" value={vendor} onChange={(e) => { setVendor(e.target.value); setPage(1); }} sx={{ width: { xs: 120, sm: 180 } }}>
            <MenuItem value="">All vendors</MenuItem>
            {vendors.map((v) => <MenuItem value={v.id} key={v.id}>{v.name}</MenuItem>)}
          </TextField>}
          <TextField select label="Status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} sx={{ width: { xs: 120, sm: 180 } }}>
            <MenuItem value="">All statuses</MenuItem>
            {Object.keys(orderStatuses).map((s) => <MenuItem key={s} value={s}>{formatStatus(s)}</MenuItem>)}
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
    </Stack>
  );
}

FulfillmentQueue.propTypes = {
  central: PropTypes.bool,
};
