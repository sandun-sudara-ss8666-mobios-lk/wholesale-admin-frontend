/* eslint-disable react/prop-types */
import { Fragment, useCallback, useMemo, useState } from "react";
import {
  Box, Button, Card, Chip, Divider, Paper, Stack, TableCell, TableRow, Typography,
} from "@mui/material";
import {
  AccessTimeRounded, BarChartRounded, CancelOutlined, PaymentsOutlined,
  ShoppingBagOutlined, TrendingUpRounded,
} from "@mui/icons-material";
import CategorySetupTable from "../../components/CategorySetup/CategorySetupTable";
import ReusableDrawer from "../../components/Drawer/ReusableDrawer";
import { getProductReportDetail } from "../../service/ReportCatalogueService";
import { format, useReportQuery } from "./reportUtils";

const pageSize = 10;
const statusTone = (status) => {
  if (status === "CANCELED" || status === "FAILED_TO_DELIVER" || status === "RETURNED")
    return { bgcolor: "#fff0f1", color: "#b3404b" };
  if (status === "DELIVERED" || status === "HAND_OVER")
    return { bgcolor: "#e8f7ed", color: "#21804a" };
  if (status === "PENDING")
    return { bgcolor: "#fff4df", color: "#a86712" };
  return { bgcolor: "#eaf3fb", color: "#32668f" };
};

function SummaryCard({ label, value, note, icon: Icon, tint, color }) {
  return (
    <Paper elevation={0} sx={{
      flex: 1, minWidth: 190, p: 2, borderRadius: 3, bgcolor: "#fff",
      border: "1px solid #e3e9ef", boxShadow: "0 6px 18px rgba(27, 47, 66, 0.04)",
    }}>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" spacing={1}>
        <Box>
          <Typography sx={{ fontSize: 12, fontWeight: 600, color: "#667788" }}>{label}</Typography>
          <Typography sx={{ mt: 0.75, fontSize: 24, lineHeight: 1.2, fontWeight: 750, color: "#172b3a" }}>
            {value}
          </Typography>
        </Box>
        <Box sx={{
          display: "grid", placeItems: "center", width: 36, height: 36,
          borderRadius: 2, bgcolor: tint, color, flexShrink: 0,
        }}>
          <Icon sx={{ fontSize: 19 }} />
        </Box>
      </Stack>
      <Typography sx={{ mt: 1.25, fontSize: 11, color: "#8a98a6" }}>{note}</Typography>
    </Paper>
  );
}

function SmallMetric({ label, value }) {
  return (
    <Box sx={{ minWidth: 120 }}>
      <Typography sx={{ fontSize: 11, fontWeight: 600, color: "#82909d" }}>{label}</Typography>
      <Typography sx={{ mt: 0.25, fontSize: 15, fontWeight: 700, color: "#223849" }}>{value}</Typography>
    </Box>
  );
}

function CustomerField({ label, children }) {
  return (
    <Box sx={{ minWidth: 145, maxWidth: "100%" }}>
      <Typography sx={{ fontSize: 10, fontWeight: 700, color: "#82909d", textTransform: "uppercase", letterSpacing: 0.4 }}>
        {label}
      </Typography>
      <Typography sx={{ mt: 0.25, fontSize: 12, color: "#32485a", overflowWrap: "anywhere" }}>
        {children}
      </Typography>
    </Box>
  );
}

