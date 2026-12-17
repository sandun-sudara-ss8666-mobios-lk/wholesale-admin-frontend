import { Box, Typography, Grid, useTheme } from '@mui/material';

function CustomerLoyaltyPointSummary() {
  const theme = useTheme();

  return (
    <Box sx={{ backgroundColor: theme.palette.background.paper, boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Typography variant="h6" color={theme.palette.text.primary} sx={{ marginBottom: 2 }}>
        Summary
      </Typography>
      <Grid container spacing={2}>
        {/* Debit Card */}
        <Grid item xs={12} sm={4}>
          <Box
            sx={{
              backgroundColor: theme.palette.custom.wallet.cardBg,
              borderRadius: 2,
              padding: 2,
              boxShadow: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <Typography
              variant="subtitle1"
              color={theme.palette.primary.dark}
              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, fontWeight: theme.typography.h6.fontWeight, fontSize: theme.typography.subtitle1.fontSize, }}
            >
              Debit <span style={{ color: theme.palette.primary.dark }}>Rs. 00.00</span>
            </Typography>
          </Box>
        </Grid>

        {/* Credit Card */}
        <Grid item xs={12} sm={4}>
          <Box
            sx={{
              backgroundColor: theme.palette.custom.wallet.cardBg,
              borderRadius: 2,
              padding: 2,
              boxShadow: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <Typography
              variant="subtitle1"
              color={theme.palette.primary.dark}
              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, fontWeight: theme.typography.h6.fontWeight, fontSize: theme.typography.subtitle1.fontSize, }}
            >
              Credit <span style={{ color: theme.palette.primary.dark }}>Rs. 00.00</span>
            </Typography>
          </Box>
        </Grid>

        {/* Balance Card */}
        <Grid item xs={12} sm={4}>
          <Box
            sx={{
              backgroundColor: theme.palette.custom.wallet.cardBg,
              borderRadius: 2,
              padding: 2,
              boxShadow: 1,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
            }}
          >
            <Typography
              variant="subtitle1"
              color={theme.palette.primary.dark}
              sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 1, fontWeight: theme.typography.h6.fontWeight, fontSize: theme.typography.subtitle1.fontSize, }}
            >
              Balance <span style={{ color: theme.palette.primary.dark }}>Rs. 00.00</span>
            </Typography>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}

export default CustomerLoyaltyPointSummary;
