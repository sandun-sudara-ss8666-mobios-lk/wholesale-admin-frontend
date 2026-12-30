import { useCallback, useEffect, useMemo, useState } from 'react';
import { useSelector } from 'react-redux';
import { useSearchParams } from 'react-router-dom';
import {
  Alert,
  AlertTitle,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Paper,
  Radio,
  RadioGroup,
  Stack,
  Typography,
  alpha,
  useTheme,
} from '@mui/material';
import LoadingButton from '@mui/lab/LoadingButton';
import {
  CheckCircleOutline as CheckCircleIcon,
  ErrorOutline as ErrorIcon,
  Facebook as FacebookIcon,
  LinkOff as DisconnectIcon,
  Refresh as RefreshIcon,
  SwapHoriz as ChangePageIcon,
  Sync as ReconnectIcon,
  VerifiedUserOutlined as ShieldIcon,
} from '@mui/icons-material';
import MetaService from '../../service/MetaService.js';
import { confirmDialog, showAlterToast } from '../../utils/swalHelper.js';
import {
  REQUIRED_META_PERMISSIONS,
  REQUIRED_PAGE_TASK,
  extractApiErrorMessage,
  formatMetaTimestamp,
  getDefaultSelectedPageId,
  isMainVendorOwner,
  isMetaAuthInvalidError,
  isPageSelectable,
  isSafeExternalAuthUrl,
  isTokenExpired,
  parseMetaCallbackParams,
} from '../../utils/metaConnection.js';

const FACEBOOK_BLUE = '#1877F2';
const FACEBOOK_BLUE_HOVER = '#155EC2';

