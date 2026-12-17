import {useEffect, useState} from "react";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Tooltip,
  Typography
} from "@mui/material";
import PropTypes from "prop-types";
import MTextField from "../MarketTextField/MTextField";
import {apiPost} from "../../api/apiManager";
import {useMediaUserId} from "../../hooks/useSpecialData";
import {showAlterToast} from "../../utils/swalHelper.js";

const BrandListModal = ({
  openModal,
  handleCloseModal,
  control,
  formData,
  setFormData,
  errors,
  page,
  fetchBrands,
  brand, 
}) => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [logoPreview, setLogoPreview] = useState(brand?.logoUrl || "default-logo-url.jpg"); 
  const [selectedLogo, setSelectedLogo] = useState(null); 
  const [isLoadingUserId, setIsLoadingUserId] = useState(true); 
  const userId = useMediaUserId();

  useEffect(() => {
    if (userId) {
      setIsLoadingUserId(false); 
    }
  }, [userId]);



  useEffect(() => {
    // Update the formData and logoPreview if the brand prop changes
    if (brand) {
      setFormData({
        brandName: brand.name,
        imageAltText: brand.imageAltText || "",
      });
      setLogoPreview(brand.logoUrl || "default-logo-url.jpg");  // Use brand's logo if available, else default
    }
  }, [brand, setFormData]);

  // Handle file upload, including validation
  const handleFileUpload = (file) => {
    if (!file) return;

    const validImageTypes = ["image/jpeg", "image/png"];
    const maxSize = 2 * 1024 * 1024; // 2MB limit

    if (!validImageTypes.includes(file.type)) {
      showAlterToast({
        icon: "error",
        title: "Only image files (JPEG, PNG) are allowed.",
      });
      return;
    }

    if (file.size > maxSize) {
      showAlterToast({
        icon: "error",
        title: "Image size exceeds 2MB.",
      });
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const base64 = reader.result;
      setLogoPreview(base64);  // Set the new logo preview
      setSelectedLogo(file); // Store the selected file
    };
    reader.readAsDataURL(file);
  };

  // Image upload logic
  const uploadImage = async (file) => {
    if (!file) {
      throw new Error("No file selected");
    }

    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", "brand");

    try {
      const response = await apiPost({
        path: `/media/upload?vendor_id=${userId}`,
        requestBody: formData,
        headers: { "Content-Type": "multipart/form-data" },
      });

      if (response.status === 201) {
        return response.data.data; // Image file name
      } else {
        throw new Error("Image upload failed");
      }
    } catch (error) {
      throw new Error(error.response?.data?.message || "Error uploading image");
    }
  };

  // Save brand data
  const onSave = async () => {
    setIsSubmitting(true);
    try {
      if (!formData.brandName || !formData.imageAltText) {
        throw new Error("Please fill out all fields.");
      }

      let uploadedImageData = null;
      if (selectedLogo) {
        // Upload image only if a new logo is selected
        uploadedImageData = await uploadImage(selectedLogo);
      }

      const requestBody = {
        id: brand?.id,
        name: formData.brandName,
        imageStorageType: "brand",
        imageAltText: formData.imageAltText,
        ...(uploadedImageData && { image: uploadedImageData }), // Include image only if a new logo is uploaded
      };

      const response = await apiPost({
        path: "/brands/update",
        requestBody,
      });

      if (response.data.status === 200) {
        showAlterToast({icon: "success", title: "Brand updated successfully!"});
        handleCloseModal();
        fetchBrands(page);
      } else {
        throw new Error("Failed to update brand.");
      }
    } catch (error) {
      showAlterToast({icon: "error", title: error.message || "An error occurred."});
    } finally {
      setIsSubmitting(false);
      handleCloseModal();
    }
  };

  if (isLoadingUserId) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: { xs: 240, md: '100vh' } }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Dialog open={openModal} onClose={handleCloseModal} fullWidth maxWidth="md">
      <DialogTitle gutterBottom>Edit Brand</DialogTitle>
      <DialogContent>
        <Grid container spacing={{ xs: 2, sm: 3 }}>
          {/* Left side: Brand Name */}
          <Grid item xs={12} sm={6}>
            <MTextField
              control={control}
              name="brandName"
              label="Brand Name"
              value={formData.brandName || ''}
              placeholder="Ex: LUX"
              rules={{ required: 'Brand name is required' }}
              error={errors.brandName}
              required
              helperText={errors.brandName?.message}
              onChange={(e) => setFormData((prev) => ({ ...prev, brandName: e.target.value }))}
            />
          </Grid>
          {/* Right side: Image Alt Text */}
          <Grid item xs={12} sm={6}>
            <MTextField
              control={control}
              name="imageAltText"
              label="Image Alt Text"
              placeholder="Ex: Apex Brand"
              value={formData.imageAltText || ''}
              rules={{ required: 'Alt text is required' }}
              error={errors.imageAltText}
              required
              helperText={errors.imageAltText?.message}
              onChange={(e) => setFormData((prev) => ({ ...prev, imageAltText: e.target.value }))}
            />
          </Grid>
          {/* Bottom: Logo Upload */}
          <Grid container item xs={12} sx={{ textAlign: "center", justifyContent: "flex-start", flexWrap: "wrap", gap: 1 }}>
            <Tooltip title="Change Logo">
              <Box
                sx={{
                  width: 120,
                  height: 120,
                  borderRadius: "50%",
                  overflow: "hidden",
                  position: "relative",
                  cursor: "pointer",
                  "&:hover .hover-text": { opacity: 1 },
                }}
                onClick={() => document.getElementById("logo-input").click()}
              >
                <img
                  src={logoPreview}  // Display the existing or newly selected logo
                  alt="Logo"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
                <Box
                  className="hover-text"
                  sx={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    width: "100%",
                    height: "100%",
                    backgroundColor: "rgba(0, 0, 0, 0.5)",
                    color: "#fff",
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    opacity: 0,
                    transition: "opacity 0.3s ease",
                    fontSize: "14px",
                    fontWeight: "bold",
                    borderRadius: "50%",
                  }}
                >
                  Change Logo
                </Box>
              </Box>
            </Tooltip>
            <input
              type="file"
              id="logo-input"
              style={{ display: "none" }}
              onChange={(e) => handleFileUpload(e.target.files[0])}
              accept="image/*"
            />
            <Box sx={{ textAlign: "left", mt: 4, ml: 2 }}>
              <Typography variant="caption" color="text.secondary">
                Image format: jpg, png, jpeg
                <br />
                Image size: Max 2 MB
              </Typography>
            </Box>
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" onClick={handleCloseModal} disabled={isSubmitting}>
          Cancel
        </Button>
        <Button variant="contained" color="primary" onClick={onSave} disabled={isSubmitting}>
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
};

BrandListModal.propTypes = {
  openModal: PropTypes.bool.isRequired,
  handleCloseModal: PropTypes.func.isRequired,
  control: PropTypes.object.isRequired,
  formData: PropTypes.object.isRequired,
  setFormData: PropTypes.func.isRequired,
  errors: PropTypes.object.isRequired,
  handleReset: PropTypes.func.isRequired,
  page: PropTypes.number.isRequired,
  fetchBrands: PropTypes.object.isRequired,
  brand: PropTypes.object.isRequired, // Ensure brand prop is passed
};

export default BrandListModal;
