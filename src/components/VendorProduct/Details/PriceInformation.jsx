import { Box, Typography, useTheme } from '@mui/material';
import PropTypes from 'prop-types';

function PriceInformation({product}) {
  const theme = useTheme();

  const formatPrice = (price) => {
    if (typeof price !== "number") return "N/A";
    return new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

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
        <strong>Price Information</strong>
      </Typography>

      {/* Reseller's Selling Price */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>Reseller&apos;s Selling Price:</strong> {formatPrice(product.unitPrice)}
      </Typography>

      {/* Minimum Order Qty */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>Minimum Order Qty:</strong> {product.minimumOrderQty || "" }
      </Typography>

      {/* Current Stock Qty */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>Current Stock Qty:</strong> {product.currentStockQty}
      </Typography>

      {/* Discount Type */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>Discount Type:</strong> {product.discountType}
      </Typography>

      {/* Discount Amount */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>Discount Amount:</strong> {formatPrice(product.discount)}
      </Typography>

      {/* Tax (%) */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>Tax (%):</strong> {product.tax}
      </Typography>

      {/* Tax Calculation */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>Tax Calculation:</strong> {product.taxCalculation}
      </Typography>

      {/* Shipping Method */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>Shipping Method:</strong> {product.shippingMethod}
      </Typography>

      {/* Shipping Cost */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>Shipping Cost:</strong> {formatPrice(product.shippingCost)}
      </Typography>

      {/* Shipping Days */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>Shipping Days:</strong> {product.shippingDays} Days
      </Typography>

      {/* Shipping Cost Multiplied with Quantity */}
      <Typography variant="body1" sx={{ marginBottom: 1 }}>
        <strong>Shipping Cost Multiplied with Quantity:</strong> {product.shippingCostMultiplied}
      </Typography>

      {product.processingFeeEnabled && (
        <Typography variant="body1" sx={{ marginBottom: 1 }}>
          <strong>{product.processingFeeName}:</strong> {formatPrice(product.processingFee)}
        </Typography>
      )}
    </Box>
  );
}
PriceInformation.propTypes = {
  product: PropTypes.shape({
    unitPrice: PropTypes.number,
    minimumOrderQty: PropTypes.number,
    currentStockQty: PropTypes.number,
    discountType: PropTypes.string,
    discount: PropTypes.number,
    tax: PropTypes.number,
    taxCalculation: PropTypes.string,
    shippingMethod: PropTypes.string,
    shippingCost: PropTypes.number,
    shippingDays: PropTypes.number,
    shippingCostMultiplied: PropTypes.number,
    processingFeeEnabled: PropTypes.bool,
    processingFeeName: PropTypes.string,
    processingFee: PropTypes.number,
  }).isRequired,
};

export default PriceInformation;
