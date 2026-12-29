import { Box, Chip, Divider, Paper, Stack, Typography } from '@mui/material';
import { CheckCircleOutline, Inventory2Outlined, Schedule } from '@mui/icons-material';
import PropTypes from 'prop-types';
import { purchaseDetails, formatPurchasePrice } from '../../utils/purchaseDetails';

export default function PlanSummary({ subscription, kind = 'subscription' }) {
  if (!subscription) return null;
  const details = purchaseDetails(subscription, kind);
  return <Paper variant="outlined" sx={{ p: { xs: 2.5, md: 3 }, borderRadius: 3, bgcolor: 'background.paper' }}>
    <Stack spacing={2.5}>
      <Stack direction="row" spacing={1.5} alignItems="center">
        <Box sx={{ p: 1.25, borderRadius: 2, bgcolor: 'action.hover', color: 'primary.main', display: 'flex' }}><Inventory2Outlined /></Box>
        <Box><Typography variant="overline" color="text.secondary">Order summary</Typography><Typography variant="h6" fontWeight={700}>{details.title}</Typography></Box>
      </Stack>
      <Box><Typography variant="h4" fontWeight={800}>{details.priceLabel}</Typography><Typography variant="body2" color="text.secondary">{kind === 'bundle' ? 'One-time bundle payment' : 'Subscription fee per term'}</Typography></Box>
      <Chip icon={<Schedule />} label={'Valid for ' + details.durationLabel} variant="outlined" sx={{ alignSelf: 'flex-start' }} />
      <Divider />
      <Box><Typography variant="subtitle2" sx={{ mb: 1.5 }}>What is included</Typography>
        <Stack spacing={1.25}>{details.benefits.length ? details.benefits.map((benefit, index) =>
          <Stack key={index} direction="row" spacing={1} alignItems="flex-start"><CheckCircleOutline color="success" sx={{ fontSize: 18, mt: 0.25 }} /><Typography variant="body2">{benefit}</Typography></Stack>
        ) : <Typography variant="body2" color="text.secondary">Access and limits included in your selected plan.</Typography>}</Stack>
      </Box>
      <Divider />
      <Stack direction="row" justifyContent="space-between"><Typography variant="subtitle2">Total due</Typography><Typography fontWeight={800}>{details.priceLabel}</Typography></Stack>
      {kind !== 'bundle' && details.setupPrice > 0 && <Typography variant="caption" color="text.secondary">Plan setup fee: {formatPurchasePrice(details.setupPrice)} (not included in this payment).</Typography>}
      <Typography variant="caption" color="text.secondary">Bank transfer purchases are activated after payment verification. Bundle validity starts on approval.</Typography>
    </Stack>
  </Paper>;
}
PlanSummary.propTypes = { subscription: PropTypes.object, kind: PropTypes.oneOf(['subscription', 'bundle']) };
