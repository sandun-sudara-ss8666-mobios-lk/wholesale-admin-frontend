import {useEffect, useState} from "react";
import {Box, Button, Dialog, DialogActions, DialogContent, DialogTitle, Grid} from "@mui/material";
import PropTypes from "prop-types";
import MTextField from "../MarketTextField/MTextField";
import InputPhoneNumber from "../MarketPhoneInput/InputPhoneNumber";
import MDropDown from '../../components/MarketDropDown/MDropDown';

const AddNewCustomerModal = ({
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

    // Options for the Some Dropdown
    const someDropdownOptions = [
      { value: 'option1', label: 'Option 1' },
      { value: 'option2', label: 'Option 2' },
      { value: 'option3', label: 'Option 3' },
      { value: 'option4', label: 'Option 4' }
    ];


  return (
    <Dialog open={openModal} onClose={handleCloseModal} fullWidth maxWidth="sm"    
    sx={{
      //  maxwidth: '617px',
        margin: 'auto', // horizontally center the dialog
        justifyContent: 'center', // center horizontally
        alignItems: 'center', // center vertically
        
      }}>
      <DialogTitle gutterBottom>Add New customer</DialogTitle>
      <DialogContent>

      <Grid container item xs={12} spacing={2}  flex={'display'} flexDirection={ {xs:'column',sm:'row'}} mb={1} fullWidth>
          {/* Top Field: deliveryEmergencyCon Name */}
          <Grid item xs={12} sm={6}>
            <MTextField
              control={control}
              name="firstname"
              label={<> First Name<span style={{ color: 'red' }}>*</span> </>}
              value={formData.firstname || ''}
              placeholder="First Name"
              rules={{ required: 'First Name is required' }}
              error={errors.firstname}
              helperText={errors.firstname?.message}
              onChange={(e) => setFormData((prev) => ({ ...prev, firstname: e.target.value }))}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <MTextField
              control={control}
              name="lastname"
              label={<> Last name<span style={{ color: 'red' }}>*</span> </>}
              value={formData.lastname || ''}
              placeholder="Last name"
              rules={{ required: 'Last Name is required' }}
              error={errors.lastname}
              helperText={errors.lastname?.message}
              onChange={(e) => setFormData((prev) => ({ ...prev, lastname: e.target.value }))}
            />
          </Grid>
        </Grid>

        <Grid container item xs={12} spacing={2}  flex={'display'} flexDirection={ {xs:'column',sm:'row'}} mb={1}>
          {/* Top Field: deliveryEmergencyCon Name */}
          <Grid item xs={12} sm={6}>
            <MTextField
              control={control}
              name="email"
              label={<> Email<span style={{ color: 'red' }}>*</span> </>}
              value={formData.email || ''}
              placeholder="Email"
              rules={{ required: 'Email is required' }}
              error={errors.email}
              helperText={errors.email?.message}
              onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
          <InputPhoneNumber
              name="phone"
              label="Phone"
              defaultCountry="lk"
              onPhoneChange={handlePhoneChange}
              value={formData.phone || ''}
              rules={{ required: 'Phone number is required' }}
              error={errors.phone}
              helperText={errors.phone?.message}
              onChange={(e) => setFormData((prev) => ({ ...prev, phone: e.target.value }))}
            />
          </Grid>
        </Grid>

        <Grid container item xs={12} spacing={2}  flex={'display'} flexDirection={ {xs:'column',sm:'row'}} mb={1}>
          {/* Top Field: deliveryEmergencyCon Name */}
          <Grid item xs={12} sm={6}>
            <MDropDown
              control={control}
              name="country"
              label={<> Country<span style={{ color: 'red' }}>*</span> </>}
              value={formData.country || ''}
              placeholder="Select an Country"
              options={someDropdownOptions}
              rules={{ required: 'Country is required' }}
              error={errors.country}
              helperText={errors.country?.message}
             // onChange={(e) => setFormData((prev) => ({ ...prev, country: e.target.value }))}
              fullWidth
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <MTextField
              control={control}
              name="city"
              label={<> City<span style={{ color: 'red' }}>*</span> </>}
              value={formData.city || ''}
              placeholder="City"
              rules={{ required: 'City is required' }}
              error={errors.city}
              helperText={errors.city?.message}
              onChange={(e) => setFormData((prev) => ({ ...prev, city: e.target.value }))}
            />
          </Grid>
        </Grid>

        <Grid container item xs={12} spacing={2}  flex={'display'} flexDirection={ {xs:'column',sm:'row'}} mb={1}>
          {/* Top Field: deliveryEmergencyCon Name */}
          <Grid item xs={12} sm={6}>
            <MTextField
              control={control}
              name="zip"
              label={<> Zip Code<span style={{ color: 'red' }}>*</span> </>}
              value={formData.zip || ''}
              placeholder="Zip Code"
              rules={{ required: 'Zip Code is required' }}
              error={errors.zip}
              helperText={errors.zip?.message}
              onChange={(e) => setFormData((prev) => ({ ...prev, zip: e.target.value }))}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <MTextField
              control={control}
              name="address"
              label={<> Address<span style={{ color: 'red' }}>*</span> </>}
              value={formData.address || ''}
              placeholder="Address"
              rules={{ required: 'Address is required' }}
              error={errors.address}
              helperText={errors.address?.message}
              onChange={(e) => setFormData((prev) => ({ ...prev, address: e.target.value }))}
            />
          </Grid>
          
        </Grid>

        

      </DialogContent>
      <DialogActions>
        <Box container>
        <Button variant="contained" color="primary" onClick={handleCloseModal} disabled={isSubmitting} >
                Submit
                </Button>
        </Box>
      </DialogActions>
    </Dialog>
  );
};

AddNewCustomerModal.propTypes = {
  openModal: PropTypes.bool.isRequired,             // Boolean indicating if the modal is open
  handleCloseModal: PropTypes.func.isRequired,      // Function to handle closing the modal
  control: PropTypes.object.isRequired,             // Control object (likely for form validation)
  formData: PropTypes.shape({                       // Form data object
    firstname: PropTypes.string,
    lastname: PropTypes.string,
    email: PropTypes.string,
    phone: PropTypes.string,
    city: PropTypes.string,
    zip: PropTypes.string,
    address: PropTypes.string,
    country: PropTypes.string,
  }).isRequired,
  setFormData: PropTypes.func.isRequired,           // Function to update the form data state
  errors: PropTypes.shape({                         // Errors object for form validation
    firstname: PropTypes.object,
    lastname: PropTypes.object,
    email: PropTypes.object,
    phone: PropTypes.object,
    city: PropTypes.object,
    zip: PropTypes.object,
    address: PropTypes.object,
    country: PropTypes.object,
  }).isRequired,
  handleReset: PropTypes.func.isRequired,           // Function to reset the form
  deliveryEmergencyCon: PropTypes.shape({           // Optional object for pre-filled data
    Name: PropTypes.string,
    Phone: PropTypes.string,
  }),                                               // Ensure the deliveryEmergencyCon prop is passed (it can be null or an object)
};


export default AddNewCustomerModal;
