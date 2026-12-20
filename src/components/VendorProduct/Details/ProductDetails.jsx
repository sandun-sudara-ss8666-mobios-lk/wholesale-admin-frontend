import { Box, Typography, useTheme, Grid, Avatar } from '@mui/material';
import PropTypes from 'prop-types';

function ProductDetails({ product }) {
  const theme = useTheme();

  const additionalImages = Array.isArray(product.additionalImages)
    ? product.additionalImages
    : [];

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
        <strong>Product Details</strong>
      </Typography>

      {/* Main Content */}
      <Grid container spacing={0}>
        {/* Product Image */}
        <Grid item xs={12} md={2}>
          <Avatar
            variant="square"
            sx={{ width: 200, height: 200, maxWidth: '100%', borderRadius: 2 }}
            alt="Product Image"
            src={product.mainImage}
          />
        </Grid>

        {/* Product Details */}
        <Grid item xs={12} md={10} sx={{ paddingLeft: { xs: 0, md: 2 }, marginTop: { xs: 2, md: 0 } }}>
          <Box display="flex" flexDirection="column" height="100%">
            {/* Product Name */}
            <Typography variant="h5" sx={{ marginBottom: 1 }}>
              {product.name}
            </Typography>

            {/* Additional Images */}
            {additionalImages.length > 0 && (
              <Box sx={{ marginBottom: 2 }}>
                <Typography variant="subtitle1" sx={{ marginBottom: 1 }}>
                  Additional Images:
                </Typography>
                <Box display="flex" gap={1} flexWrap="wrap">
                  {additionalImages.map((image, index) => (
                    <Avatar
                      key={index}
                      variant="square"
                      src={image}
                      sx={{ width: 100, height: 100, borderRadius: 2 }}
                    />
                  ))}
                </Box>
              </Box>
            )}

            {/* Short Description */}
            <Typography variant="body1" sx={{ marginBottom: 1 }}>
              <strong>Short Description:</strong>
            </Typography>
            <Typography variant="body2" sx={{ marginBottom: 2 }}>
              {product.shortDescription}
            </Typography>

            {/* Description */}
            <Typography variant="body1" sx={{ marginBottom: 1 }}>
              <strong>Description:</strong>
            </Typography>
            <Typography
              variant="body2"
              sx={{ marginBottom: 2 }}
              dangerouslySetInnerHTML={{ __html: product.description }}
            />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}
ProductDetails.propTypes = {
  product: PropTypes.shape({
    additionalImages: PropTypes.arrayOf(PropTypes.string),
    mainImage: PropTypes.string,
    name: PropTypes.string,
    shortDescription: PropTypes.string,
    description: PropTypes.string,
  }).isRequired,
};

export default ProductDetails;
