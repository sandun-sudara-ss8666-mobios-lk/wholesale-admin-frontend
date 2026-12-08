import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  InputLabel,
  MenuItem,
  Pagination,
  Paper,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import {
  Add as AddIcon,
  Search as SearchIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Inventory2 as InventoryIcon,
  Storefront as StorefrontIcon,
  CheckCircle as ActiveIcon,
  WarningAmber as WarningIcon,
  Clear as ClearIcon,
  TrendingUp as TrendingUpIcon,
  FileDownload as ExportIcon,
  ImageOutlined as ImageOutlinedIcon,
  SmartDisplayOutlined as VideoOutlinedIcon,
  InfoOutlined as InfoOutlinedIcon,
  CheckCircleOutline as CheckCircleOutlineIcon,
  PauseCircleOutline as PauseCircleOutlineIcon,
  AccessTime as AccessTimeIcon,
  FileUpload as ImportCsvIcon,
} from "@mui/icons-material";
import CentralCatalogService from "../../../service/CentralCatalogService";
import WholesaleCatalogService from "../../../service/WholesaleCatalogService";
import BulkCatalogImportModal from "../../../components/Admin/CentralCatalog/BulkCatalogImportModal";
import { showAlterToast, confirmDialog } from "../../../utils/swalHelper";

