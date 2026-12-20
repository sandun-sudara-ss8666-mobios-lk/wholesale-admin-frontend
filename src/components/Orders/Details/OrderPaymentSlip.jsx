import { useState } from 'react';
import PropTypes from 'prop-types';
import {
  Box,
  Typography,
  Chip,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Tooltip,
  Alert,
  CircularProgress,
  useTheme,
  Stack,
  Divider,
} from '@mui/material';
import {
  AccountBalanceOutlined,
  PictureAsPdfOutlined,
  OpenInNewOutlined,
  VisibilityOutlined,
  CloseOutlined,
  ReceiptLongOutlined,
  ContentCopyOutlined,
  CheckCircleOutlined,
  ZoomInOutlined,
} from '@mui/icons-material';

function OrderPaymentSlip({
  slipFileName,
  slipUrl,
  paymentMethod,
  paymentStatus,
  transactionReference,
  paymentNotes,
  sx,
}) {
  const theme = useTheme();
  const [previewOpen, setPreviewOpen] = useState(false);
  const [imageLoading, setImageLoading] = useState(true);
  const [copiedRef, setCopiedRef] = useState(false);

  const isBankTransfer =
    paymentMethod === 'BANK_TRANSFER' ||
    paymentMethod?.toLowerCase()?.includes('bank');

  const isPdf = Boolean(
    slipFileName &&
      (slipFileName.toLowerCase().endsWith('.pdf') ||
        slipUrl?.toLowerCase().includes('.pdf'))
  );

  const handleCopyRef = (text) => {
    if (!text) return;
    navigator.clipboard?.writeText(text);
    setCopiedRef(true);
    setTimeout(() => setCopiedRef(false), 2000);
  };

  const formatPaymentMethod = (method) => {
    if (!method) return 'N/A';
    return method
      .replace(/_/g, ' ')
      .toLowerCase()
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  const getStatusChip = (status) => {
    const s = (status || '').toUpperCase();
    if (s === 'PAID') {
      return <Chip size="small" color="success" label="Paid" sx={{ fontWeight: 600 }} />;
    }
    if (s === 'PENDING' || s === 'UNPAID') {
      return (
        <Chip
          size="small"
          color={s === 'PENDING' ? 'warning' : 'error'}
          label={s === 'PENDING' ? 'Pending Verification' : 'Unpaid'}
          sx={{ fontWeight: 600 }}
        />
      );
    }
    return <Chip size="small" label={status || 'Unknown'} sx={{ fontWeight: 600 }} />;
  };

  const hasSlip = Boolean(slipUrl && slipFileName);

  return (
    <Box
      sx={{
        backgroundColor: theme.palette.background.paper,
        boxShadow: 1,
        borderRadius: 2,
        padding: { xs: 2, sm: 2.5 },
        display: 'flex',
        flexDirection: 'column',
        ...sx,
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 1,
          marginBottom: 2,
        }}
      >
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <AccountBalanceOutlined color="primary" sx={{ fontSize: 22 }} />
          <Typography variant="h6" color={theme.palette.text.primary} sx={{ fontWeight: 600 }}>
            Payment & Bank Slip
          </Typography>
        </Box>
        {getStatusChip(paymentStatus)}
      </Box>

      {/* Payment Meta Details */}
      <Stack spacing={1.2} sx={{ marginBottom: 2 }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
          <Typography variant="body2" color="text.secondary">
            Payment Method:
          </Typography>
          <Chip
            size="small"
            variant="outlined"
            icon={<ReceiptLongOutlined fontSize="small" />}
            label={formatPaymentMethod(paymentMethod)}
            sx={{ fontWeight: 600, textTransform: 'capitalize' }}
          />
        </Box>

        {transactionReference && (
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
            <Typography variant="body2" color="text.secondary">
              Reference No:
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5, minWidth: 0, maxWidth: '100%' }}>
              <Typography
                variant="body2"
                sx={{
                  fontFamily: 'monospace',
                  fontWeight: 600,
                  backgroundColor: theme.palette.action.hover,
                  px: 0.8,
                  py: 0.2,
                  borderRadius: 1,
                  wordBreak: 'break-all',
                }}
              >
                {transactionReference}
              </Typography>
              <Tooltip title={copiedRef ? 'Copied!' : 'Copy Reference'}>
                <IconButton
                  size="small"
                  onClick={() => handleCopyRef(transactionReference)}
                  color={copiedRef ? 'success' : 'default'}
                >
                  {copiedRef ? (
                    <CheckCircleOutlined fontSize="small" />
                  ) : (
                    <ContentCopyOutlined fontSize="small" />
                  )}
                </IconButton>
              </Tooltip>
            </Box>
          </Box>
        )}

        {paymentNotes && (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
            <Typography variant="caption" color="text.secondary">
              Customer Note:
            </Typography>
            <Typography
              variant="body2"
              sx={{
                fontStyle: 'italic',
                backgroundColor: theme.palette.action.hover,
                p: 1,
                borderRadius: 1,
                borderLeft: `3px solid ${theme.palette.primary.main}`,
              }}
            >
              {paymentNotes}
            </Typography>
          </Box>
        )}
      </Stack>

      <Divider sx={{ my: 1.5 }} />

      {/* Slip Display Area */}
      <Typography variant="subtitle2" sx={{ fontWeight: 600, marginBottom: 1 }}>
        Deposit / Transfer Receipt
      </Typography>

      {hasSlip ? (
        <Box>
          {isPdf ? (
            /* PDF Slip Card */
            <Box
              sx={{
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: 2,
                p: 2,
                display: 'flex',
                flexDirection: 'column',
                gap: 1.5,
                backgroundColor: theme.palette.mode === 'dark' ? '#1e293b' : '#f8fafc',
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <Box
                  sx={{
                    width: 48,
                    height: 48,
                    borderRadius: 1.5,
                    backgroundColor: '#fee2e2',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#dc2626',
                    flexShrink: 0,
                  }}
                >
                  <PictureAsPdfOutlined sx={{ fontSize: 28 }} />
                </Box>
                <Box sx={{ overflow: 'hidden', flex: 1 }}>
                  <Tooltip title={slipFileName}>
                    <Typography
                      variant="body2"
                      sx={{
                        fontWeight: 600,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {slipFileName}
                    </Typography>
                  </Tooltip>
                  <Typography variant="caption" color="text.secondary">
                    PDF Document &bull; Bank Transfer Receipt
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 1, mt: 0.5 }}>
                <Button
                  variant="outlined"
                  size="small"
                  fullWidth
                  startIcon={<VisibilityOutlined />}
                  onClick={() => setPreviewOpen(true)}
                  sx={{ textTransform: 'none' }}
                >
                  Preview Slip
                </Button>
                <Button
                  variant="contained"
                  size="small"
                  fullWidth
                  startIcon={<OpenInNewOutlined />}
                  href={slipUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ textTransform: 'none' }}
                >
                  Open in Tab
                </Button>
              </Box>
            </Box>
          ) : (
            /* Image Slip Card */
            <Box
              sx={{
                border: `1px solid ${theme.palette.divider}`,
                borderRadius: 2,
                overflow: 'hidden',
                position: 'relative',
              }}
            >
              <Box
                onClick={() => setPreviewOpen(true)}
                sx={{
                  position: 'relative',
                  width: '100%',
                  maxHeight: 220,
                  minHeight: 140,
                  backgroundColor: '#f1f5f9',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  overflow: 'hidden',
                  '&:hover .overlay': {
                    opacity: 1,
                  },
                }}
              >
                {imageLoading && (
                  <CircularProgress
                    size={28}
                    sx={{ position: 'absolute', zIndex: 1 }}
                  />
                )}
                <Box
                  component="img"
                  src={slipUrl}
                  alt="Bank Transfer Slip"
                  onLoad={() => setImageLoading(false)}
                  onError={() => setImageLoading(false)}
                  sx={{
                    width: '100%',
                    height: '100%',
                    maxHeight: 220,
                    objectFit: 'contain',
                    transition: 'transform 0.2s',
                  }}
                />
                {/* Hover overlay */}
                <Box
                  className="overlay"
                  sx={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    backgroundColor: 'rgba(15, 23, 42, 0.55)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 1,
                    color: '#fff',
                    opacity: 0,
                    transition: 'opacity 0.2s ease-in-out',
                  }}
                >
                  <ZoomInOutlined />
                  <Typography variant="body2" sx={{ fontWeight: 600 }}>
                    Click to Zoom
                  </Typography>
                </Box>
              </Box>

              <Box sx={{ p: 1.5, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 1 }}>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                    whiteSpace: 'nowrap',
                    maxWidth: { xs: '60%', sm: 180 },
                  }}
                >
                  {slipFileName}
                </Typography>
                <Button
                  size="small"
                  startIcon={<OpenInNewOutlined />}
                  href={slipUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  sx={{ textTransform: 'none', fontSize: '0.75rem', p: 0.5 }}
                >
                  New Tab
                </Button>
              </Box>
            </Box>
          )}
        </Box>
      ) : (
        /* No Slip Uploaded */
        <Alert
          severity={isBankTransfer ? 'warning' : 'info'}
          sx={{
            fontSize: '0.82rem',
            '& .MuiAlert-message': { width: '100%' },
          }}
        >
          {isBankTransfer
            ? 'No bank slip has been uploaded by the customer for this order.'
            : 'No payment attachment required for this payment method.'}
        </Alert>
      )}

      {/* Preview Dialog Modal (for PDF or Image) */}
      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        maxWidth="md"
        fullWidth
        sx={{
          '& .MuiDialog-paper': {
            borderRadius: 2,
            overflow: 'hidden',
            maxHeight: '90vh',
          },
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 1,
            py: 1.5,
            px: { xs: 2, sm: 2.5 },
            borderBottom: `1px solid ${theme.palette.divider}`,
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {isPdf ? (
              <PictureAsPdfOutlined color="error" />
            ) : (
              <ReceiptLongOutlined color="primary" />
            )}
            <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
              Payment Slip Preview
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Button
              size="small"
              startIcon={<OpenInNewOutlined />}
              href={slipUrl}
              target="_blank"
              rel="noopener noreferrer"
              sx={{ textTransform: 'none' }}
            >
              Open Original
            </Button>
            <IconButton size="small" onClick={() => setPreviewOpen(false)}>
              <CloseOutlined fontSize="small" />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent
          sx={{
            p: 0,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            backgroundColor: theme.palette.mode === 'dark' ? '#0f172a' : '#f1f5f9',
            minHeight: isPdf ? { xs: 360, sm: 550 } : { xs: 220, sm: 350 },
          }}
        >
          {isPdf ? (
            <Box
              component="iframe"
              src={slipUrl}
              title="Bank Slip PDF"
              sx={{ width: '100%', height: { xs: '60vh', sm: 600 }, border: 'none' }}
            />
          ) : (
            <Box
              component="img"
              src={slipUrl}
              alt="Bank Slip Preview"
              sx={{
                maxWidth: '100%',
                maxHeight: '75vh',
                objectFit: 'contain',
                display: 'block',
                p: 2,
              }}
            />
          )}
        </DialogContent>

        <DialogActions sx={{ px: 2.5, py: 1.5, borderTop: `1px solid ${theme.palette.divider}` }}>
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}
          >
            {slipFileName}
          </Typography>
          <Button onClick={() => setPreviewOpen(false)} color="inherit">
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

OrderPaymentSlip.propTypes = {
  slipFileName: PropTypes.string,
  slipUrl: PropTypes.string,
  paymentMethod: PropTypes.string,
  paymentStatus: PropTypes.string,
  transactionReference: PropTypes.string,
  paymentNotes: PropTypes.string,
  sx: PropTypes.object,
};

OrderPaymentSlip.defaultProps = {
  slipFileName: null,
  slipUrl: null,
  paymentMethod: '',
  paymentStatus: '',
  transactionReference: null,
  paymentNotes: null,
};

export default OrderPaymentSlip;
