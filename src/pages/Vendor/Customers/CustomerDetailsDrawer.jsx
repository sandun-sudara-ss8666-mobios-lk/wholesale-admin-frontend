import PropTypes from 'prop-types';
import { Box, Button, Chip, Paper, Skeleton, Stack, Table, TableBody, TableCell, TableHead, TableRow, Typography, alpha } from '@mui/material';
import ReusableDrawer from '../../../components/Drawer/ReusableDrawer';
import { formatOrderAmount, formatOrderDateTime, formatOrderMoney } from '../../../components/Orders/Details/orderDetailsUtils';
import { formatStatus } from '../../../config/orderStatuses';

const segmentColors = {
  BRONZE: { bgcolor: '#fff0e7', color: '#793514' },
  SILVER: { bgcolor: '#eaf4f8', color: '#31546b' },
  GOLD: { bgcolor: '#fff5d6', color: '#805406' },
  PLATINUM: { bgcolor: '#f0eaff', color: '#51399a' },
  UNSEGMENTED: { bgcolor: '#f2f3f6', color: '#51586a' },
};

const headingSx = { color: 'text.primary', fontWeight: 700 };
const mutedSx = { color: '#334155' };
const contactLabelSx = { ...mutedSx, fontSize: '0.80rem', fontWeight: 700, whiteSpace: 'nowrap' };
const summaryCardSx = { overflow: 'hidden', borderRadius: 2, borderColor: 'divider', bgcolor: 'background.paper' };

function CustomerDetailsSkeleton() {
  return (
    <Stack spacing={2} role="status" aria-label="Loading customer details" aria-busy="true">
      <Skeleton variant="text" width="62%" height={40} />
      <Skeleton variant="text" width="78%" />
      <Skeleton variant="rounded" height={112} />
      <Skeleton variant="rounded" height={78} />
      <Skeleton variant="rounded" height={78} />
    </Stack>
  );
}

function CustomerSummary({ customer, currency }) {
  const segment = customer.segment || 'UNSEGMENTED';
  return (
    <>
      <Stack direction="row" alignItems="flex-start" justifyContent="space-between" gap={1.5}>
        <Typography component="h3" variant="h5" sx={{ ...headingSx, minWidth: 0, overflowWrap: 'anywhere' }}>
          {customer.name || customer.email || 'Guest customer'}
        </Typography>
        <Chip
          size="small"
          label={segment === 'UNSEGMENTED' ? 'Unsegmented' : formatStatus(segment)}
          sx={{ flexShrink: 0, fontWeight: 700, ...segmentColors[segment] }}
        />
      </Stack>
      <Paper component="dl" variant="outlined" sx={{ ...summaryCardSx, p: 1.5, mt: 2, mb: 2.5, display: 'grid', rowGap: 1.25 }}>
        <Box sx={{ display: 'grid', gridTemplateColumns: '104px minmax(0, 1fr)', columnGap: 1 }}>
          <Typography component="dt" variant="body2" sx={contactLabelSx}>Email</Typography>
          <Typography component="dt" variant="body2" sx={{ m: 0, color: 'text.primary', fontSize: '0.75rem',fontWeight: 400, overflowWrap: 'anywhere' }}>{customer.email || 'No email'}</Typography>
        </Box>
        <Box sx={{ display: 'grid', gridTemplateColumns: '104px minmax(0, 1fr)', columnGap: 1 }}>
          <Typography component="dt" variant="body2" sx={contactLabelSx}>Phone number</Typography>
          <Typography component="dt" variant="body2" sx={{ m: 0, color: 'text.primary', fontSize: '0.75rem',fontWeight: 400, overflowWrap: 'anywhere' }}>{customer.phone || 'No phone'}</Typography>
        </Box>
      </Paper>
      <Paper variant="outlined" sx={summaryCardSx}>
        <Table size="small" aria-label="Customer order and spend comparison" sx={{ '& .MuiTableCell-root': { borderBottom: 0, px: 1.5, py: 1 } }}>
          <TableHead>
            <TableRow>
              <TableCell sx={{ width: '42%' }} />
              <TableCell align="right" sx={headingSx}>Last 30 days</TableCell>
              <TableCell align="right" sx={headingSx}>All time</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow>
              <TableCell component="th" scope="row" sx={contactLabelSx}>Fulfilled orders</TableCell>
              <TableCell align="right">{customer.last30Count ?? 0}</TableCell>
              <TableCell align="right">{customer.allCount ?? 0}</TableCell>
            </TableRow>
            <TableRow>
              <TableCell component="th" scope="row" sx={contactLabelSx}>Spend ({currency})</TableCell>
              <TableCell align="right">{formatOrderAmount(customer.last30Spend)}</TableCell>
              <TableCell align="right">{formatOrderAmount(customer.allSpend)}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </Paper>
    </>
  );
}

