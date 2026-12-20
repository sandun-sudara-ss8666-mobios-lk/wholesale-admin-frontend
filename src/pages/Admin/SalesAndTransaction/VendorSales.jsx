import { Container, Box, Typography, Grid } from '@mui/material';
import { LocalMallOutlined } from '@mui/icons-material';
import FilterData from '../../../components/SalesAndTransaction/VendorSales/FilterData';
import OrderStatistics from '../../../components/SalesAndTransaction/VendorSales/OrderStatistics';
import Products from '../../../components/SalesAndTransaction/VendorSales/Products';
import ShopEarnings from '../../../components/SalesAndTransaction/VendorSales/ShopEarnings';
import TotalDeliveryman from '../../../components/SalesAndTransaction/VendorSales/TotalDeliveryman';
import TotalOrders from '../../../components/SalesAndTransaction/VendorSales/TotalOrders';
import TotalVendors from '../../../components/SalesAndTransaction/VendorSales/TotalVendors';

function VendorSales() {

  const vendorinfo = {
    shopname: 'Bag Shop',
    email: 'email@gmail.com',
    phone: '0815 716 906',
  };

  const tabledata =
  [
    {
      "id": 1,
      "vendor": {
        "name": "Vendor A",
        "contact": "vendorA@example.com",
        "location": "New York, USA"
      },
      "TotalOrder": 150,
      "Commission": 1200.50,
      "RefundRate": 2.5
    },
    {
      "id": 2,
      "vendor": {
        "name": "Vendor B",
        "contact": "vendorB@example.com",
        "location": "London, UK"
      },
      "TotalOrder": 230,
      "Commission": 1800.75,
      "RefundRate": 1.8
    }
    ]


  // Mock Data
const OrderStat = [
  { month: "Jan", value: 35 },
  { month: "Feb", value: 110 },
  { month: "Mar", value: 70 },
  { month: "Apr", value: 90 },
  { month: "May", value: 100 },
  { month: "Jun", value: 130 },
  { month: "Jul", value: 120 },
  { month: "Aug", value: 70 },
  { month: "Sep", value: 90 },
  { month: "Oct", value: 100 },
  { month: "Nov", value: 130 },
  { month: "Dec", value: 145 },
];

// Mock Data
const TotalOrd = {
  totalOrders: 10,
  canceled: 1,
  ongoing: 4,
  completed: 5,
};

// Mock Data
const Productn = {
  Orders: 8
};

// Mock Data
const TotalDeliverMn = {
  Total: 4
};

// Mock Data
const earning = {
  earning: "4.00"
};

  return (
    <Container
      sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}
    >
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <LocalMallOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
            Vendor Reports
        </Typography>
      </Box>

      {/* Grid Layout */}
      <Grid
        container
        columnSpacing={2}
        rowSpacing={2}
        sx={{
          height: '100%',
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: 'repeat(3, 1fr)' },
          gridTemplateRows: { xs: 'auto', md: 'auto auto auto auto' },
        }}
      >
        {/* First Row */}
        <Grid item xs={12} sx={{ gridColumn: { xs: 'span 1', md: 'span 3' } }}>
          <FilterData data={vendorinfo} />
        </Grid>

        {/* Second Row */}
        <Grid item xs={12} sx={{ gridRow: 'span 1' }}>
          <Products data={Productn} />
        </Grid>
        <Grid item xs={12} sx={{ gridRow: { xs: 'span 1', md: 'span 3' }, display: 'flex', flexDirection: 'column' }}>
          <OrderStatistics data={OrderStat} />
        </Grid>
        <Grid item xs={12} sx={{ gridRow: { xs: 'span 1', md: 'span 3' }, display: 'flex', flexDirection: 'column' }}>
          <ShopEarnings data={earning} />
        </Grid>

        {/* Third Row */}
        <Grid item xs={12} sx={{ gridRow: 'span 1' }}>
          <TotalOrders data={TotalOrd} />
        </Grid>

        {/* Fourth Row */}
        <Grid item xs={12} sx={{ gridRow: 'span 1' }}>
          <TotalDeliveryman data={TotalDeliverMn} />
        </Grid>

        {/* Fifth Row */}
        <Grid item xs={12} sx={{ gridColumn: { xs: 'span 1', md: 'span 3' } }}>
          <TotalVendors data={tabledata} />
        </Grid>
      </Grid>
    </Container>
  );
}

export default VendorSales;
