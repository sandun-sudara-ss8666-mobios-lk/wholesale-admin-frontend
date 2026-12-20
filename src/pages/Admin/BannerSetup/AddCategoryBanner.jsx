import {useEffect, useRef, useState} from 'react';
import {Box, Button, CircularProgress, Grid, IconButton, Modal, Typography} from '@mui/material';
import {Close as CloseIcon} from '@mui/icons-material';
import {useForm} from 'react-hook-form';
import PropTypes from 'prop-types';
import {showAlterToast} from '../../../utils/swalHelper.js';
import MDropDown from '../../../components/MarketDropDown/MDropDown';
import MTextField from '../../../components/MarketTextField/MTextField';
import MSearchableDropdown from '../../../components/MarketDropDown/MSearchableDropdown';
import {apiPost} from '../../../api/apiManager';
import {compressBanner} from '../../../utils/compressImage';
import {useMediaUserId} from "../../../hooks/useSpecialData";
import ImageCropper from '../../../utils/ImageBannerCropper';

function AddCategoryBannerModal({ open, onClose, onAdd, onUpdate, userRole, editingBanner }) {
  const { control, handleSubmit, reset, setValue } = useForm({
    defaultValues: {
      bannerUrl: '',
      clickAction: null,
      category: null,
      subCategory: null,
      subSubCategory: null,
      subSubSubCategory: null,
      type: null,
    },
  });

  const [uploadedFile, setUploadedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [subCategoryOptions, setSubCategoryOptions] = useState([]);
  const [subSubCategoryOptions, setSubSubCategoryOptions] = useState([]);
  const [subSubSubCategoryOptions, setSubSubSubCategoryOptions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedSubCategory, setSelectedSubCategory] = useState(null);
  const [selectedSubSubCategory, setSelectedSubSubCategory] = useState(null);
  const [selectedSubSubSubCategory, setSelectedSubSubSubCategory] = useState(null);
  const [selectedType, setSelectedType] = useState(null);
  const fileInputRef = useRef(null);
  const [isLoadingUserId, setIsLoadingUserId] = useState(true); 
  const userId = useMediaUserId();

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
    if (editingBanner) {
      setValue('bannerUrl', editingBanner.url);
      setValue('clickAction', editingBanner?.click_action || "SAME_TAB");
      setValue('category', editingBanner?.category);
      setValue('subCategory', editingBanner?.subCategory);
      setValue('subSubCategory', editingBanner?.subSubCategory);
      setValue('subSubSubCategory', editingBanner?.subSubSubCategory);
      setValue('type', editingBanner?.type || null);
      setImagePreview(editingBanner.imageUrl);
    } else {
      reset();
      setImagePreview(null);
    }
  }, [editingBanner, setValue, reset]);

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
          const subCategories = response.data.data.map(subCategory => ({
            value: subCategory.id,
            label: subCategory.name,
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
    const fetchSubSubCategories = async () => {
      if (!selectedSubCategory) return;

      try {
        const response = await apiPost({
          path: '/sub-sub-category/list',
          requestBody: { sub_category_id: selectedSubCategory },
        });
        if (response.status === 200 || response.status === 201) {
          const subSubCategories = response.data.data.map(subSubCategory => ({
            value: subSubCategory.id,
            label: subSubCategory.name,
          }));
          setSubSubCategoryOptions(subSubCategories);
        }
      } catch (error) {
        console.error('Error fetching sub-subcategories:', error);
      }
    };

    fetchSubSubCategories();
  }, [selectedSubCategory]);

  useEffect(() => {
    const fetchSubSubSubCategories = async () => {
      if (!selectedSubSubCategory) return;

      try {
        const response = await apiPost({
          path: '/sub-sub-sub-category/list',
          requestBody: { sub_sub_category_id: selectedSubSubCategory },
        });
        if (response.status === 200 || response.status === 201) {
          const subSubSubCategories = response.data.data.map(subSubSubCategory => ({
            value: subSubSubCategory.id,
            label: subSubSubCategory.name,
          }));
          setSubSubSubCategoryOptions(subSubSubCategories);
        }
      } catch (error) {
        console.error('Error fetching sub-sub-subcategories:', error);
      }
    };

    fetchSubSubSubCategories();
  }, [selectedSubSubCategory]);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
  
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      showAlterToast({
        icon: 'error',
        title: 'Only JPG and PNG images are allowed.',
      });
      return;
    }
  
    if (file.size > 2 * 1024 * 1024) {
      showAlterToast({
        icon: 'error',
        title: 'File size cannot exceed 2 MB.',
      });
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
      console.log('Error compressing image:', error);
      showAlterToast({
        icon: 'error',
        title: 'Error compressing the image.',
      });
      setOpenCrop(false);
    }
  };

  const handleReset = () => {
    reset();
    setUploadedFile(null);
    setImagePreview(null);
    setError(null);
    setOpenCrop(false);
    setSrc(null);
    setOriginalFileType(null);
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

      if (response.status === 201) {
        return response.data.data;
      } else {
        throw new Error('Image upload failed');
      }
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error uploading image');
    }
  };

  const onSave = async (data) => {
    if (!uploadedFile && !editingBanner) {
      showAlterToast({
        icon: 'error',
        title: 'Please upload a banner image before submitting.',
      });
      return;
    }

    setIsSubmitting(true);

    try {
      let bannerImage = editingBanner ? editingBanner.banner_image : await uploadImage(uploadedFile);

      let apiPath, requestBody;
      if (editingBanner) {
        apiPath = userRole === 'Admin' ? '/admin-banner/update' : '/shop-banner/update';
        requestBody = [
          {
            id: editingBanner.id,
            banner_image: bannerImage,
            url: data.bannerUrl,
            click_action: data.clickAction,
            category_id: data.category?.value,
            sub_category_id: data.subCategory?.value,
            sub_sub_category_id: data.subSubCategory?.value,
            sub_sub_sub_category_id: data.subSubSubCategory?.value,
          },
        ];
      } else {
        apiPath = '/category-banner/create';
        const id = selectedType === 'CATEGORY' ? selectedCategory?.value
        : selectedType === 'SUB_CATEGORY' ? selectedSubCategory
        : selectedType === 'SUB_SUB_CATEGORY' ? selectedSubSubCategory
        : selectedSubSubSubCategory;

        requestBody = [
          {
            id,
            type: selectedType,
            url: data.bannerUrl,
            image: bannerImage,
            click_action: data.clickAction,
          },
        ];
      }

      console.log('Request Body:', requestBody);

      const response = await apiPost({ path: apiPath, requestBody });

      if (response.data.status === 200 || response.data.status === 201) {
        onClose();
        handleReset();
        if (editingBanner) {
          onUpdate({ ...editingBanner, ...data, banner_image: bannerImage });
        } else {
          onAdd({ ...data, banner_image: bannerImage, id: response.data.data.id });
        }
        showAlterToast({
          icon: 'success',
          title: editingBanner ? 'Banner updated successfully!' : 'Banner added successfully!',
        }).then(() => {
          window.location.reload();
        });
      } else {
        throw new Error(response.data.message || 'Failed to save banner.');
      }
    } catch (error) {
      showAlterToast({
        icon: 'error',
        title: error.message || 'An error occurred while saving the banner.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const isCategoryDisabled = selectedType !== 'CATEGORY' && selectedType !== 'SUB_CATEGORY' && selectedType !== 'SUB_SUB_CATEGORY' && selectedType !== 'SUB_SUB_SUB_CATEGORY';
  const isSubCategoryDisabled = selectedType !== 'SUB_CATEGORY' && selectedType !== 'SUB_SUB_CATEGORY' && selectedType !== 'SUB_SUB_SUB_CATEGORY';
  const isSubSubCategoryDisabled = selectedType !== 'SUB_SUB_CATEGORY' && selectedType !== 'SUB_SUB_SUB_CATEGORY';
  const isSubSubSubCategoryDisabled = selectedType !== 'SUB_SUB_SUB_CATEGORY';

  if (isLoadingUserId) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <>
    <Modal open={open} onClose={onClose} aria-labelledby="add-banner-modal" aria-describedby="add-banner-modal-description">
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
          p: { xs: 2, sm: 4 },
          borderRadius: 2,
        }}
      >
        <IconButton
          onClick={onClose}
          sx={{
            position: 'absolute',
            top: 16,
            right: 16,
          }}
        >
          <CloseIcon />
        </IconButton>

        <Typography variant="h6" id="add-banner-modal" sx={{ marginBottom: 2, pr: 4 }}>
          {editingBanner ? 'Edit Banner' : 'Add New Banner'}
        </Typography>
        <form onSubmit={handleSubmit(onSave)}>
        <Grid container spacing={3}>
        {/* First Row: Type Field */}
        <Grid item xs={12}>
          <MDropDown
            control={control}
            label="Type"
            name="type"
            options={[
              { value: 'CATEGORY', label: 'Category' },
              { value: 'SUB_CATEGORY', label: 'Sub Category' },
              { value: 'SUB_SUB_CATEGORY', label: 'Sub Sub Category' },
              { value: 'SUB_SUB_SUB_CATEGORY', label: 'Sub Sub Sub Category' },
            ]}
            placeholder="Select Unit"
            fullWidth
            required
            onChange={(value) => setSelectedType(value)}
          />
        </Grid>

        {/* Second Row: Category Dropdowns */}
        <Grid item xs={12} sm={6} md={3}>
          <MSearchableDropdown
            control={control}
            label="Category"
            name="category"
            options={categoryOptions}
            placeholder="Select Category"
            fullWidth
            disabled={isCategoryDisabled}
            onChange={(value) => setSelectedCategory(value)}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <MSearchableDropdown
            control={control}
            label="Sub Category"
            name="subCategory"
            options={subCategoryOptions}
            placeholder="Select Sub Category"
            fullWidth
            disabled={isSubCategoryDisabled}
            onChange={(value) => setSelectedSubCategory(value?.value || null)}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <MSearchableDropdown
            control={control}
            label="Sub Sub Category"
            name="subSubCategory"
            options={subSubCategoryOptions}
            placeholder="Select Sub Sub Category"
            fullWidth
            disabled={isSubSubCategoryDisabled}
            onChange={(value) => setSelectedSubSubCategory(value?.value || '')}
          />
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <MSearchableDropdown
            control={control}
            label="Sub Sub Sub Category"
            name="subSubSubCategory"
            options={subSubSubCategoryOptions}
            placeholder="Select Sub Sub Sub Category"
            fullWidth
            disabled={isSubSubSubCategoryDisabled}
            onChange={(value) => setSelectedSubSubSubCategory(value?.value || '')}
          />
        </Grid>

        {/* Third Row: Banner URL and Click Action */}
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

        {/* Fourth Row: Image Upload */}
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
                  alt="Uploaded Preview"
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
                <Typography variant="body2" sx={{ marginBottom: 1 }}>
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
          <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, marginTop: 3 }}>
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

AddCategoryBannerModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  onUpdate: PropTypes.func.isRequired,
  userRole: PropTypes.string.isRequired,
  shopId: PropTypes.number.isRequired || '',
  editingBanner: PropTypes.object,
};

export default AddCategoryBannerModal;
