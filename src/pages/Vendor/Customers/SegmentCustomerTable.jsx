import PropTypes from 'prop-types';
import { Box, Button, Chip, MenuItem, Stack, TableCell, TableRow, TextField, Typography } from '@mui/material';
import { DownloadOutlined, SearchOutlined } from '@mui/icons-material';
import CategorySetupTable from '../../../components/CategorySetup/CategorySetupTable';
import { formatOrderMoney } from '../../../components/Orders/Details/orderDetailsUtils';

const columns = [
  { id: 'customer', label: 'Customer / ID', skeleton: 'name' },
  { id: 'orders', label: 'Orders last 30 days' },
  { id: 'spend', label: 'Spend last 30 days' },
  { id: 'total', label: 'All time spend' },
  { id: 'segment', label: 'Segment' },
  { id: 'active', label: 'Last active' },
  { id: 'action', label: 'Action', skeleton: 'action' },
];
const segmentColors = {
  BRONZE: { bgcolor: '#fff0e7', color: '#793514', borderColor: '#d59a78' },
  SILVER: { bgcolor: '#eaf4f8', color: '#31546b', borderColor: '#a6c0d0' },
  GOLD: { bgcolor: '#fff5d6', color: '#805406', borderColor: '#e0bf6c' },
  PLATINUM: { bgcolor: '#f0eaff', color: '#51399a', borderColor: '#b7a5e4' },
  UNSEGMENTED: { bgcolor: '#f2f3f6', color: '#51586a', borderColor: '#c9ced8' },
};

export default function SegmentCustomerTable({ data, loading, search, onSearch, segment, onSegment, page, onPage, onExport, onView }) {
  const customers = data?.customers ?? [];
  const total = data?.total ?? 0;
  const currency = data?.currency || 'LKR';
  const money = (value) => formatOrderMoney(value, currency);
  const toolbar = (
    <Stack direction="row" gap={1} flexWrap="wrap" useFlexGap sx={{ width: '100%' }}>
      <TextField size="small" type="search" label="Search customers" placeholder="Name, email, phone, or ID" value={search} onChange={(event) => onSearch(event.target.value)} InputProps={{ startAdornment: <SearchOutlined fontSize="small" sx={{ mr: 1, color: 'text.secondary' }} /> }} sx={{ flex: '1 1 210px', minWidth: 180 }} />
      <TextField select size="small" label="Segment" value={segment} onChange={(event) => onSegment(event.target.value)} sx={{ flex: '0 1 150px', minWidth: 140 }}>
        {['ALL', 'BRONZE', 'SILVER', 'GOLD', 'PLATINUM', 'UNSEGMENTED'].map((name) => <MenuItem key={name} value={name}>{name === 'ALL' ? 'All segments' : name === 'UNSEGMENTED' ? 'Unsegmented' : name}</MenuItem>)}
      </TextField>
      <Button size="small" variant="outlined" startIcon={<DownloadOutlined />} onClick={onExport} sx={{ whiteSpace: 'nowrap' }}>Export CSV</Button>
    </Stack>
  );
  return (
    <CategorySetupTable
      title="Customer segmentation & orders"
      countLabel={`${total.toLocaleString()} ${total === 1 ? 'customer' : 'customers'}`}
      toolbar={toolbar}
      columns={columns}
      loading={loading}
      page={page}
      totalPages={data?.totalPages || 1}
      onPageChange={onPage}
      footerText={total ? `Showing ${((page - 1) * (data?.limit || 10) + 1).toLocaleString()}–${Math.min(page * (data?.limit || 10), total).toLocaleString()} of ${total.toLocaleString()} customers` : 'No customers match these filters'}
      tableMinWidth={940}
    >
      {!loading && customers.length === 0 && <TableRow><TableCell colSpan={columns.length}><Typography color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>No customers found</Typography></TableCell></TableRow>}
      {!loading && customers.map((customer) => (
        <TableRow hover key={customer.id}>
          <TableCell><Box sx={{ fontWeight: 600, color: '#17212e' }}>{customer.name || customer.email || 'Guest customer'}</Box><Box sx={{ color: '#697586' }}>#{customer.id} · {customer.phone || customer.email || customer.user_type}</Box></TableCell>
          <TableCell>{customer.last30Count}</TableCell>
          <TableCell>{money(customer.last30Spend)}</TableCell>
          <TableCell>{money(customer.allSpend)}</TableCell>
          <TableCell><Chip size="small" label={customer.segment === 'UNSEGMENTED' ? 'Unsegmented' : customer.segment} variant="outlined" sx={{ fontWeight: 700, ...segmentColors[customer.segment] }} /></TableCell>
          <TableCell>{customer.lastActive ? new Date(customer.lastActive).toLocaleString() : '—'}</TableCell>
          <TableCell><Button size="small" onClick={() => onView(customer.id)} aria-label={`View ${customer.name || customer.email || `customer ${customer.id}`}`}>View</Button></TableCell>
        </TableRow>
      ))}
    </CategorySetupTable>
  );
}

SegmentCustomerTable.propTypes = {
  data: PropTypes.object,
  loading: PropTypes.bool.isRequired,
  search: PropTypes.string.isRequired,
  onSearch: PropTypes.func.isRequired,
  segment: PropTypes.string.isRequired,
  onSegment: PropTypes.func.isRequired,
  page: PropTypes.number.isRequired,
  onPage: PropTypes.func.isRequired,
  onExport: PropTypes.func.isRequired,
  onView: PropTypes.func.isRequired,
};
