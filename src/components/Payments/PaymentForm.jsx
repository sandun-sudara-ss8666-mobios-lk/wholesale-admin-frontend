import { useEffect, useState } from 'react';
import { Alert, Box, Button, CircularProgress, FormControlLabel, Paper, Radio, RadioGroup, Stack, TextField, Typography } from '@mui/material';
import { UploadFile, DeleteOutline } from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';
import PropTypes from 'prop-types';
import { useUserName } from '../../hooks/useUserData';

export default function PaymentForm({ paymentMethod, setPaymentMethod, file, setFile, setFileType, remarks, setRemarks,
  handleSubmit, isSubmitting, cancel, onlineDisabled = false, kind = 'subscription' }) {
  const name = useUserName();
  const [error, setError] = useState('');
  const [preview, setPreview] = useState('');
  useEffect(() => {
    if (!file) { setPreview(''); return; }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  const dropzone = useDropzone({ multiple: false, maxSize: 5 * 1024 * 1024, disabled: isSubmitting,
    accept: { 'image/jpeg': ['.jpg', '.jpeg'], 'image/png': ['.png'], 'application/pdf': ['.pdf'] },
    onDrop: (accepted, rejected) => {
      if (rejected.length) { setError('Choose a JPG, PNG or PDF receipt no larger than 5 MB.'); return; }
      if (accepted[0]) { setFile(accepted[0]); setFileType(accepted[0].type); setError(''); }
    },
  });
  function submit(event) {
    event.preventDefault();
    if (isSubmitting) return;
    if (paymentMethod === 'bank_transfer' && !file) { setError('Upload the bank transfer receipt to continue.'); return; }
    setError('');
    handleSubmit();
  }
  return <Paper component="form" onSubmit={submit} variant="outlined" sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 3 }}>
    <Stack spacing={2.5}>
      <Box><Typography variant="h6" fontWeight={700}>Payment details</Typography><Typography variant="body2" color="text.secondary">Review your package and submit your payment securely.</Typography></Box>
      <TextField label="Billed to" value={name || 'Your reseller account'} size="small" fullWidth InputProps={{ readOnly: true }} />
      <Box><Typography variant="subtitle2" sx={{ mb: 1 }}>Payment method</Typography>
        <RadioGroup value={paymentMethod} onChange={event => { setPaymentMethod(event.target.value); setError(''); }}>
          <FormControlLabel value="bank_transfer" control={<Radio />} label="Bank transfer" disabled={isSubmitting} />
          <FormControlLabel value="card" control={<Radio />} label={onlineDisabled ? 'Online payment — unavailable' : 'Online card payment'} disabled={onlineDisabled || isSubmitting} />
        </RadioGroup>
      </Box>
      {paymentMethod === 'bank_transfer' && <>
        <Alert severity="info">Use the platform bank details provided by your administrator. Upload your transfer receipt below. Your purchase stays pending until the payment is verified.</Alert>
        <Box {...dropzone.getRootProps()} sx={{ p: 2.5, border: '1px dashed', borderColor: 'primary.main', borderRadius: 2, textAlign: 'center', bgcolor: 'action.hover', cursor: 'pointer' }}>
          <input {...dropzone.getInputProps({ 'aria-label': 'Upload payment receipt' })} /><UploadFile color="primary" />
          <Typography variant="body2" fontWeight={600}>Click or drop your transfer receipt</Typography><Typography variant="caption" color="text.secondary">JPG, PNG or PDF · up to 5 MB</Typography>
        </Box>
        {file && <Stack spacing={1}>
          <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}><Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>{file.name}</Typography><Button size="small" disabled={isSubmitting} startIcon={<DeleteOutline />} onClick={() => { setFile(null); setFileType(''); }}>Remove</Button></Stack>
          {file.type.startsWith('image/') ? <Box component="img" src={preview} alt="Payment receipt preview" sx={{ maxWidth: '100%', maxHeight: 160, objectFit: 'contain' }} /> : <Button href={preview} target="_blank" rel="noreferrer">Preview receipt</Button>}
        </Stack>}
      </>}
      <TextField label="Transfer reference / notes" value={remarks} onChange={event => setRemarks(event.target.value)} inputProps={{ maxLength: 500 }} fullWidth multiline minRows={2} disabled={isSubmitting} helperText="Optional reference or details to help verify your payment." />
      {error && <Alert severity="error">{error}</Alert>}
      <Stack direction={{ xs: 'column-reverse', sm: 'row' }} spacing={1.5}>
        <Button variant="outlined" onClick={cancel} disabled={isSubmitting}>Back to {kind === 'bundle' ? 'bundles' : 'plans'}</Button>
        <Button variant="contained" type="submit" disabled={isSubmitting} sx={{ flex: 1 }} startIcon={isSubmitting ? <CircularProgress size={16} color="inherit" /> : undefined}>
          {isSubmitting ? 'Submitting…' : paymentMethod === 'card' ? 'Continue to payment' : 'Submit for verification'}
        </Button>
      </Stack>
    </Stack>
  </Paper>;
}
PaymentForm.propTypes = { paymentMethod: PropTypes.string.isRequired, setPaymentMethod: PropTypes.func.isRequired,
  file: PropTypes.object, setFile: PropTypes.func.isRequired, setFileType: PropTypes.func.isRequired,
  remarks: PropTypes.string, setRemarks: PropTypes.func.isRequired, handleSubmit: PropTypes.func.isRequired,
  isSubmitting: PropTypes.bool, cancel: PropTypes.func.isRequired, onlineDisabled: PropTypes.bool, kind: PropTypes.string };
