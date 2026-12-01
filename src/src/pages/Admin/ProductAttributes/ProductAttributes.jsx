import { Container, Box, Typography, Grid } from '@mui/material';
import { EditAttributes } from '@mui/icons-material';
import AddAttributes from '../../../components/ProductAttributes/AddAttributes';
import AttributeListTable from '../../../components/ProductAttributes/AttributeListTable';
import Attributes from '../../../../mock-data/ProductAttributes/Attributes.json';


function ProductAttributes() {
  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2 }}>
        < EditAttributes sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
        Attribute Setup
        </Typography>
      </Box>
      <Grid container spacing={2}>
        {/* Filter Order Component - Takes full width (100%) */}
        <Grid item xs={12}>
            <AddAttributes />
        </Grid>

        {/* Order List Component - Pass allorders as a prop */}
        <Grid item xs={12}>
            <AttributeListTable attributes={Attributes} />
        </Grid>
      </Grid>
    </Container>
  );
}

export default ProductAttributes;