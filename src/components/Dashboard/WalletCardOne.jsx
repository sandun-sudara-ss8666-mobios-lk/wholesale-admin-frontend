import PropTypes from 'prop-types';
import { Box, Paper, Typography } from '@mui/material';

export const WalletCardOne = ({
  title,
  value,
  icon: Icon,
  iconColor = 'primary.main'
}) => {
  return (
    <Paper
      elevation={0}
      sx={{
        p: { xs: 2, sm: 3 },
        height: '100%',
        display: 'flex',
        flexDirection: 'column',  
        alignItems: 'center', 
        justifyContent: 'center', 
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      {/* Icon in center */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center', 
          justifyContent: 'center',
          p: 1.5,
          borderRadius: 1,
          bgcolor: `${iconColor}15`,
          color: iconColor,
          mb: 2, 
        }}
      >
        <Icon sx={{ fontSize: { xs: 30, sm: 40 } }} />
      </Box>

      {/* Value displayed below the icon */}
      <Typography variant="h5" fontWeight={600} mb={1}>
        {value}
      </Typography>

      {/* Title displayed at the bottom */}
      <Typography color="text.secondary" variant="body1" fontWeight={500}>
        {title}
      </Typography>
    </Paper>
  );
};

WalletCardOne.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  icon: PropTypes.elementType.isRequired,
  iconColor: PropTypes.string,
};

export default WalletCardOne;
