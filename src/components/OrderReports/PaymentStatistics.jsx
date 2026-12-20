import { Box, Typography, Grid, useTheme } from '@mui/material';
import PropTypes from 'prop-types';

function PaymentStatistics({ data }) {
  const theme = useTheme();

  return (
    <Box
      sx={{
        backgroundColor: theme.palette.background.paper,
        boxShadow: 1,
        borderRadius: 2,
        padding: { xs: 2, sm: 3 },
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        height: "100%",
      }}
    >
      {/* Title */}
      <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
        Payment Statistics
      </Typography>

      {/* Total Payments */}
      <Typography
        variant="h3"
        sx={{ mt: { xs: 3, md: 10 }, fontWeight: 700, color: theme.palette.text.primary }}
      >
        ${data.totalPayments.toFixed(2)}
      </Typography>
      <Typography
        variant="body1"
        color={theme.palette.text.secondary}
        sx={{ mb: 2 }}
      >
        Completed Payments
      </Typography>

      {/* Payment Types */}
      <Grid container direction="column" spacing={2} sx={{ mt: { xs: 3, md: 10 }, alignItems: 'flex-start' }}>
        {data.paymentMethods.map((method, index) => (
          <Grid item key={index} sx={{ display: 'flex', alignItems: 'center' }}>
            <Box
              sx={{
                width: 10,
                height: 10,
                borderRadius: '50%',
                backgroundColor: method.color,
                mr: 1,
              }}
            />
            <Typography variant="body2" color={theme.palette.text.secondary}>
              {method.name} (${method.amount.toFixed(2)})
            </Typography>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
}

PaymentStatistics.propTypes = {
  data: PropTypes.shape({
    totalPayments: PropTypes.number.isRequired,
    paymentMethods: PropTypes.arrayOf(
      PropTypes.shape({
        name: PropTypes.string.isRequired,
        amount: PropTypes.number.isRequired,
        color: PropTypes.string.isRequired,
      })
    ).isRequired,
  }).isRequired,
};

export default PaymentStatistics;
