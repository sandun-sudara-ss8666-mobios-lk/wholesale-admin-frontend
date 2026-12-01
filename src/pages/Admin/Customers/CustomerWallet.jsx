import { Container, Box, Typography, Grid } from '@mui/material';
import { AccountBalanceWalletOutlined } from '@mui/icons-material';
import CustomerWalletFilter from '../../../components/Customers/CustomerWalletFilter';
import CustomerWalletSummary from '../../../components/Customers/CustomerWalletSummary';
import CustomerWalletTransactions from '../../../components/Customers/CustomerWalletTransactions';

// Importing mock data from JSON file
import confirmedTransactions from '../../../../mock-data/orders/confirmedTransactions.json';

function CustomerWallet() {
  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <AccountBalanceWalletOutlined sx={{ fontSize: 30 }} />  {/* Icon for Confirmed Orders */}
        <Typography variant="h5" color="textPrimary">
          Wallet
        </Typography>
      </Box>

      {/* Grid layout for Filter and Order List */}
      <Grid container spacing={2}>
        {/* Filter Order Component - Takes full width (100%) */}
        <Grid item xs={12}>
            <CustomerWalletFilter />
        </Grid>

        {/* Filter Order Component - Takes full width (100%) */}
        <Grid item xs={12}>
            <CustomerWalletSummary />
        </Grid>

        {/* Order List Component - Pass allorders as a prop */}
        <Grid item xs={12}>
            <CustomerWalletTransactions transactions={confirmedTransactions} />
        </Grid>
      </Grid>
    </Container>
  );
}

export default CustomerWallet;
