import { useState } from 'react';
import PropTypes from 'prop-types';
import { Add as AddIcon, DownloadOutlined as DownloadIcon, Edit as EditIcon, Search as SearchIcon } from '@mui/icons-material';
import { Box, Button, IconButton, InputAdornment, Switch, TableCell, TableRow, TextField, Typography, alpha, useTheme } from '@mui/material';
import CategorySetupTable from './CategorySetupTable';
import { apiPost } from '../../api/apiManager.js';
import { confirmDialog, showAlterToast } from '../../utils/swalHelper.js';

const BASE_URL = import.meta.env.VITE_BASE_URL;
const COLUMNS = [
  { id: 'id', label: 'ID', align: 'left', sx: { width: 56 }, skeleton: 'text' },
  { id: 'logo', label: 'Logo', align: 'left', skeleton: 'logo' },
  { id: 'banner', label: 'Banner', align: 'left', skeleton: 'banner' },
  { id: 'name', label: 'Name', align: 'left', skeleton: 'name' },
  { id: 'priority', label: 'Priority', align: 'right', skeleton: 'text' },
  { id: 'status', label: 'Status', align: 'center', skeleton: 'switch' },
  { id: 'action', label: 'Action', align: 'center', skeleton: 'action' },
];
const getPrimaryBanner = (banners = []) => banners.find((banner) => banner.is_active) || banners[0];
const getMediaUrl = (image) => image ? (image.startsWith('http') ? image : `${BASE_URL}/media/${image}?type=category`) : '';

