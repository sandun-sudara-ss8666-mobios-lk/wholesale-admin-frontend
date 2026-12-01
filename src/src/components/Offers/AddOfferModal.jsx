import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  CircularProgress,
  Grid,
  IconButton,
  Modal,
  Switch,
  Typography,
  FormControlLabel,
} from '@mui/material';
import { Close as CloseIcon } from '@mui/icons-material';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import PropTypes from 'prop-types';
import { showAlterToast } from '../../utils/swalHelper.js';
import MDropDown from '../MarketDropDown/MDropDown';
import MTextField from '../MarketTextField/MTextField';
import MDateField from '../MarketDateField/MDateField';
import { apiPost, apiPut } from '../../api/apiManager';

const schema = yup.object().shape({
  title: yup.string().required('Title is required'),
  description: yup.string().required('Description is required'),
  discount_type: yup.string().required('Discount type is required'),
  discount_value: yup
    .number()
    .typeError('Discount value must be a number')
    .positive('Must be a positive number')
    .required('Discount value is required'),
  priority: yup
    .number()
    .typeError('Priority must be a number')
    .integer('Priority must be a whole number')
    .min(0, 'Priority must be 0 or higher')
    .required('Priority is required'),
  slice_label: yup.string().required('Slice label is required'),
  win_weight: yup
    .number()
    .typeError('Win weight must be a number')
    .positive('Must be a positive number')
    .required('Win weight is required'),
  min_order_amount: yup
    .number()
    .typeError('Min order amount must be a number')
    .min(0, 'Must be 0 or more')
    .required('Min order amount is required'),
});

const DISCOUNT_TYPE_OPTIONS = [
  { value: 'PERCENT', label: 'Percent (%)' },
  { value: 'FLAT', label: 'Flat Amount' },
];

const modalStyle = {
  position: 'absolute',
  top: '50%',
  left: '50%',
  transform: 'translate(-50%, -50%)',
  width: { xs: '95%', sm: '90%', md: 700 },
  maxHeight: '90vh',
  overflowY: 'auto',
  bgcolor: 'background.paper',
  borderRadius: 2,
  boxShadow: 24,
  p: 3,
};

