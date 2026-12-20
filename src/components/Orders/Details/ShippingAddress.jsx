import PropTypes from 'prop-types';
import { Box, Typography, useTheme } from '@mui/material';

function ShippingAddress({ addressData }) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        backgroundColor: theme.palette.background.paper,
        boxShadow: 1,
        borderRadius: 2,
        padding: 2,
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Header */}
      <Typography
        variant="h6"
        color={theme.palette.text.primary}
        sx={{ marginBottom: 2 }}
      >
        Shipping Address
      </Typography>

      {/* Address Details */}
      <Typography
        variant="body2"
        color={theme.palette.text.secondary}
        sx={{ marginBottom: 0.5 }}
      >
        <strong>Name:</strong> {addressData.name}
      </Typography>
      <Typography
        variant="body2"
        color={theme.palette.text.secondary}
        sx={{ marginBottom: 0.5 }}
      >
        <strong>Contact:</strong> {addressData.contact}
      </Typography>
      <Typography
        variant="body2"
        color={theme.palette.text.secondary}
        sx={{ marginBottom: 0.5 }}
      >
        <strong>Country:</strong> {addressData.country}
      </Typography>
      <Typography
        variant="body2"
        color={theme.palette.text.secondary}
        sx={{ marginBottom: 0.5 }}
      >
        <strong>City:</strong> {addressData.city}
      </Typography>
      <Typography
        variant="body2"
        color={theme.palette.text.secondary}
        sx={{ marginBottom: 0.5 }}
      >
        <strong>Zip code:</strong> {addressData.zipCode}
      </Typography>

      {/* Full Address */}
      <Typography
        variant="body2"
        color={theme.palette.text.primary}
        sx={{ marginTop: 1 }}
      >
        <strong>Address</strong>
      </Typography>
      <Typography
        variant="body2"
        color={theme.palette.text.secondary}
        sx={{ marginTop: 0.5, overflowWrap: 'anywhere' }}
      >
        {addressData.fullAddress}
      </Typography>
    </Box>
  );
}

ShippingAddress.propTypes = {
  addressData: PropTypes.shape({
    name: PropTypes.string.isRequired,
    contact: PropTypes.string.isRequired,
    country: PropTypes.string.isRequired,
    city: PropTypes.string.isRequired,
    zipCode: PropTypes.string.isRequired,
    fullAddress: PropTypes.string.isRequired,
  }).isRequired,
};

export default ShippingAddress;
