import {Box, Button, CircularProgress, Grid, useTheme} from '@mui/material';
import PropTypes from 'prop-types';
import {useEffect, useState} from 'react';
import {useForm} from 'react-hook-form';
import {yupResolver} from '@hookform/resolvers/yup';
import subCategorySchema from '../../schema/CategorySetup/subCategorySchema';
import MTextField from '../MarketTextField/MTextField';
import MDropDown from '../MarketDropDown/MDropDown';
import UploadButtonWithTextField from '../../components/UploadButtons/UploadButtonWithTextField';
import {apiPost} from '../../api/apiManager';
import {compressImage} from '../../utils/compressImage';
import {useMediaUserId} from "../../hooks/useSpecialData";
import {showAlterToast} from "../../utils/swalHelper.js";

function SetSubCategory({ onSubCategoryAdded }) {
  const { control, handleSubmit, reset, watch, setValue, formState: { errors } } = useForm({
    resolver: yupResolver(subCategorySchema),
    defaultValues: {
      subCategoryName: '',
      mainCategory: '',
      priority: '',
      subCategoryBanner: null,
    },
  });

  const theme = useTheme();

  // State for dropdown options
  const [mainCategoryOptions, setMainCategoryOptions] = useState([]);
  const [priorityOptions, setPriorityOptions] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [bannerPreview, setBannerPreview] = useState(null);
  const [uploadedBannerName, setUploadedBannerName] = useState("");
  const [uploadKey, setUploadKey] = useState(0);
  const selectedMainCategory = watch('mainCategory');
  const [isLoadingUserId, setIsLoadingUserId] = useState(true); 
  const userId = useMediaUserId();

  useEffect(() => {
    if (userId) {
      setIsLoadingUserId(false); 
    }
  }, [userId]);



  // Fetch main categories on component load
  useEffect(() => {
    const fetchMainCategories = async () => {
      try {
        const categoryResponse = await apiPost({ path: '/categories/list' });
        if (categoryResponse.data.status === 200 && Array.isArray(categoryResponse.data.data)) {
          const options = categoryResponse.data.data.map((category) => ({
            value: category.id,
            label: category.name,
          }));
          setMainCategoryOptions(options);
        }
      } catch (error) {
        console.error('Error fetching main categories:', error);
      }
    };

    fetchMainCategories();
  }, []);

  // Fetch priorities when mainCategory changes
  useEffect(() => {
    const fetchPriorities = async () => {
      if (!selectedMainCategory) {
        setPriorityOptions([]);
        return;
      }

      try {
        const priorityResponse = await apiPost({
          path: '/sub-category/list',
          requestBody: { category_id: Number(selectedMainCategory) },
        });
        if (priorityResponse.data.status === 200 && Array.isArray(priorityResponse.data.data)) {
          const count = priorityResponse.data.data.length;
          const options = Array.from({ length: count + 1 }, (_, i) => ({
            value: i + 1,
            label: String(i + 1),
          }));
          setPriorityOptions(options);
        }
      } catch (error) {
        console.error('Error fetching priorities:', error);
      }
    };

    fetchPriorities();
  }, [selectedMainCategory]);

  // Handle file upload
  const handleFileUpload = async (file) => {
    if (!file) return;

    const validImageTypes = ["image/jpeg", "image/png"];
    if (!validImageTypes.includes(file.type)) {
      showAlterToast({
        icon: "error",
        title: "Only image files (JPEG, PNG) are allowed.",
      });
      return;
    }

    try {
      const compressedFile = await compressImage(file);

      const reader = new FileReader();
      reader.onload = () => {
        const base64 = reader.result;
        setBannerPreview(base64);
        setValue("subCategoryBanner", compressedFile, { shouldValidate: true });
        setUploadedBannerName(compressedFile.name);
      };

      reader.readAsDataURL(compressedFile);
    } catch (error) {
      console.log("Error compressing image:", error);
      showAlterToast({
        icon: "error",
        title: "Error compressing the image.",
      });
    }
  };

  // Upload image to server
  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", "category");

    try {
      const response = await apiPost({
        path: `/media/upload?vendor_id=${userId}`,
        requestBody: formData,
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.status === 201) {
        return response.data.data;
      } else {
        throw new Error("Image upload failed");
      }
    } catch (error) {
      throw new Error(error.response?.data?.message || "Error uploading image");
    }
  };

  // Reset form
  const handleReset = () => {
    reset({
      subCategoryName: '',
      mainCategory: '',
      priority: '',
      subCategoryBanner: null,
    });
    setBannerPreview(null);
    setUploadedBannerName("");
    setUploadKey((prev) => prev + 1);
    setPriorityOptions([]); // Clear priorities on reset
  };

  // Handle form submission
  const onSubmit = async (data) => {
    setIsSubmitting(true);
    try {
      const subData = {
        name: data.subCategoryName,
        category_id: Number(data.mainCategory),
        priority: Number(data.priority),
        banners: []
      };
  
      // Include banner data only if a banner file is provided
      if (data.subCategoryBanner) {
        const bannerData = await uploadImage(data.subCategoryBanner);
        subData.banners.push({
          url: "",
          type: "SUB_CATEGORY",
          image: bannerData,
          click_action: "NEW_TAB"
        });
      }
  
      const response = await apiPost({
        path: '/sub-category/create',
        requestBody: subData,
      });
  
      if (response.status === 201) {
        showAlterToast({
          icon: 'success',
          title: 'Sub-category created successfully!',
        });
        handleReset();
  
        if (onSubCategoryAdded) {
          onSubCategoryAdded();
        }
      } else {
        throw new Error('Failed to create sub-category');
      }
    } catch (error) {
      showAlterToast({
        icon: 'error',
        title: error.message || 'Error creating sub-category',
      });
    } finally {
      setIsSubmitting(false);
    }
  };
  
    if (isLoadingUserId) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)' }}>
          <CircularProgress />
        </Box>
      );
    }
  
  return (
    <Box sx={{ backgroundColor: 'white', boxShadow: 1, borderRadius: 2, padding: 2 }}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <Grid container spacing={2} sx={{ marginBottom: 2 }}>
          {/* Sub-Category Name Field */}
          <Grid item xs={12} sm={6} md={4}>
            <MTextField
              control={control}
              label={
                <>
                  <span>Sub-Category Name</span>
                  <span style={{ color: 'red' }}> *</span>
                </>
              }
              name="subCategoryName"
              placeholder="New Sub-Category"
              fullWidth
              error={!!errors.subCategoryName}
              helperText={errors.subCategoryName ? errors.subCategoryName.message : ''}
            />
          </Grid>

          {/* Main Category Dropdown */}
          <Grid item xs={12} sm={6} md={4}>
            <MDropDown
              control={control}
              label={
                <>
                  <span>Main Category</span>
                  <span style={{ color: 'red' }}> *</span>
                </>
              }
              name="mainCategory"
              options={mainCategoryOptions}
              placeholder="Select Main Category"
              fullWidth
              error={!!errors.mainCategory}
              helperText={errors.mainCategory ? errors.mainCategory.message : ''}
            />
          </Grid>

          {/* Priority Dropdown */}
          <Grid item xs={12} sm={6} md={4}>
            <MDropDown
              control={control}
              label="Priority"
              name="priority"
              options={priorityOptions}
              placeholder="Set Priority"
              fullWidth
              disabled={!selectedMainCategory} // Disable dropdown until main category is selected
            />
          </Grid>

          {/* Banner Upload */}
          <Grid item xs={12}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Box sx={{ display: 'flex', flexDirection: 'row', alignItems: 'center', paddingY: 0.5, position: 'relative' }}>
                <Box
                  component="img"
                  src={bannerPreview || "https://placehold.co/2560x865/ebe1f5/a0a0a0?text=Sub-Category+Banner+Image"}
                  alt="Sub-Category Banner"
                  sx={{
                    width: '100%',
                    height: { xs: 140, sm: 220, md: 300 },
                    objectFit: 'cover',
                    borderRadius: 1,
                  }}
                />
              </Box>
              <UploadButtonWithTextField
                key={uploadKey}
                label="Sub-Category Banner"
                fileName={uploadedBannerName}
                onFileChange={handleFileUpload}
                name="subCategoryBanner"
                control={control}
                error={errors.subCategoryBanner}
              />
            </Box>
          </Grid>
        </Grid>

        {/* Buttons */}
        <Box sx={{ display: 'flex', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 1 }}>
          <Button
            variant="outlined"
            sx={{
              marginRight: 2,
              width: 'fit-content',
              minWidth: '100px',
              '&:focus': { outline: 'none' },
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
            onClick={handleReset}
          >
            Reset
          </Button>
          <Button
            variant="contained"
            color="primary"
            sx={{
              width: 'fit-content',
              minWidth: '100px',
              '&:focus': { outline: 'none' },
              fontWeight: theme.typography.button.fontWeight,
              fontSize: theme.typography.button.fontSize,
            }}
            type="submit"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit'}
          </Button>
        </Box>
      </form>
    </Box>
  );
}

SetSubCategory.propTypes = {
  onSubCategoryAdded: PropTypes.func,
};

export default SetSubCategory;
