import { Box, Typography, alpha, useTheme } from '@mui/material';
import PropTypes from 'prop-types';

const BestValueTag = ({pkg}) => {
  const theme = useTheme();

  return (
  <>
    <Box
      sx={{
        position: 'absolute',
        top: '8.6px',
        right: '0',
        backgroundColor: 'transparent',
        color: pkg.isBestValue ? alpha(theme.palette.primary.main, 1) : alpha(theme.palette.success.main, 1),
        display: 'flex',
        alignItems: 'center',
        zIndex: 1,
      }}
    >
      <Typography fontWeight={700} sx={{mr: 0.8, fontSize: theme.typography.caption.fontSize}}>
          {pkg.isBestValue && 'BEST VALUE' }
          {pkg.isActive && 'ACTIVE'} 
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
        borderRight: pkg.isBestValue ? `86px solid ${alpha(theme.palette.primary.light, 0.5)}` : `56px solid ${alpha(theme.palette.success.main, 0.4)}`,
        borderBottom: pkg.isBestValue ? `10px solid ${alpha(theme.palette.primary.light, 0.5)}` : `10px solid ${alpha(theme.palette.success.main, 0.4)}`,
        borderTop: pkg.isBestValue ? `10px solid ${alpha(theme.palette.primary.light, 0.5)}` : `10px solid ${alpha(theme.palette.success.main, 0.4)}`,
      }}
    />
  </>
  );
};
BestValueTag.propTypes = {
  pkg: PropTypes.shape({
    isBestValue: PropTypes.bool.isRequired,
    isActive: PropTypes.bool.isRequired,
  }).isRequired,
};

export default BestValueTag;