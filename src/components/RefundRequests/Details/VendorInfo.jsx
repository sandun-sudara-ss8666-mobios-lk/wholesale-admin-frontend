import { Box, Typography, useTheme, Grid } from '@mui/material';
import PropTypes from 'prop-types';

function VendorInfo({data}) {
  const theme = useTheme();

  const maskEmail = (email) => {
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return email || 'N/A';
    }
    const [username, domain] = email.split('@');
    if (!username) return `@${domain}`;
    if (username.length <= 1) return `${username}@${domain}`;
    const maskedUsername = username[0] + '*'.repeat(username.length - 1);
    return `${maskedUsername}@${domain}`;
  };

  const maskPhoneNumber = (phoneNumber) => {
    if (!phoneNumber || typeof phoneNumber !== 'string') {
      return phoneNumber || 'N/A';
    }
    const countryCode = phoneNumber.slice(0, 3);
    const visibleDigits = 3;
    if (phoneNumber.length <= visibleDigits + 3) {
      return phoneNumber;
    }
    const maskedDigits = phoneNumber.slice(3, -visibleDigits).replace(/\d/g, '*');
    const lastDigits = phoneNumber.slice(-visibleDigits);
    return `${countryCode}${maskedDigits}${lastDigits}`;
  };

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
      <Grid container item xs={12} sx={{ display:"flex",flexDirection:"row" }}>
          <Grid container >
          {/* Header */}
          <Typography
            variant="h6"
            color={theme.palette.text.primary}
            sx={{ marginBottom: 1, minWidth: 0 }}
          >
            Vendor Info

            <Grid container sx={{ display:"flex",flexDirection:"column" }} >
          {/* Header */}
          <Typography
            variant="h6"
            fontSize= {theme.typography.caption}
            color={theme.palette.text.primary}
            sx={{ marginBottom: 1, mt:2, overflowWrap: 'anywhere' }}
          >
           <strong>Shop name :</strong> {data.shopname}
          </Typography>
          <Typography
            fontSize= {theme.typography.caption}
            color={theme.palette.text.primary}
            sx={{ marginBottom: 1, overflowWrap: 'anywhere' }}
          >
            <strong>Email :</strong> {maskEmail(data.email)}
          </Typography>
          <Typography
            variant="h6"
            fontSize= {theme.typography.caption}
            color={theme.palette.text.primary}
            sx={{ marginBottom: 2, overflowWrap: 'anywhere' }}
            
          >
          <strong>Phone number :</strong> {maskPhoneNumber(data.phone)}
          </Typography>

          </Grid>
          </Typography>

          </Grid>




      </Grid>

    </Box>
  );
}


VendorInfo.propTypes = {
  data: PropTypes.shape({
    shopname: PropTypes.string.isRequired,
    email: PropTypes.string.isRequired,
    phone: PropTypes.string.isRequired,
  }).isRequired,
};

export default VendorInfo;
