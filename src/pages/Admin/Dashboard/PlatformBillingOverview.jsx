import { useEffect, useState } from "react";
import { Alert, Button, LinearProgress, Paper, Skeleton, Typography } from "@mui/material";
import { CalendarClock, MessageSquareMore, Package, WalletCards } from "lucide-react";
import { Link } from "react-router-dom";
import { apiPost } from "../../../api/apiManager";
import { getSmsCreditDashboard } from "../../../service/SmsCreditService";
import { Heading } from "./DashboardPanels";

const money = value => value == null ? "Not configured" : `Rs. ${(Number(value) / 100).toFixed(2)}`;
const count = value => Number(value || 0).toLocaleString();

export default function PlatformBillingOverview({ user }) {
  const [state, setState] = useState({ loading: true, error: "", sms: null, capacity: null });
  useEffect(() => {
    const controller = new AbortController();
    Promise.all([
      getSmsCreditDashboard(controller.signal),
      apiPost({ path: "/vendor/available/product-counts", requestBody: { vendor_id: Number(user.id), type: "PRODUCT" }, signal: controller.signal }).then(response => response.data?.data ?? response.data),
    ]).then(([sms, capacity]) => setState({ loading: false, error: "", sms, capacity }))
      .catch(error => { if (error.name !== "CanceledError" && error.name !== "AbortError") setState(value => ({ ...value, loading: false, error: "Billing information is temporarily unavailable." })); });
    return () => controller.abort();
  }, [user.id]);
  if (state.loading) return <Paper sx={{ p: 3, mt: 2 }}><Skeleton height={150} /></Paper>;
  if (state.error) return <Alert sx={{ mt: 2 }} severity="warning">{state.error}</Alert>;
  const sms = state.sms || {};
  const subscription = state.capacity?.subscription || {};
  const usage = subscription.availableProducts == null ? 0 : Math.max(0, Number(subscription.availableProducts));
  const limit = Number(subscription.productLimit ?? usage);
  const used = Number(subscription.usedProducts ?? Math.max(0, limit - usage));
  const percentage = sms.allocated ? Math.min(100, Math.round((sms.consumed / sms.allocated) * 100)) : 0;
  const nextExpiry = sms.allocations?.[0]?.expiresAt ? new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(new Date(sms.allocations[0].expiresAt)) : null;
  const plan = subscription.subscriptionPlan || {};
  const planPrice = Number(plan.price ?? plan.monthly_price ?? 0);
  const planDays = Number(plan.subscription_days || 0);
  return <Paper component="section" elevation={0} className="bd-panel platform-billing-overview">
    <Heading title="Platform Service & Billing Overview" icon={WalletCards} />
    <div className="platform-billing-grid">
      <article><h3><CalendarClock size={18} />Monthly Service Fee</h3><strong>Rs. {planPrice.toLocaleString("en-LK")} <small>/ {planDays || 0} Days</small></strong><Typography className="platform-billing-caption">Pay monthly to keep platform active</Typography><span className="platform-billing-status">Valid for {planDays || 0} Days&nbsp; · &nbsp;Active</span><Button className="platform-billing-button" component={Link} to="/settings/my-subscription" variant="outlined">Renew Plan</Button></article>
      <article className="platform-billing-sms"><h3><MessageSquareMore size={18} />SMS Notifications</h3><strong>{money(sms.priceCents)} <small>/ SMS</small></strong><Typography className="platform-billing-caption">Buy credits to keep notifications active</Typography>{nextExpiry && <Typography className="platform-billing-expiry">Next credits expire {nextExpiry}</Typography>}<div className="platform-billing-alert">⚠ Alert: {sms.threshold || 50}% SMS Credit Usage reached!<small>Please buy credits</small></div><Button className="platform-billing-button" component={Link} to="/settings/my-bundle" variant="outlined" disabled={!sms.enabled}>Buy Credits</Button></article>
      <article><h3><Package size={18} />Product Limit</h3><strong>Up to {count(limit)} Products</strong><Typography className="platform-billing-caption">{count(used)} / {count(limit)} Products added</Typography><LinearProgress variant="determinate" value={limit ? Math.min(100, used / limit * 100) : 0} aria-label="Product limit usage" sx={{ my: 0.5 }} /><Typography className="platform-billing-limit-note">If limit exceeded: Rs. 5,000 one-time fee per 50 additional products displayed</Typography><Button className="platform-billing-button" component={Link} to="/settings/my-subscription" variant="outlined">View Tier details</Button></article>
    </div>
  </Paper>;
}
