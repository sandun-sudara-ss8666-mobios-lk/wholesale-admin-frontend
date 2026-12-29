import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { Alert, Box, Button, Chip, IconButton, Switch, TableCell, TableRow, Tooltip, Typography } from "@mui/material";
import { Edit as EditIcon, Refresh } from "@mui/icons-material";
import CategorySetupTable from "../CategorySetup/CategorySetupTable";
import { apiPost } from "../../api/apiManager";
import { confirmDialog, showAlterToast } from "../../utils/swalHelper.js";
import { formatLkrPrice } from "../Settings/BundlesAndSubscriptions/subscriptionPlanDisplay.js";
import { isEnabledValue } from "./subscriptionFeatureUtils";

const PAGE_SIZE = 20;
const columns = [
  { id: "number", label: "No.", align: "center", sx: { width: "4%" } },
  { id: "name", label: "Plan", skeleton: "name", sx: { width: "16%" } },
  { id: "duration", label: "Duration", align: "center", sx: { width: "7%" } },
  { id: "price", label: "Price (LKR)", align: "right", sx: { width: "10%" } },
  { id: "setup", label: "Setup (LKR)", align: "right", sx: { width: "10%" } },
  { id: "products", label: "Products", align: "center", sx: { width: "7%" } },
  { id: "banners", label: "Banners", align: "center", sx: { width: "7%" } },
  { id: "sms", label: "SMS notifications", skeleton: "name", sx: { width: "20%" } },
  { id: "default", label: "Default", align: "center", skeleton: "switch", sx: { width: "6%" } },
  { id: "status", label: "Status", align: "center", sx: { width: "8%" } },
  { id: "action", label: "Edit", align: "center", skeleton: "action", sx: { width: "5%" } },
];

function SmsDetails({ plan }) {
  if (!isEnabledValue(plan.sms_notifications_enabled)) {
    return <Typography variant="caption" color="text.secondary">Disabled</Typography>;
  }
  const feature = plan.features?.find(item => item.key === "sms_credits");
  const credits = plan.sms_included_credits ?? feature?.value ?? 0;
  return <Box sx={{ minWidth: 0 }}>
    <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 0.5 }}>
      <Chip label="Enabled" color="success" size="small" variant="outlined" sx={{ height: 20, fontSize: "10px", "& .MuiChip-label": { px: 0.75 } }} />
      <Typography component="span" sx={{ fontSize: "inherit", fontWeight: 600 }}>{Number(credits).toLocaleString()} credits</Typography>
    </Box>
    {feature?.display_text?.trim() && <Typography variant="caption" color="text.secondary"
      sx={{ display: "block", mt: 0.5, overflowWrap: "anywhere", fontSize: "11px", lineHeight: 1.4 }}>
      {feature.display_text.trim()}
    </Typography>}
  </Box>;
}
SmsDetails.propTypes = { plan: PropTypes.object.isRequired };

