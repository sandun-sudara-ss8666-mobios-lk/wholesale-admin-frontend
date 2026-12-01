import { Box, Typography, alpha, useTheme } from '@mui/material';
import PropTypes from 'prop-types';

const SubscriptionTag = ({ pkg }) => {
  const theme = useTheme();
  const currentDate = new Date();

  // Parse dates only if they are defined
  const expireDate = pkg.expireDate ? new Date(pkg.expireDate.split('/').reverse().join('-')) : null;
  const paymentReminderDate = pkg.paymentReminderDate ? new Date(pkg.paymentReminderDate.split('/').reverse().join('-')) : null;
  const gracePeriodEndDate = pkg.gracePeriodEndDate ? new Date(pkg.gracePeriodEndDate.split('/').reverse().join('-')) : null;

  // Calculate the difference in days
  const daysUntilExpire = expireDate ? Math.ceil((expireDate - currentDate) / (1000 * 60 * 60 * 24)) : null;

  // Determine the message to display
  let tagMessage = '';
  let tagColor = alpha(theme.palette.success.main, 1);
  let borderColor = alpha(theme.palette.success.main, 0.4);

  if (gracePeriodEndDate && currentDate > gracePeriodEndDate) {
    tagMessage = 'EXPIRED';
    tagColor = alpha(theme.palette.error.main, 1);
    borderColor = alpha(theme.palette.error.main, 0.4);
  } else if (expireDate && currentDate > expireDate) {
    tagMessage = 'EXPIRED';
    tagColor = alpha(theme.palette.error.main, 1);
    borderColor = alpha(theme.palette.error.main, 0.4);
  } else if (paymentReminderDate && currentDate > paymentReminderDate) {
    tagMessage = `Expires in ${daysUntilExpire} days`;
    tagColor = alpha(theme.palette.warning.main, 1);
    borderColor = alpha(theme.palette.warning.main, 0.4);
  } else if (pkg.isActive) {
    tagMessage = 'ACTIVE';
    tagColor = alpha(theme.palette.success.main, 1);
    borderColor = alpha(theme.palette.success.main, 0.4);
  }

  // Calculate the width based on the length of the tagMessage
  const messageLength = tagMessage.length;
  const borderWidth = Math.max(56, messageLength * 7); 

  return (
    <>
      <Box
        sx={{
          position: 'absolute',
          top: '8.6px',
          right: '0',
          backgroundColor: 'transparent',
          color: tagColor,
          display: 'flex',
          alignItems: 'center',
          zIndex: 1,
        }}
      >
        <Typography fontWeight={700} sx={{ mr: 0.8, fontSize: theme.typography.caption.fontSize }}>
          {tagMessage}
        </Typography>
      </Box>
      <Box
        sx={{
          position: 'absolute',
          top: '7.8px',
          right: '0',
          width: 0,
          height: 0,
          borderLeft: '12px solid transparent',
          borderRight: tagMessage === 'BEST VALUE' ? `86px solid ${alpha(theme.palette.primary.light, 0.5)}` : `${borderWidth}px solid ${borderColor}`,
          borderBottom: tagMessage === 'BEST VALUE' ? `10px solid ${alpha(theme.palette.primary.light, 0.5)}` : `10px solid ${borderColor}`,
          borderTop: tagMessage === 'BEST VALUE' ? `10px solid ${alpha(theme.palette.primary.light, 0.5)}` : `10px solid ${borderColor}`,
        }}
      />
    </>
  );
};

SubscriptionTag.propTypes = {
  pkg: PropTypes.shape({
    isBestValue: PropTypes.bool,
    isActive: PropTypes.bool,
    expireDate: PropTypes.string,
    paymentReminderDate: PropTypes.string,
    gracePeriodEndDate: PropTypes.string,
  }).isRequired,
};

export default SubscriptionTag;