function RecentOrder({ order, fallbackCurrency }) {
  const delivered = String(order.status).toUpperCase() === 'DELIVERED';
  return (
    <Paper component="li" variant="outlined" sx={{ listStyle: 'none', p: 1.5, borderRadius: 2, borderColor: 'divider', bgcolor: 'background.paper' }}>
      <Stack direction="row" justifyContent="space-between" alignItems="flex-start" gap={1}>
        <Typography variant="body2" sx={{ ...headingSx, overflowWrap: 'anywhere' }}>{order.order_id || `Order #${order.id}`}</Typography>
        <Typography variant="body2" sx={{ ...headingSx, textAlign: 'right', whiteSpace: 'nowrap' }}>{formatOrderMoney(order.total, order.currency || fallbackCurrency)}</Typography>
      </Stack>
      <Stack direction="row" justifyContent="space-between" alignItems="center" gap={1} sx={{ mt: 0.75 }}>
        <Typography variant="body2" sx={mutedSx}>{formatOrderDateTime(order.created_datetime)}</Typography>
        <Chip
          size="small"
          label={formatStatus(order.status)}
          sx={(theme) => ({ height: 24, flexShrink: 0, fontWeight: 700, color: delivered ? theme.palette.success.dark : '#334155', bgcolor: delivered ? alpha(theme.palette.success.main, 0.12) : theme.palette.background.default })}
        />
      </Stack>
    </Paper>
  );
}

export default function CustomerDetailsDrawer({ open, onClose, loading, error, onRetry, detail, currency = 'LKR' }) {
  const customer = detail?.customer;
  const orders = detail?.orders ?? [];
  return (
    <ReusableDrawer
      open={open}
      onClose={onClose}
      title="Customer details"
      size="sm"
      hideFooter
      bodySx={{ bgcolor: 'background.default' }}
    >
      {loading ? <CustomerDetailsSkeleton /> : error ? (
        <Box role="alert" sx={{ py: 1 }}>
          <Typography component="h3" variant="subtitle1" sx={headingSx}>Couldn’t load customer details</Typography>
          <Typography variant="body2" sx={{ ...mutedSx, mt: 0.5, mb: 1.5 }}>Check your connection and try again.</Typography>
          <Button variant="contained" color="secondary" onClick={onRetry}>Try again</Button>
        </Box>
      ) : customer && orders.length === 0 ? (
        <Box role="status" sx={{ py: 1 }}>
          <Typography component="h3" variant="subtitle1" sx={headingSx}>No orders yet</Typography>
          <Typography variant="body2" sx={{ ...mutedSx, mt: 0.5 }}>This customer’s orders will appear here.</Typography>
        </Box>
      ) : customer ? (
        <>
          <CustomerSummary customer={customer} currency={currency} />
          <Typography component="h3" variant="subtitle1" sx={{ ...headingSx, mt: 2.5, mb: 1 }}>Recent orders</Typography>
          <Stack component="ul" spacing={1} sx={{ p: 0, m: 0 }}>
            {orders.map((order) => <RecentOrder key={order.id} order={order} fallbackCurrency={currency} />)}
          </Stack>
        </>
      ) : null}
    </ReusableDrawer>
  );
}

CustomerDetailsDrawer.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  loading: PropTypes.bool.isRequired,
  error: PropTypes.string,
  onRetry: PropTypes.func.isRequired,
  detail: PropTypes.object,
  currency: PropTypes.string,
};

CustomerSummary.propTypes = { customer: PropTypes.object.isRequired, currency: PropTypes.string.isRequired };
RecentOrder.propTypes = { order: PropTypes.object.isRequired, fallbackCurrency: PropTypes.string.isRequired };
