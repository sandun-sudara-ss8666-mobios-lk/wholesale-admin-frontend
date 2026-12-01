import PropTypes from 'prop-types';
import { Card,Typography, Box, Grid, Button } from '@mui/material';

function ProductGalleryCard({ product }) {
  return (
    <Card sx={{ boxShadow: 3, borderRadius: 2, padding: 2 }}>
      <Grid container spacing={2}>
        {/* Product Image */}
        <Grid item xs={12} sm={4}>
          <Box
            sx={{
              width: '100%',
              height: '100%',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
            }}
          >
            <img
              src={product.imageUrl}
              alt={product.title}
              style={{
                maxWidth: '100%',
                maxHeight: '200px',
                objectFit: 'contain',
              }}
            />
          </Box>
        </Grid>

        {/* Product Information */}
        <Grid item xs={12} sm={8}>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 }}>
            {/* Product Title */}
            <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
              {product.title}
            </Typography>

            {/* Action Button */}
            <Button variant="contained" color="primary" size="small">
              Use this product info
            </Button>
          </Box>

          {/* General Information */}
          <Typography variant="subtitle1" sx={{ fontWeight: 'bold', marginBottom: 1 }}>
            General Information
          </Typography>
          <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse' }}>
            <tbody>
              <tr>
                <td style={{ fontWeight: 'bold', paddingRight: '8px' }}>Brand:</td>
                <td>{product.brand}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 'bold', paddingRight: '8px' }}>Category:</td>
                <td>{product.category}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 'bold', paddingRight: '8px' }}>Product Type:</td>
                <td>{product.productType}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 'bold', paddingRight: '8px' }}>Product Unit:</td>
                <td>{product.productUnit}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 'bold', paddingRight: '8px' }}>Current Stock:</td>
                <td>{product.currentStock}</td>
              </tr>
              <tr>
                <td style={{ fontWeight: 'bold', paddingRight: '8px' }}>Product SKU:</td>
                <td>{product.sku}</td>
              </tr>
            </tbody>
          </Box>

          {/* Product Description */}
          <Typography variant="body2" sx={{ marginTop: 2 }}>
            <strong>Description:</strong> {product.description}
          </Typography>
        </Grid>
      </Grid>
    </Card>
  );
}

ProductGalleryCard.propTypes = {
  product: PropTypes.shape({
    title: PropTypes.string.isRequired,
    brand: PropTypes.string.isRequired,
    category: PropTypes.string.isRequired,
    productType: PropTypes.string.isRequired,
    productUnit: PropTypes.string.isRequired,
    currentStock: PropTypes.number.isRequired,
    sku: PropTypes.string.isRequired,
    description: PropTypes.string.isRequired,
    imageUrl: PropTypes.string.isRequired,
  }).isRequired,
};

export default ProductGalleryCard;