function CategoryList({ categories, loading, page, setPage, totalPages, totalCount, onAdd, onEdit, onRefresh }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isExporting, setIsExporting] = useState(false);
  const theme = useTheme();
  const filteredCategories = categories.filter((category) => category.name.toLowerCase().includes(searchTerm.toLowerCase()));

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const response = await apiPost({ path: '/categories/export', requestBody: { sortBy: 'modified_datetime', order: 'DESC', search: searchTerm || '' }, responseType: 'blob' });
      const url = URL.createObjectURL(new Blob([response.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }));
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'categories.xlsx';
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Category export failed:', error);
    } finally {
      setIsExporting(false);
    }
  };

  const handleStatusChange = (category) => (event) => {
    const homeStatus = event.target.checked;
    confirmDialog({ title: 'Do you want to change the status?', text: 'This action will update the category status.', icon: 'question', showCancelButton: true, confirmButtonText: 'Yes, change it!', cancelButtonText: 'No, cancel!' }).then(async (result) => {
      if (!result.isConfirmed) return;
      try {
        const response = await apiPost({ path: '/categories/update', requestBody: { id: category.id, homeStatus } });
        if (response.data.status !== 200) throw new Error(response.data?.message || 'Could not update category status.');
        showAlterToast({ icon: 'success', title: 'Category status updated successfully!' });
        onRefresh();
      } catch (error) {
        showAlterToast({ icon: 'error', title: error.response?.data?.message || error.message || 'Could not update category status.' });
      }
    });
  };

  const toolbar = (
    <>
      <Button variant="outlined" onClick={handleExport} disabled={isExporting} startIcon={isExporting ? <span /> : <DownloadIcon sx={{ fontSize: 17 }} />} sx={{ height: 38, px: 1.75, borderRadius: 1.5, textTransform: 'none', fontWeight: 600, fontSize: '12px', whiteSpace: 'nowrap', borderColor: '#d9dfe5', color: '#43505d', bgcolor: '#fff' }}>{isExporting ? 'Exporting...' : 'Export'}</Button>
      <TextField size="small" value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search categories..." inputProps={{ 'aria-label': 'Search categories' }} sx={{ width: { xs: '100%', sm: 260 }, '& .MuiOutlinedInput-root': { height: 38, borderRadius: 3, bgcolor: '#fff', fontSize: '12px', color: '#17212e', '& .MuiOutlinedInput-notchedOutline': { borderColor: '#dce1e6' }, '&:hover .MuiOutlinedInput-notchedOutline': { borderColor: '#9ba6b2' }, '&.Mui-focused': { boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.12)}` }, '&.Mui-focused .MuiOutlinedInput-notchedOutline': { borderColor: 'primary.main', borderWidth: '1.5px' } }, '& .MuiInputBase-input': { py: 0 }, '& .MuiInputBase-input::placeholder': { color: '#9ba6b2', opacity: 1 } }} InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon sx={{ fontSize: 17, color: '#9ba6b2' }} /></InputAdornment> }} />
      <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd} sx={{ height: 38, minWidth: { xs: '100%', sm: 120 }, px: 1.75, borderRadius: 1.5, textTransform: 'none', fontWeight: 600, fontSize: '12px', whiteSpace: 'nowrap' }}>Add new</Button>
    </>
  );

  return (
    <CategorySetupTable title="Category List" countLabel={`${totalCount} ${totalCount === 1 ? 'category' : 'categories'}`} toolbar={toolbar} columns={COLUMNS} loading={loading} page={page} totalPages={totalPages} onPageChange={setPage} footerText={`Showing ${filteredCategories.length} of ${totalCount} categories · Page ${page} of ${Math.max(totalPages, 1)}`}>
      {filteredCategories.length ? filteredCategories.map((category) => {
        const banner = getPrimaryBanner(category.banners);
        const bannerUrl = getMediaUrl(banner?.image);
        return (
          <TableRow key={category.id} hover sx={{ transition: 'background-color 0.15s ease', '&:hover': { bgcolor: '#f7fbfc' } }}>
            <TableCell sx={{ fontVariantNumeric: 'tabular-nums' }}>{category.id}</TableCell>
            <TableCell>{category.categoryImage ? <Box component="img" src={category.categoryImage} alt={`${category.name} logo`} sx={{ width: 36, height: 36, objectFit: 'cover', borderRadius: '50%', border: '1px solid #e4e8ed', display: 'block' }} /> : <Box aria-label={`${category.name} has no logo`} sx={{ width: 36, height: 36, border: '1px solid #e4e8ed', borderRadius: '50%', bgcolor: 'action.hover' }} />}</TableCell>
            <TableCell>{bannerUrl ? <Box component="img" src={bannerUrl} alt={`${category.name} banner`} sx={{ width: 72, height: 36, objectFit: 'cover', borderRadius: 1, display: 'block' }} /> : <Box sx={{ width: 88, height: 30, display: 'grid', placeItems: 'center', border: '1px dashed', borderColor: 'divider', borderRadius: 1, color: 'text.secondary', fontSize: '10px' }}>No banner</Box>}</TableCell>
            <TableCell sx={{ fontWeight: 600, color: '#253444' }}>{category.name}</TableCell>
            <TableCell align="right" sx={{ fontWeight: 600, color: '#17212e', fontVariantNumeric: 'tabular-nums' }}>{category.priority}</TableCell>
            <TableCell align="center"><Switch size="small" checked={Boolean(category.homeStatus)} onChange={handleStatusChange(category)} color="primary" inputProps={{ 'aria-label': `Toggle ${category.name} status` }} /></TableCell>
            <TableCell align="center"><IconButton size="small" color="primary" onClick={() => onEdit(category)} aria-label={`Edit ${category.name}`}><EditIcon fontSize="small" /></IconButton></TableCell>
          </TableRow>
        );
      }) : <TableRow><TableCell colSpan={COLUMNS.length} align="center" sx={{ py: 5, color: '#85919d' }}><Typography sx={{ fontSize: '14px', fontWeight: 600, color: '#17212e' }}>No categories found</Typography><Typography sx={{ fontSize: '12px', color: '#85919d' }}>Try adjusting your search criteria to find matching categories.</Typography></TableCell></TableRow>}
    </CategorySetupTable>
  );
}

CategoryList.propTypes = {
  categories: PropTypes.array.isRequired,
  loading: PropTypes.bool.isRequired,
  page: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  totalPages: PropTypes.number.isRequired,
  totalCount: PropTypes.number.isRequired,
  onAdd: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
  onRefresh: PropTypes.func.isRequired,
};

export default CategoryList;
