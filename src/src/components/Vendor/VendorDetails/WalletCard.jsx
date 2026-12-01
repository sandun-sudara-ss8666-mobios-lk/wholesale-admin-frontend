import { Box, Typography, Card, } from '@mui/material';
import PropTypes from 'prop-types';
import { useTheme } from '@mui/material/styles';

const WalletCard = ({ amount, label, icon }) => {

    const theme = useTheme();

  return (
    <Card sx={{ display: 'flex', alignItems: 'center', padding: 2, marginBottom: 2, borderRadius: 2, bgcolor: theme.palette.background.default, }}>
      <Box sx={{ flex: 1 }}>
        <Typography variant="h6" fontWeight="bold" color="text.secondary">
          {amount}
        </Typography>
        <Typography variant="subtitle1" color="text.secondary">
          {label}
        </Typography>
      </Box>
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 1, backgroundColor: 'rgba(0, 0, 0, 0.05)', borderRadius: '50%' }}>
        <img src={icon} alt="Icon" />
      </Box>
    </Card>
  );
};
WalletCard.propTypes = {
  amount: PropTypes.number.isRequired,
  label: PropTypes.string.isRequired,
  icon: PropTypes.element.isRequired,
};

export default WalletCard;
