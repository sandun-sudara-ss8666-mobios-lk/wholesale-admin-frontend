import { Container, Box, Typography, Grid } from '@mui/material';
import StarBorderOutlinedIcon from '@mui/icons-material/StarBorderOutlined';
import CustomerLoyaltyPointFilter from '../../../components/Customers/CustomerLoyaltyPointFilter';
import CustomerLoyaltyPointSummary from '../../../components/Customers/CustomerLoyaltyPointSummary';
import CustomerLoyaltyPointTransactions from '../../../components/Customers/CustomerLoyaltyPointTransactions';

// Importing mock data from JSON file
import customerLoyaltyTransactions from '../../../../mock-data/Customers/customerLoyaltyTransactions.json';

function CustomerLoyaltyPointReport() {
  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <StarBorderOutlinedIcon sx={{ fontSize: 30 }} />  {/* Icon for Confirmed Orders */}
        <Typography variant="h5" color="textPrimary">
        Customer Loyalty Point Report
        </Typography>
      </Box>

      {/* Grid layout for Filter and Order List */}
      <Grid container spacing={2}>
        {/* Filter Order Component - Takes full width (100%) */}
        <Grid item xs={12}>
            <CustomerLoyaltyPointFilter />
        </Grid>

        {/* Filter Order Component - Takes full width (100%) */}
        <Grid item xs={12}>
            <CustomerLoyaltyPointSummary />
        </Grid>

        {/* Order List Component - Pass allorders as a prop */}
        <Grid item xs={12}>
            <CustomerLoyaltyPointTransactions transactions={customerLoyaltyTransactions} />
        </Grid>
      </Grid>
    </Container>
  );
}

export default CustomerLoyaltyPointReport;
