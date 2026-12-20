import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Box, Grid, Stack, Typography } from '@mui/material';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import addCategorySchema from '../../schema/CategorySetup/addCategorySchema';
import MDropDown from '../MarketDropDown/MDropDown';
import MTextField from '../MarketTextField/MTextField';
import UploadButtonWithTextField from '../UploadButtons/UploadButtonWithTextField';
import ReusableDrawer from '../Drawer/ReusableDrawer';
import { apiPost } from '../../api/apiManager';
import { compressImage } from '../../utils/compressImage';
import { useMediaUserId } from '../../hooks/useSpecialData';
import { showAlterToast } from '../../utils/swalHelper.js';

const BASE_URL = import.meta.env.VITE_BASE_URL;
const EMPTY_VALUES = {
  CategoryName: '',
  priority: '',
  CategoryLogo: null,
  CategoryBanner: null,
  existingImage: '',
};

const getMediaName = (value) => value?.split('/').pop()?.split('?')[0] || '';
const getMediaUrl = (value) => {
  if (!value) return '';
  return value.startsWith('http') ? value : `${BASE_URL}/media/${value}?type=category`;
};
const getPrimaryBanner = (banners = []) => banners.find((banner) => banner.is_active) || banners[0];

function ImagePreview({ src, alt, ratioLabel, onImageLoad }) {
  return (
    <Box
      sx={{
        position: 'relative',
        width: '100%',
        height: { xs: 180, sm: 240 },
        overflow: 'hidden',
        border: '1px dashed',
        borderColor: 'divider',
        borderRadius: 1,
        bgcolor: 'action.hover',
      }}
    >
      {src ? (
        <Box component="img" src={src} alt={alt} onLoad={onImageLoad} sx={{ width: '100%', height: '100%', objectFit: 'contain' }} />
      ) : (
        <Stack alignItems="center" justifyContent="center" spacing={0.5} sx={{ position: 'absolute', inset: 0, color: 'text.secondary' }}>
          <ImageOutlinedIcon />
          <Typography variant="caption">{ratioLabel}</Typography>
        </Stack>
      )}
    </Box>
  );
}

ImagePreview.propTypes = {
  src: PropTypes.string,
  alt: PropTypes.string.isRequired,
  ratioLabel: PropTypes.string.isRequired,
  onImageLoad: PropTypes.func,
};