function FacebookSettings() {
  const theme = useTheme();
  const userData = useSelector((state) => state.auth?.userData);
  const canManageFacebook = isMainVendorOwner(userData);
  const [searchParams, setSearchParams] = useSearchParams();

  const [callbackResult, setCallbackResult] = useState(() =>
    parseMetaCallbackParams(searchParams)
  );
  const [status, setStatus] = useState(null);
  const [loadingStatus, setLoadingStatus] = useState(canManageFacebook);
  const [statusError, setStatusError] = useState('');

  const [pages, setPages] = useState([]);
  const [loadingPages, setLoadingPages] = useState(false);
  const [pagesError, setPagesError] = useState('');
  const [pagesNeedsReconnect, setPagesNeedsReconnect] = useState(false);
  const [selectedPageId, setSelectedPageId] = useState('');
  const [showPageSelector, setShowPageSelector] = useState(false);

  const [connecting, setConnecting] = useState(false);
  const [selectingPage, setSelectingPage] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  const [actionError, setActionError] = useState('');
  const [actionNeedsReconnect, setActionNeedsReconnect] = useState(false);

  useEffect(() => {
    const parsed = parseMetaCallbackParams(searchParams);
    if (!parsed) return;
    setCallbackResult(parsed);

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('meta_status');
    nextParams.delete('meta_error');
    nextParams.delete('missing');
    setSearchParams(nextParams, { replace: true });
  }, [searchParams, setSearchParams]);

  const loadPages = useCallback(async () => {
    setLoadingPages(true);
    setPagesError('');
    setPagesNeedsReconnect(false);
    try {
      const data = await MetaService.listPages();
      const fetchedPages = Array.isArray(data?.pages) ? data.pages : [];
      setPages(fetchedPages);
      setSelectedPageId((prev) => {
        if (prev && fetchedPages.some((p) => p.id === prev && isPageSelectable(p))) {
          return prev;
        }
        return getDefaultSelectedPageId(fetchedPages);
      });
    } catch (error) {
      setPages([]);
      setSelectedPageId('');
      setPagesError(
        extractApiErrorMessage(
          error,
          'Could not load your Facebook Pages. Please try again.'
        )
      );
      setPagesNeedsReconnect(isMetaAuthInvalidError(error));
    } finally {
      setLoadingPages(false);
    }
  }, []);

  const loadStatus = useCallback(async () => {
    if (!canManageFacebook) {
      setLoadingStatus(false);
      return;
    }

    setLoadingStatus(true);
    setStatusError('');
    try {
      const data = await MetaService.getStatus();
      setStatus(data);
      if (data?.connected && !data?.hasPageSelected) {
        setShowPageSelector(true);
        await loadPages();
      } else {
        setShowPageSelector(false);
      }
    } catch (error) {
      setStatusError(
        extractApiErrorMessage(
          error,
          'Unable to check Facebook connection status.'
        )
      );
    } finally {
      setLoadingStatus(false);
    }
  }, [canManageFacebook, loadPages]);

  useEffect(() => {
    loadStatus();
  }, [loadStatus]);

  const handleConnect = async () => {
    setConnecting(true);
    setActionError('');
    setActionNeedsReconnect(false);
    setCallbackResult(null);

    try {
      const data = await MetaService.getConnectUrl();
      if (!isSafeExternalAuthUrl(data?.url)) {
        throw new Error('Server did not return a valid Facebook login URL.');
      }
      window.location.assign(data.url.trim());
    } catch (error) {
      const message = extractApiErrorMessage(
        error,
        'Could not start Facebook authorization. Please try again.'
      );
      setActionError(message);
      showAlterToast({ icon: 'error', title: message });
      setConnecting(false);
    }
  };

  const handleSelectPage = async () => {
    if (!selectedPageId) return;
    setSelectingPage(true);
    setActionError('');
    setActionNeedsReconnect(false);

    try {
      const result = await MetaService.selectPage(selectedPageId);
      setStatus((prev) => ({
        connected: true,
        hasPageSelected: Boolean(result?.hasPageSelected ?? result?.selectedPage),
        connectedAt: prev?.connectedAt ?? null,
        tokenExpiresAt: prev?.tokenExpiresAt ?? null,
        grantedPermissions: prev?.grantedPermissions ?? [],
        metaUserId: prev?.metaUserId ?? null,
        metaUserName: prev?.metaUserName ?? null,
        selectedPage: result?.selectedPage ?? null,
      }));
      setPages((prev) =>
        prev.map((page) => ({
          ...page,
          isSelected: page.id === selectedPageId,
        }))
      );
      setShowPageSelector(false);
      setCallbackResult(null);
      showAlterToast({
        icon: 'success',
        title: `Connected Facebook Page "${result?.selectedPage?.pageName || 'Page'}".`,
      });
    } catch (error) {
      const message = extractApiErrorMessage(
        error,
        'Failed to connect the selected Facebook Page.'
      );
      setActionError(message);
      setActionNeedsReconnect(isMetaAuthInvalidError(error));
      showAlterToast({ icon: 'error', title: message });
    } finally {
      setSelectingPage(false);
    }
  };

  const handleDisconnect = async () => {
    const confirmed = await confirmDialog({
      title: 'Disconnect Facebook?',
      text: 'This will remove your Facebook connection and unlink the selected Facebook Page from your store.',
      confirmButtonText: 'Disconnect',
      cancelButtonText: 'Cancel',
    });
    if (!confirmed.isConfirmed) return;

    setDisconnecting(true);
    setActionError('');
    setActionNeedsReconnect(false);

    try {
      const result = await MetaService.disconnect();
      setStatus({
        connected: Boolean(result?.connected),
        hasPageSelected: Boolean(result?.hasPageSelected),
        connectedAt: null,
        tokenExpiresAt: null,
        grantedPermissions: [],
        metaUserId: null,
        metaUserName: null,
        selectedPage: null,
      });
      setPages([]);
      setSelectedPageId('');
      setShowPageSelector(false);
      setCallbackResult(null);
      setPagesError('');
      showAlterToast({
        icon: 'success',
        title: 'Facebook account disconnected.',
      });
    } catch (error) {
      const message = extractApiErrorMessage(
        error,
        'Failed to disconnect your Facebook account.'
      );
      setActionError(message);
      showAlterToast({ icon: 'error', title: message });
    } finally {
      setDisconnecting(false);
    }
  };

  const handleOpenPageSelector = async () => {
    setActionError('');
    setActionNeedsReconnect(false);
    setShowPageSelector(true);
    await loadPages();
  };

  const selectablePagesCount = useMemo(
    () => pages.filter(isPageSelectable).length,
    [pages]
  );

  const tokenExpired = isTokenExpired(status?.tokenExpiresAt);
  const connectedAtLabel = formatMetaTimestamp(status?.connectedAt);
  const tokenExpiresLabel = formatMetaTimestamp(status?.tokenExpiresAt);
  const selectedAtLabel = formatMetaTimestamp(status?.selectedPage?.selectedAt);
  const isBusy = connecting || selectingPage || disconnecting;

  if (!canManageFacebook) {
    return (
      <Alert severity="error">
        Only main vendor owners can manage Facebook Page connections.
      </Alert>
    );
  }

  const statusChip = (() => {
    if (loadingStatus) return null;
    if (status?.connected && status?.hasPageSelected) {
      return (
        <Chip
          icon={<CheckCircleIcon />}
          label="Page Connected"
          size="small"
          color="success"
          variant="outlined"
          sx={{ fontWeight: 600 }}
        />
      );
    }
    if (status?.connected) {
      return (
        <Chip
          label="Select a Page"
          size="small"
          color="warning"
          variant="outlined"
          sx={{ fontWeight: 600 }}
        />
      );
    }
    return (
      <Chip
        label="Not Connected"
        size="small"
        variant="outlined"
        sx={{ fontWeight: 600, color: 'text.secondary' }}
      />
    );
  })();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5, minWidth: 0 }}>
      {/* Header */}
      <Stack
        direction={{ xs: 'column', sm: 'row' }}
        justifyContent="space-between"
        alignItems={{ xs: 'flex-start', sm: 'center' }}
        spacing={1}
      >
        <Box sx={{ minWidth: 0 }}>
          <Typography
            sx={{
              fontSize: theme.typography.h6.fontSize,
              fontWeight: theme.typography.h6.fontWeight,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
            }}
          >
            <FacebookIcon sx={{ color: FACEBOOK_BLUE }} />
            Facebook
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
            Connect your Facebook account and choose the Facebook Page linked to your store.
          </Typography>
        </Box>
        {statusChip}
      </Stack>

      {/* OAuth Callback Result Banner */}
      {callbackResult && (
        <Alert
          severity={callbackResult.severity}
          onClose={() => setCallbackResult(null)}
        >
          <AlertTitle>{callbackResult.title}</AlertTitle>
          {callbackResult.status === 'connected' && status?.hasPageSelected
            ? 'Your Facebook account was reconnected successfully.'
            : callbackResult.message}
        </Alert>
      )}

      {/* Callback connected mismatch notice */}
      {!loadingStatus &&
        !statusError &&
        callbackResult?.status === 'connected' &&
        status &&
        !status.connected && (
          <Alert severity="warning">
            Facebook returned a connected callback, but no active connection was found for this
            vendor account. Click <strong>Connect Facebook</strong> below to try again.
          </Alert>
        )}

      {/* Action Errors */}
      {actionError && (
        <Alert
          severity="error"
          onClose={() => {
            setActionError('');
            setActionNeedsReconnect(false);
          }}
          action={
            actionNeedsReconnect ? (
              <Button
                color="inherit"
                size="small"
                disabled={isBusy}
                onClick={handleConnect}
                sx={{ fontWeight: 600 }}
              >
                Reconnect
              </Button>
            ) : undefined
          }
        >
          {actionError}
        </Alert>
      )}

      {/* Initial Status Loading */}
      {loadingStatus ? (
        <Paper
          variant="outlined"
          sx={{
            p: { xs: 3, sm: 4 },
            borderRadius: 2,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 1.5,
          }}
        >
          <CircularProgress size={32} />
          <Typography variant="body2" color="text.secondary">
            Checking Facebook connection status...
          </Typography>
        </Paper>
      ) : statusError ? (
        /* Initial Status Error */
        <Alert
          severity="error"
          action={
            <Button
              color="inherit"
              size="small"
              startIcon={<RefreshIcon />}
              onClick={loadStatus}
              sx={{ fontWeight: 600 }}
            >
              Retry
            </Button>
          }
        >
          <AlertTitle>Could not load Facebook status</AlertTitle>
          {statusError}
        </Alert>
      ) : !status?.connected ? (
        /* Disconnected State */
        <Paper
          variant="outlined"
          sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 2,
            borderColor: 'divider',
            bgcolor: alpha(FACEBOOK_BLUE, 0.02),
          }}
        >
          <Stack spacing={2}>
            <Stack direction="row" spacing={1.5} alignItems="flex-start">
              <Box
                sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2,
                  bgcolor: alpha(FACEBOOK_BLUE, 0.12),
                  color: FACEBOOK_BLUE,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <FacebookIcon />
              </Box>
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle1" fontWeight={700}>
                  Connect your Facebook Page
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                  Sign in with Facebook Business Login and grant permission to list and manage your
                  Facebook Pages. After authorizing, you will return here to choose which Page
                  represents your store.
                </Typography>
              </Box>
            </Stack>

            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ display: 'block', mb: 1, fontWeight: 600 }}
              >
                Required permissions
              </Typography>
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {REQUIRED_META_PERMISSIONS.map((permission) => (
                  <Chip
                    key={permission}
                    icon={<ShieldIcon />}
                    label={permission}
                    size="small"
                    variant="outlined"
                    sx={{ fontSize: '0.75rem' }}
                  />
                ))}
              </Stack>
            </Box>

            <Box>
              <LoadingButton
                variant="contained"
                loading={connecting}
                loadingPosition="start"
                startIcon={<FacebookIcon />}
                onClick={handleConnect}
                sx={{
                  width: { xs: '100%', sm: 'auto' },
                  bgcolor: FACEBOOK_BLUE,
                  '&:hover': { bgcolor: FACEBOOK_BLUE_HOVER },
                }}
              >
                {connecting ? 'Redirecting to Facebook...' : 'Connect Facebook'}
              </LoadingButton>
            </Box>
          </Stack>
        </Paper>
      ) : !status.hasPageSelected || showPageSelector ? (
        /* Connected: Page List & Selection State */
        <Stack spacing={2}>
          <Paper variant="outlined" sx={{ p: { xs: 2, sm: 2.5 }, borderRadius: 2 }}>
            <Stack
              direction={{ xs: 'column', sm: 'row' }}
              justifyContent="space-between"
              alignItems={{ xs: 'flex-start', sm: 'center' }}
              spacing={1.5}
            >
              <Box sx={{ minWidth: 0 }}>
                <Typography variant="subtitle1" fontWeight={700}>
                  Select a Facebook Page
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ overflowWrap: 'anywhere' }}>
                  Connected as{' '}
                  <strong>
                    {status.metaUserName || status.metaUserId || 'Facebook account'}
                  </strong>
                  . Choose one Page with <code>{REQUIRED_PAGE_TASK}</code> permission.
                </Typography>
              </Box>
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1}
                sx={{ width: { xs: '100%', sm: 'auto' }, flexShrink: 0 }}
              >
                <Button
                  variant="outlined"
                  size="small"
                  startIcon={<RefreshIcon />}
                  disabled={loadingPages || isBusy}
                  onClick={loadPages}
                  sx={{ width: { xs: '100%', sm: 'auto' } }}
                >
                  Refresh Pages
                </Button>
                {status.hasPageSelected && (
                  <Button
                    variant="text"
                    size="small"
                    disabled={isBusy}
                    onClick={() => setShowPageSelector(false)}
                    sx={{ width: { xs: '100%', sm: 'auto' } }}
                  >
                    Back
                  </Button>
                )}
              </Stack>
            </Stack>
          </Paper>

          {loadingPages ? (
            <Paper
              variant="outlined"
              sx={{
                p: { xs: 3, sm: 4 },
                borderRadius: 2,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 1.5,
              }}
            >
              <CircularProgress size={30} />
              <Typography variant="body2" color="text.secondary">
                Loading your Facebook Pages...
              </Typography>
            </Paper>
          ) : pagesError ? (
            <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
              <Stack spacing={2}>
                <Alert severity="error" icon={<ErrorIcon />}>
                  <AlertTitle>Could not load Facebook Pages</AlertTitle>
                  {pagesError}
                </Alert>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <Button
                    variant="contained"
                    startIcon={<ReconnectIcon />}
                    disabled={isBusy}
                    onClick={handleConnect}
                    sx={{
                      width: { xs: '100%', sm: 'auto' },
                      bgcolor: FACEBOOK_BLUE,
                      '&:hover': { bgcolor: FACEBOOK_BLUE_HOVER },
                    }}
                  >
                    {pagesNeedsReconnect ? 'Reconnect Facebook' : 'Reconnect & Grant Access'}
                  </Button>
                  <Button
                    variant="outlined"
                    startIcon={<RefreshIcon />}
                    disabled={isBusy}
                    onClick={loadPages}
                    sx={{ width: { xs: '100%', sm: 'auto' } }}
                  >
                    Retry
                  </Button>
                  <LoadingButton
                    variant="outlined"
                    color="error"
                    loading={disconnecting}
                    loadingPosition="start"
                    startIcon={<DisconnectIcon />}
                    disabled={isBusy && !disconnecting}
                    onClick={handleDisconnect}
                    sx={{ width: { xs: '100%', sm: 'auto' } }}
                  >
                    Disconnect
                  </LoadingButton>
                </Stack>
              </Stack>
            </Paper>
          ) : pages.length === 0 ? (
            <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2 }}>
              <Stack spacing={2}>
                <Alert severity="warning">
                  <AlertTitle>No Facebook Pages found</AlertTitle>
                  Meta did not return any managed Facebook Pages for this account. Make sure you
                  manage at least one Facebook Page and selected it during Facebook Business Login.
                </Alert>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                  <LoadingButton
                    variant="contained"
                    loading={connecting}
                    loadingPosition="start"
                    startIcon={<ReconnectIcon />}
                    disabled={isBusy && !connecting}
                    onClick={handleConnect}
                    sx={{
                      width: { xs: '100%', sm: 'auto' },
                      bgcolor: FACEBOOK_BLUE,
                      '&:hover': { bgcolor: FACEBOOK_BLUE_HOVER },
                    }}
                  >
                    Reconnect &amp; Grant Page Access
                  </LoadingButton>
                  <Button
                    variant="outlined"
                    startIcon={<RefreshIcon />}
                    disabled={isBusy}
                    onClick={loadPages}
                    sx={{ width: { xs: '100%', sm: 'auto' } }}
                  >
                    Refresh Pages
                  </Button>
                  <LoadingButton
                    variant="outlined"
                    color="error"
                    loading={disconnecting}
                    loadingPosition="start"
                    startIcon={<DisconnectIcon />}
                    disabled={isBusy && !disconnecting}
                    onClick={handleDisconnect}
                    sx={{ width: { xs: '100%', sm: 'auto' } }}
                  >
                    Disconnect
                  </LoadingButton>
                </Stack>
              </Stack>
            </Paper>
          ) : (
            <Stack spacing={2}>
              {selectablePagesCount === 0 && (
                <Alert severity="warning">
                  None of the returned Facebook Pages can be selected right now. A Page must grant{' '}
                  <code>{REQUIRED_PAGE_TASK}</code> permission and not already be linked to another
                  vendor store.
                </Alert>
              )}

              <RadioGroup
                aria-label="Facebook Pages"
                value={selectedPageId}
                onChange={(event) => setSelectedPageId(event.target.value)}
              >
                <Stack spacing={1.25}>
                  {pages.map((page) => {
                    const selectable = isPageSelectable(page);
                    const checked = selectedPageId === page.id;

                    return (
                      <Paper
                        key={page.id}
                        variant="outlined"
                        onClick={() => {
                          if (selectable && !isBusy) {
                            setSelectedPageId(page.id);
                          }
                        }}
                        sx={{
                          p: { xs: 1.5, sm: 2 },
                          borderRadius: 2,
                          cursor: selectable && !isBusy ? 'pointer' : 'not-allowed',
                          opacity: selectable ? 1 : 0.72,
                          borderColor: checked ? FACEBOOK_BLUE : 'divider',
                          borderWidth: checked ? 2 : 1,
                          bgcolor: checked
                            ? alpha(FACEBOOK_BLUE, 0.04)
                            : selectable
                            ? 'background.paper'
                            : 'action.hover',
                          transition: 'border-color 0.15s, background-color 0.15s',
                        }}
                      >
                        <Stack direction="row" spacing={1.25} alignItems="flex-start">
                          <Radio
                            value={page.id}
                            checked={checked}
                            disabled={!selectable || isBusy}
                            inputProps={{ 'aria-label': page.name || page.id }}
                            sx={{ p: 0.5, mt: -0.25 }}
                          />
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Stack
                              direction={{ xs: 'column', sm: 'row' }}
                              justifyContent="space-between"
                              alignItems={{ xs: 'flex-start', sm: 'center' }}
                              spacing={0.75}
                            >
                              <Typography
                                variant="subtitle1"
                                fontWeight={600}
                                sx={{ overflowWrap: 'anywhere' }}
                              >
                                {page.name || 'Untitled Page'}
                              </Typography>
                              <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                                {page.isSelected && (
                                  <Chip
                                    label="Currently Selected"
                                    size="small"
                                    color="success"
                                  />
                                )}
                                {!page.canCreateContent && (
                                  <Chip
                                    label={`Missing ${REQUIRED_PAGE_TASK}`}
                                    size="small"
                                    color="warning"
                                    variant="outlined"
                                  />
                                )}
                                {page.connectedToOtherVendor && (
                                  <Chip
                                    label="Connected to another vendor"
                                    size="small"
                                    color="error"
                                    variant="outlined"
                                  />
                                )}
                                {selectable && !page.isSelected && (
                                  <Chip
                                    label="Eligible"
                                    size="small"
                                    color="primary"
                                    variant="outlined"
                                  />
                                )}
                              </Stack>
                            </Stack>

                            <Typography
                              variant="caption"
                              color="text.secondary"
                              sx={{ display: 'block', mt: 0.5, overflowWrap: 'anywhere' }}
                            >
                              {page.category ? `${page.category} • ` : ''}
                              Page ID: {page.id}
                            </Typography>
                          </Box>
                        </Stack>
                      </Paper>
                    );
                  })}
                </Stack>
              </RadioGroup>

              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={1.5}
                alignItems={{ xs: 'stretch', sm: 'center' }}
              >
                <LoadingButton
                  variant="contained"
                  loading={selectingPage}
                  loadingPosition="start"
                  startIcon={<CheckCircleIcon />}
                  disabled={!selectedPageId || isBusy || selectablePagesCount === 0}
                  onClick={handleSelectPage}
                  sx={{
                    width: { xs: '100%', sm: 'auto' },
                    bgcolor: FACEBOOK_BLUE,
                    '&:hover': { bgcolor: FACEBOOK_BLUE_HOVER },
                  }}
                >
                  {status.hasPageSelected ? 'Save Selected Page' : 'Connect Selected Page'}
                </LoadingButton>

                {status.hasPageSelected && (
                  <Button
                    variant="outlined"
                    disabled={isBusy}
                    onClick={() => setShowPageSelector(false)}
                    sx={{ width: { xs: '100%', sm: 'auto' } }}
                  >
                    Cancel
                  </Button>
                )}

                <LoadingButton
                  variant="outlined"
                  loading={connecting}
                  loadingPosition="start"
                  startIcon={<ReconnectIcon />}
                  disabled={isBusy && !connecting}
                  onClick={handleConnect}
                  sx={{ width: { xs: '100%', sm: 'auto' } }}
                >
                  Reconnect
                </LoadingButton>

                <LoadingButton
                  variant="outlined"
                  color="error"
                  loading={disconnecting}
                  loadingPosition="start"
                  startIcon={<DisconnectIcon />}
                  disabled={isBusy && !disconnecting}
                  onClick={handleDisconnect}
                  sx={{ width: { xs: '100%', sm: 'auto' } }}
                >
                  Disconnect
                </LoadingButton>
              </Stack>
            </Stack>
          )}
        </Stack>
      ) : (
        /* Connected View with Selected Page, Disconnect and Reconnect */
        <Stack spacing={2}>
          {tokenExpired && (
            <Alert
              severity="warning"
              action={
                <Button
                  color="inherit"
                  size="small"
                  disabled={isBusy}
                  onClick={handleConnect}
                  sx={{ fontWeight: 600 }}
                >
                  Reconnect
                </Button>
              }
            >
              Your Facebook authorization token has expired. Click <strong>Reconnect</strong> to
              refresh access.
            </Alert>
          )}

          <Paper
            variant="outlined"
            sx={{
              p: { xs: 2, sm: 3 },
              borderRadius: 2,
              borderColor: alpha(theme.palette.success.main, 0.35),
              bgcolor: alpha(theme.palette.success.main, 0.03),
            }}
          >
            <Stack spacing={2}>
              <Stack direction="row" spacing={1.5} alignItems="flex-start">
                <Box
                  sx={{
                    width: 44,
                    height: 44,
                    borderRadius: 2,
                    bgcolor: alpha(FACEBOOK_BLUE, 0.12),
                    color: FACEBOOK_BLUE,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    flexShrink: 0,
                  }}
                >
                  <FacebookIcon />
                </Box>
                <Box sx={{ minWidth: 0, flex: 1 }}>
                  <Typography variant="caption" color="text.secondary" fontWeight={600}>
                    CONNECTED FACEBOOK PAGE
                  </Typography>
                  <Typography
                    variant="h6"
                    fontWeight={700}
                    sx={{ overflowWrap: 'anywhere', lineHeight: 1.3 }}
                  >
                    {status.selectedPage?.pageName || 'Connected Page'}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ mt: 0.25, overflowWrap: 'anywhere' }}
                  >
                    {status.selectedPage?.category ? `${status.selectedPage.category} • ` : ''}
                    Page ID: {status.selectedPage?.pageId}
                  </Typography>
                  {selectedAtLabel && (
                    <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                      Selected on {selectedAtLabel}
                    </Typography>
                  )}
                </Box>
              </Stack>

              {Array.isArray(status.selectedPage?.tasks) &&
                status.selectedPage.tasks.length > 0 && (
                  <Box>
                    <Typography
                      variant="caption"
                      color="text.secondary"
                      sx={{ display: 'block', mb: 0.75, fontWeight: 600 }}
                    >
                      Page tasks
                    </Typography>
                    <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                      {status.selectedPage.tasks.map((task) => (
                        <Chip
                          key={task}
                          label={task}
                          size="small"
                          color={task === REQUIRED_PAGE_TASK ? 'success' : 'default'}
                          variant="outlined"
                          sx={{ fontSize: '0.75rem' }}
                        />
                      ))}
                    </Stack>
                  </Box>
                )}

              <Divider />

              <Stack spacing={0.75}>
                <Typography variant="caption" color="text.secondary" fontWeight={600}>
                  FACEBOOK ACCOUNT
                </Typography>
                <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
                  Account:{' '}
                  <strong>
                    {status.metaUserName || status.metaUserId || 'Connected Facebook User'}
                  </strong>
                  {status.metaUserName && status.metaUserId ? ` (ID: ${status.metaUserId})` : ''}
                </Typography>
                {connectedAtLabel && (
                  <Typography variant="body2" color="text.secondary">
                    Connected on {connectedAtLabel}
                  </Typography>
                )}
                {tokenExpiresLabel && (
                  <Typography variant="body2" color="text.secondary">
                    Authorization expires on {tokenExpiresLabel}
                  </Typography>
                )}
                {Array.isArray(status.grantedPermissions) &&
                  status.grantedPermissions.length > 0 && (
                    <Box sx={{ pt: 0.5 }}>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ display: 'block', mb: 0.75, fontWeight: 600 }}
                      >
                        Granted permissions
                      </Typography>
                      <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                        {status.grantedPermissions.map((permission) => (
                          <Chip
                            key={permission}
                            label={permission}
                            size="small"
                            variant="outlined"
                            sx={{ fontSize: '0.75rem' }}
                          />
                        ))}
                      </Stack>
                    </Box>
                  )}
              </Stack>
            </Stack>
          </Paper>

          <Stack
            direction={{ xs: 'column', sm: 'row' }}
            spacing={1.5}
            flexWrap="wrap"
            useFlexGap
          >
            <Button
              variant="outlined"
              startIcon={<ChangePageIcon />}
              disabled={isBusy}
              onClick={handleOpenPageSelector}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              Change Page
            </Button>

            <LoadingButton
              variant="contained"
              loading={connecting}
              loadingPosition="start"
              startIcon={<ReconnectIcon />}
              disabled={isBusy && !connecting}
              onClick={handleConnect}
              sx={{
                width: { xs: '100%', sm: 'auto' },
                bgcolor: FACEBOOK_BLUE,
                '&:hover': { bgcolor: FACEBOOK_BLUE_HOVER },
              }}
            >
              {connecting ? 'Redirecting to Facebook...' : 'Reconnect'}
            </LoadingButton>

            <LoadingButton
              variant="outlined"
              color="error"
              loading={disconnecting}
              loadingPosition="start"
              startIcon={<DisconnectIcon />}
              disabled={isBusy && !disconnecting}
              onClick={handleDisconnect}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              {disconnecting ? 'Disconnecting...' : 'Disconnect'}
            </LoadingButton>
          </Stack>
        </Stack>
      )}
    </Box>
  );
}

export default FacebookSettings;
