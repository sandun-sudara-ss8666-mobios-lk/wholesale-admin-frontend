import {useForm} from 'react-hook-form';
import PropTypes from 'prop-types';
import EmailIcon from '@mui/icons-material/Email';
import {yupResolver} from '@hookform/resolvers/yup';
import {apiPost} from '../../../api/apiManager';
import {VendorEmailChangeSchema} from '../../../schema/Vendor/VendorEmailChangeSchema';
import {Box, Button, FormControl, Typography, useTheme,} from "@mui/material";
import {alpha} from '@mui/material/styles';
import MTextField from '../../MarketTextField/MTextField';
import {confirmDialog, showAlterToast} from "../../../utils/swalHelper.js";

const VendorEmailChange = ({vendorInfo}) => {

 // Set defaultValues from vendorInfo
 const { control,handleSubmit } = useForm({
  resolver: yupResolver(VendorEmailChangeSchema),
  defaultValues: {
    email: vendorInfo?.email || '',  // Set email from vendorInfo
    phone: vendorInfo?.phone || '',    // Set phone from vendorInfo
  }
});
    const theme = useTheme();

 // Updated submission handler with Swal confirmation
 
 const onSubmit = async (data) => {
     confirmDialog({
    title: 'Are you sure?',
    text: 'Do you want to update the vendor details?',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, update it!',
    cancelButtonText: 'No, cancel!',
  }).then(async (result) => {
    if (result.isConfirmed) {
      try {
        const response = await apiPost({
          path: '/vendor/update-basic-details',
          requestBody: {
            email: data.email,
            phone: data.phone,
            f_name: vendorInfo.f_name,
            l_name: vendorInfo.l_name,
            id: vendorInfo.id,
            image: vendorInfo.image,
          },
        });

        if (response?.data?.status === 200 || response?.data?.status === 201) {
            showAlterToast({
            icon: 'success',
            title: 'Vendor details updated successfully!',
          });
          console.log('Update successful:', response);
        } else {
            showAlterToast({
            icon: 'error',
            title: 'Failed to update vendor details.',
          });
        }
      } catch (error) {
          showAlterToast({
          icon: 'error',
          title: 'There was an error updating vendor details.',
        });
        console.error('Error updating vendor details:', error);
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
      <EmailIcon sx={{ mr:2 }}/>
        <Typography  variant="h6" fontWeight="bold" color="textPrimary">
          Change Email & Phone Number For this Vendor
        </Typography>
      </Box>
      <Typography mb={2}
        sx={{ 
            bgcolor: alpha(theme.palette.error.main, .15),
            color: alpha(theme.palette.error.main, 1),
            padding: { xs: 1.5, sm: 2 },
            borderRadius: 1,
            fontSize: theme.typography.body2.fontSize,
            fontWeight: 600
        }}
      >
        NOTICE ! : Changing this vendor email will change the email that is used to login to this account.
      </Typography>
      <form onSubmit={handleSubmit(onSubmit)}>
      <FormControl fullWidth>
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <MTextField
          label="Email Address"
          name="email"
          type="email"
          placeholder="Enter Email Address"
          control={control}
          variant="outlined"
          required
          size="small"
        />
        </Box>
        <Box display="flex" justifyContent="space-between" alignItems="center" >
        <MTextField
          label="Phone Number"
          name="phone"
          type="text"
          placeholder="Enter Phone Number"
          control={control}
          variant="outlined"
          required
          size="small"
          
        />
        </Box>
      </FormControl>
      <Box display="flex" justifyContent="flex-end" alignItems="center">
        <Button
        variant="contained"
        type="submit"
        color="primary"
        sx={{ mt: 3, width: { xs: '100%', sm: '30%' } }}
      >
        UPDATE
      </Button>
      </Box>
      </form>
    </Box>
  );
};

VendorEmailChange.propTypes = {
  vendorInfo: PropTypes.shape({
    id: PropTypes.string.isRequired,
    f_name: PropTypes.string,
    l_name: PropTypes.string,
    image: PropTypes.string,
    email: PropTypes.string,
    phone: PropTypes.string,
  }).isRequired,
};

export default VendorEmailChange;