import {Box, CircularProgress, Container, Grid, Switch, Typography, useTheme} from '@mui/material';
import {useForm} from 'react-hook-form';
import MDropDown from "../../MarketDropDown/MDropDown";
import {useEffect, useState} from 'react';
import {useParams} from 'react-router-dom';
import PropTypes from 'prop-types';
import {useUserRole} from '../../../hooks/useUserData';
import {useOrderUserId} from '../../../hooks/useSpecialData';
import {apiPost} from '../../../api/apiManager';
import {confirmDialog, showAlterToast} from "../../../utils/swalHelper.js";


function OrderShipping({ initialValues }) {

  const { orderId } = useParams();
  const role = useUserRole();
  const userId = useOrderUserId();

  const [isLoadinguserId, setIsLoadinguserId] = useState(true);

  useEffect(() => {
    if (userId !== null) {
      setIsLoadinguserId(false);
    }
  }, [userId]);

  const theme = useTheme();
  const { control, handleSubmit, setValue } = useForm({
    defaultValues: {
      orderStatus: initialValues.orderStatus,
    },
  });

  const [paymentStatus, setPaymentStatus] = useState(initialValues.paymentStatus === 'PAID');
  const [selectedOrderStatus, setSelectedOrderStatus] = useState(initialValues.orderStatus);

  const next = {
    PENDING: ['CONFIRMED','CANCELED'], CONFIRMED: ['PROCESSING','CANCELED'],
    PROCESSING: ['DISPATCHED'], DISPATCHED: ['DELIVERED','FAILED_TO_DELIVER'],
    DELIVERED: ['RETURNED'], FAILED_TO_DELIVER: ['RETURNED'],
  };
  const available = (next[selectedOrderStatus] || []).filter(s => role === 'Vendor'
    ? ['CONFIRMED','CANCELED'].includes(s) : role === 'Admin' && s !== 'CONFIRMED');
  const orderStatusOptions = [selectedOrderStatus,...available].filter(Boolean).map(value=>({
    value,label:value === 'CANCELED' ? 'Cancelled' : value.charAt(0) + value.slice(1).toLowerCase().replaceAll('_',' '),
  }));

  useEffect(() => {
    setValue('orderStatus', initialValues.orderStatus);
    setPaymentStatus(initialValues.paymentStatus === 'PAID');
    setSelectedOrderStatus(initialValues.orderStatus);
  }, [initialValues, setValue]);

  const onSubmit = (data) => {
    console.log(data);
  };

  const handleChange = async (field, value) => {
    const result = await confirmDialog({
      title: 'Are you sure?',
      text: `Do you want to change the ${field}?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, change it!',
    })

    if (result.isConfirmed) {
      try {
        let path;
        if (field === 'Order Status') {
          path = '/order/status/update';
        } else if (field === 'Payment Status') {
          path = '/order/payment/status/update';
          value = value ? 'PAID' : 'UNPAID';
        }

        // Sample API call to update the field
        const note = value === 'CANCELED' ? window.prompt('Cancellation reason')?.trim() : undefined;
        if (value === 'CANCELED' && !note) return;
        await apiPost({
          path: path,
          requestBody: {
            order_id: orderId, // Replace with actual order ID
            vendor_id: userId, // Replace with actual vendor ID
            status: value, note,
          },
        });

        // Update the state only if the API call is successful
        if (field === 'Order Status') {
          setSelectedOrderStatus(value);
          setValue('orderStatus', value);
        } else if (field === 'Payment Status') {
          setPaymentStatus(value);
        }

        showAlterToast({
          icon: 'success',
          title: `The ${field} has been changed.`,
        }).then(() => {
          window.location.reload();
        });

      } catch (error) {
        showAlterToast({
          icon: 'error',
          title: `Failed to change the ${field}.`,
        })
        if (field === 'Order Status') {
          setSelectedOrderStatus(initialValues.orderStatus);
          setValue('orderStatus', initialValues.orderStatus);
        }
        console.log(error);
      }
    }
  };

  if (isLoadinguserId) {
    return (
      <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '200px' }}>
          <CircularProgress />
        </Box>
      </Container>
    );
  }

  return (
    <Box
      sx={{
        backgroundColor: theme.palette.background.paper,
        boxShadow: 1,
        borderRadius: 2,
        padding: 2,
        width: '100%',
      }}
    >
      <Typography
        variant="h6"
        color={theme.palette.text.primary}
        sx={{ marginBottom: 2 }}
      >
        Order Status
      </Typography>

      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2}>
          {/* Order Status Dropdown */}
          <Grid item xs={12}>
            <MDropDown
              control={control}
              label="Change order status"
              name="orderStatus"
              options={orderStatusOptions}
              placeholder="Change order status"
              fullWidth
              value={selectedOrderStatus}
              onChange={(value) => handleChange('Order Status', value)}
            />
          </Grid>

          {/* Payment Status Toggle */}
          <Grid item xs={12}>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Typography variant="body1" sx={{ color: theme.palette.text.primary }}>
                Payment status
              </Typography>
              <Box display="flex" alignItems="center">
                <Typography
                  variant="caption"
                  sx={{ color: theme.palette.primary.main, marginRight: 1 }}
                >
                  {paymentStatus ? 'Paid' : 'Unpaid'}
                </Typography>
                <Switch
                  color="primary"
                  checked={paymentStatus}
                  onChange={(e) => handleChange('Payment Status', e.target.checked)}
                />
              </Box>
            </Box>
          </Grid>
        </Grid>
      </form>
    </Box>
  );
}

OrderShipping.propTypes = {
  initialValues: PropTypes.shape({
    orderStatus: PropTypes.string.isRequired,
    paymentStatus: PropTypes.string.isRequired,
  }).isRequired,
};

export default OrderShipping;
