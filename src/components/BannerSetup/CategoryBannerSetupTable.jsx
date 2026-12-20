import React from 'react';
import PropTypes from 'prop-types';
import {Box, Button, Grid, IconButton, Pagination, Switch, Typography, useTheme} from '@mui/material';
import {Delete as DeleteIcon} from '@mui/icons-material';
// import { useNavigate } from 'react-router-dom';
import {useForm} from 'react-hook-form';
import {apiPost} from '../../api/apiManager';
import NoData from '../../assets/images/nodata.png';
import AddCategoryBannerModal from '../../pages/Admin/BannerSetup/AddCategoryBanner';
import MSearchableDropdown from '../MarketDropDown/MSearchableDropdown';
import {confirmDialog, showAlterToast} from "../../utils/swalHelper.js";

function CategoryBannerSetupTable({ banners = [], userRole, shopId, isCategory, onCategorySelect, totalPages, page, setPage }) {

  const { control } = useForm();
  const [bannerList, setBannerList] = React.useState(banners);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingBanner, setEditingBanner] = React.useState(null);
  const [categoryOptions, setCategoryOptions] = React.useState([]);
  const [selectedCategory, setSelectedCategory] = React.useState();
  const theme = useTheme();
  // const navigate = useNavigate();

  React.useEffect(() => {
    if (isCategory) {
      const fetchCategories = async () => {
        try {
          const response = await apiPost({ path: '/categories/list' });
          if (response.status === 200 || response.status === 201) {
            const categories = response.data.data.map(category => ({
              value: category.id,
              label: category.name,
            }));
            setCategoryOptions(categories);
          }
        } catch (error) {
          console.error('Error fetching categories:', error);
        }
      };
      fetchCategories();
    }
  }, [isCategory, onCategorySelect]);

  const handleAddBannerClick = () => {
    setEditingBanner(null);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingBanner(null);
  };

  const handleAddBanner = (newBanner) => {
    setBannerList((prev) => [...prev, { ...newBanner, id: Date.now() }]);
  };

  const handleUpdateBanner = (updatedBanner) => {
    setBannerList((prev) =>
      prev.map((banner) => (banner.id === updatedBanner.id ? updatedBanner : banner))
    );
  };

  const handleToggleActive = async (id, currentStatus) => {
    try {
      const response = await apiPost({
        path: '/category-banner/status/change',
        requestBody: { id, is_active: !currentStatus },
      });

      if (response.data.status === 200) {
        setBannerList((prevBanners) =>
          prevBanners.map((banner) =>
            banner.id === id ? { ...banner, isActive: !currentStatus } : banner
          )
        );
        showAlterToast({
          icon: 'success',
          title: 'Banner status updated successfully.',
        });
      } else {
        console.error('Failed to update banner status:', response.data);
        showAlterToast({
          icon: 'error',
          title: 'Failed to update the banner status.',
        });
      }
    } catch (error) {
      console.error('Error updating banner status:', error);
      showAlterToast({
        icon: 'error',
        title: 'There was an error updating the banner status.',
      });
    }
  };

  // Delete category banner with confirmation
  const handleDeleteClick = async (bannerid) => {
    confirmDialog({
      title: 'Are you sure?',
      text: 'This action cannot be undone.',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'No, cancel!',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await apiPost({
            path: '/category-banner/delete',
            requestBody: { banner_id: bannerid },
          });
          if (response.data.status === 200) {
            showAlterToast({
              icon: 'success',
              title: 'Category Banner has been deleted.',
            }).then(() => {
              setPage(1); // Reset to first page after deletion
              window.location.reload(); // Reload the page to reflect changes
            });   
          } else {
            showAlterToast({
              icon: 'error',
              title: 'Failed to delete the category banner.',
            });
          }
        } catch (error) {
          showAlterToast({
            icon: 'error',
            title: 'There was an error deleting the category banner.',
          });
          console.error('Error deleting category banner:', error);
        }
      }
    });
  };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <AddCategoryBannerModal
        open={isModalOpen}
        onClose={handleModalClose}
        onAdd={handleAddBanner}
        onUpdate={handleUpdateBanner}
        userRole={userRole}
        shopId={shopId}
        editingBanner={editingBanner}
        category={selectedCategory}
      />
      <Grid container spacing={1.5} alignItems="center" justifyContent="space-between" sx={{ marginBottom: 2 }}>
        {/* Label Section */}
        <Grid item xs={12} sm="auto">
          <Typography variant="h6" color="textPrimary">
            Category Banner Table
          </Typography>
        </Grid>

        {/* Dropdown and Button Section */}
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
          {/* Dropdown */}
          {isCategory && (
            <Box sx={{ width: { xs: '100%', sm: '240px' }, marginRight: { xs: 0, sm: 2 } }}>
              <MSearchableDropdown
                control={control}
                name="category"
                options={categoryOptions}
                onChange={(value) => {
                  setSelectedCategory(value);
                  if (onCategorySelect) {
                    onCategorySelect(value); // Pass to parent
                  }
                }}
                value={selectedCategory}
                placeholder="Select Category"
                fullWidth
                sx={{ width: '100%' }}
              />
            </Box>
          )}
          {/* Button */}
          <Button
            variant="contained"
            onClick={handleAddBannerClick}
            sx={{
              paddingRight: 2,
              display: 'flex',
              height: '36px',
              alignItems: 'center',
              justifyContent: 'center',
              width: { xs: '100%', sm: '120px' },
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
          >
            Add Banner
          </Button>
        </Grid>
      </Grid>

      <Box sx={{ marginTop: 2 }}>
        <Box sx={{ overflowX: 'auto', borderRadius: 1 }}>
          <table style={{ width: '100%', minWidth: 600, borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Image</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Type</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Published</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bannerList.length === 0 ? (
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
                bannerList.map((banner, index) => (
                  <tr key={banner.id}>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {index + 1}
                    </td>
                    <td
                      style={{
                        padding: '12px 16px',
                        borderBottom: '1px solid #f0f0f0',
                        fontSize: theme.typography.body2.fontSize,
                        textAlign: 'center',
                      }}
                    >
                      <img
                        src={banner.imageUrl}
                        style={{ width: '100px', height: '40px', objectFit: 'contain' }}
                        alt="Banner"
                      />
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      {banner.type} {/* Display the type of the banner */}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                      <Switch checked={banner.isActive} onChange={() => handleToggleActive(banner.id, banner.isActive)} />
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', textAlign: 'center' }}>
                      {/* <IconButton color="primary" sx={{ marginRight: 1, '&:focus': { outline: 'none' } }} onClick={() => handleEditBannerClick(banner)}>
                        <EditIcon />
                      </IconButton> */}
                      <IconButton
                        color="error"
                        sx={{ marginRight: 1, '&:focus': { outline: 'none' } }}
                         onClick={() => handleDeleteClick(banner.id)}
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
      {/* Pagination Section */}
      {banners.length > 0 && (
        <Pagination
        count={totalPages}
        page={page}
        onChange={(_, newPage) => setPage(newPage)}
        color="primary"
        size="large"
        sx={{ marginTop: 2, display: 'flex', justifyContent: 'center', '&:focus': { outline: 'none'}, '& .MuiPagination-ul': { flexWrap: 'wrap', justifyContent: 'center' } }}
        />
            )}
    </Box>
  );
}

CategoryBannerSetupTable.propTypes = {
  banners: PropTypes.array,
  userRole: PropTypes.string.isRequired,
  shopId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  isCategory: PropTypes.bool.isRequired,
  onCategorySelect: PropTypes.func,
  totalPages: PropTypes.number.isRequired,
  page: PropTypes.number.isRequired,
  setPage: PropTypes.func.isRequired,
};

export default CategoryBannerSetupTable;
