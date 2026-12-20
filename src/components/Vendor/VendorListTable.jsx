import { useState } from 'react';
import {
  alpha,
  Box,
  Button,
  Chip,
  Stack,
  TableCell,
  TableRow,
  Typography,
  useTheme,
} from '@mui/material';
import PropTypes from 'prop-types';
import DownloadIcon from '@mui/icons-material/Download';
import AddIcon from '@mui/icons-material/Add';
import { Verified, VerifiedUser } from '@mui/icons-material';
import MSearchField from '../MarketSearchField/MSearchField';
import { useNavigate } from 'react-router-dom';
import MDropDown from '../MarketDropDown/MDropDown';
import { useForm } from 'react-hook-form';
import { useSubId } from '../../hooks/useSpecialData.js';
import { apiPost } from '../../api/apiManager.js';
import CategorySetupTable from '../CategorySetup/CategorySetupTable';
import VendorDetails from '../../pages/Admin/Vendors/VendorDetails';

const COLUMNS = [
  { id: 'number', label: 'SL', align: 'center', skeleton: 'name' },
  { id: 'shop', label: 'Shop Name', skeleton: 'name' },
  { id: 'vendor', label: 'Vendor Name', skeleton: 'name' },
  { id: 'manager', label: 'Account Manager', skeleton: 'name' },
  { id: 'status', label: 'Status', align: 'center', skeleton: 'name' },
  { id: 'products', label: 'Products', align: 'center', skeleton: 'name' },
  { id: 'orders', label: 'Orders', align: 'center', skeleton: 'name' },
  { id: 'actions', label: 'Actions', align: 'right', skeleton: 'action' },
];

function VendorRows({ vendors, currentPage, onView }) {
  if (!vendors.length) {
    return <TableRow><TableCell colSpan={COLUMNS.length} align="center">No vendors match these filters.</TableCell></TableRow>;
  }

  return vendors.map((vendor, index) => (
    <TableRow key={vendor.id} hover>
      <TableCell align="center">{(currentPage - 1) * 10 + index + 1}</TableCell>
      <TableCell>
        <Stack direction="row" spacing={1} alignItems="center" minWidth={160}>
          <Box component="img" src={vendor.imageUrl} alt="" sx={{ width: 34, height: 34, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }} />
          <Typography variant="body2" sx={{ fontSize: 'inherit', lineHeight: 'inherit', overflowWrap: 'anywhere' }}>
            {vendor.shopName}
          </Typography>
          {vendor.is_trusted === 'Y' && <VerifiedUser aria-label="Trusted vendor" sx={{ color: 'primary.main', fontSize: 15 }} />}
          {vendor.is_verified === 'Y' && <Verified aria-label="Verified vendor" sx={{ color: 'primary.main', fontSize: 15 }} />}
        </Stack>
      </TableCell>
      <TableCell>{vendor.name}</TableCell>
      <TableCell>
        <Box>{vendor.subAdminName}</Box>
        <Typography component="small" variant="caption" color="text.secondary">{vendor.subAdminPhone}</Typography>
      </TableCell>
      <TableCell align="center">
        <Chip
          size="small"
          label={vendor.status === 'ACTIVE' ? 'Active' : 'Inactive'}
          sx={{
            height: 22,
            fontSize: 'inherit',
            fontWeight: 600,
            bgcolor: vendor.status === 'ACTIVE' ? alpha('#16834a', 0.12) : alpha('#c2413b', 0.1),
            color: vendor.status === 'ACTIVE' ? '#16643a' : '#a4232c',
          }}
        />
      </TableCell>
      <TableCell align="center">{vendor.totalProduct}</TableCell>
      <TableCell align="center">{vendor.totalOrders}</TableCell>
      <TableCell align="right">
        <Button size="small" variant="outlined" onClick={() => onView(vendor.id)} sx={{ minWidth: 58, textTransform: 'none' }}>
          View
        </Button>
      </TableCell>
    </TableRow>
  ));
}

VendorRows.propTypes = {
  vendors: PropTypes.arrayOf(PropTypes.object).isRequired,
  currentPage: PropTypes.number.isRequired,
  onView: PropTypes.func.isRequired,
};

