import { useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  TextField,
  Typography,
  Alert,
  Stack,
} from "@mui/material";
import {
  Close as CloseIcon,
  CloudUpload as CloudUploadIcon,
  Delete as DeleteIcon,
} from "@mui/icons-material";
import TemplateService from "../../../../service/TemplateService";
import { showAlterToast } from "../../../../utils/swalHelper";

export default function CreateTemplateModal({ open, onClose, onSuccess }) {
  const [templateCode, setTemplateCode] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [demoTemplateUrl, setDemoTemplateUrl] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [templateCodeError, setTemplateCodeError] = useState("");
  const [nameError, setNameError] = useState("");

  const handleReset = () => {
    setTemplateCode("");
    setName("");
    setDescription("");
    setDemoTemplateUrl("");
    setImageFile(null);
    setImagePreview(null);
    setTemplateCodeError("");
    setNameError("");
  };

  const handleClose = () => {
    if (isSubmitting) return;
    handleReset();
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

    setImageFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setImageFile(null);
    setImagePreview(null);
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();

    let hasError = false;
    if (!templateCode.trim()) {
      setTemplateCodeError("Template code is required (e.g. TMPL_001)");
      hasError = true;
    } else {
      setTemplateCodeError("");
    }

    if (!name.trim()) {
      setNameError("Template name is required");
      hasError = true;
    } else {
      setNameError("");
    }

    if (demoTemplateUrl.trim() && !isValidHttpUrl(demoTemplateUrl.trim())) {
      showAlterToast({
        icon: "error",
        title: "Enter a valid demo URL starting with http:// or https://.",
      });
      hasError = true;
    }

    if (hasError) return;

    setIsSubmitting(true);
    try {
      const response = await TemplateService.createTemplate({
        template_code: templateCode.trim(),
        name: name.trim(),
        description: description.trim() || undefined,
        demo_template_url: demoTemplateUrl.trim() || undefined,
        image: imageFile || undefined,
      });

      if (response?.data?.status === 201 || response?.status === 201) {
        showAlterToast({
          icon: "success",
          title: response?.data?.message || "Template created successfully",
        });
        handleClose();
        if (onSuccess) onSuccess();
      } else {
        const errorMsg =
          response?.data?.message || "Failed to create template.";
        if (
          errorMsg.toLowerCase().includes("template_code") ||
          errorMsg.toLowerCase().includes("template_id") ||
          errorMsg.toLowerCase().includes("already exists")
        ) {
          setTemplateCodeError(errorMsg);
        }
        showAlterToast({
          icon: "error",
          title: errorMsg,
        });
      }
    } catch (error) {
      console.error("Create template error:", error);
      const errorMsg =
        error?.response?.data?.message ||
        error?.message ||
        "An error occurred while creating template.";
      if (
        errorMsg.toLowerCase().includes("template_code") ||
        errorMsg.toLowerCase().includes("template_id") ||
        errorMsg.toLowerCase().includes("already exists")
      ) {
        setTemplateCodeError(errorMsg);
      }
      showAlterToast({
        icon: "error",
        title: errorMsg,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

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
          alignItems: "center",
          pb: 1,
          pt: 1.5,
        }}
      >
        <Typography variant="h6" sx={{ fontWeight: 700, color: "#0F172A" }}>
          Create New Template
        </Typography>
        <IconButton onClick={handleClose} size="small" disabled={isSubmitting}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ py: 2.5 }}>
        <Stack spacing={2.5}>
          <Alert severity="info" sx={{ borderRadius: "10px", fontSize: "0.85rem" }}>
            New templates are created as <strong>Inactive</strong> by default. You can activate them whenever you are ready.
          </Alert>

          {/* Template Code */}
          <Box>
            <Typography
              variant="subtitle2"
              sx={{ fontWeight: 600, mb: 0.75, color: "#1E293B" }}
            >
              Template Code <span style={{ color: "#DC2626" }}>*</span>
            </Typography>
            <TextField
              fullWidth
              size="small"
              placeholder="e.g. TMPL_001"
              value={templateCode}
              onChange={(e) => {
                setTemplateCode(e.target.value);
                if (e.target.value.trim()) setTemplateCodeError("");
              }}
              error={Boolean(templateCodeError)}
              helperText={templateCodeError || "Unique code for this template (e.g. TMPL_001)"}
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

          {/* Image Upload */}
          <Box>
            <Typography
              variant="subtitle2"
              sx={{ fontWeight: 600, mb: 0.75, color: "#1E293B" }}
            >
              Template Preview Image (Optional)
            </Typography>

            {imagePreview ? (
              <Box
                sx={{
                  position: "relative",
                  width: "100%",
                  height: 180,
                  borderRadius: "12px",
                  overflow: "hidden",
                  border: "1px solid #E2E8F0",
                  backgroundColor: "#F8FAFC",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <img
                  src={imagePreview}
                  alt="Template Preview"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
                <IconButton
                  onClick={handleRemoveImage}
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
            ) : (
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
                <CloudUploadIcon sx={{ fontSize: 40, color: "#64748B", mb: 1 }} />
                <Typography variant="body2" sx={{ fontWeight: 600, color: "#334155" }}>
                  Click to upload template image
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
            "Create Template"
          )}
        </Button>
      </DialogActions>
    </Dialog>
  );
}

CreateTemplateModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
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
