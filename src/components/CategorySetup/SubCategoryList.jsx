import PropTypes from 'prop-types';
import { useState } from 'react';
import { Add as AddIcon, DownloadOutlined as DownloadIcon, Edit as EditIcon, Search as SearchIcon } from '@mui/icons-material';
import { Box, Button, IconButton, InputAdornment, Switch, TableCell, TableRow, TextField, Typography, alpha, useTheme } from '@mui/material';
import CategorySetupTable from './CategorySetupTable';
import { apiPost } from '../../api/apiManager.js';
import { confirmDialog, showAlterToast } from '../../utils/swalHelper.js';

const BASE_URL = import.meta.env.VITE_BASE_URL;
const COLUMNS = [
  { id: 'id', label: 'ID', align: 'left', sx: { width: 56 }, skeleton: 'text' },
  { id: 'banner', label: 'Banner', align: 'left', skeleton: 'banner' },
  { id: 'name', label: 'Sub-category name', align: 'left', skeleton: 'name' },
  { id: 'category', label: 'Main category', align: 'left', skeleton: 'name' },
  { id: 'priority', label: 'Priority', align: 'right', skeleton: 'text' },
  { id: 'status', label: 'Status', align: 'center', skeleton: 'switch' },
  { id: 'action', label: 'Action', align: 'center', skeleton: 'action' },
];
const getMediaUrl = (value) => value ? (value.startsWith('http') ? value : `${BASE_URL}/media/${value}?type=category`) : '';
const getPrimaryBanner = (banners = []) => banners.find((banner) => banner.is_active) || banners[0];

function SubCategoryList({ subCategories, searchTerm, setSearchTerm, loading, page, setPage, totalPages, onAdd, onEdit, onRefresh }) {
  const theme = useTheme();
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const response = await apiPost({ path: '/sub-category/export', requestBody: { sortBy: 'modified_datetime', order: 'DESC', search: searchTerm || '' }, responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'sub-categories.xlsx';
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Sub-category export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleStatusChange = (item) => (event) => {
    const homeStatus = event.target.checked;
    confirmDialog({ title: 'Do you want to change the status?', text: 'This action will update the sub-category status.', icon: 'question', showCancelButton: true, confirmButtonText: 'Yes, change it!', cancelButtonText: 'No, cancel!' }).then(async (result) => {
      if (!result.isConfirmed) return;
      try {
        const response = await apiPost({ path: '/sub-category/update', requestBody: { id: item.id, homeStatus } });
        if (response.data.status !== 200) throw new Error(response.data?.message || 'Could not update sub-category status.');
        showAlterToast({ icon: 'success', title: 'Sub-category status updated successfully!' });
        onRefresh();
      } catch (error) {
        showAlterToast({ icon: 'error', title: error.response?.data?.message || error.message || 'Could not update sub-category status.' });
      }
    });
  };

  const toolbar = (
    <>
      <Button variant="outlined" onClick={handleExport} disabled={isExporting} startIcon={isExporting ? <span /> : <DownloadIcon sx={{ fontSize: 17 }} />} sx={{ height: 38, px: 1.75, borderRadius: 1.5, textTransform: 'none', fontWeight: 600, fontSize: '12px', whiteSpace: 'nowrap', borderColor: '#d9dfe5', color: '#43505d', bgcolor: '#fff' }}>{isExporting ? 'Exporting...' : 'Export'}</Button>
      <TextField size="small" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search sub-categories..." inputProps={{ 'aria-label': 'Search sub-categories' }} sx={{ width: { xs: '100%', sm: 260 }, '& .MuiOutlinedInput-root': { height: 38, borderRadius: 3, bgcolor: '#fff', fontSize: '12px', color: '#17212e', '& .MuiOutlinedInput-notchedOutline': { borderColor: '#dce1e6' }, '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#9ba6b2' }, '&.Mui-focused': { boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.12)}` }, '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.main', borderWidth: '1.5px' } }, '& .MuiInputBase-input': { py: 0 }, '& .MuiInputBase-input::placeholder': { color: '#9ba6b2', opacity: 1 } }} InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 17, color: '#9ba6b2' }} /></InputAdornment> }} />
      <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd} sx={{ height: 38, minWidth: { xs: '100%', sm: 120 }, px: 1.75, borderRadius: 1.5, textTransform: 'none', fontWeight: 600, fontSize: '12px', whiteSpace: 'nowrap' }}>Add new</Button>
    </>
  );

  return (
    <CategorySetupTable title="Sub-category List" countLabel={`${subCategories.length} shown`} toolbar={toolbar} columns={COLUMNS} loading={loading} page={page} totalPages={totalPages} onPageChange={setPage} footerText={`Showing ${subCategories.length} sub-categories · Page ${page} of ${Math.max(totalPages, 1)}`}>
      {subCategories.length ? subCategories.map((item) => {
        const banner = getPrimaryBanner(item.banners);
        return (
          <TableRow key={item.id} hover sx={{ transition: 'background-color 0.15s ease', '&:hover': { bgcolor: '#f7fbfc' } }}>
            <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{item.id}</TableCell>
            <TableCell>{banner?.image ? <Box component="img" src={getMediaUrl(banner.image)} alt={`${item.subCategoryName} banner`} sx={{ width: 72, height: 36, objectFit: 'cover', borderRadius: 1, display: 'block' }} /> : <Box sx={{ width: 88, height: 30, display: 'grid', placeItems: 'center', border: '1px dashed', borderColor: 'divider', borderRadius: 1, color: 'text.secondary', fontSize: '10px' }}>No banner</Box>}</TableCell>
            <TableCell sx={{ fontWeight: 600, color: '#253444' }}>{item.subCategoryName}</TableCell>
            <TableCell>{item.categoryName}</TableCell>
            <TableCell align="right" sx={{ fontWeight: 600, color: '#17212e', fontVariantNumeric: 'tabular-nums' }}>{item.priority}</TableCell>
            <TableCell align="center"><Switch size="small" checked={Boolean(item.homeStatus)} onChange={handleStatusChange(item)} color="primary" inputProps={{ 'aria-label': `Toggle ${item.subCategoryName} status` }} /></TableCell>
            <TableCell align="center"><IconButton size="small" color="primary" onClick={() => onEdit(item)} aria-label={`Edit ${item.subCategoryName}`}><EditIcon fontSize="small" /></IconButton></TableCell>
          </TableRow>
        );
      }) : <TableRow><TableCell colSpan={COLUMNS.length} align="center" sx={{ py: 5, color: '#85919d' }}><Typography sx={{ fontSize: '14px', fontWeight: 600, color: '#17212e' }}>No sub-categories found</Typography><Typography sx={{ fontSize: '12px', color: '#85919d' }}>Try adjusting your search criteria to find matching sub-categories.</Typography></TableCell></TableRow>}
    </CategorySetupTable>
  );
}

SubCategoryList.propTypes = {
  subCategories: PropTypes.arrayOf(PropTypes.object).isRequired,
  page: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  totalPages: PropTypes.number.isRequired,
  loading: PropTypes.bool.isRequired,
  searchTerm: PropTypes.string.isRequired,
  setSearchTerm: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onRefresh: PropTypes.func.isRequired,
};

export default SubCategoryList;
