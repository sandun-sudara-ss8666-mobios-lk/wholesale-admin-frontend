import { Box, Typography, useTheme } from '@mui/material';
import PropTypes from 'prop-types';

function GeneralInformation({ product }) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        backgroundColor: theme.palette.background.paper,
        boxShadow: 1,
        borderRadius: 2,
        padding: 2,
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
      }}
    >
      {/* Header */}
      <Typography
        variant="h6"
        color={theme.palette.text.primary}
        sx={{ marginBottom: 2 }}
      >
        <strong>General Information</strong>
      </Typography>

      {/* Product Type */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>Product Type:</strong> {product.productType}
      </Typography> 

      {/* Category */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>Category:</strong> {product.category || 'N/A'}
      </Typography>

      {/* Sub Category */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>Sub Category:</strong> {product.subCategory || 'N/A'}
      </Typography>

      {/* Sub Sub Category */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>Sub Sub Category:</strong> {product.subSubCategory || 'N/A'}
      </Typography>

      {/* Sub Sub Sub Category */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>Sub Sub Sub Category:</strong> {product.subSubSubCategory || 'N/A'}
      </Typography>

      {/* Brand */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>Brand:</strong> {product.brand}
      </Typography>

      {/* SKU */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>SKU:</strong> {product.sku || 'N/A'}
      </Typography>

      {/* Unit */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>Unit:</strong> {product.unit || 'N/A'}
      </Typography>
    </Box>
  );
}
GeneralInformation.propTypes = {
  product: PropTypes.shape({
    productType: PropTypes.string,
    category: PropTypes.string,
    subCategory: PropTypes.string,
    subSubCategory: PropTypes.string,
    subSubSubCategory: PropTypes.string,
    brand: PropTypes.string,
    sku: PropTypes.string,
    unit: PropTypes.string,
  }).isRequired,
};

export default GeneralInformation;

