import { Box, Container, Typography, Grid, Button} from '@mui/material';
import { useForm } from 'react-hook-form';
import PropTypes from 'prop-types';
import MTextField from "../../MarketTextField/MTextField";
import MPasswordField from '../../MarketPasswordField/MPasswordField';

function AccountInformation({ formData, handleInputChange, handleSubmit, handleReset }) {
  const { control } = useForm();

  return (
    <Container
      sx={{
        display: 'flex',
        flexDirection: 'column',
        gap: 2,
        columnGap: 3,
        backgroundColor: 'white',
        boxShadow: 1,
        borderRadius: 2,
        padding: { xs: 2, sm: 3 },
        minWidth: '100%',
      }}
    >
      <Typography sx={{ fontWeight: 600 }}>Account Information</Typography>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, gap: 2 }}>
        <MTextField
          name="email"
          required
          label="Email"
          placeholder="Enter your email"
          control={control}
          value={formData.email || ''}
          onChange={handleInputChange}
        />
        <MPasswordField
          name="password"
          required
          label="Password"
          placeholder="Password minimum 8 characters"
          control={control}
          value={formData.password || ''}
          onChange={handleInputChange}
        />
        <MPasswordField
          name="confirmPassword"
          required
          label="Confirm Password"
          placeholder="Confirm Password"
          control={control}
          value={formData.confirmPassword || ''}
          onChange={handleInputChange}
        />
      </Box>
      <Grid item xs={12} sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, justifyContent: 'flex-end', gap: 2 }}>
        <Button variant="outlined" sx={{ width: { xs: '100%', sm: 100 } }} onClick={handleReset}>
          Reset
        </Button>
        <Button variant="contained" sx={{ width: { xs: '100%', sm: 100 } }} onClick={handleSubmit}>
          Submit
        </Button>
      </Grid>
    </Container>
  );
}

AccountInformation.propTypes = {
  formData: PropTypes.shape({
    email: PropTypes.string.isRequired,
    password: PropTypes.string.isRequired,
    confirmPassword: PropTypes.string,
  }).isRequired,
  handleInputChange: PropTypes.func.isRequired,
  handleSubmit: PropTypes.func.isRequired, // Added prop validation for handleSubmit
  handleReset: PropTypes.func.isRequired, // Added prop validation for handleReset
};

export default AccountInformation;
