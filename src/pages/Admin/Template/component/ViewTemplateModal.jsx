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
  Divider,
  Grid,
  IconButton,
  Typography,
  Chip,
  CardMedia,
  Stack,
} from "@mui/material";
import {
  Close as CloseIcon,
  Edit as EditIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  CalendarMonth as CalendarIcon,
  Person as PersonIcon,
  Layers as LayersIcon,
  Description as DescriptionIcon,
  Tag as TagIcon,
  AutoAwesome as VersionIcon,
} from "@mui/icons-material";
import dayjs from "dayjs";
import TemplateService from "../../../../service/TemplateService";
import { showAlterToast } from "../../../../utils/swalHelper";

export default function ViewTemplateModal({ open, onClose, templateId, onEdit }) {
  const [template, setTemplate] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && templateId) {
      fetchTemplateDetails();
    } else {
      setTemplate(null);
    }
  }, [open, templateId]);

  const fetchTemplateDetails = async () => {
    setLoading(true);
    try {
      const params = {};
      if (typeof templateId === "string" && isNaN(Number(templateId))) {
        params.template_code = templateId;
      } else if (templateId !== undefined && templateId !== null) {
        params.id = Number(templateId);
      }
      const response = await TemplateService.viewTemplate(params);
      if (response?.data?.status === 200 && response?.data?.data) {
        setTemplate(response.data.data);
      } else {
        const errorMsg = response?.data?.message || "Failed to fetch template details.";
        showAlterToast({ icon: "error", title: errorMsg });
      }
    } catch (error) {
      console.error("View template error:", error);
      showAlterToast({
        icon: "error",
        title: error?.response?.data?.message || "Error fetching template details.",
      });
    } finally {
      setLoading(false);
    }
  };

  const imageUrl = template?.image
    ? TemplateService.getTemplateImageUrl(template.image)
    : "";

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="md"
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
            Template Details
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
        <IconButton onClick={onClose} size="small">
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <DialogContent dividers sx={{ py: 3 }}>
        {loading ? (
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              minHeight: 250,
            }}
          >
            <CircularProgress />
          </Box>
        ) : !template ? (
          <Box sx={{ textAlign: "center", py: 4 }}>
            <Typography variant="body1" color="text.secondary">
              No template information available.
            </Typography>
          </Box>
        ) : (
          <Grid container spacing={3}>
            {/* Left Column: Preview Image */}
            <Grid item xs={12} md={5}>
              <Box
                sx={{
                  borderRadius: "14px",
                  overflow: "hidden",
                  border: "1px solid #E2E8F0",
                  backgroundColor: "#F8FAFC",
                  height: 260,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  position: "relative",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
                }}
              >
                {imageUrl ? (
                  <CardMedia
                    component="img"
                    image={imageUrl}
                    alt={template.name}
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      objectPosition: "top",
                    }}
                    onError={(e) => {
                      e.target.style.display = "none";
                    }}
                  />
                ) : (
                  <Box sx={{ textAlign: "center", p: 2 }}>
                    <LayersIcon sx={{ fontSize: 60, color: "#94A3B8", mb: 1 }} />
                    <Typography variant="body2" color="text.secondary">
                      No Preview Image
                    </Typography>
                  </Box>
                )}

                {/* Status Badge Overlay */}
                <Box sx={{ position: "absolute", top: 12, right: 12 }}>
                  <Chip
                    icon={
                      template.isActive ? (
                        <CheckCircleIcon sx={{ "&&": { color: "#FFFFFF", fontSize: 16 } }} />
                      ) : (
                        <CancelIcon sx={{ "&&": { color: "#FFFFFF", fontSize: 16 } }} />
                      )
                    }
                    label={template.isActive ? "ACTIVE" : "INACTIVE"}
                    size="small"
                    sx={{
                      backgroundColor: template.isActive ? "#10B981" : "#64748B",
                      color: "#FFFFFF",
                      fontWeight: 700,
                      fontSize: "0.72rem",
                      borderRadius: "8px",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
                    }}
                  />
                </Box>
              </Box>

              {/* Version & ID Badges */}
              <Box
                sx={{
                  display: "flex",
                  gap: 1,
                  mt: 2,
                  justifyContent: "center",
                  flexWrap: "wrap",
                }}
              >
                {(template.template_code || template.template_id) && (
                  <Chip
                    icon={<TagIcon sx={{ fontSize: 14 }} />}
                    label={template.template_code || template.template_id}
                    size="small"
                    sx={{ fontWeight: 700, bgcolor: "#E0F2FE", color: "#0284C7" }}
                  />
                )}
                <Chip
                  icon={<VersionIcon sx={{ fontSize: 14 }} />}
                  label={`Version ${template.version || 1}`}
                  size="small"
                  variant="outlined"
                  sx={{ fontWeight: 600 }}
                />
                <Chip
                  label={`DB ID: ${template.id}`}
                  size="small"
                  variant="outlined"
                  sx={{ fontWeight: 600 }}
                />
              </Box>
            </Grid>

            {/* Right Column: Information & Metadata */}
            <Grid item xs={12} md={7}>
              <Stack spacing={2.5}>
                {/* Header title */}
                <Box>
                  <Typography
                    variant="h5"
                    sx={{ fontWeight: 800, color: "#0F172A", letterSpacing: "-0.01em" }}
                  >
                    {template.name}
                  </Typography>
                  <Typography
                    variant="body2"
                    sx={{ color: "#64748B", mt: 0.5, lineHeight: 1.5 }}
                  >
                    {template.description || "No description provided."}
                  </Typography>
                </Box>

                <Divider />

                {/* Audit & Timestamps */}
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: "10px",
                        backgroundColor: "#F8FAFC",
                        border: "1px solid #E2E8F0",
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                        <PersonIcon sx={{ fontSize: 16, color: "#64748B" }} />
                        <Typography variant="caption" sx={{ fontWeight: 600, color: "#64748B" }}>
                          Created By
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: "#1E293B" }}>
                        {template.created_by_role_type || "Admin"} (ID: {template.created_by || "—"})
                      </Typography>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.75 }}>
                        <CalendarIcon sx={{ fontSize: 14, color: "#94A3B8" }} />
                        <Typography variant="caption" sx={{ color: "#64748B" }}>
                          {template.created_datetime
                            ? dayjs(template.created_datetime).format("MMM DD, YYYY h:mm A")
                            : "—"}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>

                  <Grid item xs={12} sm={6}>
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: "10px",
                        backgroundColor: "#F8FAFC",
                        border: "1px solid #E2E8F0",
                      }}
                    >
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mb: 0.5 }}>
                        <PersonIcon sx={{ fontSize: 16, color: "#64748B" }} />
                        <Typography variant="caption" sx={{ fontWeight: 600, color: "#64748B" }}>
                          Last Modified By
                        </Typography>
                      </Box>
                      <Typography variant="body2" sx={{ fontWeight: 700, color: "#1E293B" }}>
                        {template.modified_by_role_type || "Admin"} (ID: {template.modified_by || "—"})
                      </Typography>
                      <Box sx={{ display: "flex", alignItems: "center", gap: 0.5, mt: 0.75 }}>
                        <CalendarIcon sx={{ fontSize: 14, color: "#94A3B8" }} />
                        <Typography variant="caption" sx={{ color: "#64748B" }}>
                          {template.modified_datetime
                            ? dayjs(template.modified_datetime).format("MMM DD, YYYY h:mm A")
                            : "—"}
                        </Typography>
                      </Box>
                    </Box>
                  </Grid>
                </Grid>

                {/* Associated Pages */}
                <Box>
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                    <DescriptionIcon sx={{ fontSize: 18, color: "#2FB6CE" }} />
                    <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#1E293B" }}>
                      Configured Pages
                    </Typography>
                  </Box>
                  {Array.isArray(template.pages) && template.pages.length > 0 ? (
                    <Box sx={{ display: "flex", flexWrap: "wrap", gap: 1 }}>
                      {template.pages.map((p, index) => (
                        <Chip
                          key={index}
                          label={typeof p === "string" ? p : p.name || `Page ${index + 1}`}
                          size="small"
                          sx={{
                            backgroundColor: "#E0F2FE",
                            color: "#0284C7",
                            fontWeight: 600,
                          }}
                        />
                      ))}
                    </Box>
                  ) : (
                    <Typography variant="body2" sx={{ color: "#94A3B8", fontStyle: "italic" }}>
                      No pages linked to this template yet.
                    </Typography>
                  )}
                </Box>
              </Stack>
            </Grid>
          </Grid>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 2, py: 1.5, flexWrap: "wrap", gap: 1 }}>
        {template && onEdit && (
          <Button
            variant="contained"
            startIcon={<EditIcon />}
            onClick={() => {
              onClose();
              onEdit(template);
            }}
            sx={{
              borderRadius: "8px",
              textTransform: "none",
              fontWeight: 600,
            }}
          >
            Edit Template
          </Button>
        )}
        <Button
          variant="outlined"
          onClick={onClose}
          sx={{
            borderRadius: "8px",
            textTransform: "none",
            fontWeight: 600,
            borderColor: "#CBD5E1",
            color: "#475569",
          }}
        >
          Close
        </Button>
      </DialogActions>
    </Dialog>
  );
}

ViewTemplateModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  templateId: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  onEdit: PropTypes.func,
};
