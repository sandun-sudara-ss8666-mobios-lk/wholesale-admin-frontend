import { useEffect, useState } from "react";
import {
  Alert,
  Button,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { apiGet, apiPost } from "../../api/apiManager";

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
  CONFIRMED: "Confirm call",
  PROCESSING: "Accept for processing",
  CANCELED: "Cancel",
  DISPATCHED: "Dispatch",
  DELIVERED: "Mark delivered",
  FAILED_TO_DELIVER: "Mark failed",
  RETURNED: "Record return",
};

export default function FulfillmentQueue({ central = false }) {
  const [page, setPage] = useState(1);
  const [vendor, setVendor] = useState("");
  const [vendors, setVendors] = useState([]);
  const [status, setStatus] = useState("");
  const [result, setResult] = useState({ orders: [], total: 0 });
  const [revision, refresh] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    apiGet({
      path:
        "/order/fulfillment?" + new URLSearchParams({ page, vendor, status }),
    })
      .then(({ data }) => {
        if (active) {
          setResult(data);
          setError("");
        }
      })
      .catch((e) => {
        if (active) setError(e.message);
      });
    return () => {
      active = false;
    };
  }, [page, vendor, status, revision]);
  useEffect(() => {
    if (central)
      apiGet({ path: "/order/fulfillment/vendors" })
        .then(({ data }) => setVendors(data))
        .catch((e) => setError(e.message));
  }, [central]);
  function printWaybill(order) {
    const page = window.open("", "_blank", "width=700,height=600");
    if (!page) {
      setError("Allow pop-ups to print the waybill.");
      return;
    }
    page.opener = null;
    page.document.title = order.waybill_number;
    const heading = page.document.createElement("h1");
    heading.textContent = "Waybill " + order.waybill_number;
    const details = page.document.createElement("div");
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
      ...order.orderProducts.map((item) =>
        [
          item.qty + " × " + item.product?.name,
          item.productAttributeCombination?.variation,
        ]
          .filter(Boolean)
          .join(" — "),
      ),
      "Cash on delivery: " + order.currency + " " + order.total,
    ]
      .filter(Boolean)
      .join("\n");
    page.document.body.append(heading, details);
    page.focus();
    page.print();
  }

  async function update(order, status) {
    const note =
      status === "CANCELED"
        ? window.prompt("Cancellation reason")?.trim()
        : undefined;
    if (status === "CANCELED" && !note) return;
    setBusy(true);
    try {
      await apiPost({
        path: "/order/status/update",
        requestBody: { order_id: order.id, status, note },
      });
      refresh((n) => n + 1);
    } catch (e) {
      setError(e.response?.data?.message || e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <Stack spacing={2} sx={{ p: 3, overflowX: "auto" }}>
      <Typography variant="h4">Dropship orders</Typography>
      {error && <Alert severity="error">{error}</Alert>}
      <Stack direction="row" spacing={2}>
        {central && (
          <TextField
            select
            label="Shop"
            value={vendor}
            onChange={(e) => {
              setVendor(e.target.value);
              setPage(1);
            }}
            sx={{ minWidth: 180 }}
          >
            <MenuItem value="">All vendors</MenuItem>
            {vendors.map((v) => (
              <MenuItem value={v.id} key={v.id}>
                {v.name}
              </MenuItem>
            ))}
          </TextField>
        )}
        <TextField
          select
          label="Status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          sx={{ minWidth: 160 }}
        >
          <MenuItem value="">All statuses</MenuItem>
          {Object.keys(transitions).map((s) => (
            <MenuItem key={s} value={s}>
              {s}
            </MenuItem>
          ))}
        </TextField>
      </Stack>
      <Table>
        <TableHead>
          <TableRow>
            {[
              "Order",
              "Shop",
              "Customer",
              "COD amount",
              "Status",
              "Waybill / Tracking",
              "Actions",
            ].map((h) => (
              <TableCell key={h}>{h}</TableCell>
            ))}
          </TableRow>
        </TableHead>
        <TableBody>
          {result.orders.map((o) => (
            <TableRow key={o.id}>
              <TableCell>
                <details>
                  <summary>{o.order_id}</summary>
                  {o.orderProducts.map((item) => (
                    <div key={item.id}>
                      {item.qty} × {item.product?.name}{" "}
                      {item.productAttributeCombination?.variation}
                    </div>
                  ))}
                  {o.status_history?.map((event) => (
                    <div key={event.at + event.status}>
                      {event.status} · {new Date(event.at).toLocaleString()}
                      {event.note && " · " + event.note}
                    </div>
                  ))}
                </details>
              </TableCell>
              <TableCell>{o.shop?.name}</TableCell>
              <TableCell>
                {o.shippingAddress?.contact_name}
                <br />
                {o.shippingAddress?.contact_phone}
              </TableCell>
              <TableCell>
                {o.currency} {o.total}
              </TableCell>
              <TableCell>{o.status}</TableCell>
              <TableCell>
                {o.waybill_number}
                <br />
                {o.tracking_id}
                {central && o.waybill_number && (
                  <Button onClick={() => printWaybill(o)}>Print waybill</Button>
                )}
              </TableCell>
              <TableCell>
                {(transitions[o.status] || [])
                  .filter((s) =>
                    central
                      ? s !== "CONFIRMED"
                      : ["CONFIRMED", "CANCELED"].includes(s),
                  )
                  .map((s) => (
                    <Button
                      key={s}
                      disabled={busy}
                      onClick={() => update(o, s)}
                    >
                      {labels[s]}
                    </Button>
                  ))}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <Stack direction="row">
        <Button disabled={page <= 1} onClick={() => setPage(page - 1)}>
          Previous
        </Button>
        <Button
          disabled={page * 25 >= result.total}
          onClick={() => setPage(page + 1)}
        >
          Next
        </Button>
      </Stack>
    </Stack>
  );
}
