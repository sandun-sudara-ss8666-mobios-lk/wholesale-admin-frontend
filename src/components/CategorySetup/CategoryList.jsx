import { useState } from 'react';
import PropTypes from 'prop-types';
import { Add as AddIcon, Download as DownloadIcon } from '@mui/icons-material';
import { Box, Button, Chip, Grid, Pagination, Typography, useTheme } from '@mui/material';
import MSearchField from '../MarketSearchField/MSearchField';
import LoadingButton from '../Button/LoadingButton.jsx';
import { apiPost } from '../../api/apiManager.js';

const BASE_URL = import.meta.env.VITE_BASE_URL;

const getPrimaryBanner = (banners = []) => banners.find((banner) => banner.is_active) || banners[0];

const getMediaUrl = (image) => {
  if (!image) return '';
  return image.startsWith('http') ? image : `${BASE_URL}/media/${image}?type=category`;
};

function CategoryList({ categories, page, setPage, totalPages, totalCount, onAdd, onEdit }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const theme = useTheme();

  const filteredCategories = categories.filter((category) =>
    category.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleExport = async () => {
    try {
      setIsLoading(true);
      const response = await apiPost({
        path: '/categories/export',
        requestBody: {
          sortBy: 'modified_datetime',
          order: 'DESC',
          search: searchTerm || '',
        },
        responseType: 'blob',
      });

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
      console.error('Category export failed:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Box sx={{ bgcolor: 'background.paper', boxShadow: 1, borderRadius: 2, p: 2 }}>
      <Grid container spacing={2} alignItems="center" justifyContent="space-between" sx={{ mb: 2 }}>
        <Grid item xs={12} md="auto">
          <Typography variant="h6" fontWeight={700}>Category</Typography>
          <Typography variant="body2" color="text.secondary">
            {totalCount} {totalCount === 1 ? 'category' : 'categories'}
          </Typography>
        </Grid>

        <Grid
          item
          xs={12}
          md="auto"
          sx={{ display: 'flex', gap: 1.5, flexDirection: { xs: 'column', sm: 'row' }, alignItems: { sm: 'center' } }}
        >
          <Box sx={{ width: { xs: '100%', sm: 240 } }}>
            <MSearchField
              label="Search categories"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search by name"
              fullWidth
            />
          </Box>
          <LoadingButton
            variant="outlined"
            isLoading={isLoading}
            text="Export"
            prefixIcon={DownloadIcon}
            onClick={handleExport}
            sx={{ minWidth: { xs: '100%', sm: 112 }, height: 36, textTransform: 'none' }}
          />
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={onAdd}
            sx={{ minWidth: { xs: '100%', sm: 132 }, height: 36, textTransform: 'none', fontWeight: 600 }}
          >
            Add new
          </Button>
        </Grid>
      </Grid>

      <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
        <table style={{ width: '100%', minWidth: 760, borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ backgroundColor: theme.palette.action.hover }}>
              {['ID', 'Logo', 'Banner', 'Name', 'Priority', 'Status', 'Action'].map((heading) => (
                <th
                  key={heading}
                  scope="col"
                  style={{ padding: theme.spacing(1.5), textAlign: heading === 'Name' ? 'left' : 'center', fontSize: theme.typography.body2.fontSize, fontWeight: 700 }}
                >
                  {heading}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {filteredCategories.length === 0 ? (
              <tr>
                <td colSpan={7} style={{ textAlign: 'center', padding: theme.spacing(3) }}>
                  <Typography variant="body2" color="text.secondary">No categories found.</Typography>
                </td>
              </tr>
            ) : filteredCategories.map((category) => {
              const banner = getPrimaryBanner(category.banners);
              const bannerUrl = getMediaUrl(banner?.image);

              return (
                <tr key={category.id}>
                  <td style={{ padding: theme.spacing(1.5), textAlign: 'center', borderBottom: `1px solid ${theme.palette.divider}` }}>{category.id}</td>
                  <td style={{ padding: theme.spacing(1.5), textAlign: 'center', borderBottom: `1px solid ${theme.palette.divider}` }}>
                    {category.categoryImage ? (
                      <Box component="img" src={category.categoryImage} alt={`${category.name} logo`} sx={{ width: 48, height: 48, objectFit: 'contain', borderRadius: 1 }} />
                    ) : (
                      <Box aria-label={`${category.name} has no logo`} sx={{ width: 48, height: 48, mx: 'auto', border: 1, borderColor: 'divider', borderRadius: 1 }} />
                    )}
                  </td>
                  <td style={{ padding: theme.spacing(1.5), textAlign: 'center', borderBottom: `1px solid ${theme.palette.divider}` }}>
                    {bannerUrl ? (
                      <Box component="img" src={bannerUrl} alt={`${category.name} banner`} sx={{ width: 96, height: 32, objectFit: 'cover', borderRadius: 1 }} />
                    ) : (
                      <Box sx={{ display: 'inline-flex', alignItems: 'center', justifyContent: 'center', minWidth: 96, height: 32, border: '1px dashed', borderColor: 'divider', borderRadius: 1, color: 'text.secondary', typography: 'caption' }}>
                        No banner
                      </Box>
                    )}
                  </td>
                  <td style={{ padding: theme.spacing(1.5), borderBottom: `1px solid ${theme.palette.divider}` }}>{category.name}</td>
                  <td style={{ padding: theme.spacing(1.5), textAlign: 'center', borderBottom: `1px solid ${theme.palette.divider}` }}>{category.priority}</td>
                  <td style={{ padding: theme.spacing(1.5), textAlign: 'center', borderBottom: `1px solid ${theme.palette.divider}` }}>
                    <Chip
                      label={category.homeCategoryStatus}
                      size="small"
                      color={category.homeCategoryStatus === 'Active' ? 'success' : 'default'}
                      sx={{ fontWeight: 600 }}
                    />
                  </td>
                  <td style={{ padding: theme.spacing(1.5), textAlign: 'center', borderBottom: `1px solid ${theme.palette.divider}` }}>
                    <Button variant="outlined" size="small" onClick={() => onEdit(category)} sx={{ textTransform: 'none' }}>
                      Edit
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </Box>

      {filteredCategories.length > 0 && (
        <Pagination
          count={totalPages}
          page={page}
          onChange={(_, newPage) => setPage(newPage)}
          color="primary"
          sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}
        />
      )}
    </Box>
  );
}

CategoryList.propTypes = {
  categories: PropTypes.array.isRequired,
  page: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
  totalPages: PropTypes.number.isRequired,
  totalCount: PropTypes.number.isRequired,
  onAdd: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
};

export default CategoryList;
