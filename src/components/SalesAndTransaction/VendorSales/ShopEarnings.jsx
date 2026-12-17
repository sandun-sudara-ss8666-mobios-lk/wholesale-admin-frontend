import { Box, Typography, useTheme, Grid } from '@mui/material';
import PropTypes from 'prop-types';
import SaleImg from "../../../../src/assets/images/vendorSales/earnings.svg"

function ShopEarnings({data}) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        backgroundColor: theme.palette.background.paper,
        boxShadow: 1,
        borderRadius: 2,
        padding: 2,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        height: "100%",
      }}
    >
      {/* Total Orders Section */}
      <Grid container direction="row" justifyContent='center' spacing={1} sx={{ ml: { xs: 0, md: 2 }, mt: { xs: 2, md: 20 }, alignItems: 'center' }}>
            <Grid item>
              {/* Replacing ShoppingCart with Image Icon */}
              <img
                src={SaleImg}
                alt="Cart Icon"
                style={{
                  width: 48,
                  height: 48,
                }}
              />
            </Grid>
            


          </Grid>

          <Grid item sx={{ ml: { xs: 0, md: 2 }, textAlign: { xs: 'center', md: 'left' } }}>
          <Typography
            variant="subtitle1"
            color={theme.palette.text.secondary}
          >
            Total Shop Earning
          </Typography>

          
          <Grid item sx={{ ml: { xs: 0, md: 3 } }}>
              <Typography
                variant="h3"
                color={theme.palette.text.primary}
                sx={{ fontWeight: 600 }}
              >
                ${data.earning}
              </Typography>
            </Grid>


      </Grid>



    </Box>
  );
}


ShopEarnings.propTypes = {
  data: PropTypes.shape({
    earning: PropTypes.string.isRequired,
  }).isRequired,
};

export default ShopEarnings;
