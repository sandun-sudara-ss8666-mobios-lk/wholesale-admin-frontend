import { Box, Grid, Typography, useTheme } from '@mui/material';
import {
  ShoppingBagOutlined,
  ShoppingCartOutlined,
  CheckCircleOutlined,
  CancelOutlined,
  ReplayOutlined,
  DoNotDisturbOutlined,
} from '@mui/icons-material';
import PropTypes from 'prop-types';

function CustomerSummary({ orderCount }) {
  const theme = useTheme();

  // Icon mapping with outlined icons
  const iconMap = {
    totalOrderCount: (
      <ShoppingBagOutlined sx={{ fontSize: theme.typography.h2.fontSize, color: theme.palette.text.primary }} />
    ),
    pendingCount: (
      <ShoppingCartOutlined sx={{ fontSize: theme.typography.h2.fontSize, color: theme.palette.text.primary }} />
    ),
    completedCount: (
      <CheckCircleOutlined sx={{ fontSize: theme.typography.h2.fontSize, color: theme.palette.text.primary }} />
    ),
    canceledCount: (
      <CancelOutlined sx={{ fontSize: theme.typography.h2.fontSize, color: theme.palette.text.primary }} />
    ),
    returnCount: (
      <ReplayOutlined sx={{ fontSize: theme.typography.h2.fontSize, color: theme.palette.text.primary }} />
    ),
    failedToDeliverCount: (
      <DoNotDisturbOutlined sx={{ fontSize: theme.typography.h2.fontSize, color: theme.palette.text.primary }} />
    ),
  };

  // Map orderCount data to display items
  const summaryItems = [
    { label: 'Total Orders', value: orderCount?.totalOrderCount, icon: 'totalOrderCount' },
    { label: 'Pending Orders', value: orderCount?.pendingCount, icon: 'pendingCount' },
    { label: 'Completed Orders', value: orderCount?.completedCount, icon: 'completedCount' },
    { label: 'Canceled Orders', value: orderCount?.canceledCount, icon: 'canceledCount' },
    { label: 'Returned Orders', value: orderCount?.returnCount, icon: 'returnCount' },
    { label: 'Failed to Deliver', value: orderCount?.failedToDeliverCount, icon: 'failedToDeliverCount' },
  ];

  return (
    <Box
      sx={{
        backgroundColor: theme.palette.background.paper,
        boxShadow: 1,
        borderRadius: 2,
        padding: 2,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        textAlign: 'center',
      }}
    >
      <Grid container spacing={2}>
        {summaryItems.map((item, index) => (
          <Grid item xs={12} sm={6} md={6} key={index}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                padding: 2,
                backgroundColor: theme.palette.custom.sidebar.hoverBg,
                borderRadius: 2,
              }}
            >
              {/* Icon */}
              <Box sx={{ marginRight: 2 }}>
                {iconMap[item.icon] || null}
              </Box>

              {/* Label and Value */}
              <Box sx={{ display: 'flex', flexDirection: 'column', flexGrow: 1 }}>
                <Typography
                  variant="body1"
                  sx={{
                    fontWeight: theme.typography.fontWeightBold,
                    color: theme.palette.text.primary,
                  }}
                >
                  {item.label}
                </Typography>
              </Box>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: theme.typography.fontWeightBold,
                  color: theme.palette.text.secondary,
                }}
              >
                {item.value}
              </Typography>
            </Box>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}
CustomerSummary.propTypes = {
  orderCount: PropTypes.shape({
    totalOrderCount: PropTypes.number,
    pendingCount: PropTypes.number,
    completedCount: PropTypes.number,
    canceledCount: PropTypes.number,
    returnCount: PropTypes.number,
    failedToDeliverCount: PropTypes.number,
  }),
};

export default CustomerSummary;

