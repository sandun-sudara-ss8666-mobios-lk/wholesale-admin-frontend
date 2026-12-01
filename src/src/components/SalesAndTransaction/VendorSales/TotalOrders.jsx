import { Box, Typography, useTheme, Grid, Tooltip } from "@mui/material";
import PropTypes from "prop-types";
import OrderImg from "../../../../src/assets/images/vendorSales/cart.svg"


function TotalOrders({ data }) {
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
                src={OrderImg}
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
                {data.totalOrders}
              </Typography>
            </Grid>

          </Grid>
        <Grid item sx={{ ml:6 }}>
          <Typography
            variant="subtitle1"
            color={theme.palette.text.secondary}
          >
            Total Orders
          </Typography>
        </Grid>
      </Grid>




      {/* Status Breakdown */}
      <Grid
        container
        justifyContent="space-between"
        sx={{ marginTop: 3, width: "100%" }}
      >
        {/* Canceled */}
        <Grid item xs={4} textAlign="center">
          <Tooltip title="Canceled Orders" placement="top">
            <Typography
              variant="h6"
              color="error"
              sx={{ fontWeight: 600 }}
            >
              {data.canceled}
            </Typography>
          </Tooltip>
          <Typography
            variant="caption"
            color={theme.palette.text.secondary}
          >
            Canceled
          </Typography>
        </Grid>

        {/* Ongoing */}
        <Grid item xs={4} textAlign="center">
          <Tooltip title="Ongoing Orders" placement="top">
            <Typography
              variant="h6"
              color="primary"
              sx={{ fontWeight: 600 }}
            >
              {data.ongoing}
            </Typography>
          </Tooltip>
          <Typography
            variant="caption"
            color={theme.palette.text.secondary}
          >
            Ongoing
          </Typography>
        </Grid>

        {/* Completed */}
        <Grid item xs={4} textAlign="center">
          <Tooltip title="Completed Orders" placement="top">
            <Typography
              variant="h6"
              color="success.main"
              sx={{ fontWeight: 600 }}
            >
              {data.completed}
            </Typography>
          </Tooltip>
          <Typography
            variant="caption"
            color={theme.palette.text.secondary}
          >
            Completed
          </Typography>
        </Grid>
      </Grid>
    </Box>
  );
}

TotalOrders.propTypes = {
  data: PropTypes.shape({
    totalOrders: PropTypes.number.isRequired,
    canceled: PropTypes.number.isRequired,
    ongoing: PropTypes.number.isRequired,
    completed: PropTypes.number.isRequired,
  }).isRequired,
};


export default TotalOrders;
