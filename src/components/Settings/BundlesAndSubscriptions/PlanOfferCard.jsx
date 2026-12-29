import PropTypes from 'prop-types';
import { Box, Button, Chip, Divider, Paper, Stack, Typography } from '@mui/material';
import { alpha } from '@mui/material/styles';
import { CheckCircleOutline, Inventory2Outlined, WorkspacePremiumOutlined } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useUserRole } from '../../../hooks/useUserData';
import { purchaseDetails } from '../../../utils/purchaseDetails';

export default function PlanOfferCard({ pkg, kind, onAssign }) {
  const role = useUserRole();
  const navigate = useNavigate();
  const details = purchaseDetails(pkg, kind);
  const bundle = kind === 'bundle';
  const Icon = bundle ? Inventory2Outlined : WorkspacePremiumOutlined;
  const past = value => value && Date.now() > new Date(value.split('/').reverse().join('-')).getTime();
  const tone = past(pkg.expireDate) || past(pkg.gracePeriodEndDate) ? 'error'
    : past(pkg.paymentReminderDate) ? 'warning' : pkg.isBestValue ? 'primary' : pkg.isActive ? 'success' : null;
  return <Paper variant="outlined" sx={{ p: 2.5, borderRadius: 3, height: '100%', display: 'flex', flexDirection: 'column', gap: 2,
    bgcolor: theme => pkg.package_color || (tone ? alpha(theme.palette[tone].main, 0.12) : theme.palette.background.paper),
    borderColor: tone ? `${tone}.main` : 'divider',
    boxShadow: '0 4px 20px #173e6510', transition: 'box-shadow .2s', '&:hover': { boxShadow: '0 8px 28px #173e6520' } }}>
    <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
      <Box sx={{ p: 1, bgcolor: 'action.hover', color: 'primary.main', borderRadius: 2, display: 'flex' }}><Icon /></Box>
      <Chip size="small" variant="outlined" color={pkg.isActive ? 'success' : 'primary'} label={pkg.isActive ? 'Current package' : bundle ? 'Add-on bundle' : 'Subscription'} />
    </Stack>
    <Box><Typography variant="h6" fontWeight={700}>{details.title}</Typography><Typography variant="body2" color="text.secondary">{details.durationLabel} validity</Typography></Box>
    <Box><Typography variant="h5" fontWeight={800}>{details.priceLabel}</Typography><Typography variant="caption" color="text.secondary">{bundle ? 'One-time payment' : 'Per subscription term'}</Typography></Box>
    <Divider />
    <Stack spacing={1.25} sx={{ flex: 1 }}>{details.benefits.map((benefit, index) =>
      <Stack direction="row" spacing={1} key={index} alignItems="flex-start"><CheckCircleOutline color="success" sx={{ fontSize: 18, mt: 0.25 }} /><Typography variant="body2">{benefit}</Typography></Stack>)}</Stack>
    {pkg.expireDate && <Typography variant="caption" color="text.secondary">Expires {pkg.expireDate}</Typography>}
    {role === 'Vendor' && (!pkg.isActive || !bundle) && <Button fullWidth variant="contained" disabled={!details.valid}
      onClick={() => navigate({ pathname: bundle ? '/bundle-payment' : '/payment', search: '?package=' + pkg.id },
        { state: { subscription: { ...pkg, renewal: Boolean(pkg.isActive && !bundle) } } })}>
      {pkg.isActive ? 'Renew plan' : bundle ? 'Buy bundle' : 'Choose plan'}
    </Button>}
    {role === 'Admin' && onAssign && !pkg.isActive && <Button fullWidth variant="outlined" onClick={() => onAssign(pkg)}>Assign package</Button>}
  </Paper>;
}
PlanOfferCard.propTypes = { pkg: PropTypes.object.isRequired, kind: PropTypes.oneOf(['bundle', 'subscription']).isRequired, onAssign: PropTypes.func };
