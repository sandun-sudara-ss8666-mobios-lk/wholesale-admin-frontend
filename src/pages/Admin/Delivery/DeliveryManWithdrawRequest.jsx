import { Container, Box, Typography, Grid } from '@mui/material';
import SwipeDownOutlinedIcon from '@mui/icons-material/SwipeDownOutlined';
import DeliverywithdrawTable from "../../../components/Delivery/DeliverywithdrawTable"

// Importing mock data from JSON file
import withdraw from '../../../../mock-data/Delivery/withdraw.json';

function DeliveryManWithdrawRequest() {
  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <SwipeDownOutlinedIcon sx={{ fontSize: 30 }} />  {/* Icon for All Orders */}
        <Typography variant="h5" color="textPrimary">
        Withdraw Request
        </Typography>
      </Box>

      {/* Grid layout for Filter and Order List */}
      <Grid container spacing={2}>
        {/* Order List Component - Pass allorders as a prop */}
        <Grid item xs={12}>
          <DeliverywithdrawTable withdrawList={withdraw} />
        </Grid>
      </Grid>
    </Container>
  );
}

export default DeliveryManWithdrawRequest