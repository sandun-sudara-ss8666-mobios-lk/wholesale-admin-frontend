import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  Grid,
  Stack,
  Typography,
  alpha,
} from "@mui/material";
import {
  Add as AddIcon,
  Inventory2 as InventoryIcon,
  CheckCircle as ActiveIcon,
  WarningAmber as WarningIcon,
  FileUpload as ImportCsvIcon,
} from "@mui/icons-material";
import CentralCatalogService from "../../../service/CentralCatalogService";
import WholesaleCatalogService from "../../../service/WholesaleCatalogService";
import BulkCatalogImportModal from "../../../components/Admin/CentralCatalog/BulkCatalogImportModal";
import CatalogFilterCard from "../../../components/Admin/CentralCatalog/CatalogFilterCard";
import CatalogProductEditDrawer from "../../../components/Admin/CentralCatalog/CatalogProductEditDrawer";
import CatalogProductTable from "../../../components/Admin/CentralCatalog/CatalogProductTable";
import CatalogProductViewDrawer from "../../../components/Admin/CentralCatalog/CatalogProductViewDrawer";
import { showAlterToast, confirmDialog } from "../../../utils/swalHelper";

const DEFAULT_CATALOG_FILTERS = {
  category: "ALL",
  stockStatus: "ALL",
  status: "ALL",
  sortBy: "NEWEST",
};

export default function CentralCatalogList() {
  const navigate = useNavigate();

  // Data state
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);

  // Filter, Search & Pagination states
  const [search, setSearch] = useState("");
  const [appliedFilters, setAppliedFilters] = useState(DEFAULT_CATALOG_FILTERS);
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modals & Drawers
  const [bulkImportOpen, setBulkImportOpen] = useState(false);
  const [viewProduct, setViewProduct] = useState(null);
  const [editProduct, setEditProduct] = useState(null);

  // Load KPI Stats
  const loadStats = useCallback(async () => {
    try {
      const res = await CentralCatalogService.getCatalogStats();
      if (res.status === 200) {
        setStats(res.data);
      }
    } catch {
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
        limit,
        search,
        category: appliedFilters.category,
        stockStatus: appliedFilters.stockStatus,
        status: appliedFilters.status,
        sortBy: appliedFilters.sortBy,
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
  }, [page, limit, search, appliedFilters]);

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

  const handleApplyFilters = (nextFilters) => {
    setPage(1);
    setAppliedFilters(nextFilters);
  };

  const handleResetFilters = () => {
    setPage(1);
    setSearch("");
    setAppliedFilters(DEFAULT_CATALOG_FILTERS);
  };

  return (
    <Box
      sx={{
        p: { xs: 2, sm: 3 },
        bgcolor: "#F8FAFC",
        minHeight: "calc(100vh - 64px)",
      }}
    >
      <Stack spacing={2.5} useFlexGap>
        {/* Top Header */}
        <Box
          sx={{
            display: "flex",
            flexDirection: { xs: "column", md: "row" },
            justifyContent: "space-between",
            alignItems: { xs: "stretch", md: "center" },
            gap: 2,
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
            justifyContent={{ xs: "flex-start", md: "flex-end" }}
            useFlexGap
            sx={{
              flexShrink: 0,
              flexWrap: { xs: "wrap", sm: "nowrap" },
            }}
          >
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
        <Box>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={4}>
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

            <Grid item xs={12} sm={6} md={4}>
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
                      Active Master Products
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

            <Grid item xs={12} sm={6} md={4}>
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
        </Box>

        {/* Filter Card */}
        <CatalogFilterCard
          categories={categories}
          filters={appliedFilters}
          onApplyFilters={handleApplyFilters}
          onResetFilters={handleResetFilters}
        />

        {/* Table Card */}
        <CatalogProductTable
          products={products}
          categories={categories}
          loading={loading}
          page={page}
          totalPages={totalPages}
          totalCount={totalCount}
          limit={limit}
          searchTerm={search}
          onSearchChange={(value) => {
            setPage(1);
            setSearch(value);
          }}
          onPageChange={setPage}
          onLimitChange={(nextLimit) => {
            setLimit(nextLimit);
            setPage(1);
          }}
          onExport={() => showAlterToast({ icon: "info", title: "Catalog export started (CSV)" })}
          onViewProduct={setViewProduct}
          onEditProduct={setEditProduct}
          onToggleStatus={handleToggleStatus}
          onDeleteProduct={handleDeleteProduct}
        />
      </Stack>

      {/* Bulk CSV Import Modal */}
      <BulkCatalogImportModal
        open={bulkImportOpen}
        centralCatalog
        onClose={() => setBulkImportOpen(false)}
        onImported={() => {
          fetchProducts();
          loadStats();
        }}
      />

      {/* Product Details View Drawer */}
      <CatalogProductViewDrawer
        open={Boolean(viewProduct)}
        product={viewProduct}
        onClose={() => setViewProduct(null)}
      />

      {/* Product Edit Drawer */}
      <CatalogProductEditDrawer
        open={Boolean(editProduct)}
        product={editProduct}
        onClose={() => setEditProduct(null)}
        onSaved={() => {
          fetchProducts();
          loadStats();
        }}
      />
    </Box>
  );
}
