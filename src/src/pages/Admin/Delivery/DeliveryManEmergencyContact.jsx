import { Container, Box, Typography, Grid } from '@mui/material';
import { MarkUnreadChatAltOutlined } from '@mui/icons-material';
import DeliveryEmergencyFiller from '../../../components/Delivery/DeliveryEmergencyFiller';
import DeliveryEmergencyTable from '../../../components/Delivery/DeliveryEmergencyTable';

// Importing mock data from JSON file
import deliveryEmergencyCon from '../../../../mock-data/Delivery/deliveryEmergencyCon.json';
import { useState } from 'react';


function DeliveryManEmergencyContact() {

    const [formData, setFormData] = useState  ({
      contact_name: '',
      phone: '',
    });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handlePhoneChange = (phone, country) => {
    handleInputChange({ target: { name: 'phone', value: phone } });
    console.log("Phone:", phone, "Country:", country);
  };
  
  const handleSubmit = () => {
    console.log(formData);
  };

  const handleReset = () => {
    
    setFormData({
      contact_name: '',
      phone: '',
      country:'',
    });
  };


  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <MarkUnreadChatAltOutlined sx={{ fontSize: 30 }} />  {/* Icon for All Orders */}
        <Typography variant="h5" color="textPrimary">
          Emergency Contact
        </Typography>
      </Box>

      {/* Grid layout for Filter and Order List */}
      <Grid container spacing={2}>
        {/* Filter Order Component - Takes full width (100%) */}
        <Grid item xs={12}>
            <DeliveryEmergencyFiller formData={formData} handleInputChange={handleInputChange} handleReset={handleReset} handleSubmit={handleSubmit} handlePhoneChange={handlePhoneChange}/>
        </Grid>

        {/* Order List Component - Pass allorders as a prop */}
        <Grid item xs={12}>
          <DeliveryEmergencyTable deliveryEmergencyCon={deliveryEmergencyCon} />
        </Grid>
      </Grid>
    </Container>
  )
}

export default DeliveryManEmergencyContact