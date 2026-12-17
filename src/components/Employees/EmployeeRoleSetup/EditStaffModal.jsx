import { useEffect} from 'react';
import {
  Box,
  useTheme,
  Grid,
  Button,
  FormControlLabel,
  Checkbox,
  Typography,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogActions
} from '@mui/material';
import { useForm, Controller } from 'react-hook-form';
import MTextField from '../../../components/MarketTextField/MTextField';
import MDropDown from '../../../components/MarketDropDown/MDropDown';
import InputPhoneNumber from '../../MarketPhoneInput/InputPhoneNumber';
import { yupResolver } from '@hookform/resolvers/yup';
import updateStaffSchema from '../../../schema/Employees/updateStaffSchema';
import PropTypes from 'prop-types';
import { isValidEmail } from '../../../utils/validationHelper.js';
import { showAlterToast } from '../../../utils/swalHelper.js';

function EditStaffModal({ open, onClose, onSubmit, initialData ,userLevels }) {
  const { control, handleSubmit, reset, setValue } = useForm({
    resolver: yupResolver(updateStaffSchema),
    defaultValues: {
      fullName: '',
      userEmail: '',
      userLevel: '',
      mobileNumber: '',
      userPriority: {
        Dashboard: false,
        'Order Management': false,
        'Product Management': false,
        // 'Quotation Management': false,
        'Promotion Management': false,
        'Help & Support': false,
        'Reports & Analysis': false,
        'User Management': false,
        'System Settings': false,
      },
      ...initialData,
    },
  });

  useEffect(() => {
    if (initialData) {
      reset(initialData);
    }
  }, [initialData, reset]);

  const theme = useTheme();

  const userPriorities = [
    'Dashboard',
    'Order Management',
    'Product Management',
    // 'Quotation Management',
    'Promotion Management',
    'Help & Support',
    'Reports & Analysis',
    'User Management',
    'System Settings',
  ];

  const handleFormSubmit = async (data) => {
    if (!isValidEmail(data.userEmail)) {
      showAlterToast({
        icon: 'error',
        title: 'Invalid Email',
        text: 'Please enter a valid email address',
      });
      return;
    }

    const success = await onSubmit(data);
    if (success) {
      reset();
      onClose();
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Edit Staff</DialogTitle>
      <DialogContent>
        <Box
          sx={{
            backgroundColor: theme.palette.background.paper,
            boxShadow: 1,
            borderRadius: 2,
            padding: { xs: 1.5, sm: 2 },
            display: 'flex',
            flexDirection: 'column',
            height: '100%',
          }}
        >
          <form onSubmit={handleSubmit(handleFormSubmit)}>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <MTextField
                  name="fullName"
                  control={control}
                  label="Full Name"
                  required
                  placeholder="Enter full name"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <MDropDown
                  name="userLevel"
                  control={control}
                  label="User Level"
                  options={userLevels}
                  required
                  fullWidth
                  placeholder="Select user level"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <MTextField
                  name="userEmail"
                  control={control}
                  label="User Email"
                  required
                  placeholder="Enter email"
                />
              </Grid>
              <Grid item xs={12} md={6}>
                <Controller
                  name="mobileNumber"
                  control={control}
                  render={({ field }) => (
                    <InputPhoneNumber
                      {...field}
                      label="Mobile Number"
                      required
                      onPhoneChange={(value) => setValue('mobileNumber', value)}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12}>
                <Typography variant="subtitle2" fontWeight={400} color="#000" sx={{ fontSize: '0.875rem' }}>
                  User Priority
                </Typography>
                <Grid container spacing={1}>
                  {userPriorities.map((priority, index) => (
                    <Grid item xs={12} sm={6} md={3} key={index}>
                      <Controller
                        name={`userPriority.${priority}`}
                        control={control}
                        defaultValue={false}
                        render={({ field }) => (
                          <FormControlLabel
                            control={<Checkbox {...field} checked={field.value} />}
                            label={priority}
                          />
                        )}
                      />
                    </Grid>
                  ))}
                </Grid>
              </Grid>
            </Grid>
          </form>
        </Box>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} color="primary">
          Cancel
        </Button>
        <Button onClick={handleSubmit(handleFormSubmit)} color="primary">
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}

EditStaffModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onSubmit: PropTypes.func.isRequired,
  initialData: PropTypes.object.isRequired,
  userLevels : PropTypes.array.isRequired,
};

export default EditStaffModal;
