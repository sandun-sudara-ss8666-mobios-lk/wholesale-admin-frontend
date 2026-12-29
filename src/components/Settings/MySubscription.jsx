import { useEffect, useState } from 'react';
import { Alert, Box, Grid, Skeleton, Typography } from '@mui/material';
import { useLocation } from 'react-router-dom';
import SubscriptionPlans from './BundlesAndSubscriptions/SubscriptionPlans';
import PackageCard from './BundlesAndSubscriptions/PackageCard';
import { apiPost } from '../../api/apiManager';
import { useUserId } from '../../hooks/useUserData';
import { normalizeSubscriptionPlan } from './BundlesAndSubscriptions/subscriptionPlanDisplay';
import { CrownIcon } from 'lucide-react';

export default function MySubscription() {
  const vendorId = useUserId();
  const location = useLocation();
  const [state, setState] = useState({ loading: true, plan: null, error: '' });
  useEffect(() => {
    if (!vendorId) return;
    const controller = new AbortController();
    apiPost({ path: '/vendor/view', requestBody: { id: vendorId }, signal: controller.signal })
      .then(response => {
        const vendor = response.data?.data;
        if (!vendor) throw new Error('Unable to load your subscription.');
        const plan = vendor.subscriptionPlan;
        const expires = plan && vendor.billing_date ? new Date(vendor.billing_date) : null;
        if (expires) expires.setDate(expires.getDate() + Number(plan.subscription_days || 0));
        if (!controller.signal.aborted) setState({
          loading: false, error: '', plan: plan ? {
            ...normalizeSubscriptionPlan(plan), isActive: true, expireDate: expires?.toLocaleDateString('en-GB'),
          } : null
        });
      }).catch(error => { if (!controller.signal.aborted) setState({ loading: false, plan: null, error: error.message }); });
    return () => controller.abort();
  }, [vendorId]);
  return (
  <Box>
    <Typography variant="h5" fontWeight={700} sx={{ mb: 2, display: "flex", flexDirection: "row", alignItems: "center", gap: 1, marginY: 1, }}>
      <CrownIcon /> My subscription
    </Typography>
    {location.state?.purchaseSubmitted && <Alert severity="success" sx={{ mb: 2 }}>Payment submitted for verification. Your plan updates after approval. Reference: {location.state.paymentReference}</Alert>}
    {state.loading ? <Skeleton variant="rounded" height={160} /> : state.error ? <Alert severity="error">{state.error}</Alert> :
      state.plan ? <Grid container><Grid item xs={12} md={6} xl={4}><PackageCard pkg={state.plan} /></Grid></Grid> :
        <Alert severity="info">No subscription assigned. Choose a plan below.</Alert>}
    <SubscriptionPlans />
  </Box>
  );
}
