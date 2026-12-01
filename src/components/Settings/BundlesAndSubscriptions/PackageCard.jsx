import { Paper, Typography, Button, Box, alpha, useTheme } from '@mui/material';
import { Check } from '@mui/icons-material';
import PropTypes from 'prop-types';
import SubscriptionTag from './SubscriptionTag';
import { useUserRole } from '../../../hooks/useUserData';
import { useNavigate } from 'react-router-dom'; 
import {
  getSubscriptionPriceLabels,
  getVisiblePlanFeatures,
} from './subscriptionPlanDisplay';

const PackageCard = ({ pkg, onAssign }) => {
  const theme = useTheme();
  const userRole = useUserRole();
  const navigate = useNavigate(); 
  const priceLabels = getSubscriptionPriceLabels(pkg);
  const features = getVisiblePlanFeatures(pkg.features);

  const handleAssign = () => {
    onAssign?.(pkg);
  };

  const handleBuyNow = () => {
    if (userRole === 'Vendor') {
      navigate('/payment', { state: { subscription: pkg } });
    }
  };

  // Determine the background and border color
  const getColors = () => {
    const currentDate = new Date();

    // Parse dates only if they are defined
    const expireDate = pkg.expireDate ? new Date(pkg.expireDate.split('/').reverse().join('-')) : null;
    const paymentReminderDate = pkg.paymentReminderDate ? new Date(pkg.paymentReminderDate.split('/').reverse().join('-')) : null;
    const gracePeriodEndDate = pkg.gracePeriodEndDate ? new Date(pkg.gracePeriodEndDate.split('/').reverse().join('-')) : null;

    if (gracePeriodEndDate && currentDate > gracePeriodEndDate) {
        return {
            backgroundColor: alpha(theme.palette.error.main, 0.3),
            borderColor: theme.palette.error.main
        };
    } else if (expireDate && currentDate > expireDate) {
        return {
            backgroundColor: alpha(theme.palette.error.main, 0.3),
            borderColor: theme.palette.error.main
        };
    } else if (paymentReminderDate && currentDate > paymentReminderDate) {
        return {
            backgroundColor: alpha(theme.palette.warning.main, 0.3),
            borderColor: theme.palette.warning.main
        };
    }
    return {
        backgroundColor: pkg.isBestValue
            ? alpha(theme.palette.primary.light, 0.2)
            : pkg.isActive
            ? alpha(theme.palette.success.main, 0.2)
            : 'white',
        borderColor: pkg.isBestValue
            ? theme.palette.primary.main
            : pkg.isActive
            ? theme.palette.success.main
            : alpha(theme.palette.text.secondary, 0.5)
    };
};

  const { backgroundColor, borderColor } = getColors();

  return (
    <Paper
      elevation={3}
      sx={{
        p: 2,
        border: `2px solid ${borderColor}`,
        bgcolor: backgroundColor,
        borderRadius: '8px',
        position: 'relative',
        minHeight: '350px',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Box flexGrow={1}>
        {(pkg.isBestValue || pkg.isActive) && <SubscriptionTag pkg={pkg} />}
        <Typography variant="h6" gutterBottom>
          {pkg.title}
        </Typography>
        <Typography variant="h6" gutterBottom>
          {priceLabels.monthly}
        </Typography>
        <Typography color="text.secondary" variant="body2" sx={{ mb: 2 }}>
          {priceLabels.setup}
        </Typography>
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
          {features.map((feature, index) => (
            <Box key={`${feature}-${index}`} sx={{ display: 'flex', alignItems: 'flex-start', mb: 1 }}>
              <Check sx={{ flexShrink: 0, mr: 1 }} />
              <Typography variant="body2">{feature}</Typography>
            </Box>
          ))}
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
    </Paper>
  );
};

PackageCard.propTypes = {
  pkg: PropTypes.shape({
    title: PropTypes.string.isRequired,
    monthly_price: PropTypes.number,
    setup_price: PropTypes.number,
    features: PropTypes.arrayOf(
      PropTypes.shape({
        id: PropTypes.number,
        name: PropTypes.string,
        type: PropTypes.string,
        value: PropTypes.oneOfType([PropTypes.string, PropTypes.number, PropTypes.bool]),
        display_text: PropTypes.string,
      }),
    ),
    isBestValue: PropTypes.bool,
    isActive: PropTypes.bool,
    expireDate: PropTypes.string,
    paymentReminderDate: PropTypes.string,
    gracePeriodEndDate: PropTypes.string,
    package_color: PropTypes.string,
  }).isRequired,
  onAssign: PropTypes.func,
};

export default PackageCard;
