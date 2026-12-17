import {useEffect, useRef, useState} from 'react';
import {Box, Button, CircularProgress, Grid, IconButton, Modal, Typography} from '@mui/material';
import {Close as CloseIcon} from '@mui/icons-material';
import {useForm} from 'react-hook-form';
import PropTypes from 'prop-types';
import MDropDown from '../../MarketDropDown/MDropDown';
import MTextField from '../../MarketTextField/MTextField';
import MSearchableDropdown from '../../MarketDropDown/MSearchableDropdown';
import {apiPost} from '../../../api/apiManager';
import {compressBanner} from '../../../utils/compressImage';
import {useMediaUserId} from "../../../hooks/useSpecialData";
import ImageCropper from '../../../utils/ImageBannerCropper';
import {showAlterToast} from "../../../utils/swalHelper.js";

const BASE_URL = import.meta.env.VITE_BASE_URL;

function AddSubCategoryBannerModal({ open, onClose, onAdd, onUpdate, editingBanner, category, subCategory, catType }) {
  const { control, handleSubmit, reset, setValue } = useForm({
    defaultValues: {
      bannerUrl: '',
      clickAction: null,
      category: null,
      subCategory: null,
      type: 'SUB_CATEGORY',
    },
  });

  const [uploadedFile, setUploadedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [subCategoryOptions, setSubCategoryOptions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);
  const fileInputRef = useRef(null);
  const [isLoadingUserId, setIsLoadingUserId] = useState(true); 
  const userId = useMediaUserId();

  // Image cropper states
  const [openCrop, setOpenCrop] = useState(false);
  const [src, setSrc] = useState(null);
  const [originalFileType, setOriginalFileType] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (userId) {
      setIsLoadingUserId(false); 
    }
  }, [userId]);


  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await apiPost({ path: '/categories/list', requestBody: {} });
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
  }, []);

  useEffect(() => {
    const fetchSubCategories = async () => {
      if (!selectedCategory) return;
      try {
        const response = await apiPost({
          path: '/sub-category/list',
          requestBody: { category_id: selectedCategory.value },
        });
        if (response.status === 200 || response.status === 201) {
          const subCategories = response.data.data.map(item => ({
            value: item.id,
            label: item.name,
          }));
          setSubCategoryOptions(subCategories);
        }
      } catch (error) {
        console.error('Error fetching subcategories:', error);
      }
    };
    fetchSubCategories();
  }, [selectedCategory]);

  useEffect(() => {
    if (editingBanner) {
      setValue('bannerUrl', editingBanner.url);
      setValue('clickAction', editingBanner?.click_action || "SAME_TAB");
      setImagePreview(`${BASE_URL}/media/${editingBanner.imageUrl}?type=category`);
      setValue('type', 'SUB_CATEGORY');

      if (category) {
        const categoryObj = { 
          value: category.id, 
          label: category.categoryName
        };
        setValue('category', categoryObj);
        setSelectedCategory(categoryObj);
      }
      
      if (subCategory) {

        const categoryObj = { 
          value: subCategory.categoryid, 
          label: subCategory.categoryName
        };
        setValue('category', categoryObj);
        setSelectedCategory(categoryObj);
        const subCategoryObj = { 
          value: subCategory.id, 
          label: subCategory.subCategoryName 
        };
        setValue('subCategory', subCategoryObj);
        setSelectedSubCategory(subCategoryObj);
      }
    } else {
      reset();
      setImagePreview(null);
      if (catType) {
        setValue('type', 'SUB_CATEGORY');
        if (category) {
          const categoryObj = { 
            value: category.id, 
            label: category.categoryName
          };
          setValue('category', categoryObj);
          setSelectedCategory(categoryObj);
        }
        if (subCategory) {
          const categoryObj = { 
            value: subCategory.categoryid, 
            label: subCategory.categoryName
          };
          setValue('category', categoryObj);
          setSelectedCategory(categoryObj);
          const subCategoryObj = { 
            value: subCategory.id, 
            label: subCategory.subCategoryName 
          };
          setValue('subCategory', subCategoryObj);
          setSelectedSubCategory(subCategoryObj);
        }
      }
    }
  }, [editingBanner, setValue, reset, catType, category, subCategory]);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
  
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      showAlterToast({icon: 'error', title: 'Only JPG and PNG images are allowed.'});
      return;
    }
  
    if (file.size > 2 * 1024 * 1024) {
      showAlterToast({icon: 'error', title: 'File size cannot exceed 2 MB.'});
      return;
    }
  
    // Set the original file type for cropper
    setOriginalFileType(file.type);
    
    // Read the file and set up for cropping
    const reader = new FileReader();
    reader.addEventListener('load', () => {
      setSrc(reader.result);
      setOpenCrop(true);
    });
    reader.readAsDataURL(file);
  };

  const handleImageCropped = async (imageUrl, file) => {
    setImagePreview(imageUrl);
    
    try {
      // Compress the cropped image
      const compressedFile = await compressBanner(file);
      setUploadedFile(compressedFile);
      setOpenCrop(false);
    } catch (error) {
      console.error('Error compressing image:', error);
      showAlterToast({icon: 'error', title: 'Error compressing the image.'});
      setOpenCrop(false);
    }
  };

  const handleReset = () => {
    reset();
    setUploadedFile(null);
    setImagePreview(null);
    setSelectedCategory(null);
    setSelectedSubCategory(null);
    // Add cropper state resets
    setOpenCrop(false);
    setSrc(null);
    setOriginalFileType(null);
    setError(null);
  };

  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', 'category');
    try {
      const response = await apiPost({
        path: `/media/upload?vendor_id=${userId}`,
        requestBody: formData,
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      if (response.status === 201) return response.data.data;
      else throw new Error('Image upload failed');
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error uploading image');
    }
  };

  const onSave = async (data) => {
    if (!uploadedFile && !editingBanner) {
      showAlterToast({icon: 'error', title: 'Please upload a banner image before submitting.'});
      return;
    }
    
    setIsSubmitting(true);
    
    try {
      // Handle image upload only if a new file is selected
      let bannerImage = uploadedFile ? await uploadImage(uploadedFile) : (editingBanner ? editingBanner.banner_image : null);
      
      let apiPath, requestBody;
  
      if (editingBanner) {
        // Update existing banner
        apiPath = '/category-banner/update';
        requestBody = {
          banner_id: editingBanner.id,
          url: data.bannerUrl,
          image: bannerImage,
          click_action: data.clickAction
        };
      } else {
        // Create new banner
        apiPath = '/category-banner/create';
        requestBody = [{
          id: selectedSubCategory?.value,
          type: 'SUB_CATEGORY',
          url: data.bannerUrl,
          image: bannerImage,
          click_action: data.clickAction,
        }];
      }
  
      const response = await apiPost({ path: apiPath, requestBody });
      
      // Check both response.status and response.data.status to handle different API response formats
      if ((response.status === 200 || response.status === 201) || 
          (response.data.status === 200 || response.data.status === 201)) {
        
        onClose();
        handleReset();
        
        if (editingBanner) {
          // Handle update success
          onUpdate({ 
            ...editingBanner, 
            url: data.bannerUrl,
            click_action: data.clickAction, 
            banner_image: bannerImage 
          });
        } else {
          // Handle create success
          onAdd({ 
            ...data, 
            banner_image: bannerImage, 
            id: response.data.data?.id || response.data?.id
          });
        }

        showAlterToast({
          icon: 'success',
          title: editingBanner ? 'Banner updated successfully!' : 'Banner added successfully!',
        }).then(() => {
          window.location.reload();
        });
      } else {
        throw new Error(response.data?.message || 'Failed to save banner');
      }
    } catch (error) {
      console.error('Error saving banner:', error);
      showAlterToast({
        icon: 'error', 
        title: error.message || 'An error occurred while saving the banner.' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoadingUserId) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100vh' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
    <Modal open={open} onClose={onClose} aria-labelledby="add-banner-modal">
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: { xs: 'calc(100vw - 24px)', sm: '85%', md: '60%' },
          maxWidth: 'calc(100vw - 24px)',
          maxHeight: 'calc(100vh - 24px)',
          overflowY: 'auto',
          bgcolor: 'background.paper',
          boxShadow: 24,
          p: 2,
          borderRadius: 2,
        }}
      >
        <IconButton onClick={onClose} sx={{ position: 'absolute', top: 16, right: 16 }}>
          <CloseIcon />
        </IconButton>
        <Typography variant="h6" sx={{ marginBottom: 1.5, pr: 4 }}>
          {editingBanner ? 'Edit Sub Category Banner' : 'Add New Sub Category Banner'}
        </Typography>
        <form onSubmit={handleSubmit(onSave)}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <MDropDown
                control={control}
                label="Type"
                name="type"
                options={[{ value: 'SUB_CATEGORY', label: 'Sub Category' }]}
                placeholder="Sub Category"
                fullWidth
                required
                disabled={true}
                value="SUB_CATEGORY"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <MSearchableDropdown
                control={control}
                label="Category"
                name="category"
                options={categoryOptions}
                placeholder="Select Category"
                fullWidth
                required
                onChange={(value) => setSelectedCategory(value)}
                disabled
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <MSearchableDropdown
                control={control}
                label="Sub Category"
                name="subCategory"
                options={subCategoryOptions}
                placeholder="Select Sub Category"
                fullWidth
                required
                onChange={(value) => setSelectedSubCategory(value)}
                disabled
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <MTextField
                name="bannerUrl"
                control={control}
                label="Banner URL"
                placeholder="Enter URL"
                required
                fullWidth
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <MDropDown
                name="clickAction"
                control={control}
                label="Click Action"
                options={[
                  { value: 'SAME_TAB', label: 'Same Tab' },
                  { value: 'NEW_TAB', label: 'New Tab' },
                ]}
                placeholder="Select Click Action"
                required
                fullWidth
              />
            </Grid>

            <Grid item xs={12}>
              <Box
                sx={{
                  border: '1px dashed #ccc',
                  borderRadius: '8px',
                  textAlign: 'center',
                  padding: 2,
                  height: '100%',
                  cursor: 'pointer',
                }}
                onClick={() => fileInputRef.current.click()}
              >
                {imagePreview ? (
                  <Box sx={{ position: 'relative' }}>
                    <img
                      src={imagePreview}
                      alt="Preview"
                      style={{
                        width: '100%',
                        height: 'auto',
                        aspectRatio: '3 / 1',
                        objectFit: 'cover',
                        borderRadius: '8px',
                      }}
                    />
                  </Box>
                ) : (
                  <>
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      Click here to browse and select a file
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Supported formats: JPG, PNG. Max size: 2 MB.
                    </Typography>
                  </>
                )}
              </Box>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/jpeg, image/png"
                style={{ display: 'none' }}
                onChange={handleFileSelect}
              />
              {error && (
                <Typography variant="body2" color="error" sx={{ mt: 1 }}>
                  {error}
                </Typography>
              )}
            </Grid>
          </Grid>

          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, mt: 3 }}>
            <Button variant="outlined" onClick={handleReset}>
              Reset
            </Button>
            <Button type="submit" variant="contained" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting...' : 'Save'}
            </Button>
          </Box>
        </form>
      </Box>
    </Modal>
    {/* Image Cropper Component */}
    <ImageCropper
      src={src}
      originalFileType={originalFileType}
      onImageCropped={handleImageCropped}
      onError={setError}
      onClose={() => setOpenCrop(false)}
      openCrop={openCrop}
    />
  </>
  );
}

AddSubCategoryBannerModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  onUpdate: PropTypes.func.isRequired,
  userRole: PropTypes.string.isRequired,
  editingBanner: PropTypes.object,
  catType: PropTypes.string,
  category: PropTypes.shape({
    id: PropTypes.number,
    categoryName: PropTypes.string,
    name: PropTypes.string,
  }),
  subCategory: PropTypes.shape({
    categoryid: PropTypes.number,
    categoryName: PropTypes.string,
    id: PropTypes.number,
    subCategoryName: PropTypes.string,
  }),
};

export default AddSubCategoryBannerModal;