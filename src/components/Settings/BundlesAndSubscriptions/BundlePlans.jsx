import { useEffect, useState } from 'react';
import { Box, Grid, Typography, Skeleton, Alert, Pagination } from '@mui/material';
import BundleCard from './BundleCard';
import { apiPost } from '../../../api/apiManager';

export default function BundlePlans() {
  const [state, setState] = useState({ loading: true, error: '', packages: [], totalPages: 1 });
  const [page, setPage] = useState(1);
  useEffect(() => {
    const controller = new AbortController();
    setState(value => ({ ...value, loading: true, error: '' }));
    apiPost({ path: '/bundle-package/list', requestBody: { page, limit: 12 }, signal: controller.signal })
      .then(response => {
        const result = response.data?.data;
        if (!Array.isArray(result?.data)) throw new Error('Unable to load bundles.');
        if (!controller.signal.aborted) setState({ loading: false, error: '', packages: result.data.filter(pkg => pkg.is_hidden === 'N'), totalPages: result.totalPages || 1 });
      }).catch(error => { if (!controller.signal.aborted) setState(value => ({ ...value, loading: false, error: error.message })); });
    return () => controller.abort();
  }, [page]);
  return <Box sx={{ mt: 3 }}>
    <Typography variant="h5" fontWeight={700} gutterBottom>Grow your store with bundles</Typography>
    <Typography variant="body2" color="text.secondary" sx={{ mb: 2.5 }}>Add product capacity, banners or SMS credits with a one-time purchase. Each bundle has its own validity.</Typography>
    {state.error ? <Alert severity="error">{state.error}</Alert> : <Grid container spacing={2.5} alignItems="stretch">
      {state.loading ? [0, 1].map(index => <Grid item xs={12} md={6} key={index}><Skeleton variant="rounded" height={240} /></Grid>) :
        state.packages.map(pkg => <Grid item key={pkg.id} xs={12} md={6} xl={4}><BundleCard pkg={{ ...pkg, title: pkg.bundle_package_name }} /></Grid>)}
      {!state.loading && !state.packages.length && <Grid item xs={12}><Alert severity="info">No bundles available on this page.</Alert></Grid>}
    </Grid>}
    {state.totalPages > 1 && <Pagination sx={{ mt: 2 }} count={state.totalPages} page={page} onChange={(_, next) => setPage(next)} disabled={state.loading} />}
  </Box>;
}