function AddCategory({ open, category, onClose, onCategoryAdded }) {
  const { control, handleSubmit, reset, setValue, formState: { errors } } = useForm({
    resolver: yupResolver(addCategorySchema),
    defaultValues: EMPTY_VALUES,
  });
  const [priorityOptions, setPriorityOptions] = useState([]);
  const [imagePreview, setImagePreview] = useState(null);
  const [bannerPreview, setBannerPreview] = useState(null);
  const [logoDimensions, setLogoDimensions] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const userId = useMediaUserId();
  const isEditing = Boolean(category);
  const existingBanner = getPrimaryBanner(category?.banners);

  useEffect(() => {
    const fetchPriorityOptions = async () => {
      try {
        const response = await apiPost({ path: '/categories/list' });
        if ((response.data.status === 200 || response.data.status === 201) && Array.isArray(response.data.data)) {
          const count = response.data.data.length;
          setPriorityOptions(Array.from({ length: count + 1 }, (_, index) => ({
            value: index + 1,
            label: String(index + 1),
          })));
        }
      } catch (error) {
        console.error('Error fetching category list:', error);
      }
    };
    fetchPriorityOptions();
  }, []);

  useEffect(() => {
    if (!open) return;
    const existingImage = getMediaName(category?.categoryImage);
    reset({
      ...EMPTY_VALUES,
      CategoryName: category?.name || '',
      priority: category?.priority || '',
      CategoryLogo: existingImage || null,
      CategoryBanner: existingBanner?.image || null,
      existingImage,
    });
    setImagePreview(category?.categoryImage || null);
    setBannerPreview(existingBanner ? getMediaUrl(existingBanner.image) : null);
    setLogoDimensions(null);
    setFormKey((current) => current + 1);
  }, [category, existingBanner, open, reset]);

  const handleFileUpload = async (file, type) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      showAlterToast({ icon: 'error', title: 'Only image files (JPEG, PNG) are allowed.' });
      return;
    }
    try {
      if (type === 'logo') {
        const dimensions = await new Promise((resolve, reject) => {
          const image = new Image();
          const objectUrl = URL.createObjectURL(file);
          image.onload = () => {
            URL.revokeObjectURL(objectUrl);
            resolve({ width: image.naturalWidth, height: image.naturalHeight });
          };
          image.onerror = () => {
            URL.revokeObjectURL(objectUrl);
            reject(new Error('Could not read logo dimensions.'));
          };
          image.src = objectUrl;
        });
        setLogoDimensions(dimensions);
      }
      const compressedFile = await compressImage(file);
      const reader = new FileReader();
      reader.onload = () => {
        if (type === 'logo') {
          setImagePreview(reader.result);
          setValue('CategoryLogo', compressedFile, { shouldValidate: true });
        } else {
          setBannerPreview(reader.result);
          setValue('CategoryBanner', compressedFile, { shouldValidate: true });
        }
      };
      reader.readAsDataURL(compressedFile);
    } catch (error) {
      console.error('Error compressing image:', error);
      showAlterToast({ icon: 'error', title: 'Error compressing the image.' });
    }
  };

  const uploadImage = async (file) => {
    const body = new FormData();
    body.append('file', file);
    body.append('type', 'category');
    const response = await apiPost({
      path: `/media/upload?vendor_id=${userId}`,
      requestBody: body,
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    if (response.status !== 201) throw new Error('Image upload failed.');
    return response.data.data;
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      if (logoDimensions && (logoDimensions.width < 256 || logoDimensions.height < 256)) {
        showAlterToast({
          icon: 'warning',
          title: `Low resolution (${logoDimensions.width} × ${logoDimensions.height}). Recommended logo size is 512 × 512.`,
        });
      }
      const icon = data.CategoryLogo instanceof File
        ? await uploadImage(data.CategoryLogo)
        : data.existingImage;
      const uploadedBanner = data.CategoryBanner instanceof File
        ? await uploadImage(data.CategoryBanner)
        : null;
      const requestBody = {
        name: data.CategoryName,
        icon,
        priority: Number(data.priority),
      };

      if (!isEditing) {
        requestBody.banners = uploadedBanner
          ? [{ url: '', type: 'CATEGORY', image: uploadedBanner, click_action: 'NEW_TAB' }]
          : [];
      } else {
        requestBody.id = category.id;
      }

      const response = await apiPost({
        path: isEditing ? '/categories/update' : '/categories/create',
        requestBody,
      });
      const succeeded = isEditing ? response.data.status === 200 : response.status === 201;
      if (!succeeded) throw new Error(response.data?.message || 'Could not save category.');

      if (isEditing && uploadedBanner) {
        if (existingBanner) {
          await apiPost({
            path: '/category-banner/update',
            requestBody: { banner_id: existingBanner.id, image: uploadedBanner },
          });
        } else {
          await apiPost({
            path: '/category-banner/create',
            requestBody: [{ id: category.id, type: 'CATEGORY', url: '', image: uploadedBanner, click_action: 'NEW_TAB' }],
          });
        }
      }

      showAlterToast({
        icon: 'success',
        title: isEditing ? 'Category updated successfully!' : 'Category added successfully!',
      });
      onClose();
      onCategoryAdded?.();
    } catch (error) {
      showAlterToast({
        icon: 'error',
        title: error.response?.data?.message || error.message || 'Could not save category.',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeDrawer = () => {
    if (!isSubmitting) onClose();
  };

  return (
    <ReusableDrawer
      open={open}
      onClose={closeDrawer}
      mode={isEditing ? 'edit' : 'add'}
      title={isEditing ? 'Edit category' : 'Add category'}
      subtitle={isEditing ? category?.name : undefined}
      size="lg"
      headerSx={{ p: 2 }}
      bodySx={{ p: 2, minHeight: 0, overflowX: 'hidden' }}
      footerSx={{ p: 2 }}
      loading={Boolean(open && !userId)}
      loadingText="Loading category form..."
      busy={isSubmitting}
      formId="category-form"
      primaryAction={{
        label: isSubmitting ? 'Saving...' : isEditing ? 'Save changes' : 'Save',
        type: 'submit',
        form: 'category-form',
        loading: isSubmitting,
      }}
      secondaryAction={{ label: 'Cancel', onClick: closeDrawer }}
    >
      <Box
        component="form"
        key={formKey}
        id="category-form"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
        sx={{ width: '100%', minWidth: 0 }}
      >
        <Stack>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={8}>
              <MTextField
                name="CategoryName"
                control={control}
                label="Category name"
                required
                placeholder="New category"
                error={Boolean(errors.CategoryName)}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <MDropDown
                control={control}
                label="Priority"
                name="priority"
                options={priorityOptions}
                placeholder="Set priority"
                fullWidth
                error={Boolean(errors.priority)}
              />
            </Grid>

            <Grid item xs={4} sm={4}>
              <Stack spacing={1}>
                <Typography variant="subtitle2">Logo *</Typography>
                <ImagePreview
                  src={imagePreview}
                  alt="Category logo preview"
                  ratioLabel="1:1"
                  onImageLoad={(event) => setLogoDimensions({
                    width: event.currentTarget.naturalWidth,
                    height: event.currentTarget.naturalHeight,
                  })}
                />
              </Stack>
            </Grid>
            <Grid item xs={8}>
              <Stack spacing={1}>
                <Typography variant="subtitle2">Banner</Typography>
                <ImagePreview src={bannerPreview} alt="Category banner preview" ratioLabel="3:1" />
              </Stack>
            </Grid>
            <Grid item xs={4} >
              <Stack spacing={1}>
                <UploadButtonWithTextField
                  key={`logo-${formKey}`}
                  label="Logo file"
                  required={!isEditing}
                  onFileChange={(file) => handleFileUpload(file, 'logo')}
                  name="CategoryLogo"
                  control={control}
                />
              </Stack>
            </Grid>

            <Grid item xs={8}>
              <UploadButtonWithTextField
                  key={`banner-${formKey}`}
                  label="Banner file"
                  onFileChange={(file) => handleFileUpload(file, 'banner')}
                  name="CategoryBanner"
                  control={control}
              />
            </Grid>


          </Grid>
        </Stack>
      </Box>
    </ReusableDrawer>
  );
}

AddCategory.propTypes = {
  open: PropTypes.bool.isRequired,
  category: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onCategoryAdded: PropTypes.func,
};

export default AddCategory;