function formatLKR(amount) {
  const num = Number(amount) || 0;
  return `LKR ${num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function getMediaCounts(item) {
  const hasRealPrimary = Boolean(
    item.primaryImage && !String(item.primaryImage).includes("placehold.co")
  );
  const rawImagesCount = Array.isArray(item.images)
    ? item.images.filter(Boolean).length
    : (hasRealPrimary ? 1 : 0) +
      (Array.isArray(item.galleryImages) ? item.galleryImages.filter(Boolean).length : 0);

  const imageCount =
    typeof item.imageCount === "number" ? item.imageCount : rawImagesCount;

  const rawVideosCount = Array.isArray(item.videos)
    ? item.videos.filter(Boolean).length
    : Array.isArray(item.videoUrls)
    ? item.videoUrls.filter(Boolean).length
    : String(item.videoUrl || item.video_url || item.youtube_link || "").trim()
    ? 1
    : 0;

  const videoCount =
    typeof item.videoCount === "number" ? item.videoCount : rawVideosCount;

  return { imageCount, videoCount };
}

function getStatusConfig(status) {
  const normalized = String(status || "ACTIVE").toUpperCase();
  if (normalized === "ACTIVE" || normalized === "PUBLISHED") {
    return {
      label: "Published",
      bgcolor: "#DCFCE7",
      color: "#15803D",
      icon: <CheckCircleOutlineIcon sx={{ fontSize: 14 }} />,
    };
  }
  if (normalized === "DRAFT") {
    return {
      label: "Draft",
      bgcolor: "#E0E7FF",
      color: "#3730A3",
      icon: <AccessTimeIcon sx={{ fontSize: 14 }} />,
    };
  }
  if (normalized === "ARCHIVED") {
    return {
      label: "Archived",
      bgcolor: "#F1F5F9",
      color: "#475569",
      icon: <PauseCircleOutlineIcon sx={{ fontSize: 14 }} />,
    };
  }
  return {
    label: "Inactive",
    bgcolor: "#FEE2E2",
    color: "#B91C1C",
    icon: <PauseCircleOutlineIcon sx={{ fontSize: 14 }} />,
  };
}

const HEAD_CELL_SX = {
  fontWeight: 700,
  fontSize: "0.85rem",
  color: "#475569",
  whiteSpace: "nowrap",
  py: 1.4,
  px: 0.75,
  borderBottom: "1px solid #E2E8F0",
};

const BODY_CELL_SX = {
  py: 1.35,
  px: 0.8,
  verticalAlign: "middle",
  borderBottom: "1px solid #F1F5F9",
};

export default function CentralCatalogList() {
  const theme = useTheme();
  const navigate = useNavigate();

  // State
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);

  // Filter & Search states
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("ALL");
  const [categories, setCategories] = useState([]);
  const [stockStatus, setStockStatus] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [sortBy, setSortBy] = useState("NEWEST");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Adoption Details Modal
  const [selectedProductAdoptions, setSelectedProductAdoptions] = useState(null);
  const [isAdoptionsModalOpen, setIsAdoptionsModalOpen] = useState(false);
  const [bulkImportOpen, setBulkImportOpen] = useState(false);

  // Load KPI Stats
  const loadStats = useCallback(async () => {
    try {
      const res = await CentralCatalogService.getCatalogStats();
      if (res.status === 200) {
        setStats(res.data);
      }
    } catch (err) {
      setStats(null);
      showAlterToast({ icon: "error", title: "Could not load catalog statistics." });
    }
  }, []);

  // Fetch Catalog Products
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await CentralCatalogService.getCatalogProducts({
        page,
        limit: 8,
        search,
        category,
        stockStatus,
        status,
        sortBy,
      });

      if (res.status === 200) {
        setProducts(res.data.products);
        setTotalPages(res.data.totalPages);
        setTotalCount(res.data.total);
      }
    } catch (err) {
      console.error("Failed to fetch catalog products:", err);
      showAlterToast({ icon: "error", title: "Could not load catalog products." });
    } finally {
      setLoading(false);
    }
  }, [page, search, category, stockStatus, status, sortBy]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  useEffect(() => {
    let active = true;
    WholesaleCatalogService.getCatalogCategories()
      .then((items) => { if (active) setCategories(items); })
      .catch((error) => console.error("Could not load catalog categories:", error));
    return () => { active = false; };
  }, []);

  // Toggle Active/Draft Status
  const handleToggleStatus = async (product) => {
    const nextStatus = product.status === "ACTIVE" ? "DRAFT" : "ACTIVE";
    try {
      const res = await CentralCatalogService.setCatalogStatus(product.id, nextStatus);
      if (res.status === 200) {
        showAlterToast({
          icon: "success",
          title: `Product status updated to ${nextStatus}`,
        });
        fetchProducts();
        loadStats();
      }
    } catch (err) {
      console.error("Error toggling product status:", err);
      showAlterToast({ icon: "error", title: "Failed to update status." });
    }
  };

  // Delete/Archive Product
  const handleDeleteProduct = async (product) => {
    const confirmed = await confirmDialog({
      title: "Remove Catalog Product?",
      text: `Are you sure you want to remove "${product.title}"? Sub-vendors will no longer be able to browse or add this item.`,
      confirmButtonText: "Yes, Remove",
      cancelButtonText: "Keep",
    });

    if (confirmed.isConfirmed) {
      try {
        const res = await CentralCatalogService.deleteCatalogProduct(product.id);
        if (res.status === 200) {
          showAlterToast({ icon: "success", title: "Product removed from central catalog." });
          fetchProducts();
          loadStats();
        }
      } catch (err) {
        console.error("Error deleting product:", err);
        showAlterToast({ icon: "error", title: "Failed to delete product." });
      }
    }
  };

  // View Sub-Vendor Adoptions Modal
  const handleOpenAdoptions = (product) => {
    setPlacements(null);
    setPlacementError(false);
    setSelectedProductAdoptions(product);
    setIsAdoptionsModalOpen(true);
  };

  const [placements, setPlacements] = useState(null);
  const [placementError, setPlacementError] = useState(false);

  useEffect(() => {
    if (!isAdoptionsModalOpen || !selectedProductAdoptions) return;
    let current = true;
    CentralCatalogService.getProductAdoptions(selectedProductAdoptions.id)
      .then((shops) => {
        if (current) setPlacements(shops);
      })
      .catch(() => {
        if (current) setPlacementError(true);
      });
    return () => { current = false; };
  }, [isAdoptionsModalOpen, selectedProductAdoptions]);

  // Reset Filters
  const handleResetFilters = () => {
    setSearch("");
    setCategory("ALL");
    setStockStatus("ALL");
    setStatus("ALL");
    setSortBy("NEWEST");
    setPage(1);
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, bgcolor: "#F8FAFC", minHeight: "100vh" }}>
      {/* Top Header */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", md: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "stretch", md: "center" },
          gap: 2,
          mb: 3,
        }}
      >
        <Box sx={{ minWidth: 0, flex: 1 }}>
          <Typography variant="h5" fontWeight={700} color="#0F172A">
            Central Master Product Catalog
          </Typography>
          <Typography variant="body2" color="#64748B">
            Master inventory &amp; wholesale catalog. Sub-vendors browse, import, and sell these items.
          </Typography>
        </Box>

        <Stack
          direction="row"
          spacing={1}
          alignItems="center"
          justifyContent="flex-end"
          sx={{
            flexShrink: 0,
            flexWrap: { xs: "wrap", sm: "nowrap" },
          }}
        >
          <Button
            variant="outlined"
            size="small"
            startIcon={<ExportIcon />}
            sx={{
              borderColor: "#CBD5E1",
              color: "#334155",
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.84rem",
              px: 1.5,
              py: 0.85,
              whiteSpace: "nowrap",
              flexShrink: 0,
              "&:hover": { borderColor: "#94A3B8", bgcolor: "#F1F5F9" },
            }}
            onClick={() => showAlterToast({ icon: "info", title: "Catalog export started (CSV)" })}
          >
            Export Catalog
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<ImportCsvIcon />}
            sx={{
              borderColor: "#0284C7",
              color: "#0284C7",
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.84rem",
              px: 1.5,
              py: 0.85,
              whiteSpace: "nowrap",
              flexShrink: 0,
              "&:hover": { borderColor: "#0369A1", bgcolor: alpha("#0284C7", 0.06) },
            }}
            onClick={() => setBulkImportOpen(true)}
          >
            Bulk Upload (CSV)
          </Button>
          <Button
            variant="contained"
            size="small"
            startIcon={<AddIcon />}
            sx={{
              bgcolor: "#0284C7",
              color: "#FFFFFF",
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.84rem",
              px: 1.75,
              py: 0.85,
              whiteSpace: "nowrap",
              flexShrink: 0,
              boxShadow: "0 2px 8px rgba(2, 132, 199, 0.25)",
              "&:hover": { bgcolor: "#0369A1" },
            }}
            onClick={() => navigate("/central-catalog/products/create")}
          >
            Add Master Product
          </Button>
        </Stack>
      </Box>

      {/* KPI Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card
            elevation={0}
            sx={{
              p: 2.2,
              borderRadius: 2.5,
              border: "1px solid #E2E8F0",
              bgcolor: "#FFFFFF",
              boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="caption" fontWeight={600} color="#64748B" textTransform="uppercase">
                  Total Catalog Items
                </Typography>
                <Typography variant="h4" fontWeight={800} color="#0F172A" sx={{ mt: 0.5 }}>
                  {stats?.totalProducts ?? "—"}
                </Typography>
              </Box>
              <Box
                sx={{
                  p: 1.2,
                  borderRadius: 2,
                  bgcolor: alpha("#0284C7", 0.1),
                  color: "#0284C7",
                }}
              >
                <InventoryIcon fontSize="medium" />
              </Box>
            </Stack>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            elevation={0}
            sx={{
              p: 2.2,
              borderRadius: 2.5,
              border: "1px solid #E2E8F0",
              bgcolor: "#FFFFFF",
              boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="caption" fontWeight={600} color="#64748B" textTransform="uppercase">
                  Active in Sub-Vendor Catalog
                </Typography>
                <Typography variant="h4" fontWeight={800} color="#059669" sx={{ mt: 0.5 }}>
                  {stats?.activeProducts ?? "—"}
                </Typography>
              </Box>
              <Box
                sx={{
                  p: 1.2,
                  borderRadius: 2,
                  bgcolor: alpha("#059669", 0.1),
                  color: "#059669",
                }}
              >
                <ActiveIcon fontSize="medium" />
              </Box>
            </Stack>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            elevation={0}
            sx={{
              p: 2.2,
              borderRadius: 2.5,
              border: "1px solid #E2E8F0",
              bgcolor: "#FFFFFF",
              boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="caption" fontWeight={600} color="#64748B" textTransform="uppercase">
                  Sub-Vendor Store Placements
                </Typography>
                <Typography variant="h4" fontWeight={800} color="#6366F1" sx={{ mt: 0.5 }}>
                  {stats?.totalStoreAdoptions ?? "—"}
                </Typography>
              </Box>
              <Box
                sx={{
                  p: 1.2,
                  borderRadius: 2,
                  bgcolor: alpha("#6366F1", 0.1),
                  color: "#6366F1",
                }}
              >
                <StorefrontIcon fontSize="medium" />
              </Box>
            </Stack>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card
            elevation={0}
            sx={{
              p: 2.2,
              borderRadius: 2.5,
              border: "1px solid #E2E8F0",
              bgcolor: "#FFFFFF",
              boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
            }}
          >
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Box>
                <Typography variant="caption" fontWeight={600} color="#64748B" textTransform="uppercase">
                  Low / Out of Stock
                </Typography>
                <Typography variant="h4" fontWeight={800} color="#D97706" sx={{ mt: 0.5 }}>
                  {stats?.lowOrOutOfStock ?? "—"}
                </Typography>
              </Box>
              <Box
                sx={{
                  p: 1.2,
                  borderRadius: 2,
                  bgcolor: alpha("#D97706", 0.1),
                  color: "#D97706",
                }}
              >
                <WarningIcon fontSize="medium" />
              </Box>
            </Stack>
          </Card>
        </Grid>
      </Grid>

      {/* Filter and Search Bar */}
      <Card
        elevation={0}
        sx={{
          p: 2.5,
          mb: 3,
          borderRadius: 2.5,
          border: "1px solid #E2E8F0",
          bgcolor: "#FFFFFF",
        }}
      >
        <Grid container spacing={2} alignItems="center">
          {/* Search */}
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by title, SKU, barcode, tags..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "#94A3B8", fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
              sx={{ bgcolor: "#F8FAFC" }}
            />
          </Grid>

          {/* Category Filter */}
          <Grid item xs={6} sm={4} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel id="category-filter-label">Category</InputLabel>
              <Select
                labelId="category-filter-label"
                label="Category"
                value={category}
                onChange={(e) => {
                  setCategory(e.target.value);
                  setPage(1);
                }}
              >
                <MenuItem value="ALL">All Categories</MenuItem>
                {categories.map(({ id, name }) => (
                  <MenuItem key={id} value={id}>
                    {name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          {/* Stock Status */}
          <Grid item xs={6} sm={4} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel id="stock-status-label">Central Stock</InputLabel>
              <Select
                labelId="stock-status-label"
                label="Central Stock"
                value={stockStatus}
                onChange={(e) => {
                  setStockStatus(e.target.value);
                  setPage(1);
                }}
              >
                <MenuItem value="ALL">All Stock Levels</MenuItem>
                <MenuItem value="IN_STOCK">In Stock (&gt; Threshold)</MenuItem>
                <MenuItem value="LOW_STOCK">Low Stock</MenuItem>
                <MenuItem value="OUT_OF_STOCK">Out of Stock</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Visibility Status */}
          <Grid item xs={6} sm={4} md={2}>
            <FormControl fullWidth size="small">
              <InputLabel id="visibility-label">Catalog Status</InputLabel>
              <Select
                labelId="visibility-label"
                label="Catalog Status"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
              >
                <MenuItem value="ALL">All Status</MenuItem>
                <MenuItem value="ACTIVE">Active (Published)</MenuItem>
                <MenuItem value="DRAFT">Draft</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Sort By */}
          <Grid item xs={6} sm={4} md={1.5}>
            <FormControl fullWidth size="small">
              <InputLabel id="sort-by-label">Sort</InputLabel>
              <Select
                labelId="sort-by-label"
                label="Sort"
                value={sortBy}
                onChange={(e) => {
                  setSortBy(e.target.value);
                  setPage(1);
                }}
              >
                <MenuItem value="NEWEST">Newest</MenuItem>
                <MenuItem value="PRICE_ASC">Price: Low</MenuItem>
                <MenuItem value="PRICE_DESC">Price: High</MenuItem>
                <MenuItem value="STOCK_DESC">Highest Stock</MenuItem>
                <MenuItem value="MOST_ADOPTED">Most Popular</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          {/* Clear Button */}
          <Grid item xs={12} sm={4} md={0.5}>
            <Tooltip title="Reset Filters">
              <IconButton onClick={handleResetFilters} sx={{ border: "1px solid #E2E8F0" }}>
                <ClearIcon fontSize="small" sx={{ color: "#64748B" }} />
              </IconButton>
            </Tooltip>
          </Grid>
        </Grid>
      </Card>

      {/* Main Table */}
      <Card
        elevation={0}
        sx={{
          borderRadius: 2.5,
          border: "1px solid #E2E8F0",
          bgcolor: "#FFFFFF",
          overflow: "hidden",
        }}
      >
        <TableContainer sx={{ overflowX: { xs: "auto", md: "hidden" } }}>
          <Table
            sx={{
              width: "100%",
              tableLayout: "fixed",
              minWidth: { xs: 840, md: "100%" },
            }}
          >
            <TableHead sx={{ bgcolor: "#F8FAFC" }}>
              <TableRow>
                <TableCell align="left" sx={{ ...HEAD_CELL_SX, pl: 2, width: "19.5%" }}>
                  Product
                </TableCell>
                <TableCell align="left" sx={{ ...HEAD_CELL_SX, width: "9%" }}>
                  SKU
                </TableCell>
                <TableCell align="left" sx={{ ...HEAD_CELL_SX, width: "9.5%" }}>
                  Category
                </TableCell>
                <TableCell align="center" sx={{ ...HEAD_CELL_SX, width: "5.5%" }}>
                  Stock
                </TableCell>
                <TableCell align="right" sx={{ ...HEAD_CELL_SX, width: "11.5%" }}>
                  <Stack direction="row" spacing={0.4} alignItems="center" justifyContent="flex-end">
                    <span>Wholesale</span>
                    <Tooltip title="Wholesale cost price for sub-vendors">
                      <InfoOutlinedIcon sx={{ fontSize: 13, color: "#94A3B8", cursor: "help" }} />
                    </Tooltip>
                  </Stack>
                </TableCell>
                <TableCell align="right" sx={{ ...HEAD_CELL_SX, width: "11.5%" }}>
                  <Stack direction="row" spacing={0.4} alignItems="center" justifyContent="flex-end">
                    <span>Retail Price</span>
                    <Tooltip title="Suggested / Recommended Retail Price (MSRP)">
                      <InfoOutlinedIcon sx={{ fontSize: 13, color: "#94A3B8", cursor: "help" }} />
                    </Tooltip>
                  </Stack>
                </TableCell>
                <TableCell align="right" sx={{ ...HEAD_CELL_SX, width: "9.5%" }}>
                  <Stack direction="row" spacing={0.4} alignItems="center" justifyContent="flex-end">
                    <span>Margin</span>
                    <Tooltip title="Estimated profit margin (Retail Price − Wholesale)">
                      <InfoOutlinedIcon sx={{ fontSize: 13, color: "#94A3B8", cursor: "help" }} />
                    </Tooltip>
                  </Stack>
                </TableCell>
                <TableCell align="center" sx={{ ...HEAD_CELL_SX, width: "6%" }}>
                  <Tooltip title="Sub-vendor shops using this product">
                    <span>Shops</span>
                  </Tooltip>
                </TableCell>
                <TableCell align="center" sx={{ ...HEAD_CELL_SX, width: "9.5%" }}>
                  Status
                </TableCell>
                <TableCell align="center" sx={{ ...HEAD_CELL_SX, pr: 2, width: "8.5%" }}>
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={10} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={36} sx={{ color: "#0284C7" }} />
                    <Typography variant="body2" color="#64748B" sx={{ mt: 1.5 }}>
                      Loading Central Master Catalog...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={10} align="center" sx={{ py: 6 }}>
                    <InventoryIcon sx={{ fontSize: 48, color: "#CBD5E1", mb: 1 }} />
                    <Typography variant="subtitle1" fontWeight={600} color="#475569">
                      No products found
                    </Typography>
                    <Typography variant="body2" color="#94A3B8">
                      Try adjusting your search criteria or add a new master product to the catalog.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                products.map((item) => {
                  const wholesale = Number(item.wholesalePrice) || 0;
                  const msrp = Number(item.suggestedRetailPrice) || 0;
                  const profit = msrp - wholesale;
                  const marginPct = msrp > 0 ? ((profit / msrp) * 100).toFixed(1) : "0.0";
                  const stock = Number(item.centralStockQty ?? 0);
                  const threshold = item.lowStockThreshold || 20;
                  const shopCount = item.shopCount ?? item.subVendorAdoptions?.length ?? 0;
                  const { imageCount, videoCount } = getMediaCounts(item);
                  const statusConfig = getStatusConfig(item.status);
                  const skuText = item.sku || `AZ-CAT-${item.id}`;
                  const categoryText = item.category ||
                    categories.find(({ id }) => id === item.categoryId)?.name || "General";

                  return (
                    <TableRow
                      key={item.id}
                      hover
                      sx={{
                        "&:last-child td, &:last-child th": { border: 0 },
                        transition: "background-color 0.2s",
                      }}
                    >
                      {/* Product Column */}
                      <TableCell align="left" sx={{ ...BODY_CELL_SX, pl: 2, overflow: "hidden" }}>
                        <Stack direction="row" spacing={1.25} alignItems="center">
                          <Box
                            component="img"
                            src={item.primaryImage || "/no-image.png"}
                            alt={item.title}
                            sx={{
                              width: 44,
                              height: 44,
                              flexShrink: 0,
                              borderRadius: 1.5,
                              objectFit: "cover",
                              border: "1px solid #E2E8F0",
                              bgcolor: "#F8FAFC",
                            }}
                          />
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Tooltip title={item.title || ""}>
                              <Typography
                                variant="subtitle2"
                                fontWeight={600}
                                color="#0F172A"
                                noWrap
                                sx={{ fontSize: "0.8125rem", lineHeight: 1.35 }}
                              >
                                {item.title}
                              </Typography>
                            </Tooltip>
                            <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.35 }}>
                              <Stack direction="row" spacing={0.35} alignItems="center">
                                <ImageOutlinedIcon sx={{ fontSize: 13.5, color: "#64748B", flexShrink: 0 }} />
                                <Typography
                                  variant="caption"
                                  sx={{
                                    color: "#64748B",
                                    fontWeight: 500,
                                    fontSize: "0.7rem",
                                    whiteSpace: "nowrap",
                                    lineHeight: 1,
                                  }}
                                >
                                  {imageCount === 1 ? "1 Image" : `${imageCount} Images`}
                                </Typography>
                              </Stack>
                              <Stack direction="row" spacing={0.35} alignItems="center">
                                <VideoOutlinedIcon sx={{ fontSize: 13.5, color: "#64748B", flexShrink: 0 }} />
                                <Typography
                                  variant="caption"
                                  sx={{
                                    color: "#64748B",
                                    fontWeight: 500,
                                    fontSize: "0.7rem",
                                    whiteSpace: "nowrap",
                                    lineHeight: 1,
                                  }}
                                >
                                  {videoCount === 1 ? "1 Video" : `${videoCount} Videos`}
                                </Typography>
                              </Stack>
                            </Stack>
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* SKU */}
                      <TableCell align="left" sx={{ ...BODY_CELL_SX, overflow: "hidden" }}>
                        <Tooltip title={skuText}>
                          <Typography
                            variant="body2"
                            noWrap
                            sx={{
                              maxWidth: 96,
                              display: "block",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              fontWeight: 500,
                              color: "#475569",
                              fontSize: "0.78rem",
                            }}
                          >
                            {skuText}
                          </Typography>
                        </Tooltip>
                      </TableCell>

                      {/* Category */}
                      <TableCell align="left" sx={{ ...BODY_CELL_SX, overflow: "hidden" }}>
                        <Tooltip title={categoryText}>
                          <Chip
                            label={categoryText}
                            size="small"
                            sx={{
                              maxWidth: "100%",
                              height: 22,
                              fontWeight: 500,
                              fontSize: "0.72rem",
                              borderRadius: 1.5,
                              bgcolor: "#EFF6FF",
                              color: "#1D4ED8",
                              border: "1px solid #DBEAFE",
                              "& .MuiChip-label": {
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                px: 1,
                              },
                            }}
                          />
                        </Tooltip>
                      </TableCell>

                      {/* Stock */}
                      <TableCell align="center" sx={{ ...BODY_CELL_SX, whiteSpace: "nowrap" }}>
                        <Tooltip
                          title={
                            stock <= 0
                              ? "Out of Stock"
                              : stock <= threshold
                              ? `Low Stock (threshold: ${threshold})`
                              : `In Stock (${stock} units)`
                          }
                        >
                          <Typography
                            variant="body2"
                            fontWeight={700}
                            sx={{
                              fontSize: "0.8rem",
                              color:
                                stock <= 0
                                  ? "#DC2626"
                                  : stock <= threshold
                                  ? "#D97706"
                                  : "#059669",
                              fontVariantNumeric: "tabular-nums",
                            }}
                          >
                            {stock}
                          </Typography>
                        </Tooltip>
                      </TableCell>

                      {/* Wholesale Price */}
                      <TableCell align="right" sx={{ ...BODY_CELL_SX, overflow: "hidden" }}>
                        <Tooltip title={formatLKR(wholesale)}>
                          <Typography
                            variant="body2"
                            noWrap
                            fontWeight={600}
                            color="#0F172A"
                            sx={{ fontSize: "0.78rem", fontVariantNumeric: "tabular-nums" }}
                          >
                            {formatLKR(wholesale)}
                          </Typography>
                        </Tooltip>
                      </TableCell>

                      {/* Retail Price (MSRP) */}
                      <TableCell align="right" sx={{ ...BODY_CELL_SX, overflow: "hidden" }}>
                        <Tooltip title={formatLKR(msrp)}>
                          <Typography
                            variant="body2"
                            noWrap
                            fontWeight={600}
                            color="#334155"
                            sx={{ fontSize: "0.78rem", fontVariantNumeric: "tabular-nums" }}
                          >
                            {formatLKR(msrp)}
                          </Typography>
                        </Tooltip>
                      </TableCell>

                      {/* Profit Margin */}
                      <TableCell align="right" sx={{ ...BODY_CELL_SX, overflow: "hidden" }}>
                        <Tooltip title={`Profit per unit: +${formatLKR(profit)}`}>
                          <Box sx={{ display: "inline-flex", flexDirection: "column", alignItems: "flex-end", maxWidth: "100%" }}>
                            <Chip
                              icon={<TrendingUpIcon style={{ fontSize: 12 }} />}
                              label={`${marginPct}%`}
                              size="small"
                              sx={{
                                height: 20,
                                fontWeight: 700,
                                fontSize: "0.7rem",
                                bgcolor:
                                  Number(marginPct) >= 35
                                    ? alpha("#059669", 0.1)
                                    : alpha("#0284C7", 0.1),
                                color: Number(marginPct) >= 35 ? "#059669" : "#0284C7",
                                "& .MuiChip-icon": {
                                  color: Number(marginPct) >= 35 ? "#059669" : "#0284C7",
                                },
                              }}
                            />
                            <Typography
                              variant="caption"
                              noWrap
                              color="#64748B"
                              sx={{
                                maxWidth: "100%",
                                fontSize: "0.68rem",
                                mt: 0.2,
                                fontVariantNumeric: "tabular-nums",
                              }}
                            >
                              +{formatLKR(profit)}
                            </Typography>
                          </Box>
                        </Tooltip>
                      </TableCell>

                      {/* Sub-Vendor Adoptions */}
                      <TableCell align="center" sx={{ ...BODY_CELL_SX, whiteSpace: "nowrap" }}>
                        <Tooltip title={`${shopCount} ${shopCount === 1 ? "shop" : "shops"} using this product — click to view`}>
                          <Chip
                            clickable
                            icon={<StorefrontIcon style={{ fontSize: 13 }} />}
                            label={shopCount}
                            size="small"
                            onClick={() => handleOpenAdoptions(item)}
                            sx={{
                              height: 22,
                              fontWeight: 600,
                              fontSize: "0.72rem",
                              bgcolor:
                                shopCount > 0 ? alpha("#6366F1", 0.1) : "#F1F5F9",
                              color: shopCount > 0 ? "#4F46E5" : "#64748B",
                              "&:hover": {
                                bgcolor: alpha("#6366F1", 0.18),
                              },
                            }}
                          />
                        </Tooltip>
                      </TableCell>

                      {/* Status (click to toggle) */}
                      <TableCell align="center" sx={{ ...BODY_CELL_SX, whiteSpace: "nowrap" }}>
                        <Tooltip
                          title={
                            item.status === "ACTIVE"
                              ? "Published — click to set Draft / Inactive"
                              : `${statusConfig.label} — click to Publish`
                          }
                        >
                          <Chip
                            clickable
                            icon={statusConfig.icon}
                            label={statusConfig.label}
                            size="small"
                            onClick={() => handleToggleStatus(item)}
                            sx={{
                              maxWidth: "100%",
                              height: 22,
                              fontWeight: 600,
                              fontSize: "0.72rem",
                              bgcolor: statusConfig.bgcolor,
                              color: statusConfig.color,
                              "& .MuiChip-icon": { color: statusConfig.color, ml: 0.6 },
                              "& .MuiChip-label": { px: 0.8 },
                              "&:hover": { filter: "brightness(0.95)" },
                            }}
                          />
                        </Tooltip>
                      </TableCell>

                      {/* Actions */}
                      <TableCell align="center" sx={{ ...BODY_CELL_SX, pr: 2, whiteSpace: "nowrap" }}>
                        <Stack direction="row" spacing={0} justifyContent="center" alignItems="center">
                          <Tooltip title="View Details & Adoption Analytics">
                            <IconButton
                              size="small"
                              onClick={() => navigate(`/central-catalog/products/${item.id}/details`)}
                              sx={{
                                p: 0.4,
                                color: "#64748B",
                                "&:hover": { color: "#0284C7", bgcolor: alpha("#0284C7", 0.08) },
                              }}
                            >
                              <ViewIcon sx={{ fontSize: 17 }} />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Edit Master Product">
                            <IconButton
                              size="small"
                              onClick={() => navigate(`/central-catalog/products/edit/${item.id}`)}
                              sx={{
                                p: 0.4,
                                color: "#64748B",
                                "&:hover": { color: "#0284C7", bgcolor: alpha("#0284C7", 0.08) },
                              }}
                            >
                              <EditIcon sx={{ fontSize: 17 }} />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Delete / Remove Product">
                            <IconButton
                              size="small"
                              onClick={() => handleDeleteProduct(item)}
                              sx={{
                                p: 0.4,
                                color: "#64748B",
                                "&:hover": { color: "#DC2626", bgcolor: alpha("#DC2626", 0.08) },
                              }}
                            >
                              <DeleteIcon sx={{ fontSize: 17 }} />
                            </IconButton>
                          </Tooltip>
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Pagination Footer */}
        <Box
          sx={{
            p: 2,
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            alignItems: "center",
            gap: 1.5,
            borderTop: "1px solid #E2E8F0",
          }}
        >
          <Typography variant="body2" color="#64748B">
            Showing {products.length} of {totalCount} master catalog products
          </Typography>

          <Pagination
            count={totalPages}
            page={page}
            onChange={(_, val) => setPage(val)}
            color="primary"
            shape="rounded"
            size="small"
          />
        </Box>
      </Card>

      {/* Sub-Vendor Adoptions Modal (BR-06 Insight) */}
      <Dialog
        open={isAdoptionsModalOpen}
        onClose={() => setIsAdoptionsModalOpen(false)}
        maxWidth="md"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: "#0F172A", pb: 1 }}>
          Sub-Vendor Shop Placements
        </DialogTitle>
        <DialogContent dividers>
          <Typography variant="body2" color="#64748B" sx={{ mb: 2 }}>
            Product Name : <strong>{selectedProductAdoptions?.title}</strong>
          </Typography>

          {placementError ? (
            <Typography role="alert">Could not load the shops for this product.</Typography>
          ) : placements === null ? (
            <CircularProgress aria-label="Loading shops" size={24} />
          ) : placements.length > 0 ? (
            <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #E2E8F0" }}>
              <Table size="small">
                <TableHead sx={{ bgcolor: "#F8FAFC" }}>
                  <TableRow>
                    <TableCell align="left" sx={{ ...HEAD_CELL_SX }}>Shop</TableCell>
                    <TableCell align="left" sx={{ ...HEAD_CELL_SX }}>Shop Title</TableCell>
                    <TableCell align="right" sx={{ ...HEAD_CELL_SX }}>Wholesale</TableCell>
                    <TableCell align="right" sx={{ ...HEAD_CELL_SX }}>Selling Price</TableCell>
                    <TableCell align="right" sx={{ ...HEAD_CELL_SX }}>Profit</TableCell>
                    <TableCell align="right" sx={{ ...HEAD_CELL_SX }}>Added</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {placements.map((adv) => {
                    const wholesale = selectedProductAdoptions.wholesalePrice || 0;
                    const selling = adv.subVendorSellingPrice || 0;
                    const profit = selling - wholesale;
                    return (
                      <TableRow key={adv.shopId}>
                        <TableCell align="left" sx={{ fontWeight: 600, color: "#0F172A" }}>
                          {adv.shopName}
                          <Typography variant="caption" color="#64748B" display="block">
                            {adv.published ? "Published" : "Unpublished"}
                          </Typography>
                        </TableCell>
                        <TableCell align="left" sx={{ color: "#334155" }}>{adv.subVendorCustomTitle}</TableCell>
                        <TableCell align="right" sx={{ whiteSpace: "nowrap" }}>{formatLKR(wholesale)}</TableCell>
                        <TableCell align="right" sx={{ fontWeight: 600, color: "#059669", whiteSpace: "nowrap" }}>
                          {formatLKR(selling)}
                        </TableCell>
                        <TableCell align="right" sx={{ fontWeight: 700, color: "#0284C7", whiteSpace: "nowrap" }}>
                          +{formatLKR(profit)}
                        </TableCell>
                        <TableCell align="right" sx={{ color: "#64748B", fontSize: "0.8rem", whiteSpace: "nowrap" }}>
                          {new Date(adv.addedAt).toLocaleDateString()}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </TableContainer>
          ) : (
            <Box sx={{ p: 4, textAlign: "center" }}>
              <StorefrontIcon sx={{ fontSize: 40, color: "#CBD5E1", mb: 1 }} />
              <Typography variant="body1" fontWeight={600} color="#475569">
                No shops have added this product yet
              </Typography>
              <Typography variant="body2" color="#94A3B8">
                When sub-vendors add this item to their shops, their shop details and custom selling prices will appear here.
              </Typography>
            </Box>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button
            onClick={() => setIsAdoptionsModalOpen(false)}
            variant="contained"
            sx={{ textTransform: "none", bgcolor: "#0284C7" }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>

      {/* Bulk CSV Import Modal */}
      <BulkCatalogImportModal
        open={bulkImportOpen}
        onClose={() => setBulkImportOpen(false)}
        onImported={() => {
          fetchProducts();
          loadStats();
        }}
      />
    </Box>
  );
}