function AddOfferModal({ open, onClose, onAdd, onUpdate, editingOffer }) {
  const {
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors },
  } = useForm({
    defaultValues: {
      title: '',
      description: '',
      discount_type: '',
      discount_value: '',
      priority: '',
      slice_label: '',
      win_weight: '',
      min_order_amount: '',
    },
    resolver: yupResolver(schema),
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isActive, setIsActive] = useState(true);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [dateError, setDateError] = useState('');

  // Pre-fill form when editing
  useEffect(() => {
    if (editingOffer) {
      setValue('title', editingOffer.title || '');
      setValue('description', editingOffer.description || '');
      setValue('discount_type', editingOffer.discount_type || '');
      setValue('discount_value', editingOffer.discount_value ?? '');
      setValue('priority', editingOffer.priority ?? '');
      setValue('slice_label', editingOffer.slice_label || '');
      setValue('win_weight', editingOffer.win_weight ?? '');
      setValue('min_order_amount', editingOffer.min_order_amount ?? '');
      setIsActive(editingOffer.is_active ?? true);
      setStartDate(editingOffer.start_date ? editingOffer.start_date.split('T')[0] : '');
      setEndDate(editingOffer.end_date ? editingOffer.end_date.split('T')[0] : '');
    } else {
      reset();
      setIsActive(true);
      setStartDate('');
      setEndDate('');
      setDateError('');
    }
  }, [editingOffer, setValue, reset, open]);

  const validateDates = () => {
    if (!startDate) {
      setDateError('Start date is required');
      return false;
    }
    if (!endDate) {
      setDateError('End date is required');
      return false;
    }
    if (new Date(endDate) <= new Date(startDate)) {
      setDateError('End date must be after start date');
      return false;
    }
    setDateError('');
    return true;
  };

  const onSubmit = async (data) => {
    if (!validateDates()) return;

    setIsSubmitting(true);
    try {
      const requestBody = {
        title: data.title,
        description: data.description,
        discount_type: data.discount_type,
        discount_value: Number(data.discount_value),
        priority: Number(data.priority),
        slice_label: data.slice_label,
        win_weight: Number(data.win_weight),
        min_order_amount: Number(data.min_order_amount),
        start_date: new Date(startDate).toISOString(),
        end_date: new Date(endDate + 'T23:59:59.000Z').toISOString(),
        is_active: isActive,
      };

      if (editingOffer) {
        // UPDATE existing offer
        const response = await apiPut({
          path: `/offer/${editingOffer.id}`,
          requestBody,
        });
        if (response?.data?.status === 200 || response?.data?.status === 201) {
          showAlterToast({ icon: 'success', title: 'Offer updated successfully!' });
          onUpdate({ ...editingOffer, ...requestBody });
          onClose();
        } else {
          showAlterToast({ icon: 'error', title: response?.data?.message || 'Failed to update offer.' });
        }
      } else {
        // CREATE new offer
        const response = await apiPost({
          path: '/offer/create',
          requestBody,
        });
        if (response?.data?.status === 200 || response?.data?.status === 201) {
          showAlterToast({ icon: 'success', title: 'Offer created successfully!' });
          onAdd(response.data.data);
          onClose();
        } else {
          showAlterToast({ icon: 'error', title: response?.data?.message || 'Failed to create offer.' });
        }
      }
    } catch (error) {
      console.error('Error saving offer:', error);
      showAlterToast({ icon: 'error', title: 'An error occurred. Please try again.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
    }
  };

  return (
    <Modal open={open} onClose={handleClose}>
      <Box sx={modalStyle}>
        {/* Modal Header */}
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" fontWeight={600}>
            {editingOffer ? 'Edit Offer' : 'Add New Offer'}
          </Typography>
          <IconButton onClick={handleClose} disabled={isSubmitting} sx={{ '&:focus': { outline: 'none' } }}>
            <CloseIcon />
          </IconButton>
        </Box>

        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <Grid container spacing={2}>
            {/* Title */}
            <Grid item xs={12}>
              <MTextField
                name="title"
                control={control}
                label="Title"
                required
                placeholder="e.g. Ladies Week 40% OFF"
              />
              {errors.title && (
                <Typography variant="caption" color="error">{errors.title.message}</Typography>
              )}
            </Grid>

            {/* Description */}
            <Grid item xs={12}>
              <MTextField
                name="description"
                control={control}
                label="Description"
                required
                placeholder="e.g. Unlock exclusive discount on ladies products"
                multiline
                rows={3}
              />
              {errors.description && (
                <Typography variant="caption" color="error">{errors.description.message}</Typography>
              )}
            </Grid>

            {/* Discount Type */}
            <Grid item xs={12} sm={6}>
              <MDropDown
                name="discount_type"
                control={control}
                label="Discount Type"
                options={DISCOUNT_TYPE_OPTIONS}
                placeholder="Select discount type"
                fullWidth
                required
              />
              {errors.discount_type && (
                <Typography variant="caption" color="error">{errors.discount_type.message}</Typography>
              )}
            </Grid>

            {/* Discount Value */}
            <Grid item xs={12} sm={6}>
              <MTextField
                name="discount_value"
                control={control}
                label="Discount Value"
                required
                placeholder="e.g. 40"
              />
              {errors.discount_value && (
                <Typography variant="caption" color="error">{errors.discount_value.message}</Typography>
              )}
            </Grid>

            {/* Slice Label */}
            <Grid item xs={12} sm={6}>
              <MTextField
                name="slice_label"
                control={control}
                label="Slice Label"
                required
                placeholder="e.g. 40% OFF"
              />
              {errors.slice_label && (
                <Typography variant="caption" color="error">{errors.slice_label.message}</Typography>
              )}
            </Grid>

            {/* Priority */}
            <Grid item xs={12} sm={6}>
              <MTextField
                name="priority"
                control={control}
                label="Priority"
                required
                placeholder="e.g. 10 (higher = higher priority)"
              />
              {errors.priority && (
                <Typography variant="caption" color="error">{errors.priority.message}</Typography>
              )}
            </Grid>

            {/* Win Weight */}
            <Grid item xs={12} sm={6}>
              <MTextField
                name="win_weight"
                control={control}
                label="Win Weight"
                required
                placeholder="e.g. 1"
              />
              {errors.win_weight && (
                <Typography variant="caption" color="error">{errors.win_weight.message}</Typography>
              )}
            </Grid>

            {/* Min Order Amount */}
            <Grid item xs={12} sm={6}>
              <MTextField
                name="min_order_amount"
                control={control}
                label="Min Order Amount"
                required
                placeholder="e.g. 1000"
              />
              {errors.min_order_amount && (
                <Typography variant="caption" color="error">{errors.min_order_amount.message}</Typography>
              )}
            </Grid>

            {/* Start Date */}
            <Grid item xs={12} sm={6}>
              <MDateField
                name="start_date"
                label="Start Date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                disableMax
              />
            </Grid>

            {/* End Date */}
            <Grid item xs={12} sm={6}>
              <MDateField
                name="end_date"
                label="End Date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                disableMax
              />
            </Grid>

            {/* Date error */}
            {dateError && (
              <Grid item xs={12}>
                <Typography variant="caption" color="error">{dateError}</Typography>
              </Grid>
            )}

            {/* Is Active Toggle */}
            <Grid item xs={12}>
              <FormControlLabel
                control={
                  <Switch
                    checked={isActive}
                    onChange={(e) => setIsActive(e.target.checked)}
                    color="primary"
                  />
                }
                label={
                  <Typography variant="body2">
                    {isActive ? 'Active' : 'Inactive'}
                  </Typography>
                }
              />
            </Grid>

            {/* Action Buttons */}
            <Grid item xs={12}>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 1, mt: 1 }}>
                <Button
                  variant="outlined"
                  onClick={handleClose}
                  disabled={isSubmitting}
                  sx={{ height: '36px', fontWeight: 600 }}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  variant="contained"
                  disabled={isSubmitting}
                  sx={{ height: '36px', fontWeight: 600, minWidth: 100 }}
                >
                  {isSubmitting ? (
                    <CircularProgress size={20} color="inherit" />
                  ) : editingOffer ? (
                    'Update'
                  ) : (
                    'Create'
                  )}
                </Button>
              </Box>
            </Grid>
          </Grid>
        </form>
      </Box>
    </Modal>
  );
}

AddOfferModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  onUpdate: PropTypes.func.isRequired,
  editingOffer: PropTypes.object,
};

export default AddOfferModal;
