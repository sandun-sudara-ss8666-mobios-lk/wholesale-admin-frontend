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

function AddCategoryBannerModal({ open, onClose, onAdd, onUpdate, editingBanner, category, catType }) {
  const { control, handleSubmit, reset, setValue } = useForm({
    defaultValues: {
      bannerUrl: '',
      clickAction: null,
      category: null,
      type: 'CATEGORY',
    },
  });

  const [uploadedFile, setUploadedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const [categoryOptions, setCategoryOptions] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState(null);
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
    if (editingBanner) {
      setValue('bannerUrl', editingBanner.url);
      setValue('clickAction', editingBanner?.click_action || "SAME_TAB");
      setImagePreview(`${BASE_URL}/media/${editingBanner.imageUrl}?type=category`);
      setValue('type', 'CATEGORY');

      if (category) {
        const categoryObj = { 
          value: category.id, 
          label: category.categoryName
        };
        setValue('category', categoryObj);
        setSelectedCategory(categoryObj);
      }
    } else {
      reset();
      setImagePreview(null);
      if (catType) {
        setValue('type', 'CATEGORY');
        if (category) {
          const categoryObj = { 
            value: category.id, 
            label: category.categoryName
          };
          setValue('category', categoryObj);
          setSelectedCategory(categoryObj);
        }
      }
    }
  }, [editingBanner, setValue, reset, catType, category]);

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
      let bannerImage;
      if (uploadedFile) {
        bannerImage = await uploadImage(uploadedFile);
      } else {
        bannerImage = editingBanner ? editingBanner.imageUrl : null;
      }

      let apiPath, requestBody;

      if (editingBanner) {
        apiPath = '/category-banner/update';
        requestBody = {
          banner_id: editingBanner.id,
          url: data.bannerUrl,
          image: bannerImage,
          click_action: data.clickAction
        };
      } else {
        apiPath = '/category-banner/create';
        requestBody = [{
          id: selectedCategory?.value,
          type: 'CATEGORY',
          url: data.bannerUrl,
          image: bannerImage,
          click_action: data.clickAction,
        }];
      }

      const response = await apiPost({ path: apiPath, requestBody });
      if (response.data.status === 200 || response.data.status === 201) {
        onClose();``
        handleReset();
        if (editingBanner) {
          onUpdate({ ...editingBanner, ...data, imageUrl: bannerImage });
        } else {
          onAdd({ ...data, imageUrl: bannerImage, id: response.data.data.id });
        }
        showAlterToast({
          icon: 'success',
          title: editingBanner ? 'Banner updated successfully!' : 'Banner added successfully!',
        }).then(() => {
          window.location.reload();
        });
      }
    } catch (error) {
      showAlterToast({icon: 'error', title: error.message || 'An error occurred while saving the banner.'});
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
          p: { xs: 2, sm: 2 },
          borderRadius: 2,
        }}
      >
        <IconButton onClick={onClose} sx={{ position: 'absolute', top: 16, right: 16 }}>
          <CloseIcon />
        </IconButton>
        <Typography variant="h6" sx={{ marginBottom: 1.5, pr: 4 }}>
          {editingBanner ? 'Edit Category Banner' : 'Add New Category Banner'}
        </Typography>
        <form onSubmit={handleSubmit(onSave)}>
          <Grid container spacing={2}>
            <Grid item xs={12}>
              <MDropDown
                control={control}
                label="Type"
                name="type"
                options={[{ value: 'CATEGORY', label: 'Category' }]}
                placeholder="Category"
                fullWidth
                required
                disabled={true}
                value="CATEGORY"
              />
            </Grid>

            <Grid item xs={12}>
              <MSearchableDropdown
                control={control}
                label="Category"
                name="category"
                options={categoryOptions}
                placeholder="Select Category"
                fullWidth
                required
                onChange={(value) => setSelectedCategory(value)}
                disabled={!!category}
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

AddCategoryBannerModal.propTypes = {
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
};

export default AddCategoryBannerModal;
