import { Box, Typography, useTheme, Avatar } from '@mui/material';
import PropTypes from 'prop-types';

function VendorDetails({name, image, phone, email}) {
  const theme = useTheme()
  return (
    <Box
      sx={{
        backgroundColor: theme.palette.background.paper,
        boxShadow: 1,
        borderRadius: 2,
        padding: 2,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      {/* Header */}
      <Typography
        variant="h6"
        color={theme.palette.text.primary}
        sx={{ marginBottom: 2 }}
      >
        <strong>Vendor Details</strong>
      </Typography>

      {/* Vendor Image */}
      <Avatar
        alt={name}
        src={image}
        sx={{ width: 80, height: 80, marginBottom: 2, alignSelf: 'center' }}
      />

      {/* Vendor Name */}
      <Typography variant="body2" sx={{ marginBottom: 1 }}>
        <strong>Name:</strong> {name}
      </Typography>

      {/* Mobile Number */}
      <Typography variant="body2" sx={{ marginBottom: 1 }}>
        <strong>Mobile Number:</strong> {phone}
      </Typography>

      {/* Email */}
      <Typography variant="body2" sx={{ marginBottom: 1, overflowWrap: 'anywhere' }}>
        <strong>Email:</strong> {email}
      </Typography>
    </Box>
  );
}
VendorDetails.propTypes = {
  name: PropTypes.string.isRequired,
  image: PropTypes.string,
  phone: PropTypes.string,
  email: PropTypes.string,
};

export default VendorDetails;

