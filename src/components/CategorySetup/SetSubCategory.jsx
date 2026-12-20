import { useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { Box, Grid, Stack, Typography } from '@mui/material';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import { useForm, useWatch } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import subCategorySchema from '../../schema/CategorySetup/subCategorySchema';
import MDropDown from '../MarketDropDown/MDropDown';
import MTextField from '../MarketTextField/MTextField';
import UploadButtonWithTextField from '../UploadButtons/UploadButtonWithTextField';
import ReusableDrawer from '../Drawer/ReusableDrawer';
import { apiPost } from '../../api/apiManager';
import { compressImage } from '../../utils/compressImage';
import { useMediaUserId } from '../../hooks/useSpecialData';
import { showAlterToast } from '../../utils/swalHelper.js';

const BASE_URL = import.meta.env.VITE_BASE_URL;
const EMPTY_VALUES = { subCategoryName: '', mainCategory: '', priority: '', subCategoryBanner: null };
const getMediaUrl = (value) => value ? (value.startsWith('http') ? value : `${BASE_URL}/media/${value}?type=category`) : '';
const getPrimaryBanner = (banners = []) => banners.find((banner) => banner.is_active) || banners[0];

function SetSubCategory({ open, subCategory, onClose, onSubCategorySaved }) {
  const { control, handleSubmit, reset, setValue, formState: { errors } } = useForm({
    resolver: yupResolver(subCategorySchema), defaultValues: EMPTY_VALUES,
  });
  const selectedMainCategory = useWatch({ control, name: 'mainCategory' });
  const [categories, setCategories] = useState([]);
  const [priorityOptions, setPriorityOptions] = useState([]);
  const [bannerPreview, setBannerPreview] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const userId = useMediaUserId();
  const isEditing = Boolean(subCategory);
  const existingBanner = getPrimaryBanner(subCategory?.banners);

  useEffect(() => {
    apiPost({ path: '/categories/list' }).then((response) => {
      if ([200, 201].includes(response.data.status) && Array.isArray(response.data.data)) {
        setCategories(response.data.data.map((item) => ({ value: String(item.id), label: item.name })));
      }
    }).catch((error) => console.error('Error fetching categories:', error));
  }, []);

  useEffect(() => {
    if (!open) return;
    reset({
      ...EMPTY_VALUES,
      subCategoryName: subCategory?.subCategoryName || subCategory?.name || '',
      mainCategory: String(subCategory?.categoryid ?? subCategory?.category?.id ?? ''),
      priority: subCategory?.priority == null ? '' : String(subCategory.priority),
      subCategoryBanner: existingBanner?.image || null,
    });
    setBannerPreview(getMediaUrl(existingBanner?.image));
    setFormKey((key) => key + 1);
  }, [existingBanner, open, reset, subCategory]);

  useEffect(() => {
    const categoryId = selectedMainCategory;
    if (!open || !categoryId) return;
    apiPost({ path: '/sub-category/list', requestBody: { category_id: Number(categoryId) } })
      .then((response) => {
        const items = response.data?.data;
        if (!Array.isArray(items)) return;
        const count = items.length + (isEditing ? 0 : 1);
        setPriorityOptions(Array.from({ length: Math.max(count, 1) }, (_, index) => ({ value: String(index + 1), label: String(index + 1) })));
      }).catch((error) => console.error('Error fetching sub-category priorities:', error));
  }, [isEditing, open, selectedMainCategory]);

  const handleBannerChange = async (file) => {
    if (!file) return;
    if (!['image/jpeg', 'image/png'].includes(file.type)) {
      showAlterToast({ icon: 'error', title: 'Only image files (JPEG, PNG) are allowed.' });
      return;
    }
    try {
      const compressed = await compressImage(file);
      const reader = new FileReader();
      reader.onload = () => {
        setBannerPreview(reader.result);
        setValue('subCategoryBanner', compressed, { shouldValidate: true });
      };
      reader.readAsDataURL(compressed);
    } catch (error) {
      console.error('Error compressing banner:', error);
      showAlterToast({ icon: 'error', title: 'Error compressing the image.' });
    }
  };

  const uploadImage = async (file) => {
    const body = new FormData();
    body.append('file', file);
    body.append('type', 'category');
    const response = await apiPost({ path: `/media/upload?vendor_id=${userId}`, requestBody: body, headers: { 'Content-Type': 'multipart/form-data' } });
    if (response.status !== 201) throw new Error('Image upload failed.');
    return response.data.data;
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const uploadedBanner = data.subCategoryBanner instanceof File ? await uploadImage(data.subCategoryBanner) : null;
      if (isEditing) {
        const response = await apiPost({ path: '/sub-category/update', requestBody: { id: subCategory.id, name: data.subCategoryName, priority: Number(data.priority) } });
        if (response.data.status !== 200) throw new Error(response.data?.message || 'Could not save sub-category.');
        if (uploadedBanner) {
          if (existingBanner) {
            await apiPost({ path: '/category-banner/update', requestBody: { banner_id: existingBanner.id, image: uploadedBanner } });
          } else {
            await apiPost({ path: '/category-banner/create', requestBody: [{ id: subCategory.id, type: 'SUB_CATEGORY', url: '', image: uploadedBanner, click_action: 'NEW_TAB' }] });
          }
        }
      } else {
        const response = await apiPost({ path: '/sub-category/create', requestBody: {
          name: data.subCategoryName,
          category_id: Number(data.mainCategory),
          priority: Number(data.priority),
          banners: uploadedBanner ? [{ url: '', type: 'SUB_CATEGORY', image: uploadedBanner, click_action: 'NEW_TAB' }] : [],
        } });
        if (response.status !== 201) throw new Error(response.data?.message || 'Could not save sub-category.');
      }
      showAlterToast({ icon: 'success', title: isEditing ? 'Sub-category updated successfully!' : 'Sub-category added successfully!' });
      onClose();
      onSubCategorySaved?.();
    } catch (error) {
      showAlterToast({ icon: 'error', title: error.response?.data?.message || error.message || 'Could not save sub-category.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const closeDrawer = () => { if (!isSubmitting) onClose(); };

  return (
    <ReusableDrawer
      open={open} onClose={closeDrawer} mode={isEditing ? 'edit' : 'add'}
      title={isEditing ? 'Edit sub-category' : 'Add sub-category'}
      subtitle={isEditing ? subCategory?.subCategoryName : undefined} size="lg"
      headerSx={{ p: 2 }} bodySx={{ p: 2, minHeight: 0, overflowX: 'hidden' }} footerSx={{ p: 2 }}
      loading={Boolean(open && !userId)} loadingText="Loading sub-category form..."
      busy={isSubmitting} formId="sub-category-form"
      primaryAction={{ label: isSubmitting ? 'Saving...' : isEditing ? 'Save changes' : 'Save', type: 'submit', form: 'sub-category-form', loading: isSubmitting }}
      secondaryAction={{ label: 'Cancel', onClick: closeDrawer }}
    >
      <Box component="form" key={formKey} id="sub-category-form" onSubmit={handleSubmit(onSubmit)} noValidate sx={{ width: '100%', minWidth: 0 }}>
        <Stack spacing={2}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <MTextField name="subCategoryName" control={control} label="Sub-category name" required placeholder="New sub-category" error={Boolean(errors.subCategoryName)} />
            </Grid>
            <Grid item xs={12} sm={3}>
              <MDropDown name="mainCategory" control={control} label="Main category" options={categories} placeholder="Select category" fullWidth required disabled={isEditing} />
            </Grid>
            <Grid item xs={12} sm={3}>
              <MDropDown name="priority" control={control} label="Priority" options={priorityOptions} placeholder="Set priority" fullWidth />
            </Grid>
          </Grid>
          <Stack spacing={1}>
            <Typography variant="subtitle2">Banner</Typography>
            <Box sx={{ position: 'relative', width: '100%', height: { xs: 180, sm: 240 }, overflow: 'hidden', border: '1px dashed', borderColor: 'divider', borderRadius: 1, bgcolor: 'action.hover' }}>
              {bannerPreview ? <Box component="img" src={bannerPreview} alt="Sub-category banner preview" sx={{ width: '100%', height: '100%', objectFit: 'contain' }} /> : (
                <Stack alignItems="center" justifyContent="center" spacing={0.5} sx={{ position: 'absolute', inset: 0, color: 'text.secondary' }}><ImageOutlinedIcon /><Typography variant="caption">3:1</Typography></Stack>
              )}
            </Box>
            <Typography variant="caption" color="text.secondary">1200 × 400 recommended</Typography>
            <UploadButtonWithTextField key={`banner-${formKey}`} label="Banner file" onFileChange={handleBannerChange} name="subCategoryBanner" control={control} />
          </Stack>
        </Stack>
      </Box>
    </ReusableDrawer>
  );
}

SetSubCategory.propTypes = {
  open: PropTypes.bool.isRequired,
  subCategory: PropTypes.object,
  onClose: PropTypes.func.isRequired,
  onSubCategorySaved: PropTypes.func,
};

export default SetSubCategory;
