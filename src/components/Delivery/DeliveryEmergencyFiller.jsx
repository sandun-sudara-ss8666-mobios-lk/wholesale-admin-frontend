import { Box, Grid, Button, Typography, useTheme } from '@mui/material';
import { useForm } from 'react-hook-form';
import MTextField from "../MarketTextField/MTextField";
import InputPhoneNumber from "../MarketPhoneInput/InputPhoneNumber";
import PropTypes from 'prop-types';

function DeliveryEmergencyFilter({ formData, handleInputChange,handleReset,handleSubmit,handlePhoneChange}) {
  // React Hook Form control initialization with validation schema

  const { control } = useForm();
  const theme = useTheme();
//  const [searchTerm, setSearchTerm] = React.useState('');




  


  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container alignItems="center" justifyContent="space-between" sx={{ marginBottom: 2 }}>
        <Grid item>
          <Typography variant="h6" color="textPrimary">
            Add new contact information
          </Typography>
        </Grid>


        <Grid item sx={{ display: 'flex', alignItems: 'center' }}>
        </Grid>
      </Grid>

      
        <Grid container spacing={{ xs: 2, sm: 6 }}>
          <Grid item xs={12} sm={6}>
            <MTextField
              name="contact_name"
              control={control}
              label="Contact Name"
              placeholder="Ex: John Doe"
              value={formData.contact_name}
              onChange={handleInputChange}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <InputPhoneNumber
              name="phone"
              label="Phone"
              defaultCountry="lk"
             onPhoneChange={handlePhoneChange}
              value={formData.phone}
            />
          </Grid>
        </Grid>
        {/* Buttons at the bottom-right corner */}
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'flex-end', gap: 2, marginTop: { xs: 2.5, sm: 4 } }}>
          {/* Filter Button */}
          <Button
            variant="outlined"
            color="primary"
            sx={{
              width: { xs: '100%', sm: 'fit-content' },
              minWidth: '100px',
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
            onClick={handleReset}
          >
            Reset
          </Button>

          {/* Export Button */}
          <Button
            variant="contained"
            sx={{
              width: { xs: '100%', sm: 'fit-content' },
              minWidth: '100px',
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
           onClick={handleSubmit}
          >
            Submit
          </Button>
        </Box>
    </Box>
  );

}

// Adding prop validation
DeliveryEmergencyFilter.propTypes = {
  formData: PropTypes.shape({
    contact_name: PropTypes.string.isRequired,
    phone: PropTypes.string.isRequired,
  }).isRequired,
  handleInputChange: PropTypes.func.isRequired,
  handleReset: PropTypes.func.isRequired,
  handleSubmit: PropTypes.func.isRequired,
  handlePhoneChange: PropTypes.func.isRequired,
};

export default DeliveryEmergencyFilter;
