import { Box, Typography, useTheme, Grid, Tooltip } from '@mui/material';
import PropTypes from 'prop-types';

function TotalOrderAmount({data}) {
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
                src="../../../../src/assets/images/vendorSales/products.svg"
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
                ${data.Orders}
              </Typography>
            </Grid>

          </Grid>
          <Grid item sx={{ ml:6 }}>
          <Typography
            variant="subtitle1"
            color={theme.palette.text.secondary}
          >
           <strong>Total Order Amount</strong>
          </Typography>
        </Grid>
      </Grid>

            {/* Status Breakdown */}
            <Grid
              container
              justifyContent="space-between"
              sx={{ marginTop: 5, width: "100%" }}
            >
              {/* Canceled */}
              <Grid item xs={6} textAlign="center">
                <Tooltip title="The ongoing order amount will be shown here" placement="top">
                  <Typography
                    variant="h6"
                    color="error"
                    sx={{ fontWeight: 600 }}
                  >
                    ${data.due}
                  </Typography>
                </Tooltip>
                <Typography
                  variant="caption"
                  color={theme.palette.text.secondary}
                >
                Due Amount
                </Typography>
              </Grid>
      
              {/* Completed */}
              <Grid item xs={6} textAlign="center">
                <Tooltip title="After the order is delivered total order amount will be shown here" placement="top">
                  <Typography
                    variant="h6"
                    color="success.main"
                    sx={{ fontWeight: 600 }}
                  >
                    ${data.settled}
                  </Typography>
                </Tooltip>
                <Typography
                  variant="caption"
                  color={theme.palette.text.secondary}
                >
                  Already Settled
                </Typography>
              </Grid>
            </Grid>



    </Box>
  );
}


TotalOrderAmount.propTypes = {
  data: PropTypes.shape({
    Orders: PropTypes.number.isRequired,
    due: PropTypes.number.isRequired,
    settled: PropTypes.number.isRequired,
  }).isRequired,
};

export default TotalOrderAmount;
