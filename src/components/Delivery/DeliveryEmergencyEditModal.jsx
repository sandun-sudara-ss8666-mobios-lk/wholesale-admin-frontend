import {useEffect, useState} from "react";
import {Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid} from "@mui/material";
import PropTypes from "prop-types";
import MTextField from "../MarketTextField/MTextField";
import InputPhoneNumber from "../MarketPhoneInput/InputPhoneNumber";

const DeliveryEmergencyEditModal = ({
  openModal,
  handleCloseModal,
  control,
  formData,
  setFormData,
  errors,
  
  deliveryEmergencyCon, // Pass the deliveryEmergencyCon as a prop
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);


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


  useEffect(() => {
    // Update the formData if the deliveryEmergencyCon prop changes
    if (deliveryEmergencyCon) {
      setFormData({
        ContactName: deliveryEmergencyCon.Name,
        Phone: deliveryEmergencyCon.Phone || "",
      });
    }
  }, [deliveryEmergencyCon, setFormData]);


  return (
    <Dialog open={openModal} onClose={handleCloseModal} fullWidth maxWidth="md"    
    sx={{
        width: { xs: '100%', sm: '617px' },
        maxWidth: '100%',
        margin: 'auto', // horizontally center the dialog
        justifyContent: 'center', // center horizontally
        alignItems: 'center', // center vertically
        
      }}>
      <DialogTitle gutterBottom>Update Emergency Contact</DialogTitle>
      <DialogContent>
        <Grid container item xs={12} spacing={2}  flex={'display'} flexDirection={'column'}>
          {/* Top Field: deliveryEmergencyCon Name */}
          <Grid item xs={12}>
            <MTextField
              control={control}
              name="ContactName"
              label={<> Contact Name<span style={{ color: 'red' }}>*</span> </>}
              value={formData.ContactName || ''}
              placeholder="Contact Name"
              rules={{ required: 'Contact Name is required' }}
              error={errors.ContactName}
              helperText={errors.ContactName?.message}
              onChange={(e) => setFormData((prev) => ({ ...prev, ContactName: e.target.value }))}
            />
          </Grid>
          {/* Right side: Image Alt Text */}
          <Grid item xs={12}>

            <InputPhoneNumber
              name="phone"
              label="Phone"
              defaultCountry="lk"
              onPhoneChange={handlePhoneChange}
              value={formData.Phone || ''}
              rules={{ required: 'Phone number is required' }}
              error={errors.Phone}
              helperText={errors.Phone?.message}
              onChange={(e) => setFormData((prev) => ({ ...prev, Phone: e.target.value }))}
            />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Box container mr={2} mb={2}>
        <Button variant="contained" color="primary" onClick={'onSave'} disabled={isSubmitting} >
                Update
                </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

DeliveryEmergencyEditModal.propTypes = {
  openModal: PropTypes.bool.isRequired,
  handleCloseModal: PropTypes.func.isRequired,
  control: PropTypes.object.isRequired,
  formData: PropTypes.object.isRequired,
  setFormData: PropTypes.func.isRequired,
  errors: PropTypes.object.isRequired,
  handleReset: PropTypes.func.isRequired,
  deliveryEmergencyCon: PropTypes.object.isRequired, // Ensure deliveryEmergencyCon prop is passed
};

export default DeliveryEmergencyEditModal;
