import { Container, Box, Typography, Grid } from '@mui/material';
import { InsertPhotoOutlined } from '@mui/icons-material';
import ProductGalleryTable from '../../../components/ProductGallery/ProductGalleryTable';
import { useForm } from 'react-hook-form';

function ProductGallery() {
  // Use react-hook-form to get the control object
  const { control } = useForm();

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      {/* Top Section with Icon and Title */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2 }}>
        <InsertPhotoOutlined sx={{ fontSize: 30 }} />
        <Typography variant="h5" color="textPrimary">
          Product Gallery
        </Typography>
      </Box>
      <Grid container spacing={2}>
        <Grid item xs={12}>
          <ProductGalleryTable control={control} />
        </Grid>
      </Grid>
    </Container>
  );
}

export default ProductGallery;
