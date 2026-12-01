import { Container, Box, Typography, Grid } from '@mui/material';
import { PropaneTank } from '@mui/icons-material';
import AddProducts from '../../../components/InHouseProduct/AddProducts';
import GeneralSetup from '../../../components/InHouseProduct/GeneralSetup';


function AddNewProducts() {
  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2 }}>
        <PropaneTank sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
        Add New Product
        </Typography>
      </Box>

      <Grid container spacing={2}>
        <Grid item xs={12}>
            <AddProducts />
        </Grid>
        <Grid item xs={12}>
            <GeneralSetup />
        </Grid>
      </Grid>
    </Container>
  );
}

export default AddNewProducts;

