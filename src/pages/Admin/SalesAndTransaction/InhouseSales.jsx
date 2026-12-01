import { Container, Box, Typography, Grid } from '@mui/material';
import InhouseSalesTable from "../../../components/SalesAndTransaction/InhouseSalesTable"
import MobileFriendlyOutlinedIcon from '@mui/icons-material/MobileFriendlyOutlined';

// Importing mock data from JSON file
import InhouseSale from '../../../../mock-data/InHouseProduct/InhouseSales';

function InhouseSales() {
  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, marginBottom: 2 }}>
        <MobileFriendlyOutlinedIcon sx={{ fontSize: 30 }} />  {/* Icon for All Orders */}
        <Typography variant="h5" color="textPrimary">
        Inhouse Sales
        </Typography>
      </Box>

      {/* Grid layout for Filter and Order List */}
      <Grid container spacing={2}>
        {/* Order List Component - Pass allorders as a prop */}
        <Grid item xs={12}>
          <InhouseSalesTable InhouseSale={InhouseSale} />
        </Grid>
      </Grid>
    </Container>
  );
}

export default InhouseSales