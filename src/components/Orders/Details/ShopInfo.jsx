import PropTypes from 'prop-types';
import { Box, Typography, Grid, Avatar, useTheme } from '@mui/material';

function ShopInfo({ shopData }) {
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
        Shop Information
      </Typography>

      <Grid container alignItems="center">
        {/* Shop Logo */}
        <Grid item xs="auto" sm={3}>
          <Avatar
            src={shopData.logo}
            alt={shopData.name}
            variant="square"
            sx={{
              width: { xs: 64, sm: 90 },
              height: { xs: 64, sm: 90 },
              maxWidth: 90,
              borderRadius: 2,
            }}
          />
        </Grid>

        {/* Shop Details */}
        <Grid item xs sm={9} sx={{ minWidth: 0 }}>
          <Typography
            variant="body1"
            color={theme.palette.text.secondary}
            sx={{ fontWeight: 'bold', marginBottom: 0.2, marginLeft: 2, overflowWrap: 'anywhere' }}
          >
            {shopData.name}
          </Typography>
          <Typography
            variant="body2"
            color={theme.palette.text.secondary}
            sx={{ marginLeft: 2 }}
          >
            {shopData.ordersServed} Orders Served
          </Typography>
        </Grid>
      </Grid>
    </Box>
  );
}
ShopInfo.propTypes = {
  shopData: PropTypes.shape({
    logo: PropTypes.string,
    name: PropTypes.string,
    ordersServed: PropTypes.number,
  }).isRequired,
};

export default ShopInfo;