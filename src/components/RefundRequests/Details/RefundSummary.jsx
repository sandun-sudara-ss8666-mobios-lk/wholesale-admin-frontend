import { Box, Typography, Button, useTheme } from '@mui/material';
import PropTypes from 'prop-types';

function RefundSummary({ data }) {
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
        <strong>Refund Summary</strong>
      </Typography>

      {/* Refund Details */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          gap: 0.7, // Space between rows
        }}
      >
        {/* Refund ID Row */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ width: { xs: 120, sm: '158px' }, flexShrink: 0, textAlign: 'left' }}
          >
            <strong>Refund ID</strong>
          </Typography>
          <Typography
            variant="body2"
            sx={{ width: '10px', flexShrink: 0, textAlign: 'center', marginLeft: 1 }}
            color="text.secondary"
          >
            :
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ marginLeft: 1, minWidth: 0, overflowWrap: 'anywhere' }}
          >
            {data.refundId}
          </Typography>
        </Box>

        {/* Refund Requested Date Row */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ width: { xs: 120, sm: '158px' }, flexShrink: 0, textAlign: 'left' }}
          >
            <strong>Refund Requested Date</strong>
          </Typography>
          <Typography
            variant="body2"
            sx={{ width: '10px', flexShrink: 0, textAlign: 'center', marginLeft: 1 }}
            color="text.secondary"
          >
            :
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ marginLeft: 1, minWidth: 0, overflowWrap: 'anywhere' }}
          >
            {data.requestedDate}
          </Typography>
        </Box>

        {/* Refund Status Row */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ width: { xs: 120, sm: '158px' }, flexShrink: 0, textAlign: 'left' }}
          >
            <strong>Refund Status</strong>
          </Typography>
          <Typography
            variant="body2"
            sx={{ width: '10px', flexShrink: 0, textAlign: 'center', marginLeft: 1 }}
            color="text.secondary"
          >
            :
          </Typography>
          <Box
            component="span"
            sx={{
              backgroundColor:
              data.status === 'PENDING'
                ? theme.palette.warning.main
                : data.status === 'APPROVED'
                ? theme.palette.success.main
                : data.status === 'REJECT'
                ? theme.palette.error.main
                : theme.palette.grey[500], // Default color if status is unknown
              color: theme.palette.common.white,
              padding: '2px 6px',
              borderRadius: 1,
              fontSize: '12px',
              marginLeft: 1,
            }}
          >
            {data.status}
          </Box>
        </Box>

        {/* Payment Method Row */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ width: { xs: 120, sm: '158px' }, flexShrink: 0, textAlign: 'left' }}
          >
            <strong>Payment Method</strong>
          </Typography>
          <Typography
            variant="body2"
            sx={{ width: '10px', flexShrink: 0, textAlign: 'center', marginLeft: 1 }}
            color="text.secondary"
          >
            :
          </Typography>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ marginLeft: 1, minWidth: 0, overflowWrap: 'anywhere' }}
          >
            {data.paymentMethod}
          </Typography>
        </Box>

        {/* Order Details Row */}
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <Typography
            variant="body2"
            color="text.secondary"
            sx={{ width: { xs: 120, sm: '158px' }, flexShrink: 0, textAlign: 'left' }}
          >
            <strong>Order Details</strong>
          </Typography>
          <Typography
            variant="body2"
            sx={{ width: '10px', flexShrink: 0, textAlign: 'center', marginLeft: 1 }}
            color="text.secondary"
          >
            :
          </Typography>
          <Button
            variant="outlined"
            size="small"
            href={data.orderDetailsLink}
            sx={{ textTransform: 'none', fontSize: '12px', marginLeft: 1 }}
          >
            View Details
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

RefundSummary.propTypes = {
  data: PropTypes.shape({
    refundId: PropTypes.string.isRequired,
    requestedDate: PropTypes.string.isRequired,
    status: PropTypes.string.isRequired,
    paymentMethod: PropTypes.string.isRequired,
    orderDetailsLink: PropTypes.string.isRequired,
  }).isRequired,
};

export default RefundSummary;
