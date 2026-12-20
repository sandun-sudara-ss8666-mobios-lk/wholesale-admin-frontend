import { useState } from 'react';
import PropTypes from 'prop-types';
import { Add as AddIcon, Download as DownloadIcon } from '@mui/icons-material';
import { Box, Button, CircularProgress, Grid, Pagination, Stack, Typography, useTheme } from '@mui/material';
import MSearchField from '../MarketSearchField/MSearchField';
import LoadingButton from '../Button/LoadingButton.jsx';
import { apiPost } from '../../api/apiManager.js';

const BASE_URL = import.meta.env.VITE_BASE_URL;
const getMediaUrl = (value) => value ? (value.startsWith('http') ? value : `${BASE_URL}/media/${value}?type=category`) : '';
const getPrimaryBanner = (banners = []) => banners.find((banner) => banner.is_active) || banners[0];

function SubCategoryList({ subCategories, searchTerm, setSearchTerm, loading, error, page, setPage, totalPages, onAdd, onEdit }) {
  const theme = useTheme();
  const [isExporting, setIsExporting] = useState(false);

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const response = await apiPost({
        path: '/sub-category/export',
        requestBody: { sortBy: 'modified_datetime', order: 'DESC', search: searchTerm || '' },
        responseType: 'blob',
      });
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

  return (
    <Box sx={{ bgcolor: 'background.paper', boxShadow: 1, borderRadius: 2, p: 2 }}>
      <Grid container spacing={2} alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
        <Grid item xs={12} sm="auto">
          <Typography variant="h6">Sub Category</Typography>
        </Grid>
        <Grid item xs={12} sm="auto">
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems="stretch">
            <MSearchField value={searchTerm} onChange={(event) => setSearchTerm(event.target.value)} placeholder="Search by name" fullWidth />
            <LoadingButton variant="outlined" isLoading={isExporting} text="Export" prefixIcon={DownloadIcon} onClick={handleExport} sx={{ height: 36, minWidth: { sm: 120 }, fontSize: theme.typography.button.fontSize }} />
            <Button variant="contained" startIcon={<AddIcon />} onClick={onAdd} sx={{ height: 36, minWidth: { sm: 130 }, textTransform: 'none', whiteSpace: 'nowrap' }}>Add new</Button>
          </Stack>
        </Grid>
      </Grid>

      <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
        <Box component="table" sx={{ width: '100%', minWidth: 760, borderCollapse: 'collapse', '& th': { bgcolor: 'action.hover', color: 'text.secondary', fontWeight: 600, textAlign: 'left' }, '& th, & td': { p: 1.5 }, '& tbody tr:not(:last-child) td': { borderBottom: 1, borderColor: 'divider' } }}>
          <thead><tr><th>ID</th><th>Banner</th><th>Sub-category name</th><th>Main category</th><th>Priority</th><th>Action</th></tr></thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} style={{ textAlign: 'center' }}><CircularProgress size={24} /></td></tr>
            ) : subCategories.length === 0 ? (
              <tr><td colSpan={6} style={{ textAlign: 'center' }}><Typography color={error ? 'error' : 'text.secondary'}>{error || 'No sub-categories found.'}</Typography></td></tr>
            ) : subCategories.map((item) => {
              const banner = getPrimaryBanner(item.banners);
              return (
                <tr key={item.id}>
                  <td>{item.id}</td>
                  <td>
                    {banner?.image ? <Box component="img" src={getMediaUrl(banner.image)} alt={`${item.subCategoryName} banner`} sx={{ width: 72, height: 36, objectFit: 'cover', borderRadius: 1 }} /> : (
                      <Box sx={{ width: 96, height: 36, display: 'grid', placeItems: 'center', border: '1px dashed', borderColor: 'divider', borderRadius: 1, color: 'text.secondary' }}><Typography variant="caption">No banner</Typography></Box>
                    )}
                  </td>
                  <td>{item.subCategoryName}</td>
                  <td>{item.categoryName}</td>
                  <td>{item.priority}</td>
                  <td><Button variant="outlined" size="small" onClick={() => onEdit(item)} sx={{ textTransform: 'none' }}>Edit</Button></td>
                </tr>
              );
            })}
          </tbody>
        </Box>
      </Box>
      <Box sx={{ mt: 2, display: 'flex', justifyContent: 'flex-end' }}>
        <Pagination count={Math.max(totalPages, 1)} page={page} onChange={(event, value) => setPage(value)} color="primary" />
      </Box>
    </Box>
  );
}

SubCategoryList.propTypes = {
  subCategories: PropTypes.arrayOf(PropTypes.object).isRequired,
  page: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  totalPages: PropTypes.number.isRequired,
  loading: PropTypes.bool.isRequired,
  error: PropTypes.string,
  searchTerm: PropTypes.string.isRequired,
  setSearchTerm: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
};

export default SubCategoryList;
