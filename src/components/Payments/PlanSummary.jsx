import {
    Box,
    Card,
    Typography,
    List,
    ListItem,
    ListItemIcon,
    ListItemText,
    useTheme,
  } from '@mui/material';
  import CheckCircleIcon from '@mui/icons-material/CheckCircle';
  import FolderIcon from '@mui/icons-material/Folder';
  import PropTypes from 'prop-types';
  import {
    getSubscriptionPriceLabels,
    getVisiblePlanFeatures,
  } from '../Settings/BundlesAndSubscriptions/subscriptionPlanDisplay';

  const PlanSummary = ({ subscription }) => {
    const theme = useTheme();

    if (!subscription) {
      return (
        <Box
          sx={{
            minHeight: { xs: 240, md: '90vh' },
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <Typography variant="h5" color="textSecondary">
            No subscription selected.
          </Typography>
        </Box>
      );
    }
  
    const features = getVisiblePlanFeatures(subscription.features);
    const priceLabels = getSubscriptionPriceLabels(subscription);
      
      
    return (
      <Box
        sx={{
          minHeight: { xs: 'auto', md: '90vh' },
          bgcolor: (theme) => `${theme.palette.primary.light}40`,
          border: `2px solid ${theme.palette.primary.main}`,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          pt: { xs: 4, md: 8 },
          pb: { xs: 4, md: 2 },
          px: 2,
          borderRadius: 2,
        }}
      >
        <Typography variant="h4" color="black" align="center" sx={{ mb: 4 }}>
          Subscribe and start saving
          <br />
          your money today!
        </Typography>
  
        <Card
          sx={{
            maxWidth: 400,
            width: '100%',
            borderRadius: 3,
            p: 2,
            mb: 2,
            bgcolor: 'white',
          }}
        >
          <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
            <Box
              component="div"
              sx={{
                bgcolor: '#ff7f50',
                width: 40,
                height: 40,
                borderRadius: 1,
                mr: 2,
                flexShrink: 0,
              }}
            >
              <FolderIcon sx={{ color: 'white', fontSize: 24, m: 1 }} />
            </Box>
            <Box sx={{ minWidth: 0 }}>
              <Typography variant="subtitle3" sx={{ fontWeight: 'medium' }}>
                {subscription.title}
              </Typography>
              <Typography variant="h6" sx={{ fontWeight: 'bold' }}>
                {priceLabels.monthly}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {priceLabels.setup}
              </Typography>
            </Box>
          </Box>
        </Card>
  
        <List sx={{ width: '100%', maxWidth: 400 }}>
          {features.map((feature, index) => (
            <ListItem key={`${feature}-${index}`}>
              <ListItemIcon>
                <CheckCircleIcon sx={{ color: '#4CAF50', fontSize: 20 }} />
              </ListItemIcon>
              <ListItemText
                primary={feature}
                sx={{
                  color: 'black',
                  '.MuiListItemText-primary': {
                    color: 'black',
                  },
                }}
              />
            </ListItem>
          ))}
        </List>
      </Box>
    );
  };

  export default PlanSummary;

  PlanSummary.propTypes = {
    subscription: PropTypes.shape({
      title: PropTypes.string.isRequired,
      monthly_price: PropTypes.number,
      setup_price: PropTypes.number,
      features: PropTypes.arrayOf(PropTypes.object),
    }).isRequired,
  };
