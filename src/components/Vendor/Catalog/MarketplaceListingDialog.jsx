import { useEffect, useMemo, useState } from 'react';
import PropTypes from 'prop-types';
import {
  Alert,
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import LoadingButton from '@mui/lab/LoadingButton';
import {
  Check as CheckIcon,
  Close as CloseIcon,
  ContentCopy as CopyIcon,
  DownloadOutlined as DownloadIcon,
  ImageNotSupportedOutlined as NoImageIcon,
  OpenInNew as OpenInNewIcon,
  StorefrontOutlined as MarketplaceIcon,
} from '@mui/icons-material';
import { buildCustomerStorefrontUrl } from '../../../utils/customerStorefrontUrl';
import {
  FACEBOOK_MARKETPLACE_CREATE_URL,
  buildMarketplaceListingDraft,
  getImageDownloadFilename,
} from '../../../utils/metaConnection';
import { showAlterToast } from '../../../utils/swalHelper';

const FACEBOOK_BLUE = '#1877F2';
const FACEBOOK_BLUE_HOVER = '#155EC2';

export default function MarketplaceListingDialog({
  open,
  product,
  shopSlug,
  onClose,
}) {
  const draft = useMemo(
    () =>
      buildMarketplaceListingDraft({
        product,
        shopSlug,
        buildStorefrontUrl: buildCustomerStorefrontUrl,
      }),
    [product, shopSlug]
  );

  const [selectedImageUrl, setSelectedImageUrl] = useState('');
  const [copiedField, setCopiedField] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    if (open) {
      setSelectedImageUrl(draft.primaryImageUrl || '');
      setCopiedField('');
    }
  }, [open, draft.primaryImageUrl]);

  const activeImageUrl =
    selectedImageUrl && draft.images.includes(selectedImageUrl)
      ? selectedImageUrl
      : draft.primaryImageUrl || '';

  const handleCopy = async (fieldKey, value, label) => {
    if (!value) {
      showAlterToast({ icon: 'info', title: `${label} is empty.` });
      return;
    }
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(fieldKey);
      showAlterToast({ icon: 'success', title: `${label} copied.` });
      setTimeout(() => {
        setCopiedField((prev) => (prev === fieldKey ? '' : prev));
      }, 2000);
    } catch {
      showAlterToast({
        icon: 'error',
        title: `Could not copy ${label.toLowerCase()}. Please copy it manually.`,
      });
    }
  };

  const handleDownloadImage = async () => {
    if (!activeImageUrl || downloading) return;
    setDownloading(true);
    const filename = getImageDownloadFilename(draft.title, activeImageUrl);

    try {
      const response = await fetch(activeImageUrl, { mode: 'cors' });
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const blob = await response.blob();
      if (!blob || blob.size === 0) {
        throw new Error('Empty image');
      }
      const objectUrl = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = objectUrl;
      anchor.download = filename;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(objectUrl);
      showAlterToast({ icon: 'success', title: 'Product image downloaded.' });
    } catch {
      window.open(activeImageUrl, '_blank', 'noopener,noreferrer');
      showAlterToast({
        icon: 'info',
        title: 'Opened image in a new tab for saving.',
      });
    } finally {
      setDownloading(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="marketplace-helper-dialog-title"
    >
      <DialogTitle
        id="marketplace-helper-dialog-title"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          pr: 1.5,
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
          <MarketplaceIcon sx={{ color: FACEBOOK_BLUE, flexShrink: 0 }} />
          <Typography variant="h6" fontWeight={700} noWrap>
            List on Facebook Marketplace
          </Typography>
        </Stack>
        <IconButton size="small" aria-label="Close dialog" onClick={onClose}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ bgcolor: '#F8FAFC' }}>
        <Stack spacing={2}>
          <Alert severity="info">
            Copy your listing details and download your product photo below, then open Facebook
            Marketplace to create and publish the listing manually.
          </Alert>

          {/* Image Preview & Download */}
          <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: '#FFFFFF' }}>
            <Stack spacing={1.5}>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                alignItems={{ xs: 'flex-start', sm: 'center' }}
              >
                {activeImageUrl ? (
                  <Box
                    component="img"
                    src={activeImageUrl}
                    alt={draft.title || 'Product photo'}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/no-image.png';
                    }}
                    sx={{
                      width: 84,
                      height: 84,
                      borderRadius: 1.5,
                      objectFit: 'contain',
                      bgcolor: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      flexShrink: 0,
                    }}
                  />
                ) : (
                  <Box
                    sx={{
                      width: 84,
                      height: 84,
                      borderRadius: 1.5,
                      bgcolor: '#F8FAFC',
                      border: '1px solid #E2E8F0',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#94A3B8',
                      flexShrink: 0,
                    }}
                  >
                    <NoImageIcon />
                  </Box>
                )}

                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Product Image
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
                    {activeImageUrl
                      ? 'Download this photo to upload into your Facebook Marketplace listing.'
                      : 'No product image is available for this listing.'}
                  </Typography>
                  <LoadingButton
                    variant="outlined"
                    size="small"
                    loading={downloading}
                    loadingPosition="start"
                    startIcon={<DownloadIcon />}
                    disabled={!activeImageUrl}
                    onClick={handleDownloadImage}
                    sx={{ width: { xs: '100%', sm: 'auto' } }}
                  >
                    Download Image
                  </LoadingButton>
                </Box>
              </Stack>

              {draft.images.length > 1 && (
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    Choose image:
                  </Typography>
                  {draft.images.map((imgUrl, idx) => (
                    <Box
                      key={`${imgUrl}-${idx}`}
                      component="img"
                      src={imgUrl}
                      alt={`Product option ${idx + 1}`}
                      onClick={() => setSelectedImageUrl(imgUrl)}
                      sx={{
                        width: 40,
                        height: 40,
                        borderRadius: 1,
                        objectFit: 'cover',
                        cursor: 'pointer',
                        border:
                          imgUrl === activeImageUrl
                            ? `2px solid ${FACEBOOK_BLUE}`
                            : '1px solid #CBD5E1',
                      }}
                    />
                  ))}
                </Stack>
              )}
            </Stack>
          </Paper>

          {/* Title + Copy */}
          <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: '#FFFFFF' }}>
            <Stack spacing={1}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
                <Typography variant="subtitle2" fontWeight={700}>
                  Title
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={copiedField === 'title' ? <CheckIcon /> : <CopyIcon />}
                  color={copiedField === 'title' ? 'success' : 'primary'}
                  onClick={() => handleCopy('title', draft.title, 'Title')}
                >
                  {copiedField === 'title' ? 'Copied' : 'Copy Title'}
                </Button>
              </Stack>
              <TextField
                fullWidth
                size="small"
                value={draft.title}
                InputProps={{ readOnly: true }}
                inputProps={{ 'aria-label': 'Marketplace listing title' }}
              />
            </Stack>
          </Paper>

          {/* Price + Copy */}
          <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: '#FFFFFF' }}>
            <Stack spacing={1}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
                <Typography variant="subtitle2" fontWeight={700}>
                  Price
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={copiedField === 'price' ? <CheckIcon /> : <CopyIcon />}
                  color={copiedField === 'price' ? 'success' : 'primary'}
                  onClick={() => handleCopy('price', draft.priceInput, 'Price')}
                >
                  {copiedField === 'price' ? 'Copied' : 'Copy Price'}
                </Button>
              </Stack>
              <TextField
                fullWidth
                size="small"
                value={draft.priceInput}
                helperText={`Formatted store price: ${draft.formattedPrice}`}
                InputProps={{
                  readOnly: true,
                  startAdornment: (
                    <InputAdornment position="start">
                      <Typography variant="caption" fontWeight={700} color="text.secondary">
                        {draft.currency}
                      </Typography>
                    </InputAdornment>
                  ),
                }}
                inputProps={{ 'aria-label': 'Marketplace listing price' }}
              />
            </Stack>
          </Paper>

          {/* Description + Copy */}
          <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: '#FFFFFF' }}>
            <Stack spacing={1}>
              <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
                <Typography variant="subtitle2" fontWeight={700}>
                  Description
                </Typography>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={copiedField === 'description' ? <CheckIcon /> : <CopyIcon />}
                  color={copiedField === 'description' ? 'success' : 'primary'}
                  onClick={() =>
                    handleCopy('description', draft.description, 'Description')
                  }
                >
                  {copiedField === 'description' ? 'Copied' : 'Copy Description'}
                </Button>
              </Stack>
              <TextField
                fullWidth
                multiline
                minRows={3}
                maxRows={6}
                value={draft.description}
                placeholder="No product description available."
                InputProps={{ readOnly: true }}
                inputProps={{ 'aria-label': 'Marketplace listing description' }}
              />
            </Stack>
          </Paper>

          {draft.storefrontUrl && (
            <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, bgcolor: '#FFFFFF' }}>
              <Stack spacing={1}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1}>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Storefront Product Link
                  </Typography>
                  <Button
                    size="small"
                    variant="outlined"
                    startIcon={copiedField === 'link' ? <CheckIcon /> : <CopyIcon />}
                    color={copiedField === 'link' ? 'success' : 'primary'}
                    onClick={() =>
                      handleCopy('link', draft.storefrontUrl, 'Storefront link')
                    }
                  >
                    {copiedField === 'link' ? 'Copied' : 'Copy Link'}
                  </Button>
                </Stack>
                <TextField
                  fullWidth
                  size="small"
                  value={draft.storefrontUrl}
                  InputProps={{ readOnly: true }}
                  inputProps={{ 'aria-label': 'Storefront product link' }}
                />
              </Stack>
            </Paper>
          )}
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button
          variant="outlined"
          onClick={onClose}
          sx={{ width: { xs: '100%', sm: 'auto' } }}
        >
          Close
        </Button>
        <Button
          variant="contained"
          component="a"
          href={FACEBOOK_MARKETPLACE_CREATE_URL}
          target="_blank"
          rel="noopener noreferrer"
          endIcon={<OpenInNewIcon />}
          sx={{
            width: { xs: '100%', sm: 'auto' },
            bgcolor: FACEBOOK_BLUE,
            '&:hover': { bgcolor: FACEBOOK_BLUE_HOVER },
          }}
        >
          Open Facebook Marketplace
        </Button>
      </DialogActions>
    </Dialog>
  );
}

MarketplaceListingDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  product: PropTypes.object,
  shopSlug: PropTypes.string,
  onClose: PropTypes.func.isRequired,
};
