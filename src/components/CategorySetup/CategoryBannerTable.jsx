import React from 'react';
import PropTypes from 'prop-types';
import {Box, Button, Grid, IconButton, Pagination, Switch, Typography, useTheme} from '@mui/material';
import {Delete as DeleteIcon, Edit as EditIcon} from '@mui/icons-material';
import {useNavigate} from 'react-router-dom';
import {apiPost} from '../../api/apiManager';
import NoData from '../../assets/images/nodata.png';
import MSearchableDropdown from '../MarketDropDown/MSearchableDropdown';

import AddCategoryBanner from '../../components/CategorySetup/BannerModals/AddCategoryBanner';
import AddSubCategoryBanner from '../../components/CategorySetup/BannerModals/AddSubCategoryBanner';
import AddSubSubCategoryBanner from '../../components/CategorySetup/BannerModals/AddSubSubCategoryBanner';
import AddSubSubSubCategoryBanner from '../../components/CategorySetup/BannerModals/AddSubSubSubCategoryBanner';
import {confirmDialog, showAlterToast} from "../../utils/swalHelper.js";

const BASE_URL = import.meta.env.VITE_BASE_URL;

function CategoryBannerTable({
                               banners = [],
                               setBanners,
                               userRole,
                               shopId,
                               isCategory,
                               onCategorySelect,
                               totalPages,
                               page,
                               setPage,
                               category,
                               subCategory,
                               subSubCategory,
                               subSubSubCategory,
                               catType
                             }) {
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [editingBanner, setEditingBanner] = React.useState(null);
    const [categoryOptions, setCategoryOptions] = React.useState([]);
    const [selectedCategory, setSelectedCategory] = React.useState();
    const navigate = useNavigate();
    const theme = useTheme();
  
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
    }, [banners, isCategory, onCategorySelect]);

    const getModalComponent = () => {
      switch (catType) {
        case 'CATEGORY':
          return AddCategoryBanner;
        case 'SUB_CATEGORY':
          return AddSubCategoryBanner;
        case 'SUB_SUB_CATEGORY':
          return AddSubSubCategoryBanner;
        case 'SUB_SUB_SUB_CATEGORY':
          return AddSubSubSubCategoryBanner;
        default:
          return AddCategoryBanner;
      }
    };
    
    const ModalComponent = getModalComponent();
  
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
      setBanners((prev) => [...prev, {...newBanner, id: Date.now()}]);
    };
  
    const handleUpdateBanner = (updatedBanner) => {
      setBanners((prev) =>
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
          setBanners((prevBanners) =>
            prevBanners.map((banner) =>
              banner.id === id ? { ...banner, is_active: !currentStatus } : banner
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
      const deleteBannerType = catType === 'CATEGORY' ? 'category' : 
                              catType === 'SUB_CATEGORY' ? 'sub-category' : 
                              catType === 'SUB_SUB_CATEGORY' ? 'sub-sub-category' : 
                              catType === 'SUB_SUB_SUB_CATEGORY' ? 'sub-sub-sub-category' : null;

        confirmDialog({
        title: 'Are you sure?',
        text: 'This action cannot be undone.',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, delete it!',
        cancelButtonText: 'No, cancel!',
        confirmButtonColor: theme.palette.error.main,
        cancelButtonColor: theme.palette.grey[600],
      }).then(async (result) => {
        if (result.isConfirmed) {
          try {
            const response = await apiPost({
              path: '/category-banner/delete',
              requestBody: { banner_id: bannerid },
            });
            
            if (response.data.status === 200) {
              // Use the toast notification format
                showAlterToast({
                icon: "success",
                title: "Category Banner deleted successfully"
              });
              
              // Navigate to the appropriate route after successful deletion
              navigate(`/category-setup/${deleteBannerType}`);
              
              setPage(1); // Reset to first page after deletion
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
        {isModalOpen && (
          <ModalComponent
            open={isModalOpen}
            onClose={handleModalClose}
            onAdd={handleAddBanner}
            onUpdate={handleUpdateBanner}
            category={category}
            subCategory={subCategory}
            subSubCategory={subSubCategory}
            subSubSubCategory={subSubSubCategory}
            userRole={userRole}
            shopId={shopId}
            editingBanner={editingBanner}
            catType={catType}
          />
        )}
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
              {banners.length === 0 ? (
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
                  banners.map((banner, index) =>
                      (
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
                            src={`${BASE_URL}/media/${banner.image}?type=category`}
                          style={{ width: '100px', height: '40px', objectFit: 'contain' }}
                          alt="Banner"
                        />
                      </td>
                      <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                        {banner.type} {/* Display the type of the banner */}
                      </td>
                      <td style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0', fontSize: theme.typography.body2.fontSize, textAlign: 'center' }}>
                        <Switch checked={banner.is_active} onChange={() => handleToggleActive(banner.id, banner.is_active)} />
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
  
  CategoryBannerTable.propTypes = {
    banners: PropTypes.array.isRequired,
    setBanners: PropTypes.func.isRequired,
    userRole: PropTypes.string.isRequired,
    shopId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    isCategory: PropTypes.bool.isRequired,
    onCategorySelect: PropTypes.func,
    totalPages: PropTypes.number.isRequired,
    page: PropTypes.number.isRequired,
    setPage: PropTypes.func.isRequired,
    category: PropTypes.string,
    subCategory: PropTypes.string,
    subSubCategory: PropTypes.string,
    subSubSubCategory: PropTypes.string,
    catType: PropTypes.string,
  };
  
  export default CategoryBannerTable;
  