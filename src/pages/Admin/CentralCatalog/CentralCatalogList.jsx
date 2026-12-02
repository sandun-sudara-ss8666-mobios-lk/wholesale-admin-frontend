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
  Switch,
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
  Refresh as RefreshIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  Inventory2 as InventoryIcon,
  Storefront as StorefrontIcon,
  CheckCircle as ActiveIcon,
  WarningAmber as WarningIcon,
  FilterList as FilterIcon,
  Clear as ClearIcon,
  TrendingUp as TrendingUpIcon,
  FileDownload as ExportIcon,
} from "@mui/icons-material";
import CentralCatalogService from "../../../service/CentralCatalogService";
import { showAlterToast, confirmDialog } from "../../../utils/swalHelper";

function formatLKR(amount) {
  const num = Number(amount) || 0;
  return `LKR ${num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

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
  const [brand, setBrand] = useState("ALL");
  const [stockStatus, setStockStatus] = useState("ALL");
  const [status, setStatus] = useState("ALL");
  const [sortBy, setSortBy] = useState("NEWEST");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Adoption Details Modal
  const [selectedProductAdoptions, setSelectedProductAdoptions] = useState(null);
  const [isAdoptionsModalOpen, setIsAdoptionsModalOpen] = useState(false);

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
        brand,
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
  }, [page, search, category, brand, stockStatus, status, sortBy]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  useEffect(() => {
    loadStats();
  }, [loadStats]);

  // Toggle Active/Draft Status
  const handleToggleStatus = async (product) => {
    try {
      const res = await CentralCatalogService.toggleProductStatus(product.id);
      if (res.status === 200) {
        showAlterToast({
          icon: "success",
          title: `Product status updated to ${res.data.status}`,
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
    setBrand("ALL");
    setStockStatus("ALL");
    setStatus("ALL");
    setSortBy("NEWEST");
    setPage(1);
  };

  const categories = CentralCatalogService.getCategories();
  const brands = CentralCatalogService.getBrands();

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, bgcolor: "#F8FAFC", minHeight: "100vh" }}>
      {/* Top Header */}
      <Box
        sx={{
          display: "flex",
          flexDirection: { xs: "column", sm: "row" },
          justifyContent: "space-between",
          alignItems: { xs: "flex-start", sm: "center" },
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h5" fontWeight={700} color="#0F172A">
            Central Master Product Catalog
          </Typography>
          <Typography variant="body2" color="#64748B">
            Master inventory & wholesale catalog. Sub-vendors browse, import, and sell these items.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1.5}>
          <Button
            variant="outlined"
            startIcon={<ExportIcon />}
            sx={{
              borderColor: "#CBD5E1",
              color: "#334155",
              textTransform: "none",
              fontWeight: 600,
              "&:hover": { borderColor: "#94A3B8", bgcolor: "#F1F5F9" },
            }}
            onClick={() => showAlterToast({ icon: "info", title: "Catalog export started (CSV)" })}
          >
            Export Catalog
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            sx={{
              bgcolor: "#0284C7",
              color: "#FFFFFF",
              textTransform: "none",
              fontWeight: 600,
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
                {categories.map((c) => (
                  <MenuItem key={c} value={c}>
                    {c}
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
                <MenuItem value="ARCHIVED">Archived</MenuItem>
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
        <TableContainer>
          <Table sx={{ minWidth: 950 }}>
            <TableHead sx={{ bgcolor: "#F8FAFC" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, color: "#475569", py: 1.8 }}>Master Product</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Wholesale Cost</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Suggested Retail (MSRP)</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Profit Margin</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Central Stock</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Shops using this product</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Catalog Live</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700, color: "#475569" }}>
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={36} sx={{ color: "#0284C7" }} />
                    <Typography variant="body2" color="#64748B" sx={{ mt: 1.5 }}>
                      Loading Central Master Catalog...
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={9} align="center" sx={{ py: 6 }}>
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
                  const marginPct = msrp > 0 ? ((profit / msrp) * 100).toFixed(1) : 0;
                  const stock = item.centralStockQty;
                  const threshold = item.lowStockThreshold || 20;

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
                      <TableCell>
                        <Stack direction="row" spacing={1.8} alignItems="center">
                          <Box
                            component="img"
                            src={item.primaryImage || "https://placehold.co/80x80?text=No+Image"}
                            alt={item.title}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = "https://placehold.co/80x80?text=No+Image";
                            }}
                            sx={{
                              width: 52,
                              height: 52,
                              borderRadius: 2,
                              objectFit: "cover",
                              border: "1px solid #E2E8F0",
                              bgcolor: "#F1F5F9",
                            }}
                          />
                          <Box sx={{ maxWidth: 260 }}>
                            <Typography
                              variant="subtitle2"
                              fontWeight={600}
                              color="#0F172A"
                              noWrap
                              title={item.title}
                            >
                              {item.title}
                            </Typography>
                            <Typography variant="caption" color="#64748B">
                              {item.category} • {item.brand}
                            </Typography>
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* Wholesale Cost */}
                      <TableCell>
                        <Typography variant="body2" fontWeight={700} color="#0284C7">
                          {formatLKR(wholesale)}
                        </Typography>
                        <Typography variant="caption" color="#64748B">
                          Wholesale Cost
                        </Typography>
                      </TableCell>

                      {/* Suggested Retail (MSRP) */}
                      <TableCell>
                        <Typography variant="body2" fontWeight={600} color="#334155">
                          {formatLKR(msrp)}
                        </Typography>
                        <Typography variant="caption" color="#94A3B8">
                          Suggested Retail
                        </Typography>
                      </TableCell>

                      {/* Profit Margin */}
                      <TableCell>
                        <Chip
                          icon={<TrendingUpIcon style={{ fontSize: 14 }} />}
                          label={`${marginPct}% (+${formatLKR(profit)})`}
                          size="small"
                          sx={{
                            fontWeight: 700,
                            fontSize: "0.75rem",
                            bgcolor: marginPct >= 35 ? alpha("#059669", 0.12) : alpha("#0284C7", 0.12),
                            color: marginPct >= 35 ? "#059669" : "#0284C7",
                            border: `1px solid ${marginPct >= 35 ? alpha("#059669", 0.3) : alpha("#0284C7", 0.3)}`,
                          }}
                        />
                      </TableCell>

                      {/* Central Stock */}
                      <TableCell>
                        <Chip
                          label={
                            stock <= 0
                              ? "Out of Stock"
                              : stock <= threshold
                              ? `Low: ${stock} units`
                              : `${stock} in stock`
                          }
                          size="small"
                          sx={{
                            fontWeight: 600,
                            bgcolor:
                              stock <= 0
                                ? alpha("#EF4444", 0.12)
                                : stock <= threshold
                                ? alpha("#F59E0B", 0.12)
                                : alpha("#10B981", 0.12),
                            color:
                              stock <= 0
                                ? "#B91C1C"
                                : stock <= threshold
                                ? "#B45309"
                                : "#047857",
                          }}
                        />
                      </TableCell>

                      {/* Sub-Vendor Adoptions */}
                      <TableCell>
                        <Tooltip title="View shops that have added this product">
                          <Chip
                            clickable
                            icon={<StorefrontIcon style={{ fontSize: 14 }} />}
                            label={`${item.shopCount ?? 0} ${item.shopCount === 1 ? "shop" : "shops"}`}
                            size="small"
                            onClick={() => handleOpenAdoptions(item)}
                            sx={{
                              fontWeight: 600,
                              bgcolor:
                                (item.shopCount ?? 0) > 0
                                  ? alpha("#6366F1", 0.12)
                                  : "#F1F5F9",
                              color:
                                (item.shopCount ?? 0) > 0
                                  ? "#4F46E5"
                                  : "#64748B",
                              "&:hover": {
                                bgcolor: alpha("#6366F1", 0.2),
                              },
                            }}
                          />
                        </Tooltip>
                      </TableCell>

                      {/* Active Status Toggle */}
                      <TableCell>
                        <Switch
                          size="small"
                          checked={item.status === "ACTIVE"}
                          onChange={() => handleToggleStatus(item)}
                          color="primary"
                        />
                      </TableCell>

                      {/* Actions */}
                      <TableCell align="center">
                        <Stack direction="row" spacing={0.5} justifyContent="center">
                          <Tooltip title="View Details & Adoption Analytics">
                            <IconButton
                              size="small"
                              onClick={() => navigate(`/central-catalog/products/${item.id}/details`)}
                              sx={{ color: "#64748B", "&:hover": { color: "#0284C7" } }}
                            >
                              <ViewIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Edit Master Product">
                            <IconButton
                              size="small"
                              onClick={() => navigate(`/central-catalog/products/edit/${item.id}`)}
                              sx={{ color: "#64748B", "&:hover": { color: "#0284C7" } }}
                            >
                              <EditIcon fontSize="small" />
                            </IconButton>
                          </Tooltip>

                          <Tooltip title="Delete / Remove Product">
                            <IconButton
                              size="small"
                              onClick={() => handleDeleteProduct(item)}
                              sx={{ color: "#64748B", "&:hover": { color: "#DC2626" } }}
                            >
                              <DeleteIcon fontSize="small" />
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
                    <TableCell sx={{ fontWeight: 600 }}>Shop Name</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Custom Product Title in Shop</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Wholesale Cost</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Shop Selling Price</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Shop Profit</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Date added</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {placements.map((adv) => {
                    const wholesale = selectedProductAdoptions.wholesalePrice || 0;
                    const selling = adv.subVendorSellingPrice || 0;
                    const profit = selling - wholesale;
                    return (
                      <TableRow key={adv.shopId}>
                        <TableCell sx={{ fontWeight: 600, color: "#0F172A" }}>
                          {adv.shopName}
                          <Typography variant="caption" display="block">{adv.published ? "Published" : "Unpublished"}</Typography>
                        </TableCell>
                        <TableCell sx={{ color: "#334155" }}>{adv.subVendorCustomTitle}</TableCell>
                        <TableCell>{formatLKR(wholesale)}</TableCell>
                        <TableCell sx={{ fontWeight: 600, color: "#059669" }}>
                          {formatLKR(selling)}
                        </TableCell>
                        <TableCell sx={{ fontWeight: 700, color: "#0284C7" }}>
                          +{formatLKR(profit)}
                        </TableCell>
                        <TableCell sx={{ color: "#64748B", fontSize: "0.8rem" }}>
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
    </Box>
  );
}
