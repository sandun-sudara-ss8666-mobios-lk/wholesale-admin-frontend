import { useEffect, useState } from 'react';
import { Alert, Box, Grid, Skeleton, Typography } from '@mui/material';
import BundleCard from './BundleCard';
import { useUserId } from '../../../hooks/useUserData';
import { apiPost } from '../../../api/apiManager';

export default function CurrentBundles() {
  const vendorId = useUserId();
  const [state, setState] = useState({ loading: true, rows: [], error: '' });
  useEffect(() => {
    if (!vendorId) return;
    const controller = new AbortController();
    apiPost({ path: '/vendor/bundle/view', requestBody: { vendor_id: vendorId }, signal: controller.signal })
      .then(response => {
        const result = response.data?.data;
        if (!Array.isArray(result)) throw new Error('Unable to load your purchased bundles.');
        const rows = result.filter(item => item.bundlePackage?.is_hidden === 'N' && (!item.expire_date || new Date(item.expire_date) > new Date()))
          .map(item => ({ ...item.bundlePackage, title: item.bundlePackage.bundle_package_name, isActive: true,
            expireDate: item.expire_date ? new Date(item.expire_date).toLocaleDateString('en-GB') : undefined }));
        if (!controller.signal.aborted) setState({ loading: false, rows, error: '' });
      }).catch(error => { if (!controller.signal.aborted) setState({ loading: false, rows: [], error: error.message }); });
    return () => controller.abort();
  }, [vendorId]);
  return <Box>
    <Typography variant="subtitle1" fontWeight={700} sx={{ mb: 2 }}>Your active bundles</Typography>
    {state.loading ? <Skeleton variant="rounded" height={100} /> : state.error ? <Alert severity="error">{state.error}</Alert> :
      state.rows.length ? <Grid container spacing={2.5}>{state.rows.map((pkg, index) => <Grid item xs={12} md={6} xl={4} key={index}><BundleCard pkg={pkg} /></Grid>)}</Grid> :
      <Alert severity="info">No active bundles yet. Browse the available bundles below.</Alert>}
  </Box>;
}
