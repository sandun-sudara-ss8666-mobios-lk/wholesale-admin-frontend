import { Paper, Typography, Button, Box, alpha, useTheme } from '@mui/material';
import { Check } from '@mui/icons-material';
import PropTypes from 'prop-types';
import BestValueTag from './BestValueTag';
import { useUserRole } from '../../../hooks/useUserData';
import BuyNowModal from './BuyNowModal';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

const BundleCard = ({ pkg, onAssign }) => {
  const theme = useTheme();
  const userRole = useUserRole();
  const navigate = useNavigate(); 
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleAssign = () => {
    onAssign(pkg);
  };

  const handleBuyNow = () => {
    if (userRole === 'Vendor') {
      navigate('/bundle-payment', { state: { subscription: pkg } });
    }
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
  };

  // Helper Function to Format Price in Sri Lankan Rupees
  const formatPrice = (price) => {
    if (typeof price !== "number") return "N/A";
    return new Intl.NumberFormat("en-LK", {
      style: "currency",
      currency: "LKR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(price);
  };

  // Determine the background color
  const getBackgroundColor = () => {
    if (pkg.package_color) {
      return pkg.package_color;
    }
    return pkg.isBestValue
      ? alpha(theme.palette.primary.light, 0.2)
      : pkg.isActive
      ? alpha(theme.palette.success.main, 0.2)
      : 'white';
  };

  return (
    <Paper
      elevation={3}
      sx={{
        p: 2,
        border: pkg.isBestValue
          ? `2px solid ${theme.palette.primary.main}`
          : pkg.isActive
          ? `2px solid ${theme.palette.success.main}`
          : `2px solid ${alpha(theme.palette.text.secondary, 0.5)}`,
        bgcolor: getBackgroundColor(),
        borderRadius: '8px',
        position: 'relative',
        height: '300px', // Set a fixed height for the card
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box flexGrow={1}>
        {(pkg.isBestValue || pkg.isActive) && <BestValueTag pkg={pkg} />}
        <Typography variant="h6" gutterBottom>
          {pkg.title}
        </Typography>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'left' }}>
          <Typography variant="h6" gutterBottom>
            {formatPrice(pkg.price)}
          </Typography>
          <Typography color='gray' variant="body1" gutterBottom>
            /month
          </Typography>
        </Box>
        {pkg.isActive ? (
          <Box sx={{ flex: 1 }} />
        ) : (
          <>
            {userRole === 'Admin' && (
              <Button variant="contained" color='primary' fullWidth sx={{ mb: 2 }} onClick={handleAssign}>
                Add
              </Button>
            )}
               {userRole === 'Vendor' && (
              <Button variant="contained" color='primary' fullWidth sx={{ mb: 2 }} onClick={handleBuyNow}>
                Upgrade
              </Button>
            )}
          </>
        )}
        <Box>
          {pkg.product_count > 0 && (
            <Typography variant="body2" sx={{ mb: 1 }}>
              <Check sx={{ verticalAlign: 'middle', mr: 1 }} />
              {pkg.product_count} Products for month
            </Typography>
          )}
          {pkg.banner_count > 0 && (
            <Typography variant="body2" sx={{ mb: 1 }}>
              <Check sx={{ verticalAlign: 'middle', mr: 1 }} />
              {pkg.banner_count} Banners for month
            </Typography>
          )}
          {pkg.feature_product_count > 0 && (
            <Typography variant="body2" sx={{ mb: 1 }}>
              <Check sx={{ verticalAlign: 'middle', mr: 1 }} />
              {pkg.feature_product_count} Feature Products for month
            </Typography>
          )}
        </Box>
      </Box>

      <Box sx={{ mt: 'auto' }}>
        {pkg.expireDate ? (
          <Typography variant="body2" color='gray' display="block">
            {`Expires on ${pkg.expireDate}`}
          </Typography>
        ) : (
          <Typography variant="caption" color='gray' display="block">
            Sales tax and VAT may apply
          </Typography>
        )}
      </Box>

      <BuyNowModal
        open={isModalOpen}
        onClose={handleCloseModal}
        pkg={pkg}
      />
    </Paper>
  );
};

BundleCard.propTypes = {
  pkg: PropTypes.shape({
    title: PropTypes.string.isRequired,
    price: PropTypes.string.isRequired,
    isBestValue: PropTypes.bool,
    product_count: PropTypes.number.isRequired,
    banner_count: PropTypes.number.isRequired,
    feature_product_count: PropTypes.number.isRequired,
    is_quotation_enabled: PropTypes.bool,
    is_search_priority_enabled: PropTypes.bool,
    isActive: PropTypes.bool,
    expireDate: PropTypes.string,
    package_color: PropTypes.string,
  }).isRequired,
  onAssign: PropTypes.func.isRequired,
};

export default BundleCard;