function SubscriptionsTable({ onEdit, refreshKey = 0 }) {
  const [packages, setPackages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(null);
  const [revision, setRevision] = useState(0);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);
    setError("");
    apiPost({ path: "/subscription-plan/list", requestBody: { page, limit: PAGE_SIZE }, signal: controller.signal })
      .then(response => {
        const result = response.data?.data;
        if (!Array.isArray(result?.data)) throw new Error("Unable to load subscriptions.");
        if (controller.signal.aborted) return;
        setPackages(result.data);
        setTotalPages(result.totalPages || 1);
        setTotal(Number.isSafeInteger(result.total) ? result.total : null);
      })
      .catch(err => { if (!controller.signal.aborted) setError(err.response?.data?.message || err.message || "Unable to load subscriptions."); })
      .finally(() => { if (!controller.signal.aborted) setLoading(false); });
    return () => controller.abort();
  }, [page, refreshKey, revision]);

  async function setDefault(plan) {
    if (updating || plan.is_default === "Y") return;
    const result = await confirmDialog({
      title: "Change default subscription",
      text: "Set " + plan.subscription_name + " as the default? The current default will be replaced.",
      icon: "warning", showCancelButton: true, confirmButtonText: "Set as default", cancelButtonText: "Cancel",
    });
    if (!result.isConfirmed) return;
    setUpdating(true);
    try {
      const response = await apiPost({ path: "/subscription-plan/update/default", requestBody: { id: plan.id, is_default: "Y" } });
      if (response.data?.status >= 400) throw new Error(response.data.message);
      showAlterToast({ icon: "success", title: "Default subscription updated." });
      setRevision(value => value + 1);
    } catch (err) {
      showAlterToast({ icon: "error", title: err.response?.data?.message || err.message || "Unable to update default subscription." });
    } finally { setUpdating(false); }
  }

  const first = (page - 1) * PAGE_SIZE + 1;
  const countLabel = total == null ? packages.length + " on this page" : total + " plans";
  const footerText = error ? "Subscriptions unavailable" : loading ? "Loading subscriptions…" :
    packages.length ? "Showing " + first + "–" + (first + packages.length - 1) + (total == null ? "" : " of " + total) : "No subscriptions found";

  return <CategorySetupTable title="Subscriptions List" countLabel={loading || error ? undefined : countLabel}
    columns={columns} loading={loading} page={page} totalPages={totalPages} onPageChange={setPage}
    footerText={footerText} tableMinWidth={0} cellPx={1} responsiveRows roundedPagination
    toolbar={<Button size="small" startIcon={<Refresh />} disabled={loading} onClick={() => setRevision(value => value + 1)}>Refresh</Button>}>
    {error || !packages.length ? <TableRow><TableCell colSpan={columns.length}>
      {error ? <Alert severity="error">{error}</Alert> : <Typography variant="body2" sx={{ py: 2, textAlign: "center" }}>No subscriptions found.</Typography>}
    </TableCell></TableRow> : packages.map((plan, index) => {
      const values = [
        first + index,
        <Typography key="name" sx={{ fontSize: "inherit", fontWeight: 600, overflowWrap: "anywhere", color: "text.primary" }}>{plan.subscription_name}</Typography>,
        plan.subscription_days + " days",
        formatLkrPrice(Number(plan.monthly_price ?? plan.price ?? 0)),
        formatLkrPrice(Number(plan.setup_price ?? 0)),
        plan.features?.find(feature => feature.key === "product_limit")?.value ?? 0,
        plan.features?.find(feature => feature.key === "banner_limit")?.value ?? 0,
        <SmsDetails key="sms" plan={plan} />,
        <Switch key="default" size="small" checked={plan.is_default === "Y"} disabled={updating || plan.is_default === "Y"}
          onChange={() => setDefault(plan)} inputProps={{ "aria-label": "Default subscription: " + plan.subscription_name }} />,
        <Chip key="status" label={isEnabledValue(plan.is_active) ? "Active" : "Inactive"} size="small" variant="outlined"
          color={isEnabledValue(plan.is_active) ? "success" : "default"} sx={{ height: 22, fontSize: "10px", "& .MuiChip-label": { px: 0.75 } }} />,
        <Tooltip key="edit" title="Edit subscription"><IconButton size="small" color="primary" onClick={() => onEdit(plan)}
          aria-label={"Edit " + plan.subscription_name}><EditIcon sx={{ fontSize: 18 }} /></IconButton></Tooltip>,
      ];
      return <TableRow key={plan.id} hover>{columns.map((column, cellIndex) =>
        <TableCell key={column.id} data-label={column.label} align={column.align || "left"}>{values[cellIndex]}</TableCell>)}</TableRow>;
    })}
  </CategorySetupTable>;
}
SubscriptionsTable.propTypes = { onEdit: PropTypes.func.isRequired, refreshKey: PropTypes.number };
export default SubscriptionsTable;
