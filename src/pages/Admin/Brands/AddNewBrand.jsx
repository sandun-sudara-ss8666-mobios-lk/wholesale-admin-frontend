import {useEffect, useState} from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Container,
  Grid,
  Paper,
  Tooltip,
  Typography,
} from '@mui/material';
import {StarBorderOutlined} from '@mui/icons-material';
import {useNavigate} from 'react-router-dom';
import * as Yup from 'yup';
import {yupResolver} from '@hookform/resolvers/yup';
import {Image} from 'lucide-react';
import {useForm} from 'react-hook-form';
import {showAlterToast} from '../../../utils/swalHelper.js';
import MTextField from '../../../components/MarketTextField/MTextField';
import {apiPost} from '../../../api/apiManager';
import {useMediaUserId} from "../../../hooks/useSpecialData";


const AddNewBrand = () => {
  const navigate = useNavigate();
  const [isLoadingUserId, setIsLoadingUserId] = useState(true); 
  const userId = useMediaUserId();

  useEffect(() => {
    if (userId) {
      setIsLoadingUserId(false); 
    }
  }, [userId]);

  // Define validation schema
  const schema = Yup.object({
    brandName: Yup.string().required('Brand name is required'),
    imageAltText: Yup.string().required('Image Alt Text is required'),
  });

  const [formData, setFormData] = useState({
    brandName: '',
    imageAltText: '',
    image: null,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { control, handleSubmit, formState: { errors }, reset } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      brandName: '',
      imageAltText: '',
    },
  });

  const handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (file.size > 2 * 1024 * 1024) {
        showAlterToast({
          icon: 'error',
          title: 'File size should not exceed 2MB',
        });
        return;
      }
      setFormData((prev) => ({ ...prev, image: file }));
    }
  };

  const uploadImage = async (file) => {
    const data = new FormData();
    data.append('file', file);
    data.append('type', 'brand');

    try {
      const response = await apiPost({
        path: `/media/upload?vendor_id=${userId}`,
        requestBody: data,
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.status === 201) {
        return response.data.data; // Image file name
      } else {
        throw new Error('Image upload failed');
      }
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error uploading image');
    }
  };

  const createBrand = async (imageData) => {
    const requestBody = {
      name: formData.brandName,
      image: imageData,
      imageStorageType: 'brand',
      imageAltText: formData.imageAltText,
      status: 1,
    };

    try {
      const response = await apiPost({
        path: '/brands/create',
        requestBody,
      });

      if (response.status === 201) {
        return { success: true };
      } else {
        throw new Error('Brand creation failed');
      }
    } catch (error) {
      return { success: false, message: error.response?.data?.message || 'Error creating brand' };
    }
  };

  const onSubmit = async () => {
    if (!formData.image) {
      showAlterToast({
        icon: 'error',
        title: 'Please upload an image',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      // Upload image
      const imageData = await uploadImage(formData.image);

      // Create brand with uploaded image data
      const result = await createBrand(imageData);

      if (result.success) {
        navigate('/brands/brands-list');
        showAlterToast({
          icon: 'success',
          title: 'Brand created successfully!',
        });
      } else {
        showAlterToast({
          icon: 'error',
          title: result.message,
        });
      }
    } catch (error) {
      showAlterToast({
        icon: 'error',
        title: error.message,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReset = () => {
    setFormData({
      brandName: '',
      imageAltText: '',
      image: null,
    });
    reset({
      brandName: '',
      imageAltText: '',
    });
  };

  if (isLoadingUserId) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Container sx={{ minWidth: '100%', minHeight: '100%', paddingY: 2, paddingX: { xs: 2 } }}>
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, marginBottom: 2 }}>
        <StarBorderOutlined sx={{ fontSize: 30 }} aria-label="Brand Icon" />
        <Typography variant="h5" color="textPrimary">
          Brand Setup
        </Typography>
      </Box>

      <Card>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)}>
            <Box>
              <Grid container spacing={2} sx={{ flexDirection: { xs: 'column', sm: 'row' } }}>
                <Grid item xs={12} sm={6}>
                  <MTextField
                    control={control}
                    name="brandName"
                    label="Brand Name"
                    placeholder="Ex: LUX"
                    rules={{ required: 'Brand name is required' }}
                    required
                    error={errors.brandName}
                    helperText={errors.brandName?.message}
                    autoFocus
                    onChange={(e) => setFormData((prev) => ({ ...prev, brandName: e.target.value }))}
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <MTextField
                    control={control}
                    name="imageAltText"
                    label="Image Alt Text"
                    placeholder="Ex: Apex Brand"
                    required
                    rules={{ required: 'Alt text is required' }}
                    error={errors.imageAltText}
                    helperText={errors.imageAltText?.message}
                    onChange={(e) => setFormData((prev) => ({ ...prev, imageAltText: e.target.value }))}
                  />
                </Grid>
              </Grid>

              <Box sx={{ mt: 3, display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, alignItems: { xs: 'flex-start', sm: 'center' }, gap: 2 }}>
                <Tooltip title="Click to upload an image (Max size: 2MB)">
                  <Paper
                    variant="outlined"
                    sx={{
                      p: 3,
                      borderStyle: 'dashed',
                      width: 200,
                      height: 200,
                      borderRadius: 2,
                      bgcolor: 'grey.50',
                      cursor: 'pointer',
                      '&:hover': { bgcolor: 'grey.100' },
                    }}
                  >
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/jpg"
                      onChange={handleImageChange}
                      style={{ display: 'none' }}
                      id="image-upload"
                    />
                    <label htmlFor="image-upload">
                      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                        {formData.image ? (
                          <Box
                            component="img"
                            src={URL.createObjectURL(formData.image)}
                            alt="Preview"
                            sx={{
                              width: 150,
                              height: 150,
                              objectFit: 'cover',
                              borderRadius: 1,
                            }}
                          />
                        ) : (
                          <Box sx={{ mt: 3, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                            <Image size={64} color="grey" />
                            <Typography variant="body2" color="text.secondary" align="center">
                              Upload Image
                            </Typography>
                          </Box>
                        )}
                      </Box>
                    </label>
                  </Paper>
                </Tooltip>

                <Box sx={{ textAlign: 'left' }}>
                  <Typography variant="caption" color="text.secondary">
                    Image format: jpg, png, jpeg
                    <br />
                    Image size: Max 2 MB
                  </Typography>
                </Box>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: { xs: 1.5, sm: 3 }, justifyContent: 'flex-end', flexWrap: 'wrap', mt: { xs: 2, sm: 0 } }}>
              <Button
                variant="outlined"
                onClick={handleReset}
                sx={{ minWidth: 100, textTransform: 'uppercase', fontWeight: 'bold' }}
              >
                Reset
              </Button>
              <Button
                type="submit"
                variant="contained"
                sx={{ minWidth: 100, textTransform: 'uppercase', fontWeight: 'bold' }}
                disabled={isSubmitting}
              >
                {isSubmitting ? <CircularProgress size={24} /> : 'Save'}
              </Button>
            </Box>
          </form>
        </CardContent>
      </Card>
    </Container>
  );
};

export default AddNewBrand;
