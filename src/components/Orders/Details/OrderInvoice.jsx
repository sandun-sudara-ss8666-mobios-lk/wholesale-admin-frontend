import PropTypes from 'prop-types';
import { Box, Typography, Divider, Grid, useTheme } from '@mui/material';

function OrderInvoice({ invoiceData }) {
  const currency = invoiceData.currency || 'LKR';
  const theme = useTheme();

  return (
    <Box
      sx={{
        backgroundColor: theme.palette.background.paper,
        boxShadow: 1,
        borderRadius: 2,
        padding: { xs: 2, sm: 3 },
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Grid container spacing={2}>
        {/* Line Items */}
        {invoiceData.items.map((item, index) => (
          <Grid
            item
            key={index}
            xs={12}
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              gap: 1.5,
              marginBottom: 1,
            }}
          >
            <Typography
              variant="body2"
              color={theme.palette.text.primary}
              sx={{ fontWeight: 500 }}
            >
              {item.label}
            </Typography>
            <Typography
              variant="body2"
              color={theme.palette.text.secondary}
            >
              {currency} {item.value.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </Typography>
          </Grid>
        ))}

        {/* Divider */}
        <Grid item xs={12}>
          <Divider sx={{ marginY: 2 }} />
        </Grid>

        {/* Total */}
        <Grid
          item
          xs={12}
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: 1.5,
            marginTop: 1,
          }}
        >
          <Typography
            variant="h6"
            color={theme.palette.text.primary}
            sx={{ fontWeight: 'bold' }}
          >
            TOTAL
          </Typography>
          <Typography
            variant="h6"
            color={theme.palette.text.primary}
            sx={{ fontWeight: 'bold' }}
          >
            {currency} {invoiceData.total.toLocaleString(undefined, { minimumFractionDigits: 2 })}
          </Typography>
        </Grid>
      </Grid>
    </Box>
  );
}
OrderInvoice.propTypes = {
  invoiceData: PropTypes.shape({
    currency: PropTypes.string,
    items: PropTypes.arrayOf(
      PropTypes.shape({
        label: PropTypes.string.isRequired,
        value: PropTypes.number.isRequired,
      })
    ).isRequired,
    total: PropTypes.number.isRequired,
  }).isRequired,
};

export default OrderInvoice;