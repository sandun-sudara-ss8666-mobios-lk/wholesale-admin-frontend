import { useState } from 'react';
import PropTypes from 'prop-types';
import { Box, Typography, Grid, Button, useTheme, IconButton, CircularProgress, Pagination } from '@mui/material';
import { Download as DownloadIcon, Edit as EditIcon, Delete as DeleteIcon } from '@mui/icons-material';
import EditBundlesModal from './EditBundlesModal';
import MSearchField from '../MarketSearchField/MSearchField';
import NoData from '../../assets/images/nodata.png';

function BundlesTable({ bundles, loading, error, page, totalPages, setPage, fetchBundles, onDeleteBundle }) {
  const [searchTerm, setSearchTerm] = useState('');
  const theme = useTheme();
  const [selectedBundle, setSelectedBundle] = useState(null);
  const [editModalOpen, setEditModalOpen] = useState(false);

  const handleSearchChange = (event) => {
    setSearchTerm(event.target.value);
  };

  const handleEditClick = (bundle) => {
    setSelectedBundle(bundle);
    setEditModalOpen(true);
  };

  const handleDeleteClick = (bundle) => {
    if (onDeleteBundle) {
      onDeleteBundle(bundle);
    }
  };

  const handleUpdateSuccess = () => {
    setEditModalOpen(false);
    fetchBundles(page); // Refresh the table
  };

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)' }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)' }}>
        <Typography variant="h6" color="error">
          {error}
        </Typography>
      </Box>
    );
  }

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <Grid container spacing={1.5} alignItems="center" justifyContent="space-between" sx={{ marginBottom: 2 }}>
        <Grid item xs={12} sm="auto">
          <Typography variant="h6" color="textPrimary">
            Bundles List
          </Typography>
        </Grid>
        <Grid
          item
          xs={12}
          sm="auto"
          sx={{
            display: 'flex',
            flexDirection: { xs: 'column', sm: 'row' },
            alignItems: { xs: 'stretch', sm: 'center' },
            gap: { xs: 1.5, sm: 0 },
          }}
        >
          <MSearchField
            value={searchTerm}
            onChange={handleSearchChange}
            placeholder="Search by name"
            fullWidth
          />
          <Button
            variant="outlined"
            sx={{
              marginLeft: { xs: 0, sm: 2 },
              paddingRight: 2,
              display: 'flex',
              height: '36px',
              alignItems: 'center',
              justifyContent: 'center',
              width: { xs: '100%', sm: '130px' },
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
          >
            <DownloadIcon
              sx={{
                fontSize: '16px',
                marginRight: 0.5,
                color: 'inherit',
              }}
            />
            Export
          </Button>
        </Grid>
      </Grid>
      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', minWidth: 700, borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Name</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Time Period</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Price</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>Items</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Action</th>
              </tr>
            </thead>
            <tbody>
              {bundles.length === 0 ? (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '20px' }}>
                    <Box sx={{ textAlign: 'center' }}>
                      <img src={NoData} alt="No Data" style={{ width: '135px', marginBottom: '5px', marginTop: '5px' }} />
                      <Typography variant="body2" color="textSecondary">
                        No Data Found
                      </Typography>
                    </Box>
                  </td>
                </tr>
              ) : (
                bundles.map((bundle, index) => (
                  <tr key={bundle.id}>
                    <td style={{ padding: '12px 16px', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>{(page - 1) * 10 + index + 1}</td>
                    <td style={{ padding: '12px 16px', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>{bundle.bundle_package_name}</td>
                    <td style={{ padding: '12px 16px', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>{bundle.bundle_package_days} days</td>
                    <td style={{ padding: '12px 16px', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>{bundle.price}</td>
                    <td style={{ padding: '12px 16px', textAlign: 'left', fontSize: theme.typography.body2.fontSize }}>
                      <ul style={{ margin: 0, paddingLeft: '20px' }}>
                        {bundle.product_count > 0 && <li>{bundle.product_count} Products</li>}
                        {bundle.feature_product_count > 0 && <li>{bundle.feature_product_count} Feature Products</li>}
                        {bundle.banner_count > 0 && <li>{bundle.banner_count} Banners</li>}
                        {bundle.is_quotation_enabled && <li>Quotation Available</li>}
                        {bundle.is_search_priority_enabled && <li>Search Priority Available</li>}
                      </ul>
                    </td>
                    <td style={{ padding: '12px 16px', textAlign: 'center' }}>
                      <IconButton
                        color="primary"
                        onClick={() => handleEditClick(bundle)}
                      >
                        <EditIcon />
                      </IconButton>
                      <IconButton
                        color="error"
                        onClick={() => handleDeleteClick(bundle)}
                      >
                        <DeleteIcon />
                      </IconButton>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </Box>
      </Box>

      {bundles.length > 0 && (
        <Pagination
          count={totalPages}
          page={page}
          onChange={(_, newPage) => setPage(newPage)}
          color="primary"
          size="large"
          sx={{
            marginTop: 2,
            display: 'flex',
            justifyContent: 'center',
            '&:focus': { outline: 'none' },
            '& .MuiPagination-ul': { flexWrap: 'wrap', justifyContent: 'center' },
          }}
        />
      )}
      <EditBundlesModal
        open={editModalOpen}
        onClose={() => setEditModalOpen(false)}
        bundle={selectedBundle}
        onSuccess={handleUpdateSuccess}
      />
    </Box>
  );
}

BundlesTable.propTypes = {
  bundles: PropTypes.array,
  loading: PropTypes.bool,
  error: PropTypes.string,
  page: PropTypes.number,
  totalPages: PropTypes.number,
  setPage: PropTypes.func,
  fetchBundles: PropTypes.func,
  onDeleteBundle: PropTypes.func,
};

export default BundlesTable;
