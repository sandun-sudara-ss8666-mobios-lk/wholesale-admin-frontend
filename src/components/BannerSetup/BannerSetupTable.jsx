import React from 'react';
import PropTypes from 'prop-types';
import {Box, Button, Chip, Grid, IconButton, Pagination, Switch, Typography, useTheme} from '@mui/material';
import {Delete as DeleteIcon, Edit as EditIcon} from '@mui/icons-material';
import {useNavigate} from 'react-router-dom';
import {useForm} from 'react-hook-form';
import {apiPost} from '../../api/apiManager';
import NoData from '../../assets/images/nodata.png';
import AddBannerModal from '../../pages/Admin/BannerSetup/AddBanners';
import MSearchableDropdown from '../MarketDropDown/MSearchableDropdown';
import {confirmDialog, showAlterToast} from "../../utils/swalHelper.js";

function BannerSetupTable({
                              banners = [],
                              userRole,
                              shopId,
                              isCategory,
                              onCategorySelect,
                              currentPage = 1,
                              totalPages = 1,
                              onPageChange,
                              fetchBanners
                          }) {

  const { control } = useForm();
  const [bannerList, setBannerList] = React.useState(banners);
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [editingBanner, setEditingBanner] = React.useState(null);
  const [categoryOptions, setCategoryOptions] = React.useState([]);
  const [selectedCategory, setSelectedCategory] = React.useState();
  const theme = useTheme();
  const navigate = useNavigate();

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

  React.useEffect(() => {
    setBannerList(banners);
  }, [banners]);

  const handleAddBannerClick = () => {
    setEditingBanner(null);
    setIsModalOpen(true);
  };

  const handleEditBannerClick = (banner) => {
    setEditingBanner(banner);
    setIsModalOpen(true);
  };

  const handleModalClose = () => {
    setIsModalOpen(false);
    setEditingBanner(null);
  };

  const handleAddBanner = (newBanner) => {
    setBannerList((prev) => [...prev, { ...newBanner, id: Date.now() }]);
    fetchBanners();
  };

  const handleUpdateBanner = (updatedBanner) => {
    setBannerList((prev) =>
      prev.map((banner) => (banner.id === updatedBanner.id ? updatedBanner : banner))
    );
    fetchBanners();
  };

  const handleToggleActive = async (id) => {

    try {
      // Find the banner being toggled
      const bannerToUpdate = bannerList.find((banner) => banner.id === id);
  
      // Prepare the request body
      const requestBody = {
        id: bannerToUpdate.id,
        is_active: !bannerToUpdate.isActive, // Toggle the status
      };
  
      // Make the API request
      const response = await apiPost({
        path: '/shop-banner/status/update',
        requestBody: requestBody,
      });
  
      if (response.data.status === 200) {
        // If the API call is successful, update the banner list state
        setBannerList((prevBanners) =>
          prevBanners.map((banner) =>
            banner.id === id ? { ...banner, isActive: !banner.isActive } : banner
          )
        );
        showAlterToast({
          icon: 'success',
          title: 'Status updated successfully!',
        });

      } else {
        showAlterToast({
          icon: 'error',
          title: 'Failed to update status.',
        });
      }
    } catch (error) {
      showAlterToast({
        icon: 'error',
        title: 'There was an error updating the status.',
      });
      console.error('Error updating status:', error);
    }
  };  

  const handleDeleteClick = (bannerId) => {
    const apiPath = userRole === 'Admin'
      ? '/admin-banner/delete'
      : userRole === 'Vendor'
        ? '/shop-banner/delete'
        : null;

    if (!apiPath) {
      navigate('/dashboard');
      return;
    }

    confirmDialog({
      title: 'Are you sure?',
      text: 'This action cannot be undone.',
      confirmButtonText: 'Yes, delete it!',
      cancelButtonText: 'No, cancel!',
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await apiPost({
            path: apiPath,
            requestBody: { id: bannerId },
          });

          if (response.data.status === 200) {
            setBannerList((prev) => prev.filter((banner) => banner.id !== bannerId));
            showAlterToast({
              icon: 'success',
              title: 'Banner has been deleted.',
            });
          } else {
            showAlterToast({
              icon: 'error',
              title: 'Failed to delete the banner.',
            });
          }
        } catch (error) {
          showAlterToast({
            icon: 'error',
            title: 'There was an error deleting the banner.',
          });
          console.error('Error deleting banner:', error);
        }
      }
    });
  };

      // Helper function to get status chips
      const getStatusChip = (status) => {
        let color;
        switch(status) {
          case 'APPROVED':
            color = 'success';
            break;
          case 'PENDING':
            color = 'warning';
            break;
          case 'REJECTED':
            color = 'error';
            break;
          default:
            color = 'error';
            break;
        }
        return (
          <Chip label={status} color={color} size="small" sx={{ textTransform: 'capitalize' }} />
        );
      };

  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <AddBannerModal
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
            Banner Table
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
          <table style={{ width: '100%', minWidth: 620, borderCollapse: 'collapse' }}>
            <thead style={{ backgroundColor: '#f4f4f4' }}>
              <tr>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>SL</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Image</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Published</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Status</th>
                <th style={{ padding: '12px 16px', fontWeight: 'bold', textAlign: 'center', fontSize: theme.typography.body2.fontSize }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {bannerList.length === 0 ? (
                <tr>
                  <td colSpan="5" style={{ textAlign: 'center', padding: '20px' }}>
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
                        onClick={() => window.open(banner.imageUrl, '_blank')}
                      />
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                    <Switch
                      checked={banner.isActive}
                      onChange={() => handleToggleActive(banner.id)}
                    />
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                    {getStatusChip(banner.status)}
                    </td>
                    <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', textAlign: 'center' }}>
                      <IconButton color="primary" sx={{ marginRight: 1, '&:focus': { outline: 'none' } }} onClick={() => handleEditBannerClick(banner)}>
                        <EditIcon />
                      </IconButton>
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
        {bannerList.length > 0 && (
          <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
            <Pagination
              count={totalPages}
              page={currentPage}
              onChange={onPageChange}
              color="primary"
              showFirstButton
              showLastButton
              sx={{ '& .MuiPagination-ul': { flexWrap: 'wrap', justifyContent: 'center' } }}
            />
          </Box>
        )}
      </Box>
    </Box>
  );
}


BannerSetupTable.propTypes = {
  banners: PropTypes.array,
  userRole: PropTypes.string.isRequired,
  shopId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
  isCategory: PropTypes.bool.isRequired,
  onCategorySelect: PropTypes.func,
  currentPage: PropTypes.number,
  totalPages: PropTypes.number,
  onPageChange: PropTypes.func,
    fetchBanners: PropTypes.func.isRequired,
};

export default BannerSetupTable;

