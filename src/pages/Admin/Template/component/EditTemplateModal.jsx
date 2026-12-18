import { useState, useEffect } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  FormControlLabel,
  IconButton,
  Switch,
  TextField,
  Typography,
  Stack,
  Chip,
} from "@mui/material";
import {
  Close as CloseIcon,
  CloudUpload as CloudUploadIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
} from "@mui/icons-material";
import TemplateService from "../../../../service/TemplateService";
import { showAlterToast } from "../../../../utils/swalHelper";

export default function EditTemplateModal({ open, onClose, template, onSuccess }) {
  const [templateCode, setTemplateCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [demoTemplateUrl, setDemoTemplateUrl] = useState("");
  const [isActive, setIsActive] = useState(false);
  const [existingImage, setExistingImage] = useState("");
  const [newImageFile, setNewImageFile] = useState(null);
  const [newImagePreview, setNewImagePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [nameError, setNameError] = useState("");

  useEffect(() => {
    if (template) {
      setTemplateCode(template.template_code || template.template_id || "");
      setName(template.name || "");
      setDescription(template.description || "");
      setDemoTemplateUrl(
        template.demo_template_url || template.demo_url || ""
      );
      setIsActive(Boolean(template.isActive));
      setExistingImage(template.image || "");
      setNewImageFile(null);
      setNewImagePreview(null);
      setNameError("");
    }
  }, [template, open]);

  const handleClose = () => {
    if (isSubmitting) return;
    onClose();
  };

  const handleImageChange = (file) => {
    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
    if (!allowedTypes.includes(file.type)) {
      showAlterToast({
        icon: "error",
        title: "Please select a valid image file (JPEG, PNG, WebP).",
      });
      return;
    }

    const maxSize = 5 * 1024 * 1024; // 5 MB
    if (file.size > maxSize) {
      showAlterToast({
        icon: "error",
        title: "Image size exceeds 5MB limit.",
      });
      return;
    }

    setNewImageFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setNewImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveNewImage = () => {
    setNewImageFile(null);
    setNewImagePreview(null);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    if (!name.trim()) {
      setNameError("Template name is required");
      return;
    }
    setNameError("");

    if (demoTemplateUrl.trim() && !isValidHttpUrl(demoTemplateUrl.trim())) {
      showAlterToast({
        icon: "error",
        title: "Enter a valid demo URL starting with http:// or https://.",
      });
      return;
    }

    setIsSubmitting(true);
    try {
      const response = await TemplateService.updateTemplate({
        id: template.id,
        template_code: templateCode.trim() || undefined,
        name: name.trim(),
        description: description.trim(),
        demo_template_url: demoTemplateUrl.trim(),
        isActive: Boolean(isActive),
        image: newImageFile || undefined,
      });

      if (response?.data?.status === 200 || response?.status === 200) {
        showAlterToast({
          icon: "success",
          title: response?.data?.message || "Template updated successfully",
        });
        handleClose();
        if (onSuccess) onSuccess();
      } else {
        const errorMsg =
          response?.data?.message || "Failed to update template.";
        showAlterToast({
          icon: "error",
          title: errorMsg,
        });
      }
    } catch (error) {
      console.error("Update template error:", error);
      const errorMsg =
        error?.response?.data?.message ||
        error?.message ||
        "An error occurred while updating template.";
      showAlterToast({
        icon: "error",
        title: errorMsg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const currentImageUrl = existingImage
    ? TemplateService.getTemplateImageUrl(existingImage)
    : "";

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="sm"
      PaperProps={{
        sx: {
          borderRadius: "16px",
          p: { xs: 0.5, sm: 1 },
        },
      }}
    >
      <DialogTitle
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 1,
          pb: 1,
          pt: 1.5,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1, flexWrap: "wrap", minWidth: 0 }}>
          <Typography variant="h6" sx={{ fontWeight: 700, color: "#0F172A" }}>
            Edit Template
          </Typography>
          {(template?.template_code || template?.template_id) && (
            <Chip
              label={template.template_code || template.template_id}
              size="small"
              sx={{ fontWeight: 700, bgcolor: "#E0F2FE", color: "#0284C7" }}
            />
          )}
          {template?.id && (
            <Chip
              label={`ID: ${template.id}`}
              size="small"
              sx={{ fontWeight: 600, bgcolor: "#F1F5F9", color: "#64748B" }}
            />
          )}
        </Box>
        <IconButton onClick={handleClose} size="small" disabled={isSubmitting}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ py: 2.5 }}>
        <Stack spacing={2.5}>
          {/* Template Code */}
          <Box>
            <Typography
              variant="subtitle2"
              sx={{ fontWeight: 600, mb: 0.75, color: "#1E293B" }}
            >
              Template Code
            </Typography>
            <TextField
              fullWidth
              size="small"
              placeholder="e.g. TMPL_001"
              value={templateCode}
              onChange={(e) => setTemplateCode(e.target.value)}
              helperText="Unique code for this template (e.g. TMPL_001)"
              disabled={isSubmitting}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "8px",
                },
              }}
            />
          </Box>

          {/* Template Name */}
          <Box>
            <Typography
              variant="subtitle2"
              sx={{ fontWeight: 600, mb: 0.75, color: "#1E293B" }}
            >
              Template Name <span style={{ color: "#DC2626" }}>*</span>
            </Typography>
            <TextField
              fullWidth
              size="small"
              placeholder="e.g. E-Commerce Classic"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (e.target.value.trim()) setNameError("");
              }}
              error={Boolean(nameError)}
              helperText={nameError}
              disabled={isSubmitting}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "8px",
                },
              }}
            />
          </Box>

          {/* Template Description */}
          <Box>
            <Typography
              variant="subtitle2"
              sx={{ fontWeight: 600, mb: 0.75, color: "#1E293B" }}
            >
              Description (Optional)
            </Typography>
            <TextField
              fullWidth
              size="small"
              multiline
              rows={3}
              placeholder="Provide a brief description of the template layout and styling..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              disabled={isSubmitting}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "8px",
                },
              }}
            />
          </Box>

          {/* Demo Template URL */}
          <Box>
            <Typography
              variant="subtitle2"
              sx={{ fontWeight: 600, mb: 0.75, color: "#1E293B" }}
            >
              Demo Template URL (Optional)
            </Typography>
            <TextField
              fullWidth
              size="small"
              type="url"
              placeholder="https://example.com"
              value={demoTemplateUrl}
              onChange={(e) => setDemoTemplateUrl(e.target.value)}
              helperText="Vendors can open this URL to preview the live demo."
              disabled={isSubmitting}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "8px",
                },
              }}
            />
          </Box>

          {/* Status Toggle */}
          <Box
            sx={{
              display: "flex",
              flexDirection: { xs: "column", sm: "row" },
              justifyContent: "space-between",
              alignItems: { xs: "flex-start", sm: "center" },
              gap: 1.5,
              p: 1.5,
              borderRadius: "10px",
              backgroundColor: "#F8FAFC",
              border: "1px solid #E2E8F0",
            }}
          >
            <Box>
              <Typography variant="subtitle2" sx={{ fontWeight: 600, color: "#1E293B" }}>
                Active Status
              </Typography>
              <Typography variant="caption" sx={{ color: "#64748B" }}>
                {isActive
                  ? "This template is visible and selectable by vendors."
                  : "This template is hidden and inactive."}
              </Typography>
            </Box>
            <FormControlLabel
              control={
                <Switch
                  checked={isActive}
                  onChange={(e) => setIsActive(e.target.checked)}
                  color="primary"
                  disabled={isSubmitting}
                />
              }
              label={
                <Typography
                  variant="body2"
                  sx={{
                    fontWeight: 600,
                    color: isActive ? "#059669" : "#64748B",
                  }}
                >
                  {isActive ? "Active" : "Inactive"}
                </Typography>
              }
              sx={{ m: 0 }}
            />
          </Box>

          {/* Image Management */}
          <Box>
            <Typography
              variant="subtitle2"
              sx={{ fontWeight: 600, mb: 0.75, color: "#1E293B" }}
            >
              Template Image
            </Typography>

            {newImagePreview ? (
              // New image preview
              <Box>
                <Typography variant="caption" sx={{ color: "#059669", fontWeight: 600, display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                  <CheckCircleIcon sx={{ fontSize: 14 }} /> New image selected (will replace current):
                </Typography>
                <Box
                  sx={{
                    position: "relative",
                    width: "100%",
                    height: 180,
                    borderRadius: "12px",
                    overflow: "hidden",
                    border: "2px solid #10B981",
                    backgroundColor: "#F8FAFC",
                  }}
                >
                  <img
                    src={newImagePreview}
                    alt="New Template Preview"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />
                  <IconButton
                    onClick={handleRemoveNewImage}
                    size="small"
                    disabled={isSubmitting}
                    sx={{
                      position: "absolute",
                      top: 8,
                      right: 8,
                      backgroundColor: "rgba(0,0,0,0.6)",
                      color: "#FFFFFF",
                      "&:hover": {
                        backgroundColor: "rgba(220, 38, 38, 0.9)",
                      },
                    }}
                  >
                    <DeleteIcon fontSize="small" />
                  </IconButton>
                </Box>
              </Box>
            ) : currentImageUrl ? (
              // Existing image preview
              <Box>
                <Box
                  sx={{
                    position: "relative",
                    width: "100%",
                    height: 180,
                    borderRadius: "12px",
                    overflow: "hidden",
                    border: "1px solid #E2E8F0",
                    backgroundColor: "#F8FAFC",
                    mb: 1,
                  }}
                >
                  <img
                    src={currentImageUrl}
                    alt="Current Template"
                    style={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                </Box>
                <Button
                  component="label"
                  variant="outlined"
                  size="small"
                  startIcon={<CloudUploadIcon />}
                  disabled={isSubmitting}
                  sx={{
                    borderRadius: "8px",
                    textTransform: "none",
                    fontWeight: 600,
                  }}
                >
                  Replace Image
                  <input
                    type="file"
                    hidden
                    accept="image/*"
                    onChange={(e) => handleImageChange(e.target.files[0])}
                  />
                </Button>
              </Box>
            ) : (
              // No current image, show upload box
              <Box
                component="label"
                sx={{
                  border: "2px dashed #CBD5E1",
                  borderRadius: "12px",
                  p: 3,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  cursor: isSubmitting ? "not-allowed" : "pointer",
                  backgroundColor: "#F8FAFC",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    borderColor: "#2FB6CE",
                    backgroundColor: "#F0FDFA",
                  },
                }}
              >
                <CloudUploadIcon sx={{ fontSize: 36, color: "#64748B", mb: 1 }} />
                <Typography variant="body2" sx={{ fontWeight: 600, color: "#334155" }}>
                  Upload template image
                </Typography>
                <Typography variant="caption" sx={{ color: "#94A3B8", mt: 0.5 }}>
                  PNG, JPG, JPEG, WEBP (Max 5MB)
                </Typography>
                <input
                  type="file"
                  hidden
                  accept="image/*"
                  disabled={isSubmitting}
                  onChange={(e) => handleImageChange(e.target.files[0])}
                />
              </Box>
            )}
          </Box>
        </Stack>
      </DialogContent>

      <DialogActions sx={{ px: 2, py: 1.5, flexWrap: "wrap", gap: 1 }}>
        <Button
          variant="outlined"
          onClick={handleClose}
          disabled={isSubmitting}
          sx={{
            borderRadius: "8px",
            textTransform: "none",
            fontWeight: 600,
            borderColor: "#CBD5E1",
            color: "#475569",
          }}
        >
          Cancel
        </Button>
        <Button
          variant="contained"
          onClick={handleSubmit}
          disabled={isSubmitting}
          sx={{
            borderRadius: "8px",
            textTransform: "none",
            fontWeight: 600,
            minWidth: 120,
          }}
        >
          {isSubmitting ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            "Save Changes"
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

EditTemplateModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  template: PropTypes.object,
  onSuccess: PropTypes.func,
};

function isValidHttpUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}
