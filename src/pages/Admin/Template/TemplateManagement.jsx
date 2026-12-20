import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Box,
  Button,
  Container,
  Grid,
  Typography,
  Card,
  CardContent,
  CardMedia,
  TextField,
  InputAdornment,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Pagination,
  Stack,
  Tooltip,
  IconButton,
  Chip,
  Switch,
  ToggleButtonGroup,
  ToggleButton,
  useTheme,
} from "@mui/material";
import {
  BackupTableOutlined as BackupTableIcon,
  Add as AddIcon,
  Search as SearchIcon,
  Clear as ClearIcon,
  ViewList as ViewListIcon,
  GridView as GridViewIcon,
  Refresh as RefreshIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  LayersOutlined as LayersIcon,
} from "@mui/icons-material";
import TemplateService from "../../../service/TemplateService";
import { confirmDialog, showAlterToast } from "../../../utils/swalHelper";
import CreateTemplateModal from "./component/CreateTemplateModal";
import EditTemplateModal from "./component/EditTemplateModal";
import TemplateTable from "./component/TemplateTable";
import NoData from "../../../assets/images/nodata.png";

export default function TemplateManagement() {
  const theme = useTheme();

  // Template Data State
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  // Filter & Pagination State
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // 'all' | 'true' | 'false'
  const [viewMode, setViewMode] = useState("table"); // 'table' | 'grid'

  // Modal State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [selectedTemplateForEdit, setSelectedTemplateForEdit] = useState(null);

  // Fetch templates from API
  const fetchTemplates = useCallback(
    async (currentPage = page) => {
      setLoading(true);
      try {
        const isActiveParam =
          statusFilter === "all" ? undefined : statusFilter === "true";

        const response = await TemplateService.listTemplates({
          page: currentPage,
          limit,
          search: search.trim() || undefined,
          isActive: isActiveParam,
        });

        if (response?.data?.status === 200 && response?.data?.data) {
          const resData = response.data.data;
          const templateList = Array.isArray(resData.data)
            ? resData.data
            : Array.isArray(resData)
            ? resData
            : [];
          setTemplates(templateList);
          setTotalCount(resData.total ?? templateList.length);
          setTotalPages(resData.totalPages ?? 1);
        } else {
          setTemplates([]);
          setTotalCount(0);
          setTotalPages(1);
        }
      } catch (error) {
        console.error("Fetch templates error:", error);
        setTemplates([]);
        const errorMsg =
          error?.response?.data?.message ||
          error?.message ||
          "Failed to fetch templates.";
        showAlterToast({ icon: "error", title: errorMsg });
      } finally {
        setLoading(false);
      }
    },
    [page, limit, search, statusFilter]
  );

  useEffect(() => {
    fetchTemplates(page);
  }, [fetchTemplates, page]);

  // Handle Search Input Change
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleClearSearch = () => {
    setSearch("");
    setPage(1);
  };

  // Handle Status Filter Change
  const handleStatusFilterChange = (e) => {
    setStatusFilter(e.target.value);
    setPage(1);
  };

  // Actions
  const handleOpenCreate = () => {
    setCreateModalOpen(true);
  };

  const handleOpenEdit = (template) => {
    setSelectedTemplateForEdit(template);
    setEditModalOpen(true);
  };

  // Toggle Status Action
  const handleStatusToggle = (template) => {
    const targetStatus = !template.isActive;
    confirmDialog({
      title: "Update Template Status?",
      text: `Are you sure you want to ${
        targetStatus ? "activate" : "deactivate"
      } "${template.name}"?`,
      icon: "question",
      confirmButtonText: targetStatus ? "Yes, activate" : "Yes, deactivate",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await TemplateService.updateTemplateStatus({
            id: template.id,
            isActive: targetStatus,
          });

          if (response?.data?.status === 200 || response?.status === 200) {
            showAlterToast({
              icon: "success",
              title:
                response?.data?.message ||
                "Template status updated successfully",
            });
            fetchTemplates(page);
          } else {
            showAlterToast({
              icon: "error",
              title: response?.data?.message || "Failed to update status.",
            });
          }
        } catch (error) {
          console.error("Status update error:", error);
          showAlterToast({
            icon: "error",
            title:
              error?.response?.data?.message ||
              error?.message ||
              "An error occurred while updating status.",
          });
        }
      }
    });
  };

  // Delete Action
  const handleDeleteTemplate = (template) => {
    const code = template.template_code || template.template_id;
    const templateLabel = code
      ? `"${template.name}" (${code})`
      : `"${template.name}"`;

    confirmDialog({
      title: "Delete Template?",
      text: `Are you sure you want to delete ${templateLabel}? This action cannot be undone.`,
      icon: "warning",
      confirmButtonText: "Yes, delete it!",
      cancelButtonText: "Cancel",
    }).then(async (result) => {
      if (result.isConfirmed) {
        try {
          const response = await TemplateService.deleteTemplate({
            id: template.id,
            template_code: code,
          });

          if (response?.data?.status === 200 || response?.status === 200) {
            showAlterToast({
              icon: "success",
              title:
                response?.data?.message || "Template deleted successfully",
            });
            // If deleting last item on page, go back one page if possible
            if (templates.length === 1 && page > 1) {
              setPage((prev) => prev - 1);
            } else {
              fetchTemplates(page);
            }
          } else {
            showAlterToast({
              icon: "error",
              title:
                response?.data?.message || "Failed to delete the template.",
            });
          }
        } catch (error) {
          console.error("Delete error:", error);
          showAlterToast({
            icon: "error",
            title:
              error?.response?.data?.message ||
              error?.message ||
              "An error occurred while deleting template.",
          });
        }
      }
    });
  };

  // Compute Active/Inactive counts from currently loaded items
  const stats = useMemo(() => {
    const active = templates.filter((t) => Boolean(t.isActive)).length;
    const inactive = templates.length - active;
    return {
      active,
      inactive,
      total: totalCount || templates.length,
    };
  }, [templates, totalCount]);

  return (
    <Container
      maxWidth="xl"
      sx={{
        minHeight: "100%",
        py: { xs: 2.5, sm: 3.5 },
        px: { xs: 2, sm: 3 },
      }}
    >
      {/* Page Header */}
      <Box
        sx={{
          mb: 3.5,
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          gap: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.75 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 48,
              height: 48,
              borderRadius: "14px",
              background: `linear-gradient(135deg, ${theme.palette.primary.main}18 0%, ${theme.palette.primary.main}35 100%)`,
              color: theme.palette.primary.main,
              flexShrink: 0,
            }}
          >
            <BackupTableIcon sx={{ fontSize: 28 }} />
          </Box>
          <Box>
            <Typography
              variant="h5"
              sx={{ fontWeight: 800, letterSpacing: "-0.02em", color: "#0F172A" }}
            >
              TEMPLATE MANAGEMENT
            </Typography>
            <Typography variant="body2" sx={{ color: "#64748B", mt: 0.2 }}>
              Create, configure, and manage storefront design templates for marketplace vendors.
            </Typography>
          </Box>
        </Box>

        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ width: { xs: "100%", sm: "auto" } }}>
          <Button
            variant="contained"
            color="primary"
            startIcon={<AddIcon />}
            onClick={handleOpenCreate}
            sx={{
              width: { xs: "100%", sm: "auto" },
              borderRadius: "10px",
              textTransform: "none",
              fontWeight: 700,
              fontSize: "0.88rem",
              px: 2.5,
              py: 1.1,
              boxShadow: "0 4px 14px rgba(47, 182, 206, 0.3)",
              "&:hover": {
                boxShadow: "0 6px 18px rgba(47, 182, 206, 0.4)",
              },
            }}
          >
            Add New Template
          </Button>
        </Stack>
      </Box>


      {/* Filter and Search Controls */}
      <Card
        sx={{
          borderRadius: "14px",
          border: "1px solid #E2E8F0",
          boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
          mb: 3,
          backgroundColor: "#FFFFFF",
        }}
      >
        <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
          <Grid container spacing={2} alignItems="center">
            {/* Search Input */}
            <Grid item xs={12} sm={6} md={5}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search templates by name or description..."
                value={search}
                onChange={handleSearchChange}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon sx={{ color: "#94A3B8", fontSize: 20 }} />
                    </InputAdornment>
                  ),
                  endAdornment: search ? (
                    <InputAdornment position="end">
                      <IconButton size="small" onClick={handleClearSearch}>
                        <ClearIcon fontSize="small" />
                      </IconButton>
                    </InputAdornment>
                  ) : null,
                }}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "8px",
                    fontSize: "0.875rem",
                  },
                }}
              />
            </Grid>

            {/* Status Filter */}
            <Grid item xs={6} sm={3} md={3}>
              <FormControl fullWidth size="small">
                <InputLabel sx={{ fontSize: "0.875rem" }}>Status Filter</InputLabel>
                <Select
                  value={statusFilter}
                  label="Status Filter"
                  onChange={handleStatusFilterChange}
                  sx={{ borderRadius: "8px", fontSize: "0.875rem" }}
                >
                  <MenuItem value="all">All Statuses</MenuItem>
                  <MenuItem value="true">Active Only</MenuItem>
                  <MenuItem value="false">Inactive Only</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            {/* Refresh and View Toggle Controls */}
            <Grid
              item
              xs={6}
              sm={3}
              md={4}
              sx={{
                display: "flex",
                justifyContent: "flex-end",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1.5,
              }}
            >
              <Tooltip title="Refresh Templates">
                <IconButton
                  size="small"
                  onClick={() => fetchTemplates(page)}
                  disabled={loading}
                  sx={{
                    border: "1px solid #CBD5E1",
                    borderRadius: "8px",
                    p: 0.8,
                  }}
                >
                  <RefreshIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              <ToggleButtonGroup
                value={viewMode}
                exclusive
                size="small"
                onChange={(e, next) => next && setViewMode(next)}
                sx={{
                  "& .MuiToggleButton-root": {
                    borderRadius: "8px",
                    px: 1.2,
                    py: 0.6,
                  },
                }}
              >
                <ToggleButton value="table" aria-label="table view">
                  <Tooltip title="Table View">
                    <ViewListIcon fontSize="small" />
                  </Tooltip>
                </ToggleButton>
                <ToggleButton value="grid" aria-label="grid view">
                  <Tooltip title="Grid View">
                    <GridViewIcon fontSize="small" />
                  </Tooltip>
                </ToggleButton>
              </ToggleButtonGroup>
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Main Content Area */}
      {viewMode === "table" ? (
        <TemplateTable
          templates={templates}
          loading={loading}
          page={page}
          limit={limit}
          onEdit={handleOpenEdit}
          onDelete={handleDeleteTemplate}
          onStatusToggle={handleStatusToggle}
        />
      ) : (
        /* Visual Grid View */
        <Box>
          {loading ? (
            <Box sx={{ textAlign: "center", py: 8 }}>
              <Typography variant="body2" sx={{ color: "#64748B" }}>
                Loading templates...
              </Typography>
            </Box>
          ) : templates.length === 0 ? (
            <Card sx={{ textAlign: "center", py: 8, borderRadius: "16px" }}>
              <img
                src={NoData}
                alt="No Data"
                style={{ width: "130px", marginBottom: "12px", opacity: 0.85 }}
              />
              <Typography variant="h6" sx={{ fontWeight: 600, color: "#334155" }}>
                No Templates Found
              </Typography>
              <Typography variant="body2" sx={{ color: "#94A3B8", mt: 0.5 }}>
                Try adjusting your search query or status filter.
              </Typography>
            </Card>
          ) : (
            <Grid container spacing={3}>
              {templates.map((template) => {
                const imageUrl = template.image
                  ? TemplateService.getTemplateImageUrl(template.image)
                  : "";

                return (
                  <Grid item xs={12} sm={6} md={4} lg={3} key={template.id}>
                    <Card
                      sx={{
                        borderRadius: "16px",
                        border: "1px solid #E2E8F0",
                        boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
                        overflow: "hidden",
                        display: "flex",
                        flexDirection: "column",
                        height: "100%",
                        transition: "all 0.25s ease",
                        "&:hover": {
                          transform: "translateY(-4px)",
                          boxShadow: "0 10px 24px -4px rgba(0,0,0,0.1)",
                        },
                      }}
                    >
                      {/* Image Preview */}
                      <Box
                        sx={{
                          height: 180,
                          backgroundColor: "#F1F5F9",
                          position: "relative",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        {imageUrl ? (
                          <CardMedia
                            component="img"
                            image={imageUrl}
                            alt={template.name}
                            sx={{
                              height: "100%",
                              width: "100%",
                              objectFit: "cover",
                              objectPosition: "top",
                            }}
                          />
                        ) : (
                          <BackupTableIcon sx={{ fontSize: 48, color: "#94A3B8" }} />
                        )}

                        {/* Status Chip Badge */}
                        <Box sx={{ position: "absolute", top: 10, right: 10 }}>
                          <Chip
                            label={template.isActive ? "ACTIVE" : "INACTIVE"}
                            size="small"
                            sx={{
                              backgroundColor: template.isActive ? "#10B981" : "#64748B",
                              color: "#FFFFFF",
                              fontWeight: 700,
                              fontSize: "0.7rem",
                              borderRadius: "6px",
                              boxShadow: "0 2px 6px rgba(0,0,0,0.15)",
                            }}
                          />
                        </Box>
                      </Box>

                      {/* Card Content */}
                      <CardContent sx={{ p: 2, flexGrow: 1, display: "flex", flexDirection: "column" }}>
                        <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 0.75, mb: 0.5 }}>
                          <Typography
                            variant="subtitle1"
                            sx={{
                              fontWeight: 700,
                              color: "#0F172A",
                              minWidth: 0,
                              overflowWrap: "anywhere",
                            }}
                          >
                            {template.name}
                          </Typography>
                          <Box sx={{ display: "flex", gap: 0.5, alignItems: "center" }}>
                            {(template.template_code || template.template_id) && (
                              <Chip
                                label={template.template_code || template.template_id}
                                size="small"
                                sx={{
                                  height: 20,
                                  fontSize: "0.68rem",
                                  fontWeight: 700,
                                  bgcolor: "#E0F2FE",
                                  color: "#0284C7",
                                  fontFamily: "monospace",
                                }}
                              />
                            )}
                            {template.version && (
                              <Chip
                                label={`v${template.version}`}
                                size="small"
                                sx={{
                                  height: 20,
                                  fontSize: "0.68rem",
                                  fontWeight: 600,
                                  bgcolor: "#F1F5F9",
                                }}
                              />
                            )}
                          </Box>
                        </Box>

                        <Typography
                          variant="body2"
                          sx={{
                            color: "#64748B",
                            fontSize: "0.82rem",
                            lineHeight: 1.4,
                            mb: 2,
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                            flexGrow: 1,
                          }}
                        >
                          {template.description || "No description available."}
                        </Typography>

                        {/* Card Footer with Switch & Actions */}
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "space-between",
                            pt: 1.5,
                            borderTop: "1px solid #F1F5F9",
                          }}
                        >
                          <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                            <Switch
                              size="small"
                              checked={Boolean(template.isActive)}
                              onChange={() => handleStatusToggle(template)}
                              color="primary"
                            />
                            <Typography variant="caption" sx={{ color: "#64748B", fontWeight: 600 }}>
                              {template.isActive ? "Active" : "Inactive"}
                            </Typography>
                          </Box>

                          <Box sx={{ display: "flex", gap: 0.5 }}>
                            <Tooltip title="Edit">
                              <IconButton
                                size="small"
                                onClick={() => handleOpenEdit(template)}
                                sx={{ color: "#0D9488" }}
                              >
                                <EditIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                            <Tooltip title="Delete">
                              <IconButton
                                size="small"
                                onClick={() => handleDeleteTemplate(template)}
                                sx={{ color: "#EF4444" }}
                              >
                                <DeleteIcon fontSize="small" />
                              </IconButton>
                            </Tooltip>
                          </Box>
                        </Box>
                      </CardContent>
                    </Card>
                  </Grid>
                );
              })}
            </Grid>
          )}
        </Box>
      )}

      {/* Table Pagination */}
      {!loading && templates.length > 0 && (
        <Pagination
          count={totalPages}
          page={page}
          onChange={(_, newPage) => setPage(newPage)}
          color="primary"
          size="large"
          sx={{
            marginTop: 2,
            display: 'flex',
            justifyContent: 'center',
            '& .MuiPagination-ul': {
              flexWrap: 'wrap',
              justifyContent: 'center',
            },
            '&:focus': { outline: 'none' },
          }}
        />
      )}

      {/* Create Modal */}
      <CreateTemplateModal
        open={createModalOpen}
        onClose={() => setCreateModalOpen(false)}
        onSuccess={() => fetchTemplates(page)}
      />

      {/* Edit Modal */}
      <EditTemplateModal
        open={editModalOpen}
        onClose={() => {
          setEditModalOpen(false);
          setSelectedTemplateForEdit(null);
        }}
        template={selectedTemplateForEdit}
        onSuccess={() => fetchTemplates(page)}
      />
    </Container>
  );
}