export default function ProductReportDrawer({ row, report, request, reportCurrency, onClose }) {
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [expandedOrder, setExpandedOrder] = useState(null);
  const body = useMemo(() => ({
    report_id: report.id,
    product_key: row.product_key || row.sku + "/",
    ...Object.fromEntries(Object.entries(request).filter(([key]) =>
      ["date_from", "date_to", "shop_id", "currency"].includes(key),
    )),
    page,
    limit: pageSize,
  }), [report.id, row.product_key, row.sku, request, page]);
  const load = useCallback((signal) => getProductReportDetail(body, signal), [body]);
  const result = useReportQuery(JSON.stringify([body, retry]), load);
  const data = result.data;
  const currency = data?.currency || reportCurrency || request.currency || "LKR";
  const isReseller = report.role === "drop";
  const stats = [
    { label: "Net product sales", value: format(data?.sales.net ?? row.net, "money", currency),
      note: "Sales retained after discounts and refunds", icon: PaymentsOutlined, tint: "#e5f5f6", color: "#118494" },
    { label: "Pending orders", value: format(data?.pending_orders ?? row.pending_orders, "number"),
      note: "Awaiting confirmation", icon: AccessTimeRounded, tint: "#fff3df", color: "#bd790f" },
    { label: "Rejected orders", value: format(data?.rejected_orders ?? row.rejected_orders, "number"),
      note: "Canceled orders for this product", icon: CancelOutlined, tint: "#fcebed", color: "#c64b58" },
  ];
  const columns = [
    { id: "order", label: "Order", skeleton: "name", sx: { minWidth: 145 } },
    { id: "date", label: "Date", sx: { minWidth: 95 } },
    { id: "status", label: "Status", sx: { minWidth: 120 } },
    { id: "qty", label: "Qty", align: "right", sx: { minWidth: 55 } },
    ...(isReseller
      ? [
          { id: "customer", label: "Customer", skeleton: "name", sx: { minWidth: 150 } },
          { id: "details", label: "Details", align: "right", skeleton: "action", sx: { minWidth: 75 } },
        ]
      : [{ id: "shop", label: "Shop", skeleton: "name", sx: { minWidth: 150 } }]),
  ];
  const total = data?.total ?? 0;
  const maxDaily = Math.max(1, ...(data?.daily_sales || []).map((item) => item.amount));

  return (
    <ReusableDrawer
      open
      onClose={onClose}
      title={row.product}
      subtitle={isReseller ? "Product activity in your shop" : "Product activity across selected shops"}
      size="xl"
      hideFooter
      error={result.error}
      onRetry={() => setRetry((value) => value + 1)}
      bodySx={{ bgcolor: "#f6f8fb" }}
    >
      <Stack spacing={2.25} sx={{ pb: 2 }}>
        <Stack direction={{ xs: "column", sm: "row" }} justifyContent="space-between" spacing={1}
          sx={{ px: 0.25, color: "#718191" }}>
          <Typography sx={{ fontSize: 11, overflowWrap: "anywhere" }}>
            Product ID <Box component="span" sx={{ fontWeight: 700, color: "#41596b" }}>{row.sku}</Box>
          </Typography>
          <Typography sx={{ fontSize: 11, flexShrink: 0 }}>
            {request.date_from ? format(request.date_from, "date") : "All dates"}
            {" – "}
            {request.date_to ? format(request.date_to, "date") : "Today"}
          </Typography>
        </Stack>

        <Stack direction={{ xs: "column", md: "row" }} spacing={1.5}>
          {stats.map((stat) => <SummaryCard key={stat.label} {...stat} />)}
        </Stack>

        <Card variant="outlined" sx={{ borderRadius: 3, borderColor: "#e3e9ef", overflow: "hidden" }}>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ px: 2.5, py: 1.75 }}>
            <ShoppingBagOutlined sx={{ fontSize: 19, color: "#138696" }} />
            <Typography component="h3" sx={{ fontSize: 16, fontWeight: 700, color: "#24394a" }}>
              Sales behaviour
            </Typography>
          </Stack>
          <Divider />
          <Box sx={{ px: 2.5, py: 2, display: "flex", flexWrap: "wrap", gap: { xs: 2, sm: 3 } }}>
            <SmallMetric label="Sold orders" value={format(data?.sales.orders ?? row.orders, "number")} />
            <SmallMetric label="Units retained" value={format(data?.sales.units ?? row.units, "number")} />
            <SmallMetric label="Returned units" value={format(data?.sales.returns ?? row.returns, "number")} />
            <SmallMetric label="Gross sales" value={format(data?.sales.gross ?? row.gross, "money", currency)} />
          </Box>
          {data && (
            <>
              <Divider />
              <Box sx={{ px: 2.5, py: 1.75 }}>
                <Typography sx={{ mb: 1.25, fontSize: 11, fontWeight: 700, color: "#82909d", textTransform: "uppercase", letterSpacing: 0.4 }}>
                  Order outcomes
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {Object.keys(data.status_counts).length
                    ? Object.entries(data.status_counts).map(([status, count]) => (
                        <Chip key={status} size="small"
                          label={format(status, "status") + " · " + count}
                          sx={{ height: 26, fontSize: 11, fontWeight: 600, ...statusTone(status) }} />
                      ))
                    : <Typography sx={{ fontSize: 12, color: "#82909d" }}>No orders in this period.</Typography>}
                </Stack>
              </Box>
            </>
          )}
        </Card>

        {data && (
          <Card variant="outlined" sx={{ p: 2.5, borderRadius: 3, borderColor: "#e3e9ef" }}>
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
              <BarChartRounded sx={{ fontSize: 19, color: "#138696" }} />
              <Typography component="h3" sx={{ fontSize: 16, fontWeight: 700, color: "#24394a" }}>
                Retained sales by order date
              </Typography>
            </Stack>
            {data.daily_sales.length ? (
              <Box role="img" aria-label="Retained sales by order date"
                sx={{ display: "flex", alignItems: "flex-end", gap: 1.5, minHeight: 150, overflowX: "auto", pb: 1 }}>
                {data.daily_sales.map(({ date, amount }) => (
                  <Stack key={date} alignItems="center" spacing={0.75} sx={{ minWidth: 64 }}>
                    <Typography sx={{ fontSize: 10, color: "#7b8a99" }}>
                      {format(amount, "money", currency)}
                    </Typography>
                    <Box title={format(date, "date") + ": " + format(amount, "money", currency)}
                      sx={{
                        width: 32, height: Math.max(12, Math.round((amount / maxDaily) * 90)),
                        bgcolor: "#1b97a6", borderRadius: 1.5,
                      }} />
                    <Typography sx={{ fontSize: 10, color: "#7b8a99" }}>{format(date, "date")}</Typography>
                  </Stack>
                ))}
              </Box>
            ) : (
              <Stack direction="row" alignItems="center" spacing={1} sx={{ py: 1 }}>
                <TrendingUpRounded sx={{ fontSize: 18, color: "#a2aeb8" }} />
                <Typography sx={{ fontSize: 12, color: "#82909d" }}>
                  No retained sales in this period.
                </Typography>
              </Stack>
            )}
          </Card>
        )}

        {(data || result.loading) && (
          <CategorySetupTable
            title={isReseller ? "Orders and customers" : "Product orders"}
            countLabel={data ? total + (total === 1 ? " order" : " orders") : "Loading"}
            toolbar={<Chip size="small" label="All order statuses" sx={{ bgcolor: "#eef7f8", color: "#277687", fontSize: 11 }} />}
            columns={columns}
            loading={result.loading}
            skeletonRows={3}
            page={page}
            totalPages={Math.max(1, Math.ceil(total / pageSize))}
            onPageChange={(nextPage) => { setPage(nextPage); setExpandedOrder(null); }}
            footerText={data && total
              ? "Showing " + ((page - 1) * pageSize + 1) + "–" + Math.min(page * pageSize, total) + " of " + total + " orders"
              : data ? "Showing 0 orders" : "Loading orders"}
            tableMinWidth={isReseller ? 760 : 650}
            roundedPagination
          >
            {data?.orders.length ? data.orders.map((order) => (
              <Fragment key={order.order_id}>
                <TableRow hover sx={{ "&:hover": { bgcolor: "#f5fafb" } }}>
                  <TableCell sx={{ fontWeight: 700, color: "#2b5262 !important" }}>{order.order_id}</TableCell>
                  <TableCell>{format(order.date, "date")}</TableCell>
                  <TableCell>
                    <Chip size="small" label={format(order.status, "status")}
                      sx={{ height: 23, fontSize: 10, fontWeight: 700, ...statusTone(order.status) }} />
                  </TableCell>
                  <TableCell align="right">{format(order.qty, "number")}</TableCell>
                  {isReseller ? (
                    <>
                      <TableCell>
                        <Typography sx={{ fontSize: 12, fontWeight: 650, color: "#273d4d" }}>
                          {order.customer.name}
                        </Typography>
                        <Typography sx={{ fontSize: 10, color: "#82909d" }}>
                          {format(order.customer.city)}
                        </Typography>
                      </TableCell>
                      <TableCell align="right">
                        <Button size="small" onClick={() => setExpandedOrder(
                          expandedOrder === order.order_id ? null : order.order_id,
                        )} aria-expanded={expandedOrder === order.order_id}
                          aria-label={"Customer details for " + order.order_id}
                          sx={{ minWidth: 0, px: 1, textTransform: "none", fontSize: 11, fontWeight: 700 }}>
                          {expandedOrder === order.order_id ? "Hide" : "View"}
                        </Button>
                      </TableCell>
                    </>
                  ) : <TableCell>{order.shop || "—"}</TableCell>}
                </TableRow>
                {isReseller && expandedOrder === order.order_id && (
                  <TableRow>
                    <TableCell colSpan={columns.length} sx={(theme) => ({
                      bgcolor: "#f7fafc", whiteSpace: "normal !important",
                      paddingTop: `${theme.spacing(1.75)} !important`,
                      paddingBottom: `${theme.spacing(1.75)} !important`,
                    })}>
                      <Stack direction={{ xs: "column", sm: "row" }} flexWrap="wrap" useFlexGap
                        spacing={2} sx={{ px: 1 }}>
                        <CustomerField label="Phone">{format(order.customer.phone)}</CustomerField>
                        <CustomerField label="Email">{format(order.customer.email)}</CustomerField>
                        <CustomerField label="Address">
                          {[order.customer.address, order.customer.city, order.customer.zip_code, order.customer.country]
                            .filter(Boolean).join(", ") || "—"}
                        </CustomerField>
                      </Stack>
                    </TableCell>
                  </TableRow>
                )}
              </Fragment>
            )) : data && (
              <TableRow>
                <TableCell colSpan={columns.length} align="center"
                  sx={(theme) => ({
                    paddingTop: `${theme.spacing(3)} !important`,
                    paddingBottom: `${theme.spacing(3)} !important`,
                    color: "#82909d !important",
                  })}>
                  No orders for this product in the selected period.
                </TableCell>
              </TableRow>
            )}
          </CategorySetupTable>
        )}
      </Stack>
    </ReusableDrawer>
  );
}
