import { useEffect, useMemo, useState } from "react";
import {
  Alert,
  Box,
  Button,
  Chip,
  Divider,
  Drawer,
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
import ReusableDataTable from "../Tables/ReusableDataTable";

const transitions = {
  PENDING: ["CONFIRMED", "CANCELED"],
  CONFIRMED: ["PROCESSING", "CANCELED"],
  PROCESSING: ["DISPATCHED"],
  DISPATCHED: ["DELIVERED", "FAILED_TO_DELIVER"],
  FAILED_TO_DELIVER: ["RETURNED"],
  DELIVERED: ["RETURNED"],
  RETURNED: [],
  CANCELED: [],
};
const labels = {
  CONFIRMED: "Confirm",
  PROCESSING: "Accept for processing",
  CANCELED: "Cancel",
  DISPATCHED: "Dispatch",
  DELIVERED: "Mark delivered",
  FAILED_TO_DELIVER: "Mark failed",
  RETURNED: "Record return",
};

function formatStatus(status) {
  return status?.replaceAll("_", " ").toLowerCase().replace(/\b\w/g, (letter) => letter.toUpperCase()) || "Unknown";
}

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

const orderStages = ["PENDING", "CONFIRMED", "PROCESSING", "DISPATCHED", "DELIVERED"];

function OrderProgress({ order }) {
  const history = order.status_history || [];
  const stageIndex = orderStages.indexOf(order.status);
  const currentStage = order.status === "FAILED_TO_DELIVER" || order.status === "RETURNED"
    ? orderStages.indexOf("DISPATCHED")
    : stageIndex;
  const terminal = ["CANCELED", "FAILED_TO_DELIVER", "RETURNED"].includes(order.status);
  const fill = currentStage < 0 ? 0 : (currentStage / (orderStages.length - 1)) * 80;

  return (
    <Box sx={{ p: 2.5, borderRadius: 3, bgcolor: "background.paper", border: 1, borderColor: "divider" }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} mb={2.5}>
        <Typography variant="subtitle1" fontWeight={700}>Order progress</Typography>
        <Chip size="small" color={order.status === "CANCELED" || order.status === "FAILED_TO_DELIVER" ? "error" : order.status === "DELIVERED" ? "success" : "primary"} label={formatStatus(order.status)} />
      </Stack>
      <Box sx={{ display: "grid", gridTemplateColumns: `repeat(${orderStages.length}, minmax(0, 1fr))`, position: "relative" }}>
        <Box sx={{ position: "absolute", top: 5, left: "10%", right: "10%", height: 4, bgcolor: "divider", borderRadius: 2 }} />
        <Box sx={{ position: "absolute", top: 5, left: "10%", width: `${fill}%`, height: 4, bgcolor: terminal ? "error.main" : "primary.main", borderRadius: 2 }} />
        {orderStages.map((stage, index) => {
          const event = history.find((item) => item.status === stage);
          const completed = index <= currentStage && currentStage >= 0;
          return (
            <Stack key={stage} alignItems="center" spacing={0.7} sx={{ position: "relative", textAlign: "center" }}>
              <Box sx={{ width: 14, height: 14, borderRadius: "50%", bgcolor: terminal && index === currentStage ? "error.main" : completed ? "primary.main" : "background.paper", border: 2, borderColor: terminal && index === currentStage ? "error.main" : completed ? "primary.main" : "divider", zIndex: 1 }} />
              <Typography variant="caption" fontWeight={completed ? 700 : 400} color={completed ? "text.primary" : "text.secondary"}>{formatStatus(stage)}</Typography>
              <Typography variant="caption" color="text.secondary">{event?.at ? new Date(event.at).toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) : "—"}</Typography>
            </Stack>
          );
        })}
      </Box>
      {terminal && <Typography variant="caption" color="error.main" sx={{ display: "block", mt: 2 }}>{formatStatus(order.status)}{history.find((event) => event.status === order.status)?.note ? ` · ${history.find((event) => event.status === order.status).note}` : ""}</Typography>}
    </Box>
  );
}
OrderProgress.propTypes = { order: PropTypes.object.isRequired };

