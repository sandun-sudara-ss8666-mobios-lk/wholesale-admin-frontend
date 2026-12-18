import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import {
  Box,
  Button,
  Chip,
  CircularProgress,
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
  StorefrontOutlined,
} from '@mui/icons-material';
import PropTypes from 'prop-types';
import { apiPost } from '../../../api/apiManager';
import { availableStatuses, formatStatus } from '../../../config/orderStatuses';
import { confirmDialog, showAlterToast } from '../../../utils/swalHelper';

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

function OrderShipping({
  order,
  total,
  onUpdated,
  orderId: propOrderId,
  elevation = 1,
  sx,
}) {
  const { orderId: paramOrderId } = useParams();
  const resolvedOrderId = propOrderId ?? paramOrderId;
  const user = useSelector((state) => state.auth.userData);
  const [busy, setBusy] = useState(false);
  const available = availableStatuses(order.status, user);
  const canConfirmCash =
    user?.role === 'admin' &&
    user.roleType === 'admin' &&
    order.status === 'HAND_OVER' &&
    order.paymentStatus !== 'PAID' &&
    order.paymentMethod === 'CASH';

  async function update(status) {
    const payment = status === 'PAID';
    const cancel = status === 'CANCELED';
    setBusy(true);
    try {
      const result = await confirmDialog({
        title: payment ? 'Confirm cash received?' : `Change status to ${formatStatus(status)}?`,
        text: payment
          ? `Confirm you received the full ${order.currency} ${total.toLocaleString()} for order ${order.id}. This records the COD amount and marks the order paid.`
          : `Order ${order.id}`,
        showCancelButton: true,
        confirmButtonText: payment ? 'Confirm and mark paid' : 'Update status',
        ...(cancel && {
          input: 'textarea',
          inputLabel: 'Cancellation reason',
          inputAttributes: { maxlength: 2000 },
          inputValidator: (value) => (value.trim() ? undefined : 'Enter a reason'),
        }),
      });
      if (!result.isConfirmed) return;
      await apiPost({
        path: payment ? '/order/payment/status/update' : '/order/status/update',
        requestBody: {
          order_id: Number(resolvedOrderId),
          status,
          note: cancel ? result.value.trim() : undefined,
        },
      });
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

  const paymentIsPaid = order.paymentStatus === 'PAID';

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
          <Stack
            direction="row"
            justifyContent="space-between"
            alignItems="center"
            spacing={1}
          >
            <Typography variant="body2" color="text.secondary">
              Payment
            </Typography>
            <Chip
              size="small"
              label={formatStatus(order.paymentStatus)}
              color={paymentIsPaid ? 'success' : 'warning'}
              variant={paymentIsPaid ? 'filled' : 'outlined'}
              sx={{ fontWeight: 600 }}
            />
          </Stack>
        </Stack>

        {(available.length > 0 || canConfirmCash) && (
          <>
            <Divider />
            <Box>
              <Typography
                variant="caption"
                color="text.secondary"
                fontWeight={600}
                display="block"
                sx={{ mb: 0.75 }}
              >
                Next action
              </Typography>
              <Box
                sx={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
                  gap: 1,
                }}
              >
                {available.map((status, index) => {
                  const action = STATUS_ACTIONS[status] || {
                    label: `Mark as ${formatStatus(status).toLowerCase()}`,
                    icon: <CheckCircleOutline />,
                  };
                  const isCancel = status === 'CANCELED';
                  return (
                    <Button
                      key={status}
                      size="small"
                      variant={isCancel ? 'outlined' : index === 0 ? 'contained' : 'outlined'}
                      color={isCancel ? 'error' : 'primary'}
                      startIcon={
                        busy ? <CircularProgress size={16} color="inherit" /> : action.icon
                      }
                      disabled={busy}
                      onClick={() => update(status)}
                      sx={{
                        width: '100%',
                        minWidth: 0,
                        minHeight: 44,
                        px: 1,
                        justifyContent: 'flex-start',
                        textAlign: 'left',
                        textTransform: 'none',
                        fontWeight: 600,
                        lineHeight: 1.2,
                        whiteSpace: 'normal',
                        '& .MuiButton-startIcon': { mr: 0.75, ml: 0 },
                      }}
                    >
                      {action.label}
                    </Button>
                  );
                })}
                {canConfirmCash && (
                  <Button
                    size="small"
                    variant={available.length ? 'outlined' : 'contained'}
                    color="success"
                    startIcon={
                      busy ? (
                        <CircularProgress size={16} color="inherit" />
                      ) : (
                        <CheckCircleOutline />
                      )
                    }
                    disabled={busy}
                    onClick={() => update('PAID')}
                    sx={{
                      width: '100%',
                      minWidth: 0,
                      minHeight: 44,
                      px: 1,
                      justifyContent: 'flex-start',
                      textAlign: 'left',
                      textTransform: 'none',
                      fontWeight: 600,
                      lineHeight: 1.2,
                      whiteSpace: 'normal',
                      '& .MuiButton-startIcon': { mr: 0.75, ml: 0 },
                    }}
                  >
                    Confirm cash received
                  </Button>
                )}
              </Box>
            </Box>
          </>
        )}

        {available.length === 0 && !canConfirmCash && (
          <Typography variant="body2" color="text.secondary">
            No further actions are available for this order.
          </Typography>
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
  elevation: PropTypes.number,
  sx: PropTypes.object,
};

export default OrderShipping;
