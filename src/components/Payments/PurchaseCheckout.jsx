import { useEffect, useRef, useState } from 'react';
import PropTypes from 'prop-types';
import { Alert, Box, Button, Container, Grid, Skeleton, Stack, Typography } from '@mui/material';
import { ArrowBack } from '@mui/icons-material';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { apiPost } from '../../api/apiManager';
import { useUserId } from '../../hooks/useUserData';
import { useMediaUserId } from '../../hooks/useSpecialData';
import { findPurchase } from '../../utils/purchaseDetails';
import PaymentForm from './PaymentForm';
import PlanSummary from './PlanSummary';

export default function PurchaseCheckout({ kind }) {
  const location = useLocation();
  const navigate = useNavigate();
  const vendorId = useUserId();
  const mediaUserId = useMediaUserId();
  const selectedId = Number(new URLSearchParams(location.search).get('package') || location.state?.subscription?.id);
  const back = kind === 'bundle' ? '/settings/my-bundle' : '/settings/my-subscription';
  const [state, setState] = useState({ loading: true, details: null, error: '' });
  const [method, setMethod] = useState('bank_transfer');
  const [file, setFile] = useState(null);
  const [, setFileType] = useState('');
  const [remarks, setRemarks] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const busy = useRef(false);
  const requestId = useRef(null);
  const onlineDisabled = kind === 'bundle' && Number(state.details?.sms_credit_count) > 0;

  useEffect(() => {
    const controller = new AbortController();
    setState({ loading: true, details: null, error: '' });
    requestId.current = crypto.randomUUID();
    setMethod('bank_transfer');
    setFile(null);
    setRemarks('');
    setError('');
    findPurchase(apiPost, kind, selectedId, controller.signal)
      .then(details => { if (!controller.signal.aborted) setState({ loading: false, details, error: '' }); })
      .catch(err => { if (!controller.signal.aborted) setState({ loading: false, details: null, error: err.message }); });
    return () => controller.abort();
  }, [kind, selectedId]);

  async function submit() {
    if (busy.current || !state.details?.valid) return;
    if (!vendorId || !mediaUserId) { setError('Your account is still loading. Please try again.'); return; }
    if (method === 'bank_transfer' && !file) { setError('Upload the transfer receipt to continue.'); return; }
    if (method === 'card' && onlineDisabled) return;
    busy.current = true;
    setSubmitting(true);
    setError('');
    try {
      let receipt = '';
      if (method === 'bank_transfer') {
        const body = new FormData();
        body.append('file', file);
        body.append('type', 'payment');
        const uploaded = await apiPost({ path: `/media/upload?vendor_id=${mediaUserId}`, requestBody: body, headers: { 'Content-Type': 'multipart/form-data' } });
        receipt = uploaded.data?.data;
        if (typeof receipt !== 'string' || !receipt) throw new Error('The receipt could not be uploaded. Please try again.');
      }
      const response = await apiPost({ path: '/payments/create', requestBody: {
        data_type: kind === 'bundle' ? 'BUNDLE_BUY' : location.state?.subscription?.renewal ? 'SUBSCRIPTION_PAYMENT' : 'SUBSCRIPTION_UPGRADE',
        data_id: state.details.id, vendor_id: vendorId, payment_method: method.toUpperCase(),
        requestId: requestId.current,
        remark: remarks.trim(), ref_image: receipt, return_url_base: window.location.origin + back,
      } });
      const result = response.data?.data;
      if (!result?.payment?.id) throw new Error(response.data?.message || 'Payment request could not be created.');
      if (method === 'card') {
        if (!result.gatewayUrl) throw new Error('The payment gateway is unavailable. Please try again later.');
        const url = new URL(result.gatewayUrl);
        if (!['https:', 'http:'].includes(url.protocol)) throw new Error('Invalid payment gateway response.');
        window.location.assign(url.href);
      } else navigate(back, { replace: true, state: { purchaseSubmitted: true, paymentReference: result.payment.reference_number } });
    } catch (err) {
      setError(err.response?.data?.message || err.message || 'Unable to submit payment. Please try again.');
      busy.current = false;
      setSubmitting(false);
    }
  }

  return <Container maxWidth="lg" sx={{ py: 3 }}>
    <Stack spacing={0.75} sx={{ mb: 3 }}>
      <Button component={Link} to={back} startIcon={<ArrowBack />} sx={{ alignSelf: 'flex-start' }}>Back to {kind === 'bundle' ? 'bundles' : 'subscriptions'}</Button>
      <Typography variant="h4" fontWeight={800}>{kind === 'bundle' ? 'Bundle checkout' : 'Subscription checkout'}</Typography>
      <Typography color="text.secondary">Review your selection, validity and payment details.</Typography>
    </Stack>
    {state.loading ? <Skeleton variant="rounded" height={320} /> : state.error ?
      <Alert severity="warning" action={<Button component={Link} to={back}>Choose a package</Button>}>{state.error}</Alert> :
      <Grid container spacing={3} alignItems="flex-start">
        <Grid item xs={12} md={7}>{error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
          <PaymentForm paymentMethod={method} setPaymentMethod={setMethod} file={file} setFile={setFile} setFileType={setFileType}
            remarks={remarks} setRemarks={setRemarks} handleSubmit={submit} isSubmitting={submitting}
            cancel={() => navigate(back)} kind={kind} onlineDisabled={onlineDisabled} />
        </Grid>
        <Grid item xs={12} md={5}><Box sx={{ position: { md: 'sticky' }, top: theme => theme.spacing(3) }}><PlanSummary subscription={state.details} kind={kind} /></Box></Grid>
      </Grid>}
  </Container>;
}
PurchaseCheckout.propTypes = { kind: PropTypes.oneOf(['subscription', 'bundle']).isRequired };
