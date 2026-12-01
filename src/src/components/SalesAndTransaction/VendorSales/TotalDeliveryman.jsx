import { Box, Typography, useTheme, Grid } from '@mui/material';
import PropTypes from 'prop-types';
import CartImg from "../../../../src/assets/images/vendorSales/deliveryman.svg"

function TotalDeliveryman({data}) {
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
      <Grid container direction="row" alignItems="center" spacing={1} sx={{ ml:2,mt:2 }}>
          <Grid container direction="row" alignItems="center" spacing={1}>
            <Grid item>
              {/* Replacing ShoppingCart with Image Icon */}
              <img
                src={CartImg}
                alt="Cart Icon"
                style={{
                  width: 48,
                  height: 48,
                }}
              />
            </Grid>
            
            <Grid item sx={{ ml:1 }}>
              <Typography
                variant="h3"
                color={theme.palette.text.primary}
                sx={{ fontWeight: 600 }}
              >
                {data.Total}
              </Typography>
            </Grid>

          </Grid>
          <Grid item sx={{ ml:6 }}>
          <Typography
            variant="subtitle1"
            color={theme.palette.text.secondary}
          >
            Total Deliveryman
          </Typography>
        </Grid>
      </Grid>



    </Box>
  );
}


TotalDeliveryman.propTypes = {
  data: PropTypes.shape({
    Total: PropTypes.number.isRequired,
  }).isRequired,
};

export default TotalDeliveryman;
