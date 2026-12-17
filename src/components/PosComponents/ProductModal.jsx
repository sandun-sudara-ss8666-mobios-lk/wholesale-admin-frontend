// ProductModal.js
import { Modal, Box, Typography, TextField, Button } from '@mui/material';
import PropTypes from 'prop-types';

const ProductModal = ({ open, onClose, product, quantity, onQuantityChange, onAddToCart }) => {
  if (!product) return null; // Prevent rendering if product is not provided

  return (
    <Modal open={open} onClose={onClose}>
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: 'calc(100vw - 24px)', sm: 700 },
          maxWidth: 'calc(100vw - 24px)',
          maxHeight: 'calc(100vh - 24px)',
          overflowY: 'auto',
          bgcolor: 'background.paper',
          boxShadow: 24,
          p: { xs: 2.5, sm: 4 },
          borderRadius: 2,
          display: 'flex',
          flexDirection: { xs: 'column', sm: 'row' },
          gap: 3,
        }}
      >
        {/* Product Image */}
        <Box
          sx={{
            flex: 1,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            bgcolor: 'grey.100',
            borderRadius: 2,
            height: { xs: 250, sm: 350 },
            overflow: 'hidden',
          }}
        >
          <img
            src={product.image}
            alt={product.name}
            style={{
              maxWidth: '100%',
              maxHeight: '100%',
              objectFit: 'cover',
              borderRadius: '8px',
            }}
          />
        </Box>

        {/* Product Details */}
        <Box sx={{ flex: 1 }}>
          <Typography variant="h5" fontWeight="bold" gutterBottom>
            {product.name}
          </Typography>

          <Typography variant="h6" sx={{ mb: 1 }}>
            Price: <strong>Rs. {product.price.toLocaleString()}</strong>
          </Typography>
          <Typography
            variant="subtitle1"
            color={product.inStock ? 'success.main' : 'error.main'}
            sx={{ mb: 3 }}
          >
            {product.inStock ? 'In Stock' : 'Out of Stock'}
          </Typography>

          {/* Quantity Selector */}
          <TextField
            label="Quantity"
            type="number"
            value={quantity}
            onChange={(e) => onQuantityChange(Math.max(1, Number(e.target.value)))}
            fullWidth
            InputProps={{ inputProps: { min: 1 } }}
            sx={{ mb: 2 }}
          />
          {/* Total Price */}
          <Typography variant="body1" sx={{ fontWeight: 'bold', mb: 2 }}>
            Total Price: Rs. {(product.price * quantity).toLocaleString()}
          </Typography>
          <Box>
          <Typography variant="body2" >
          SKU : N/A
          </Typography>
          <Typography variant="body2">
          Category : {product.category}
          </Typography>
          <Typography variant="body2" sx={{ mb: 2}}>
          Brand : N/A
          </Typography>
          </Box>

          {/* Action Buttons */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 3 }}>
            <Button
              onClick={onClose}
              variant="outlined"
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                px: 3,
              }}
            >
              Cancel
            </Button>
            <Button
              onClick={onAddToCart}
              variant="contained"
              color="primary"
              disabled={!product?.inStock}
              sx={{
                borderRadius: 2,
                textTransform: 'none',
                px: 3,
              }}
            >
              Add to Cart
            </Button>
          </Box>
        </Box>
      </Box>
    </Modal>
  );
};

ProductModal.propTypes = {
  open: PropTypes.bool.isRequired,                // `open` controls whether the modal is open or closed
  onClose: PropTypes.func.isRequired,             // `onClose` is the function to close the modal
  product: PropTypes.shape({                      // `product` is an object with product details
    name: PropTypes.string.isRequired,
    image: PropTypes.string.isRequired,
    price: PropTypes.number.isRequired,
    inStock: PropTypes.bool.isRequired,
    category: PropTypes.string.isRequired,
  }).isRequired,
  quantity: PropTypes.number.isRequired,         // `quantity` is the selected quantity for the product
  onQuantityChange: PropTypes.func.isRequired,    // `onQuantityChange` is the function to handle quantity change
  onAddToCart: PropTypes.func.isRequired,        // `onAddToCart` is the function to handle adding product to cart
};



export default ProductModal;
