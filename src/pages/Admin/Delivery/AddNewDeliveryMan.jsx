import {Box, Container, Grid, Typography} from '@mui/material';
import LocalShippingOutlinedIcon from '@mui/icons-material/LocalShippingOutlined';
import GenaralInformation from '../../../components/Delivery/AddNewDeliveryMan/GenaralInformation';
import AccountInformation from '../../../components/Delivery/AddNewDeliveryMan/AccountInformation';
import {useState} from 'react';
import {apiPost} from '../../../api/apiManager';
import {showAlterToast} from "../../../utils/swalHelper.js";

function AddNewDeliveryMan() {
  const [formData, setFormData] = useState({
    f_name: '',
    l_name: '',
    email: '',
    phone: '',
    identity_type:'',
    identity_number:'',
    address:'',
    password: '',
    confirmPassword: '',
    shop_image: 'image',
    image: 'image',
  });


  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async () => {
    // Validate password and confirmPassword
    
    if (formData.password !== formData.confirmPassword) {
      showAlterToast({
        icon: 'error',
        text: 'Password and Confirm Password do not match!',
      });
      return;
    }

    const {
      confirmPassword,
      ...apiBody
    } = formData;

    try {
      const response = await apiPost({
        path: '/',
        requestBody: apiBody,
      });
      console.log('Delivery Man registered successfully:', response.data);
      showAlterToast({
        icon: 'success',
        title: 'Delivery Man registered successfully',
      });
    } catch (error) {
      console.error('Error registering Delivery Man:', error);
      showAlterToast({
        icon: 'error',
        title: 'Error registering Delivery Man',
      });
    }
  };

  const handleReset = () => {
    
    setFormData({
      f_name: '',
      l_name: '',
      email: '',
      phone: '',
      identity_type:'',
      identity_number:'',
      address:'',
      password: '',
      confirmPassword: '',
      shop_image: 'image',
      image: 'image',
    });
  };

  return (
    <Container
      sx={{
        minWidth: '100%',
        minHeight: '100%',
        paddingY: 2,
        paddingX: { xs: 2 },
      }}
    >
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <LocalShippingOutlinedIcon style={{ width: 24 }} />
        <Typography variant="h5" color="textPrimary">
          Add New Delivery Man
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12}>
          <GenaralInformation formData={formData} handleInputChange={handleInputChange} />
        </Grid>

        <Grid item xs={12}>
          <AccountInformation formData={formData} handleInputChange={handleInputChange} handleSubmit={handleSubmit} handleReset={handleReset}
           />
        </Grid>
      </Grid>
    </Container>
  );
}

export default AddNewDeliveryMan;