function DrawerCard({ children }) {
  return <Box sx={{ p: 2.5, borderRadius: 3, bgcolor: "background.paper", border: 1, borderColor: "divider" }}>{children}</Box>;
}
DrawerCard.propTypes = { children: PropTypes.node };

export default function FulfillmentQueue({ central = false }) {
  const [page, setPage] = useState(1);
  const [vendor, setVendor] = useState("");
  const [vendors, setVendors] = useState([]);
  const [status, setStatus] = useState("");
  const [result, setResult] = useState({ orders: [], total: 0 });
  const [revision, refresh] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [selectedOrder, setSelectedOrder] = useState(null);

  useEffect(() => {
    let active = true;
    apiGet({ path: "/order/fulfillment?" + new URLSearchParams({ page, vendor, status }) })
      .then(({ data }) => {
        if (active) {
          setResult(data);
          setError("");
        }
      })
      .catch((e) => { if (active) setError(e.message); });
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
    { id: "status", label: "Status", render: (_, order) => <Chip size="small" variant="outlined" color={order.status === "CANCELED" || order.status === "FAILED_TO_DELIVER" ? "error" : order.status === "DELIVERED" ? "success" : "primary"} label={formatStatus(order.status)} /> },
    { id: "tracking", label: "Waybill / Tracking", render: (_, order) => <Stack spacing={0.35}><Typography variant="body2">{order.waybill_number || "—"}</Typography><Typography variant="caption" color="text.secondary">{order.tracking_id || "No tracking yet"}</Typography></Stack> },
    { id: "actions", label: "Actions", align: "center", render: (_, order) => <Tooltip title="View order"><IconButton aria-label={`View order ${order.order_id}`} color="primary" onClick={() => setSelectedOrder(order)}><VisibilityOutlined /></IconButton></Tooltip> },
  ], []);

  const availableActions = selectedOrder
    ? (transitions[selectedOrder.status] || []).filter((nextStatus) => central ? nextStatus !== "CONFIRMED" : ["CONFIRMED", "CANCELED"].includes(nextStatus))
    : [];
  const selectedAddress = selectedOrder?.shippingAddress;
  const selectedAddressText = [selectedAddress?.address, selectedAddress?.city, selectedAddress?.zip_code].filter(Boolean).join(", ");

  return (
    <Stack spacing={2.5} sx={{ p: { xs: 2, md: 3 }, minWidth: 0 }}>
      <Typography variant="h4">Dropship orders</Typography>
      {error && <Alert severity="error" onClose={() => setError("")}>{error}</Alert>}
      <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
        {central && <TextField select label="Shop" value={vendor} onChange={(e) => { setVendor(e.target.value); setPage(1); }} sx={{ minWidth: 180 }}>
          <MenuItem value="">All vendors</MenuItem>
          {vendors.map((v) => <MenuItem value={v.id} key={v.id}>{v.name}</MenuItem>)}
        </TextField>}
        <TextField select label="Status" value={status} onChange={(e) => { setStatus(e.target.value); setPage(1); }} sx={{ minWidth: 180 }}>
          <MenuItem value="">All statuses</MenuItem>
          {Object.keys(transitions).map((s) => <MenuItem key={s} value={s}>{formatStatus(s)}</MenuItem>)}
        </TextField>
      </Stack>

      <ReusableDataTable columns={columns} rows={result.orders} getRowId={(order) => order.id} emptyMessage="No fulfillment orders found" />

      <Stack direction="row" alignItems="center" justifyContent="space-between">
        <Typography variant="body2" color="text.secondary">{result.total} orders</Typography>
        <Stack direction="row" spacing={1}>
          <Button variant="outlined" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous</Button>
          <Button variant="outlined" disabled={page * 25 >= result.total} onClick={() => setPage((current) => current + 1)}>Next</Button>
        </Stack>
      </Stack>

      <Drawer anchor="right" open={Boolean(selectedOrder)} onClose={() => !busy && setSelectedOrder(null)} PaperProps={{ sx: { width: { xs: "100%", sm: 520 }, maxWidth: "100vw", bgcolor: "background.paper", color: "text.primary", display: "flex", flexDirection: "column" } }}>
        {selectedOrder && <>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={2} sx={{ p: 2.5 }}>
            <Box><Typography variant="h6" fontWeight={700}>Order details</Typography><Typography variant="body2" color="text.secondary">{selectedOrder.order_id}</Typography></Box>
            <IconButton aria-label="Close order details" onClick={() => setSelectedOrder(null)} disabled={busy}><Close /></IconButton>
          </Stack>
          <Divider />
          <Box sx={{ flex: 1, overflowY: "auto", p: 2.5, bgcolor: "action.hover" }}>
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
                    <Box sx={{ flex: 1, minWidth: 0 }}><Typography variant="body1" fontWeight={700}>{item.product?.name || "Product"}</Typography><Typography variant="body2" color="text.secondary">{item.productAttributeCombination?.variation || "Standard"} · Qty {item.qty}</Typography></Box>
                  </Stack>)}
                  {!selectedOrder.orderProducts?.length && <Typography variant="body2" color="text.secondary">No product details available.</Typography>}
                </Stack>
                <Divider sx={{ my: 2 }} />
                <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={2}>
                  <Typography variant="body2" color="text.secondary">Cash on delivery</Typography>
                  <Typography variant="h5" fontWeight={700}>{selectedOrder.currency} {Number(selectedOrder.total || 0).toLocaleString()}</Typography>
                </Stack>
              </DrawerCard>

              <DrawerCard>
                <Typography variant="subtitle1" fontWeight={700} mb={1.25}>Deliver to</Typography>
                <Typography variant="body1" fontWeight={700}>{selectedAddress?.contact_name || "Customer"}</Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.35 }}>{selectedAddressText || "Address not provided"}</Typography>
                {selectedAddress?.contact_phone && <Typography component="a" href={`tel:${selectedAddress.contact_phone}`} variant="body2" color="primary.main" fontWeight={700} sx={{ display: "inline-block", mt: 1 }}>{selectedAddress.contact_phone}</Typography>}
              </DrawerCard>

              <DrawerCard>
                <Typography variant="subtitle1" fontWeight={700} mb={1.25}>Shipping</Typography>
                <Stack spacing={1.25}>
                  <Stack direction="row" justifyContent="space-between" gap={2}><Typography variant="body2" color="text.secondary">Waybill</Typography><Typography variant="body2" fontWeight={700} textAlign="right">{selectedOrder.waybill_number || "Not assigned"}</Typography></Stack>
                  <Stack direction="row" justifyContent="space-between" gap={2}><Typography variant="body2" color="text.secondary">Tracking</Typography><Typography variant="body2" fontWeight={700} textAlign="right">{selectedOrder.tracking_id || "Not assigned"}</Typography></Stack>
                </Stack>
              </DrawerCard>
            </Stack>
          </Box>
          <Divider />
          <Stack direction={{ xs: "column-reverse", sm: "row" }} justifyContent="flex-end" spacing={1.25} sx={{ p: 2.5 }}>
            {central && selectedOrder.waybill_number && <Button variant="outlined" onClick={() => printWaybill(selectedOrder)}>Print waybill</Button>}
            {availableActions.includes("CANCELED") && <Button color="error" variant="outlined" disabled={busy} onClick={() => update(selectedOrder, "CANCELED")}>Cancel</Button>}
            {availableActions.includes("CONFIRMED") && <Button variant="contained" disabled={busy} onClick={() => update(selectedOrder, "CONFIRMED")}>Confirm</Button>}
            {availableActions.filter((action) => !["CANCELED", "CONFIRMED"].includes(action)).map((action) => <Button key={action} variant="contained" disabled={busy} onClick={() => update(selectedOrder, action)}>{labels[action]}</Button>)}
          </Stack>
        </>}
      </Drawer>
    </Stack>
  );
}

FulfillmentQueue.propTypes = {
  central: PropTypes.bool,
};
