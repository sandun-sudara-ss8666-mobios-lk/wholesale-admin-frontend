import { Box, Typography, useTheme, Avatar } from '@mui/material';
import PropTypes from 'prop-types';

function ShopDetails({name, contact, email, address, image}) {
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
        height: '100%',
      }}
    >
      {/* Header */}
      <Typography
        variant="h6"
        color={theme.palette.text.primary}
        sx={{ marginBottom: 2 }}
      >
        <strong>Shop Details</strong>
      </Typography>

      {/* Shop Image */}
      <Avatar
        alt={name}
        src={image}
        sx={{ width: 80, height: 80, marginBottom: 2, alignSelf: 'center' }}
      />

      {/* Shop Name */}
      <Typography variant="body2" sx={{ marginBottom: 1 }}>
        <strong>Name:</strong> {name}
      </Typography>

      {/* Mobile Number */}
      <Typography variant="body2" sx={{ marginBottom: 1 }}>
        <strong>Mobile Number:</strong> {contact}
      </Typography>

      {/* Email */}
      <Typography variant="body2" sx={{ marginBottom: 1, overflowWrap: 'anywhere' }}>
        <strong>Email:</strong> {email}
      </Typography>

      {/* Address */}
      <Typography variant="body2" sx={{ overflowWrap: 'anywhere' }}>
        <strong>Address:</strong> {address}
      </Typography>
    </Box>
  );
}
ShopDetails.propTypes = {
  name: PropTypes.string.isRequired,
  contact: PropTypes.string.isRequired,
  email: PropTypes.string.isRequired,
  address: PropTypes.string.isRequired,
  image: PropTypes.string,
};

export default ShopDetails;
