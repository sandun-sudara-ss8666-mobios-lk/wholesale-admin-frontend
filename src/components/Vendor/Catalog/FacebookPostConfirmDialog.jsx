import { useCallback, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { useNavigate } from 'react-router-dom';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  Paper,
  Stack,
  Typography,
  alpha,
} from '@mui/material';
import LoadingButton from '@mui/lab/LoadingButton';
import {
  CheckCircleOutline as CheckCircleIcon,
  Close as CloseIcon,
  Facebook as FacebookIcon,
  ImageNotSupportedOutlined as NoImageIcon,
  OpenInNew as OpenInNewIcon,
  Refresh as RefreshIcon,
  SettingsOutlined as SettingsIcon,
} from '@mui/icons-material';
import MetaService from '../../../service/MetaService';
import { showAlterToast } from '../../../utils/swalHelper';
import {
  extractApiErrorMessage,
  isMetaAuthInvalidError,
} from '../../../utils/metaConnection';

const FACEBOOK_BLUE = '#1877F2';
const FACEBOOK_BLUE_HOVER = '#155EC2';

export default function FacebookPostConfirmDialog({
  open,
  product,
  postRecord,
  onClose,
  onPostUpdated,
}) {
  const navigate = useNavigate();
  const productId = product?.listingId || '';

  const [loadingPreview, setLoadingPreview] = useState(false);
  const [preview, setPreview] = useState(null);
  const [previewError, setPreviewError] = useState('');
  const [publishing, setPublishing] = useState(false);
  const [publishError, setPublishError] = useState('');
  const [needsReconnect, setNeedsReconnect] = useState(false);
  const [publishedResult, setPublishedResult] = useState(null);

  const loadPreview = useCallback(async () => {
    if (!open || !productId) return;
    setLoadingPreview(true);
    setPreviewError('');
    setPublishError('');
    setNeedsReconnect(false);
    setPublishedResult(null);

    try {
      const data = await MetaService.getProductPostPreview(productId);
      setPreview(data);
      if (data?.existingPost?.status === 'POSTED') {
        setPublishedResult(data.existingPost);
      }
    } catch (error) {
      setPreview(null);
      setPreviewError(
        extractApiErrorMessage(
          error,
          'Could not load Facebook Page post preview.'
        )
      );
    } finally {
      setLoadingPreview(false);
    }
  }, [open, productId]);

  useEffect(() => {
    if (open) {
      loadPreview();
    } else {
      setPreview(null);
      setPreviewError('');
      setPublishError('');
      setNeedsReconnect(false);
      setPublishedResult(null);
    }
  }, [open, loadPreview]);

  const handleConfirmPublish = async () => {
    if (!productId || publishing) return;
    setPublishing(true);
    setPublishError('');
    setNeedsReconnect(false);

    try {
      const saved = await MetaService.publishProductPost(productId);
      setPublishedResult(saved);
      if (onPostUpdated) {
        onPostUpdated(productId, saved);
      }
      showAlterToast({
        icon: 'success',
        title: `Posted "${preview?.title || product?.title || 'Product'}" to Facebook Page.`,
      });
    } catch (error) {
      const message = extractApiErrorMessage(
        error,
        'Failed to publish product to Facebook Page.'
      );
      setPublishError(message);
      setNeedsReconnect(isMetaAuthInvalidError(error));
      if (error?.response?.status === 409) {
        try {
          const latest = await MetaService.getProductPostPreview(productId);
          setPreview(latest);
          if (latest?.existingPost) {
            if (latest.existingPost.status === 'POSTED') {
              setPublishedResult(latest.existingPost);
            }
            if (onPostUpdated) {
              onPostUpdated(productId, latest.existingPost);
            }
          }
        } catch {
          // Ignore refresh failure after conflict
        }
      } else if (onPostUpdated) {
        onPostUpdated(productId, {
          productId,
          status: 'FAILED',
          errorMessage: message,
          fbPostId: null,
          postUrl: null,
        });
      }
      showAlterToast({ icon: 'error', title: message });
    } finally {
      setPublishing(false);
    }
  };

  const activePosted =
    publishedResult?.status === 'POSTED'
      ? publishedResult
      : preview?.existingPost?.status === 'POSTED'
      ? preview.existingPost
      : null;

  const previousFailureMessage =
    preview?.existingPost?.status === 'FAILED'
      ? preview.existingPost.errorMessage
      : postRecord?.status === 'FAILED'
      ? postRecord.errorMessage
      : null;

  const isRetry = Boolean(previousFailureMessage) && !activePosted;
  const fallbackImageUrl = Array.isArray(product?.images) ? product.images[0] : '';
  const displayImageUrl = preview?.photoUrl || fallbackImageUrl || '';

  return (
    <Dialog
      open={open}
      onClose={publishing ? undefined : onClose}
      fullWidth
      maxWidth="sm"
      aria-labelledby="facebook-post-confirm-title"
    >
      <DialogTitle
        id="facebook-post-confirm-title"
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 1,
          pr: 1.5,
        }}
      >
        <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
          <FacebookIcon sx={{ color: FACEBOOK_BLUE, flexShrink: 0 }} />
          <Typography variant="h6" fontWeight={700} noWrap>
            {isRetry ? 'Retry Post to Facebook Page' : 'Post to Facebook Page'}
          </Typography>
        </Stack>
        <IconButton
          size="small"
          aria-label="Close dialog"
          disabled={publishing}
          onClick={onClose}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ bgcolor: '#F8FAFC' }}>
        {!productId ? (
          <Alert severity="error">
            This store listing does not have a valid listing ID yet. Try saving or refreshing the
            page.
          </Alert>
        ) : loadingPreview ? (
          <Stack spacing={1.5} alignItems="center" justifyContent="center" sx={{ py: 5 }}>
            <CircularProgress size={30} />
            <Typography variant="body2" color="text.secondary">
              Preparing Facebook Page post preview...
            </Typography>
          </Stack>
        ) : previewError ? (
          <Alert
            severity="error"
            action={
              <Button
                color="inherit"
                size="small"
                startIcon={<RefreshIcon />}
                onClick={loadPreview}
                sx={{ fontWeight: 600 }}
              >
                Retry
              </Button>
            }
          >
            <AlertTitle>Unable to prepare preview</AlertTitle>
            {previewError}
          </Alert>
        ) : preview && !preview.hasPageSelected ? (
          <Alert
            severity="warning"
            action={
              <Button
                color="inherit"
                size="small"
                startIcon={<SettingsIcon />}
                onClick={() => {
                  onClose();
                  navigate('/settings/facebook');
                }}
                sx={{ fontWeight: 600 }}
              >
                Settings &gt; Facebook
              </Button>
            }
          >
            <AlertTitle>No Facebook Page connected</AlertTitle>
            Connect your Facebook account and select a Facebook Page in Settings &gt; Facebook
            before posting products.
          </Alert>
        ) : preview ? (
          <Stack spacing={2}>
            {activePosted && (
              <Alert
                severity="success"
                icon={<CheckCircleIcon />}
                action={
                  activePosted.postUrl ? (
                    <Button
                      color="inherit"
                      size="small"
                      href={activePosted.postUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      endIcon={<OpenInNewIcon sx={{ fontSize: 15 }} />}
                      sx={{ fontWeight: 600 }}
                    >
                      View Post
                    </Button>
                  ) : undefined
                }
              >
                <AlertTitle>Posted to Facebook Page</AlertTitle>
                This product has been published to <strong>{preview.pageName}</strong>.
                {activePosted.fbPostId ? ` Post ID: ${activePosted.fbPostId}` : ''}
              </Alert>
            )}

            {previousFailureMessage && !publishError && !activePosted && (
              <Alert severity="warning">
                <AlertTitle>Previous post attempt failed</AlertTitle>
                {previousFailureMessage}
              </Alert>
            )}

            {publishError && (
              <Alert
                severity="error"
                action={
                  needsReconnect ? (
                    <Button
                      color="inherit"
                      size="small"
                      onClick={() => {
                        onClose();
                        navigate('/settings/facebook');
                      }}
                      sx={{ fontWeight: 600 }}
                    >
                      Reconnect
                    </Button>
                  ) : undefined
                }
              >
                <AlertTitle>Could not post to Facebook</AlertTitle>
                {publishError}
              </Alert>
            )}

            <Paper
              variant="outlined"
              sx={{
                borderRadius: 2.5,
                bgcolor: '#FFFFFF',
                borderColor: '#E2E8F0',
                overflow: 'hidden',
              }}
            >
              {/* Facebook Page Header */}
              <Box
                sx={{
                  px: 2,
                  py: 1.5,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1,
                  flexWrap: 'wrap',
                  bgcolor: alpha(FACEBOOK_BLUE, 0.04),
                  borderBottom: '1px solid #E2E8F0',
                }}
              >
                <Stack direction="row" spacing={1.25} alignItems="center" sx={{ minWidth: 0 }}>
                  <Box
                    sx={{
                      width: 36,
                      height: 36,
                      borderRadius: '50%',
                      bgcolor: FACEBOOK_BLUE,
                      color: '#FFFFFF',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      flexShrink: 0,
                    }}
                  >
                    <FacebookIcon fontSize="small" />
                  </Box>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography
                      variant="subtitle2"
                      fontWeight={700}
                      sx={{ overflowWrap: 'anywhere' }}
                    >
                      {preview.pageName}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      Facebook Page post preview
                    </Typography>
                  </Box>
                </Stack>
                <Chip
                  label={preview.formattedPrice}
                  size="small"
                  color="success"
                  variant="outlined"
                  sx={{ fontWeight: 700 }}
                />
              </Box>

              {/* Post Body Preview */}
              <Box sx={{ p: 2 }}>
                <Typography
                  variant="subtitle1"
                  fontWeight={700}
                  color="#0F172A"
                  sx={{ overflowWrap: 'anywhere' }}
                >
                  {preview.title}
                </Typography>

                <Typography
                  variant="body2"
                  fontWeight={600}
                  color="#059669"
                  sx={{ mt: 0.5 }}
                >
                  Price: {preview.formattedPrice}
                </Typography>

                {preview.description && (
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{
                      mt: 1.25,
                      whiteSpace: 'pre-line',
                      overflowWrap: 'anywhere',
                    }}
                  >
                    {preview.description}
                  </Typography>
                )}

                <Box sx={{ mt: 1.5 }}>
                  <Typography variant="caption" color="text.secondary" display="block">
                    Store link (credits orders to {preview.shopName}):
                  </Typography>
                  <Typography
                    component="a"
                    href={preview.productUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    variant="body2"
                    sx={{
                      color: FACEBOOK_BLUE,
                      textDecoration: 'none',
                      overflowWrap: 'anywhere',
                      '&:hover': { textDecoration: 'underline' },
                    }}
                  >
                    {preview.productUrl}
                  </Typography>
                </Box>
              </Box>

              <Divider />

              {/* Product Photo Preview */}
              {displayImageUrl ? (
                <Box
                  sx={{
                    bgcolor: '#F1F5F9',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    maxHeight: 260,
                    overflow: 'hidden',
                  }}
                >
                  <Box
                    component="img"
                    src={displayImageUrl}
                    alt={preview.title}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = '/no-image.png';
                    }}
                    sx={{
                      width: '100%',
                      maxHeight: 260,
                      objectFit: 'contain',
                      display: 'block',
                    }}
                  />
                </Box>
              ) : (
                <Stack
                  direction="row"
                  spacing={1}
                  alignItems="center"
                  justifyContent="center"
                  sx={{ py: 2.5, px: 2, bgcolor: '#F8FAFC', color: 'text.secondary' }}
                >
                  <NoImageIcon fontSize="small" />
                  <Typography variant="caption">
                    No product photo found — will be published as a link post.
                  </Typography>
                </Stack>
              )}
            </Paper>
          </Stack>
        ) : null}
      </DialogContent>

      <DialogActions sx={{ px: 3, py: 2, gap: 1 }}>
        <Button
          variant="outlined"
          disabled={publishing}
          onClick={onClose}
          sx={{ width: { xs: '100%', sm: 'auto' } }}
        >
          {activePosted ? 'Close' : 'Cancel'}
        </Button>

        {preview?.hasPageSelected && !activePosted && !previewError && (
          <LoadingButton
            variant="contained"
            loading={publishing}
            loadingPosition="start"
            startIcon={<FacebookIcon />}
            onClick={handleConfirmPublish}
            sx={{
              width: { xs: '100%', sm: 'auto' },
              bgcolor: FACEBOOK_BLUE,
              '&:hover': { bgcolor: FACEBOOK_BLUE_HOVER },
            }}
          >
            {publishing
              ? 'Posting...'
              : isRetry
              ? 'Retry Post to Facebook Page'
              : 'Confirm & Post to Facebook Page'}
          </LoadingButton>
        )}
      </DialogActions>
    </Dialog>
  );
}

FacebookPostConfirmDialog.propTypes = {
  open: PropTypes.bool.isRequired,
  product: PropTypes.object,
  postRecord: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onPostUpdated: PropTypes.func,
};
