import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import {
  Box,
  Button,
  ButtonBase,
  Chip,
  CircularProgress,
  Collapse,
  Divider,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import {
  CheckCircleOutline,
  CloseOutlined,
  Inventory2Outlined,
  LocalShippingOutlined,
  ReplayOutlined,
  ShoppingBagOutlined,
  StorefrontOutlined,
} from '@mui/icons-material';
import PropTypes from 'prop-types';
import { apiPost } from '../../../api/apiManager';
import { availableStatuses, formatStatus } from '../../../config/orderStatuses';
import Swal, { confirmDialog, showAlterToast } from '../../../utils/swalHelper';

const STATUS_ACTIONS = {
  CONFIRMED: { label: 'Confirm order', icon: <CheckCircleOutline /> },
  PROCESSING: { label: 'Start processing', icon: <Inventory2Outlined /> },
  DISPATCHED: { label: 'Mark as dispatched', icon: <LocalShippingOutlined /> },
  DELIVERED: { label: 'Mark as delivered', icon: <CheckCircleOutline /> },
  DELIVERY_NOT_COMPLETE: { label: 'Delivery not completed', icon: <ReplayOutlined /> },
  FAILED_TO_DELIVER: { label: 'Mark delivery failed', icon: <CloseOutlined /> },
  RETURNED: { label: 'Mark as returned', icon: <ReplayOutlined /> },
  HAND_OVER: { label: 'Hand over to customer', icon: <StorefrontOutlined /> },
  CANCELED: { label: 'Cancel order', icon: <CloseOutlined /> },
};

const PROGRESS_STEPS = [
  { status: 'PENDING', icon: <ShoppingBagOutlined /> },
  { status: 'CONFIRMED', icon: <CheckCircleOutline /> },
  { status: 'PROCESSING', icon: <Inventory2Outlined /> },
  { status: 'DISPATCHED', icon: <LocalShippingOutlined /> },
  { status: 'DELIVERED', icon: <StorefrontOutlined /> },
];

function progressIndex(status, history) {
  const directIndex = PROGRESS_STEPS.findIndex((step) => step.status === status);
  if (directIndex >= 0) return directIndex;
  if (status === 'CANCELED') {
    return history.some((entry) => entry.status === 'CONFIRMED') ? 1 : 0;
  }
  if (['DELIVERY_NOT_COMPLETE', 'FAILED_TO_DELIVER'].includes(status)) return 3;
  if (['HAND_OVER', 'RETURNED'].includes(status)) return 4;
  return 0;
}

function formatStatusTime(value) {
  if (!value) return '';
  const date = new Date(value);
  return Number.isNaN(date.getTime())
    ? ''
    : date.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
}

function OrderShipping({
  order,
  total,
  onUpdated,
  orderId: propOrderId,
  allowedStatusTargets,
  confirmStatusUpdates = true,
  elevation = 1,
  sx,
}) {
  const { orderId: paramOrderId } = useParams();
  const resolvedOrderId = propOrderId ?? paramOrderId;
  const user = useSelector((state) => state.auth.userData);
  const [busy, setBusy] = useState(false);
  const [actionsOpen, setActionsOpen] = useState(false);
  const available = availableStatuses(order.status, user).filter(
    (status) => !allowedStatusTargets || allowedStatusTargets.includes(status),
  );
  const history = Array.isArray(order.statusHistory) ? order.statusHistory : [];
  const activeIndex = progressIndex(order.status, history);
  const nextStepIndex = PROGRESS_STEPS.findIndex(
    (step, index) => index > activeIndex && available.includes(step.status),
  );
  const actionIndex = nextStepIndex >= 0 ? nextStepIndex : activeIndex;
  const canConfirmCash =
    user?.role === 'admin' &&
    user.roleType === 'admin' &&
    order.status === 'HAND_OVER' &&
    order.paymentStatus !== 'PAID' &&
    order.paymentMethod === 'CASH';

  async function update(status) {
    const payment = status === 'PAID';
    const cancel = status === 'CANCELED';
    const requiresConfirmation = confirmStatusUpdates || payment || cancel;
    let dialogUpdateLoading = false;
    const submitUpdate = async (note) => apiPost({
      path: payment ? '/order/payment/status/update' : '/order/status/update',
      requestBody: {
        order_id: Number(resolvedOrderId),
        status,
        note,
      },
    });
    const setDialogConfirmLoading = (loading) => {
      const button = Swal.getConfirmButton();
      if (!button) return;

      const existingSpinner = button.querySelector('[data-order-confirm-spinner]');
      if (loading && !existingSpinner) {
        const spinner = document.createElement('span');
        spinner.className = 'swal2-loader';
        spinner.dataset.orderConfirmSpinner = 'true';
        spinner.setAttribute('aria-hidden', 'true');
        Object.assign(spinner.style, {
          display: 'inline-block',
          width: '1em',
          height: '1em',
          margin: '0',
          borderWidth: '2px',
          flex: '0 0 auto',
        });
        button.append(spinner);
      } else if (!loading && existingSpinner) {
        existingSpinner.remove();
      }

      button.disabled = loading;
      button.setAttribute('aria-busy', String(loading));
    };

    setBusy(true);
    setActionsOpen(false);
    try {
      const result = requiresConfirmation
        ? await confirmDialog({
            title: payment ? 'Confirm cash received?' : `Change status to ${formatStatus(status)}?`,
            text: payment
              ? `Confirm you received the full ${order.currency} ${total.toLocaleString()} for order ${order.id}. This records the COD amount and marks the order paid.`
              : `Order ${order.id}`,
            showCancelButton: true,
            confirmButtonText: payment ? 'Confirm and mark paid' : 'Update status',
            allowOutsideClick: () => !dialogUpdateLoading,
            allowEscapeKey: () => !dialogUpdateLoading,
            preConfirm: async (value) => {
              dialogUpdateLoading = true;
              setDialogConfirmLoading(true);
              try {
                return await submitUpdate(cancel ? value.trim() : undefined);
              } catch (error) {
                dialogUpdateLoading = false;
                setDialogConfirmLoading(false);
                if (error.response?.status === 409) onUpdated();
                Swal.showValidationMessage(
                  error.response?.data?.message || 'Order update failed',
                );
                return false;
              }
            },
            ...(cancel && {
              input: 'textarea',
              inputLabel: 'Cancellation reason',
              inputAttributes: { maxlength: 2000 },
              inputValidator: (value) => (value.trim() ? undefined : 'Enter a reason'),
            }),
          })
        : { isConfirmed: true };
      if (!result.isConfirmed) return;
      if (!requiresConfirmation) await submitUpdate();
      window.dispatchEvent(new Event('order-status-changed'));
      onUpdated();
      showAlterToast({
        icon: 'success',
        title: payment ? 'Payment confirmed' : 'Order status updated',
      });
    } catch (error) {
      showAlterToast({
        icon: 'error',
        title: error.response?.data?.message || 'Order update failed',
      });
      if (error.response?.status === 409) onUpdated();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Paper
      elevation={elevation}
      sx={{ p: { xs: 1.75, sm: 2 }, borderRadius: 2, ...sx }}
    >
      <Stack spacing={1.5}>
        <Stack spacing={1}>
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            spacing={1}
          >
            <Typography variant="subtitle1" fontWeight={700}>
              Order status
            </Typography>
            <Chip
              size="small"
              label={formatStatus(order.status)}
              sx={{
                fontWeight: 700,
                bgcolor: '#EFF6FF',
                color: '#1D4ED8',
              }}
            />
          </Stack>
          <Divider />
          <Box sx={{ pt: 1.5 }}>
            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                alignItems: 'start',
                position: 'relative',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 17,
                  transform: 'translateY(-50%)',
                  left: '10%',
                  right: '10%',
                  height: '4px',
                  bgcolor: '#CBD5E1',
                },
                '&::after': {
                  content: '""',
                  position: 'absolute',
                  top: 17,
                  transform: 'translateY(-50%)',
                  left: '10%',
                  width: `${activeIndex * 20}%`,
                  maxWidth: '80%',
                  height: '4px',
                  bgcolor: '#0E7490',
                },
              }}
            >
              {PROGRESS_STEPS.map((step, index) => {
                const isComplete = index < activeIndex;
                const isCurrent = index === activeIndex;
                const isActive = isComplete || isCurrent;
                const timestamp = history.find((entry) => entry.status === step.status)?.at;
                const canInteract = index === actionIndex && available.length > 0 && !busy;
                return (
                  <Stack key={step.status} alignItems="center" spacing={0.55} sx={{ minWidth: 0, zIndex: 1 }}>
                    <ButtonBase
                      aria-label={canInteract ? `Choose next status from ${formatStatus(step.status)}` : formatStatus(step.status)}
                      aria-expanded={Boolean(canInteract && actionsOpen)}
                      disabled={!canInteract}
                      onClick={() => {
                        if (available.length === 1) update(available[0]);
                        else setActionsOpen((open) => !open);
                      }}
                      sx={{
                        width: 34,
                        height: 34,
                        borderRadius: '50%',
                        bgcolor: isActive ? '#0E7490' : '#E2E8F0',
                        color: isActive ? '#FFFFFF' : '#64748B',
                        border: '2px solid #FFFFFF',
                        boxShadow: isCurrent ? '0 0 0 2px #0E7490' : 'none',
                        '&.Mui-disabled': { color: isActive ? '#FFFFFF' : '#64748B', opacity: 1 },
                        '&:hover': canInteract ? { bgcolor: '#155E75', color: '#FFFFFF' } : undefined,
                      }}
                    >
                      {step.icon}
                    </ButtonBase>
                    <Typography
                      variant="caption"
                      textAlign="center"
                      fontWeight={isCurrent ? 700 : 600}
                      color={isActive ? '#0F172A' : '#64748B'}
                      sx={{ lineHeight: 1.2, overflowWrap: 'anywhere' }}
                    >
                      {formatStatus(step.status)}
                    </Typography>
                    <Typography variant="caption" color="text.secondary" sx={{ minHeight: '1em', lineHeight: 1.2 }}>
                      {formatStatusTime(timestamp)}
                    </Typography>
                  </Stack>
                );
              })}
            </Box>
            {available.length > 1 && (
              <Collapse in={actionsOpen} unmountOnExit>
                <Stack
                  spacing={0.5}
                  sx={{
                    mt: 1,
                    ml: `clamp(0%, ${actionIndex * 20}%, 76%)`,
                    width: 'fit-content',
                    maxWidth: '100%',
                    p: 0.75,
                    border: '1px solid #E2E8F0',
                    borderRadius: 1.5,
                    bgcolor: '#FFFFFF',
                    boxShadow: '0 4px 12px rgba(15, 23, 42, 0.08)',
                  }}
                >
                  {available.map((status) => {
                    const action = STATUS_ACTIONS[status] || {
                      label: formatStatus(status),
                      icon: <CheckCircleOutline />,
                    };
                    return (
                      <Button
                        key={status}
                        size="small"
                        variant="text"
                        color={status === 'CANCELED' ? 'error' : 'primary'}
                        startIcon={action.icon}
                        disabled={busy}
                        onClick={() => update(status)}
                        sx={{ justifyContent: 'flex-start', textTransform: 'none', whiteSpace: 'nowrap' }}
                      >
                        {action.label}
                      </Button>
                    );
                  })}
                </Stack>
              </Collapse>
            )}
          </Box>
        </Stack>

        {canConfirmCash && (
          <>
            <Divider />
            <Button
              size="small"
              variant="outlined"
              color="success"
              startIcon={
                busy ? <CircularProgress size={16} color="inherit" /> : <CheckCircleOutline />
              }
              disabled={busy}
              onClick={() => update('PAID')}
              sx={{ textTransform: 'none', alignSelf: 'flex-start' }}
            >
              Confirm cash received
            </Button>
          </>
        )}
      </Stack>
    </Paper>
  );
}

OrderShipping.propTypes = {
  order: PropTypes.object.isRequired,
  total: PropTypes.number.isRequired,
  onUpdated: PropTypes.func.isRequired,
  orderId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  allowedStatusTargets: PropTypes.arrayOf(PropTypes.string),
  confirmStatusUpdates: PropTypes.bool,
  elevation: PropTypes.number,
  sx: PropTypes.object,
};

export default OrderShipping;
