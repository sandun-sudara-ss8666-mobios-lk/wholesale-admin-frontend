import { useState } from 'react';
import { useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import { Button, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import PropTypes from 'prop-types';
import { apiPost } from '../../../api/apiManager';
import { availableStatuses, formatStatus } from '../../../config/orderStatuses';
import { confirmDialog, showAlterToast } from '../../../utils/swalHelper';

function OrderShipping({ order, total, onUpdated, orderId: propOrderId, elevation = 1, sx }) {
  const { orderId: paramOrderId } = useParams();
  const resolvedOrderId = propOrderId ?? paramOrderId;
  const user = useSelector(state => state.auth.userData);
  const [busy, setBusy] = useState(false);
  const available = availableStatuses(order.status, user);
  const canConfirmCash = user?.role === 'admin' && user.roleType === 'admin'
    && order.status === 'HAND_OVER' && order.paymentStatus !== 'PAID'
    && order.paymentMethod === 'CASH';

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
          inputValidator: value => value.trim() ? undefined : 'Enter a reason',
        }),
      });
      if (!result.isConfirmed) return;
      await apiPost({
        path: payment ? '/order/payment/status/update' : '/order/status/update',
        requestBody: { order_id: Number(resolvedOrderId), status, note: cancel ? result.value.trim() : undefined },
      });
      window.dispatchEvent(new Event('order-status-changed'));
      onUpdated();
      showAlterToast({ icon: 'success', title: payment ? 'Payment confirmed' : 'Order status updated' });
    } catch (error) {
      showAlterToast({ icon: 'error', title: error.response?.data?.message || 'Order update failed' });
      if (error.response?.status === 409) onUpdated();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Paper elevation={elevation} sx={{ p: 2, borderRadius: 2, ...sx }}>
      <Stack spacing={2}>
        <Typography variant="h6">Order Status</Typography>
        <TextField select size="small" label="Order status" value={order.status}
          disabled={busy || !available.length} onChange={event => update(event.target.value)}>
          <MenuItem value={order.status} disabled>{formatStatus(order.status)}</MenuItem>
          {available.map(status => <MenuItem key={status} value={status}>{formatStatus(status)}</MenuItem>)}
        </TextField>
        <Stack direction="row" justifyContent="space-between">
          <Typography>Payment status</Typography>
          <Typography fontWeight={600}>{formatStatus(order.paymentStatus)}</Typography>
        </Stack>
        {canConfirmCash && (
          <Button variant="contained" disabled={busy} onClick={() => update('PAID')}>
            Confirm cash received
          </Button>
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
