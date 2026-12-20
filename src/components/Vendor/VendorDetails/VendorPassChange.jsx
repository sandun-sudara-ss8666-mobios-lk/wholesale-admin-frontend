import {useForm} from 'react-hook-form';
import PropTypes from 'prop-types';
import LockIcon from '@mui/icons-material/Lock';
import MPasswordField from '../../MarketPasswordField/MPasswordField';
import {apiPost} from '../../../api/apiManager';
import {Box, Button, CircularProgress, FormControl, Typography, useTheme,} from "@mui/material";
import {alpha} from '@mui/material/styles';
import {useState} from 'react';
import {confirmDialog, showAlterToast} from "../../../utils/swalHelper.js";

const VendorPassChange = ({ vendorInfo }) => {
  const { control, handleSubmit, getValues } = useForm();
  const theme = useTheme();
  const [loading, setLoading] = useState(false);

  // Updated submission handler with Swal confirmation
  const onSubmit = async (data) => {
    const newPassword = getValues('newpassword');
    const confirmPassword = getValues('confirmpassword');

    if (newPassword !== confirmPassword) {
      showAlterToast({
        icon: 'error',
        title: 'Passwords do not match.',
      });
      return;
    }

    confirmDialog({
      title: 'Are you sure?',
      text: 'Do you want to update the vendor Password?',
      confirmButtonText: 'Yes, update it!',
      cancelButtonText: 'No, cancel!',
    }).then(async (result) => {
      if (result.isConfirmed) {
        setLoading(true); // Start loading
        try {
          const response = await apiPost({
            path: '/vendor/update-password-by-admin', // Updated API endpoint
            requestBody: {
              new_password: data.newpassword,
              id: vendorInfo.id,
            },
          });

          if (response?.data?.status === 200 || response?.data?.status === 201) {
            showAlterToast({
              icon: 'success',
              title: 'Vendor Password updated successfully!',
            });
            console.log('Update successful:', response);
          } else {
            showAlterToast({
              icon: 'error',
              title: 'Failed to update vendor Password.',
            });
          }
        } catch (error) {
          const errorMsg =
            error.response?.data?.message ||
            error.message ||
            'There was an error updating vendor Password.';
          showAlterToast({
            icon: 'error',
            title: errorMsg,
          });
          console.error('Error updating vendor Password:', error);
        } finally {
          setLoading(false); // Stop loading
        }
      }
    });
  };

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3 },
        borderRadius: "8px",
        backgroundColor: "#ffffff",
        width: "100%",
        minWidth: 0,
        boxSizing: "border-box",
      }}
    >
      <Box display="flex" justifyContent="flex-start" alignItems="center" mb={2}>
        <LockIcon sx={{ mr: 2 }} />
        <Typography variant="h6" fontWeight="bold" color="textPrimary">
          Change Password For this Vendor
        </Typography>
      </Box>
      <Typography
        mb={2}
        sx={{
          bgcolor: alpha(theme.palette.error.main, 0.15),
          color: alpha(theme.palette.error.main, 1),
          padding: { xs: 1.5, sm: 2 },
          borderRadius: 1,
          fontSize: theme.typography.body2.fontSize,
          fontWeight: 600
        }}
      >
        NOTICE ! : Changing the vendor password will change the password for all the vendors using this account.
      </Typography>
      <form onSubmit={handleSubmit(onSubmit)}>
        <FormControl fullWidth>
          <Box display="flex" flexDirection="column" gap={2}>
            <MPasswordField
              label="New Password"
              name="newpassword"
              placeholder="Enter New Password"
              control={control}
              variant="outlined"
              required
              size="small"
            />
            <MPasswordField
              label="Confirm Password"
              name="confirmpassword"
              placeholder="Confirm New Password"
              control={control}
              variant="outlined"
              required
              size="small"
            />
          </Box>
        </FormControl>
        <Box display="flex" justifyContent="flex-end" alignItems="center" mt={2}>
          <Button
            variant="contained"
            type='submit'
            color="primary"
            disabled={loading}
            sx={{ width: { xs: '100%', sm: '30%' }, position: 'relative', minHeight: 36 }}
          >
            {loading ? (
              <CircularProgress size={24} sx={{ position: 'absolute' }} />
            ) : (
              'UPDATE'
            )}
          </Button>
        </Box>
      </form>
    </Box>
  );
};

VendorPassChange.propTypes = {
  vendorInfo: PropTypes.shape({
    id: PropTypes.string.isRequired,
  }).isRequired,
};

export default VendorPassChange;
