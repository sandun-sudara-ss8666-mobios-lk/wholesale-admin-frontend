import { useEffect, useState } from "react";
import {
  Box,
  Card,
  Grid,
  Stack,
  Tooltip,
  Typography,
} from "@mui/material";
import PropTypes from "prop-types";
import MTextField from "../MarketTextField/MTextField";
import ReusableDrawer from "../Drawer/ReusableDrawer";
import { apiPost } from "../../api/apiManager";
import { useMediaUserId } from "../../hooks/useSpecialData";
import { showAlterToast } from "../../utils/swalHelper.js";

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
    // Update formData and logoPreview whenever the selected brand or drawer open state changes
    if (brand && openModal) {
      setFormData({
        brandName: brand.name,
        imageAltText: brand.imageAltText || "",
      });
      setLogoPreview(brand.logoUrl || "default-logo-url.jpg");
      setSelectedLogo(null);
    }
  }, [brand, openModal, setFormData]);

  const handleClose = () => {
    if (isSubmitting) return;
    setSelectedLogo(null);
    handleCloseModal();
  };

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
        showAlterToast({ icon: "success", title: "Brand updated successfully!" });
        setSelectedLogo(null);
        handleCloseModal();
        fetchBrands(page);
      } else {
        throw new Error("Failed to update brand.");
      }
    } catch (error) {
      showAlterToast({ icon: "error", title: error.message || "An error occurred." });
    } finally {
      setIsSubmitting(false);
      setSelectedLogo(null);
      handleCloseModal();
    }
  };

  return (
    <ReusableDrawer
      open={openModal}
      onClose={handleClose}
      mode="edit"
      title="Edit Brand"
      subtitle={brand?.name || undefined}
      width={{ xs: "100%", sm: 480 }}
      loading={isLoadingUserId}
      loadingText="Loading brand details..."
      busy={isSubmitting}
      primaryAction={{
        label: isSubmitting ? "Saving..." : "Save",
        onClick: onSave,
        loading: isSubmitting,
      }}
      secondaryAction={{
        label: "Cancel",
        onClick: handleClose,
      }}
    >
      <Card
        elevation={0}
        sx={{
          p: { xs: 2, sm: 2.25 },
          borderRadius: 2.5,
          border: "1px solid #E2E8F0",
          bgcolor: "#FFFFFF",
        }}
      >
        <Typography variant="subtitle1" fontWeight={700} color="#0F172A" sx={{ mb: 1.75 }}>
          Brand Information
        </Typography>
        <Grid container spacing={{ xs: 2, sm: 2.25 }}>
          {/* Brand Name */}
          <Grid item xs={12}>
            <MTextField
              control={control}
              name="brandName"
              label="Brand Name"
              value={formData.brandName || ""}
              placeholder="Ex: LUX"
              rules={{ required: "Brand name is required" }}
              error={errors.brandName}
              required
              helperText={errors.brandName?.message}
              onChange={(e) => setFormData((prev) => ({ ...prev, brandName: e.target.value }))}
            />
          </Grid>
          {/* Image Alt Text */}
          <Grid item xs={12}>
            <MTextField
              control={control}
              name="imageAltText"
              label="Image Alt Text"
              placeholder="Ex: Apex Brand"
              value={formData.imageAltText || ""}
              rules={{ required: "Alt text is required" }}
              error={errors.imageAltText}
              required
              helperText={errors.imageAltText?.message}
              onChange={(e) => setFormData((prev) => ({ ...prev, imageAltText: e.target.value }))}
            />
          </Grid>
        </Grid>
      </Card>

      <Card
        elevation={0}
        sx={{
          p: { xs: 2, sm: 2.25 },
          borderRadius: 2.5,
          border: "1px solid #E2E8F0",
          bgcolor: "#FFFFFF",
        }}
      >
        <Typography variant="subtitle1" fontWeight={700} color="#0F172A" sx={{ mb: 1.75 }}>
          Brand Logo
        </Typography>
        <Stack
          direction={{ xs: "column", sm: "row" }}
          spacing={2}
          alignItems={{ xs: "center", sm: "center" }}
        >
          <Tooltip title="Change Logo">
            <Box
              sx={{
                width: 120,
                height: 120,
                flexShrink: 0,
                borderRadius: "50%",
                border: "1px solid #E2E8F0",
                overflow: "hidden",
                position: "relative",
                cursor: "pointer",
                "&:hover .hover-text": { opacity: 1 },
              }}
              onClick={() => document.getElementById("logo-input")?.click()}
            >
              <img
                src={logoPreview}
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
          <Box sx={{ textAlign: { xs: "center", sm: "left" } }}>
            <Typography variant="body2" fontWeight={600} color="#334155" sx={{ mb: 0.5 }}>
              Click the logo to upload a new image
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Image format: jpg, png, jpeg
              <br />
              Image size: Max 2 MB
            </Typography>
          </Box>
        </Stack>
      </Card>
    </ReusableDrawer>
  );
};

BrandListModal.propTypes = {
  openModal: PropTypes.bool.isRequired,
  handleCloseModal: PropTypes.func.isRequired,
  control: PropTypes.object.isRequired,
  formData: PropTypes.object.isRequired,
  setFormData: PropTypes.func.isRequired,
  errors: PropTypes.object.isRequired,
  page: PropTypes.number.isRequired,
  fetchBrands: PropTypes.func.isRequired,
  brand: PropTypes.object,
};

export default BrandListModal;