function VendorListTable({
  vendors = [],
  currentPage,
  totalPages,
  onPageChange,
  onSearch,
  subAdmins = [],
  searchQueryCriteria,
  searchQueryValue,
  is_expiring_soon,
  loading = false,
}) {
  const navigate = useNavigate();
  const theme = useTheme();
  const subAdminId = useSubId();
  const [searchQuery, setSearchQuery] = useState('');
  const [searchCriteria, setSearchCriteria] = useState('vendorName');
  const [selectedVendorId, setSelectedVendorId] = useState(null);

  const { control } = useForm({ defaultValues: { searchCriteria: 'vendorName' } });

  const handleSearchChange = (event) => {
    const query = event.target.value.toLowerCase();
    setSearchQuery(query);
    onSearch({ criteria: searchCriteria, query });
  };

  const handleStatusChange = (value) => onSearch({ criteria: 'status', query: value });
  const handleCriteriaChange = (value) => setSearchCriteria(value);

  const handleSubAdminChange = (value) => {
    onSearch({ criteria: 'subAdminName', query: value });
  };

  const handleExport = async () => {
    const requestBody = { sub_admin_id: subAdminId, sort_by: 'LATEST_SELLER' };
    if (searchQueryCriteria === 'vendorName') requestBody.name = searchQueryValue;
    else if (searchQueryCriteria === 'shopName') requestBody.shop_name = searchQueryValue;
    else if (searchQueryCriteria === 'status') requestBody.status = searchQueryValue;
    else if (searchQueryCriteria === 'subAdminName') requestBody.sub_admin_id = searchQueryValue;
    if (is_expiring_soon === 'Y') requestBody.is_expiring_soon = is_expiring_soon;

    try {
      const response = await apiPost({ path: '/vendor/export', requestBody, responseType: 'blob' });
      const blob = new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'exported_report.xlsx';
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('API Error:', error);
    }
  };

  const toolbar = (
    <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ xs: 'stretch', sm: 'center' }} sx={{ width: { xs: '100%', md: 'auto' }, flexWrap: 'wrap' }}>
      <MDropDown
        control={control}
        name="searchCriteria"
        options={[
          { value: 'vendorName', label: 'Vendor Name' },
          { value: 'shopName', label: 'Shop Name' },
          { value: 'status', label: 'Status' },
          { value: 'subAdminName', label: 'Account Manager' },
        ]}
        onChange={handleCriteriaChange}
        fullWidth
      />
      {searchCriteria === 'status' ? (
        <MDropDown
          control={control}
          name="selectedStatus"
          options={[{ value: '', label: 'All' }, { value: 'ACTIVE', label: 'Active' }, { value: 'INACTIVE', label: 'Inactive' }]}
          onChange={handleStatusChange}
          fullWidth
          defaultValue=""
        />
      ) : searchCriteria === 'subAdminName' ? (
        <MDropDown
          control={control}
          name="selectedSubAdmin"
          options={[{ value: '', label: 'All' }, ...subAdmins]}
          onChange={handleSubAdminChange}
          fullWidth
          defaultValue=""
        />
      ) : (
        <MSearchField
          placeholder={`Search by ${searchCriteria}`}
          fullWidth
          value={searchQuery}
          onChange={handleSearchChange}
        />
      )}
      <Button variant="outlined" onClick={handleExport} startIcon={<DownloadIcon />} sx={{ minWidth: 98, textTransform: 'none' }}>
        Export
      </Button>
      <Button variant="contained" onClick={() => navigate('/vendors/add-new-vendors')} startIcon={<AddIcon />} sx={{ minWidth: 140, textTransform: 'none', bgcolor: theme.palette.primary.main }}>
        Add Vendor
      </Button>
    </Stack>
  );

  return (
    <Box sx={{ minWidth: 0 }}>
      <CategorySetupTable
        title="Vendor List"
        countLabel={`${vendors.length} shown`}
        toolbar={toolbar}
        columns={COLUMNS}
        loading={loading}
        page={currentPage}
        totalPages={totalPages}
        onPageChange={onPageChange}
        footerText={`Showing ${vendors.length} vendors · Page ${currentPage} of ${Math.max(totalPages, 1)}`}
      >
        <VendorRows vendors={vendors} currentPage={currentPage} onView={setSelectedVendorId} />
      </CategorySetupTable>
      {selectedVendorId !== null && (
        <VendorDetails vendorId={selectedVendorId} open onClose={() => setSelectedVendorId(null)} />
      )}
    </Box>
  );
}

VendorListTable.propTypes = {
  vendors: PropTypes.arrayOf(
    PropTypes.shape({
      id: PropTypes.number.isRequired,
      name: PropTypes.string.isRequired,
      shopName: PropTypes.string,
      imageUrl: PropTypes.string,
      status: PropTypes.string,
      totalProduct: PropTypes.number,
      totalOrders: PropTypes.number,
      is_trusted: PropTypes.string,
      is_verified: PropTypes.string,
      subAdminName: PropTypes.string,
      subAdminPhone: PropTypes.string,
    }),
  ).isRequired,
  currentPage: PropTypes.number.isRequired,
  totalPages: PropTypes.number.isRequired,
  onPageChange: PropTypes.func.isRequired,
  onSearch: PropTypes.func.isRequired,
  subAdmins: PropTypes.arrayOf(
    PropTypes.shape({ value: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired, label: PropTypes.string.isRequired }),
  ).isRequired,
  searchQueryCriteria: PropTypes.string,
  searchQueryValue: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  is_expiring_soon: PropTypes.string,
  loading: PropTypes.bool,
};

export default VendorListTable;
