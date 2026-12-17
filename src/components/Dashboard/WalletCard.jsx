import PropTypes from 'prop-types';
import { Box, Paper, Typography } from '@mui/material';


export const WalletCard = ({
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
        display: 'flex',
        alignItems: 'center', 
        justifyContent: 'space-between', 
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'divider',
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
      <Typography variant="h5" fontWeight={600}>
          {value}
      </Typography>
      <Typography color="text.secondary" variant="body1" fontWeight={500}>
          {title}
      </Typography>
      </Box>

      <Box
        sx={{
          display: 'flex',
          alignItems: 'center', 
          justifyContent: 'center',
          p: 1.5,
          borderRadius: 1,
          bgcolor: `${iconColor}15`,
          color: iconColor,
        }}
      >
        <Icon sx={{ fontSize: { xs: 30, sm: 40 } }} />
      </Box>
    </Paper>
  );
};

WalletCard.propTypes = {
  title: PropTypes.string.isRequired,
  value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  icon: PropTypes.elementType.isRequired,
  iconColor: PropTypes.string,
};

export default WalletCard;
