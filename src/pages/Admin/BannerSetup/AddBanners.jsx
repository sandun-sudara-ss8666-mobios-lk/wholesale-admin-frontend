import {useEffect, useRef, useState} from 'react';
import {Box, Button, CircularProgress, Grid, IconButton, Modal, Typography} from '@mui/material';
import {Close as CloseIcon} from '@mui/icons-material';
import {useForm} from 'react-hook-form';
import {yupResolver} from '@hookform/resolvers/yup';
import * as yup from 'yup';
import PropTypes from 'prop-types';
import {showAlterToast} from '../../../utils/swalHelper.js';
import MDropDown from '../../../components/MarketDropDown/MDropDown';
import MTextField from '../../../components/MarketTextField/MTextField';
import {apiPost} from '../../../api/apiManager';
import {compressBanner} from '../../../utils/compressImage';
import {useUserId, useUserRole} from '../../../hooks/useUserData';
import {useMediaUserId} from "../../../hooks/useSpecialData";
import ImageCropper from '../../../utils/ImageBannerCropper';

const schema = yup.object().shape({
    bannerUrl: yup.string().required('Banner URL is required'),
    clickAction: yup.string().required('Click Action is required'),
    bundles: yup.string(),
});

function AddBannerModal({ open, onClose, onAdd, onUpdate, userRole, shopId, editingBanner }) {
  const user = useUserRole();
  const vendor_id = useUserId();
    const {control, handleSubmit, reset, setValue, formState: {errors}} = useForm({
        defaultValues: {
            bannerUrl: '',
            clickAction: '',
            bundles: '',
        },
        resolver: yupResolver(schema),
    });

  const [uploadedFile, setUploadedFile] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const fileInputRef = useRef(null);
  const [subDetails, setsubDetails] = useState(null);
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
    if (open && user === "Vendor") {
      fetchSubDetails();
    }
  }, [open, user]);

  const fetchSubDetails = async () => {
    if (user === "Vendor") {
      console.log('Fetching Sub details for product ID:', user);
      try {
        const response = await apiPost({
          path: '/bundle-package/list/available',
          requestBody: { vendor_id: vendor_id, type: "BANNER" }
        });
        const filteredSubDetails = response.data.data.filter(item => item.bundlePackage.is_hidden === "N");
        setsubDetails(filteredSubDetails);
        console.log("Fetched Sub details:", filteredSubDetails);
      } catch (error) {
        console.error('Error fetching Sub details:', error);
      }
    }
  };

  useEffect(() => {
    if (editingBanner) {
      setValue('bannerUrl', editingBanner.url);
      setValue('clickAction', editingBanner?.click_action || "SAME_TAB");
      setImagePreview(editingBanner.imageUrl);
    } else {
      reset();
      setImagePreview(null);
    }
  }, [editingBanner, setValue, reset]);

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
      setError(null);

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

  // Handle image cropped callback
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
  };

  const uploadImage = async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('type', 'banner');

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
        setError('Please upload a banner image.');
      return;
    }

    setIsSubmitting(true);

    try {
      let bannerImage = uploadedFile
        ? await uploadImage(uploadedFile)
        : editingBanner.imageUrl.split('/').pop().split('?')[0];

      let apiPath, requestBody;
      if (editingBanner) {
        apiPath = userRole === 'Admin' ? '/admin-banner/update' : '/shop-banner/update';
        requestBody = {
          id: editingBanner.id,
          banner_image: bannerImage,
          url: data?.bannerUrl,
          click_action: data?.clickAction,
          bundle_id: data?.bundles,
        };
      } else {
        apiPath = userRole === 'Admin' ? '/admin-banner/add' : '/shop-banner/add';
        requestBody = userRole === 'Admin'
          ? {
              banner_image: bannerImage,
              click_action: data?.clickAction?.value,
              url: data?.bannerUrl,
            }
          : {
              shop_id: shopId,
              bundle_id: data.bundles,
              banners: [
                {
                  banner_image: bannerImage,
                  click_action: data.clickAction?.value,
                  url: data?.bannerUrl,
                },
              ],
            };
      }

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
        })
      } else {
        throw new Error(response.data.message || 'Failed to save banner.');
      }
    } catch (error) {
        console.log(error)
      onClose();
      if (error.isAxiosError) {
        // AxiosError: Check for the response message in the error
        const errorMessage = error.response?.data?.message || error.message || 'An error occurred while saving the banner.';
          showAlterToast({
          icon: 'error',
          title: errorMessage,
        });
      } else {
        // For other types of errors (if any)
          showAlterToast({
          icon: 'error',
          title: 'An error occurred while saving the banner.',
        });
      }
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
                <Grid item xs={12} md={6}>
                    <MTextField
                        name="bannerUrl"
                        control={control}
                        label="Banner URL"
                        placeholder="Enter URL"
                        fullWidth
                        error={!!errors.bannerUrl}
                        helperText={errors.bannerUrl?.message}
                    />
                </Grid>

                <Grid item xs={12} md={6}>
                    <MDropDown
                        name="clickAction"
                        control={control}
                        label="Click Action"
                        options={[
                            {value: 'SAME_TAB', label: 'Same Tab'},
                            {value: 'NEW_TAB', label: 'New Tab'},
                        ]}
                        placeholder="Select Click Action"
                        fullWidth
                        error={!!errors.clickAction}
                        helperText={errors.clickAction?.message}
                    />
                </Grid>
              {user === "Vendor" && (
                <Grid item xs={12}>
                  <MDropDown
                    name="bundles"
                    control={control}
                    label="Bundles"
                    options={subDetails && subDetails.length > 0 ? subDetails.map(item => ({
                      value: item.vendorBundle.id,
                      label: item.bundlePackage.bundle_package_name
                    })) : []}
                    placeholder="Select A Bundle"
                    fullWidth
                  />
                </Grid>
              )}

                <Grid item xs={12}>
                    {error && (
                        <Typography variant="body2" color="error" sx={{mt: 1}}>
                            {error}
                        </Typography>
                    )}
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

                </Grid>
            </Grid>
            <Box sx={{ display: 'flex', justifyContent: 'flex-end', gap: 2, marginTop: { xs: 3, sm: 5 } }}>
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

AddBannerModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  onAdd: PropTypes.func.isRequired,
  onUpdate: PropTypes.func.isRequired,
  userRole: PropTypes.string.isRequired,
  shopId: PropTypes.number.isRequired || '',
  editingBanner: PropTypes.object,
};

export default AddBannerModal;
