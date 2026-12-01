import { Container, Box, Typography, Grid } from '@mui/material';
import { DeliveryDiningOutlined } from '@mui/icons-material';
import DeliveryListTable from "../../../components/Delivery/DeliveryListTable"

// Importing mock data from JSON file
import deliveryList from '../../../../mock-data/Delivery/deliveryList.json';

function DeliveryManList() {
  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <DeliveryDiningOutlined sx={{ fontSize: 30 }} />  {/* Icon for All Orders */}
        <Typography variant="h5" color="textPrimary">
          Delivery Man
        </Typography>
      </Box>

      {/* Grid layout for Filter and Order List */}
      <Grid container spacing={2}>
        {/* Order List Component - Pass allorders as a prop */}
        <Grid item xs={12}>
          <DeliveryListTable deliveryList={deliveryList} />
        </Grid>
      </Grid>
    </Container>
  );
}

export default DeliveryManList