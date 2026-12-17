import { Chip } from '@mui/material';
import PropTypes from 'prop-types';
import { formatStatus, orderStatuses } from '../../config/orderStatuses';

export default function OrderStatusChip({ status }) {
  const style = orderStatuses[status];
  return (
    <Chip
      label={formatStatus(status)}
      size="small"
      sx={{
        color: style?.color || '#334155',
        bgcolor: style?.background || '#e2e8f0',
        fontWeight: 600,
        height: 'auto',
        minHeight: 26,
        '& .MuiChip-label': { whiteSpace: 'nowrap', textAlign: 'center', py: 0.5, px: 1.25 },
      }}
    />
  );
}

OrderStatusChip.propTypes = { status: PropTypes.string };
