import { apiPost } from "../../../api/apiManager";
import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Pagination,
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  FormControl,
  InputAdornment,
  InputLabel,
  MenuItem,
  Select,
  Stack,
  Switch,
  TextField,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import {
  Search as SearchIcon,
  Storefront as StorefrontIcon,
  NewReleases as NewBadgeIcon,
  Refresh as RefreshIcon,
  CalendarTodayOutlined as CalendarIcon,
  UnfoldLess as CollapseAllIcon,
  UnfoldMore as ExpandAllIcon,
} from "@mui/icons-material";
import WholesaleCatalogService from "../../../service/WholesaleCatalogService";
import CatalogDateSection from "../../../components/Vendor/Catalog/CatalogDateSection";
import CatalogProductPreviewModal from "../../../components/Vendor/Catalog/CatalogProductPreviewModal";
import SubVendorCatalogEditModal from "../../../components/Vendor/Catalog/SubVendorCatalogEditModal";
import { groupCatalogProductsByDate } from "../../../utils/catalogDateSections";
import { useShopId, useSessionCutoff } from "../../../hooks/useUserData";
import { showAlterToast } from "../../../utils/swalHelper";

export default function CatalogExplorer() {
  const theme = useTheme();
  const [searchParams, setSearchParams] = useSearchParams();
  const highlightId = searchParams.get("highlight");

  const shopId = useShopId();

  // Server session cutoff (Increment 3)
  const { previousLoginAt, firstLogin } = useSessionCutoff();

  // State
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [totalNewArrivals, setTotalNewArrivals] = useState(0);

  // Filters
  const [search, setSearch] = useState("");
  const [categories, setCategories] = useState([]);
  useEffect(() => { apiPost({ path: "/categories/list", requestBody: {} }).then(res => setCategories(res.data?.data || [])).catch(() => setCategories([])); }, []);
  const [categoryId, setCategoryId] = useState("ALL");
  const [newOnly, setNewOnly] = useState(() => searchParams.get("new") === "true");
  const [publishedFilter, setPublishedFilter] = useState("ALL"); // ALL | PUBLISHED | UNPUBLISHED
  const [page, setPage] = useState(1);
  const [limit] = useState(24);

  // Toggling state per product to show spinner during PATCH
  const [togglingId, setTogglingId] = useState(null);
  const [previewProduct, setPreviewProduct] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [collapsedSections, setCollapsedSections] = useState({});

  const highlightCardRef = useRef(null);
  const sectionRefs = useRef({});

  const newParam = searchParams.get("new");

  // Ensure clicking a notification resets search/filters so new arrivals & highlighted product are visible
  useEffect(() => {
    if (highlightId) {
      setPage(1);
      setSearch("");
      setCategoryId("ALL");
      setPublishedFilter("ALL");
      if (newParam !== "true") {
        setNewOnly(false);
      }
    }
  }, [highlightId, newParam]);

  // Fetch Catalog & accurate total New Arrivals count
  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const [catalogRes, newArrivalsRes] = await Promise.all([
        WholesaleCatalogService.getVendorCatalog(shopId, {
          page,
          limit,
          q: search,
          categoryId: categoryId === "ALL" ? null : categoryId,
          newOnly,
          publishedFilter,
          sort: "newFirst",
          previousLoginAt,
          firstLogin,
        }),
        !firstLogin
          ? WholesaleCatalogService.getVendorCatalog(shopId, {
              page: 1,
              limit: 1,
              newOnly: true,
              previousLoginAt,
              firstLogin,
            }).catch(() => null)
          : Promise.resolve(null),
      ]);

      let items = catalogRes?.status === 200 && catalogRes.data?.items ? catalogRes.data.items : [];
      const total = catalogRes?.data?.total ?? items.length;

      // If arriving from a notification and the highlighted item isn't on the current page,
      // fetch just that item and pin it at the top without hiding the rest of the catalog.
      if (
        highlightId &&
        page === 1 &&
        !search &&
        categoryId === "ALL" &&
        publishedFilter === "ALL" &&
        !items.some((p) => String(p.id) === String(highlightId))
      ) {
        try {
          const singleRes = await WholesaleCatalogService.getVendorCatalog(shopId, {
            page: 1,
            limit: 1,
            productId: highlightId,
            previousLoginAt,
            firstLogin,
          });
          const highlightedItem = singleRes?.data?.items?.[0];
          if (highlightedItem) {
            items = [highlightedItem, ...items];
          }
        } catch {
          // Non-fatal: still display the catalog
        }
      }

      if (catalogRes?.status === 200) {
        setProducts(items);
        setTotalCount(total);
      }

      if (newArrivalsRes?.status === 200) {
        setTotalNewArrivals(newArrivalsRes.data?.total ?? 0);
      }
    } catch (err) {
      console.error("Error fetching vendor catalog:", err);
      showAlterToast({ icon: "error", title: "Could not load wholesale catalog." });
    } finally {
      setLoading(false);
    }
  }, [shopId, highlightId, page, limit, search, categoryId, newOnly, publishedFilter, previousLoginAt, firstLogin]);

  useEffect(() => {
    if (shopId) fetchCatalog();
  }, [fetchCatalog, shopId]);

  useEffect(() => { setPage(1); }, [search, newOnly, categoryId, publishedFilter]);

  // Accurate new products count across all new arrivals (never capped to a single highlighted item)
  const pageNewCount = products.filter((p) => p.isNew === true).length;
  const newProductsCount = Math.max(totalNewArrivals, pageNewCount);

  // Group current page products into date-based sections (newest first)
  const dateSections = useMemo(() => groupCatalogProductsByDate(products), [products]);

  const allCollapsed =
    dateSections.length > 0 && dateSections.every((section) => Boolean(collapsedSections[section.key]));

  const handleToggleSection = useCallback((sectionKey) => {
    setCollapsedSections((prev) => ({
      ...prev,
      [sectionKey]: !prev[sectionKey],
    }));
  }, []);

  const handleToggleAllSections = useCallback(() => {
    if (allCollapsed) {
      setCollapsedSections({});
      return;
    }
    const next = {};
    dateSections.forEach((section) => {
      next[section.key] = true;
    });
    setCollapsedSections(next);
  }, [allCollapsed, dateSections]);

  const handleJumpToSection = useCallback((sectionKey) => {
    setCollapsedSections((prev) => ({ ...prev, [sectionKey]: false }));
    requestAnimationFrame(() => {
      sectionRefs.current[sectionKey]?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }, []);

  // Auto-expand section and scroll to highlighted product from notification
  useEffect(() => {
    if (!highlightId || loading) return;
    const targetSection = dateSections.find((section) =>
      section.items.some((p) => String(p.id) === String(highlightId))
    );
    if (targetSection) {
      setCollapsedSections((prev) =>
        prev[targetSection.key] ? { ...prev, [targetSection.key]: false } : prev
      );
    }
    if (highlightCardRef.current) {
      const timer = setTimeout(() => {
        highlightCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [highlightId, loading, dateSections]);

  /**
   * BR-05 & Requirement 2: Instant "Show in store" toggle
   * - Toggling ON publishes immediately using master details and suggested retail price
   * - Restores previous switch state if saving fails!
   */
  const handleToggleShowInStore = async (product) => {
    const previousState = Boolean(product.published);
    const nextState = !previousState;

    // Optimistically update local state for instantaneous UI response
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, published: nextState } : p))
    );
    setTogglingId(product.id);

    try {
      await WholesaleCatalogService.updateShopListing(shopId, product.id, {
        published: nextState,
      });

      showAlterToast({
        icon: "success",
        title: nextState
          ? `"${product.title}" is now visible in your storefront!`
          : `"${product.title}" has been removed from your storefront.`,
      });
    } catch (err) {
      console.error("Failed to toggle show in store:", err);
      // Revert to previous switch state on failure!
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, published: previousState } : p))
      );

      const errorMessage =
        err?.response?.data?.message || err.message || "Failed to update store visibility.";
      showAlterToast({ icon: "error", title: errorMessage });
    } finally {
      setTogglingId(null);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 3 } }}>
      {/* Header */}
      <Stack
        direction={{ xs: "column", sm: "row" }}
        justifyContent="space-between"
        alignItems={{ xs: "flex-start", sm: "center" }}
        spacing={2}
        sx={{ mb: 3 }}
      >
        <Box>
          <Typography variant="h5" sx={{ fontWeight: 800, color: "#0F172A" }}>
            Wholesale Master Catalog
          </Typography>
          <Typography variant="body2" color="text.secondary">
            Every master product appears automatically. Toggle &quot;Show in store&quot; to publish instantly.
          </Typography>
        </Box>

        <Stack direction="row" spacing={1} alignItems="center">
          {highlightId && (
            <Button
              variant="outlined"
              size="small"
              color="warning"
              onClick={() => setSearchParams({})}
              sx={{ textTransform: "none", fontWeight: 600 }}
            >
              Clear highlight
            </Button>
          )}
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={fetchCatalog}
            size="small"
            sx={{ textTransform: "none", fontWeight: 600 }}
          >
            Refresh Catalog
          </Button>
        </Stack>
      </Stack>

      {/* Requirement 3: Surface New Arrivals on Login */}
      {!firstLogin && newProductsCount > 0 && (
        <Card
          elevation={0}
          sx={{
            p: 2.2,
            mb: 3,
            borderRadius: 2.5,
            border: "1.5px solid #0284C7",
            bgcolor: "#F0F9FF",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Stack direction="row" spacing={1.5} alignItems="center">
            <NewBadgeIcon sx={{ color: "#0284C7", fontSize: 32 }} />
            <Box>
              <Typography variant="subtitle1" fontWeight={800} color="#0369A1">
                {newProductsCount} New Master Product{newProductsCount === 1 ? "" : "s"} Added!
              </Typography>
            </Box>
          </Stack>

          <Button
            variant={newOnly ? "contained" : "outlined"}
            size="small"
            onClick={() => setNewOnly((prev) => !prev)}
            sx={{
              textTransform: "none",
              fontWeight: 700,
              bgcolor: newOnly ? "#0284C7" : "transparent",
              color: newOnly ? "#FFFFFF" : "#0284C7",
              borderColor: "#0284C7",
            }}
          >
            {newOnly ? "View All Products" : `View New Arrivals Only (${newProductsCount})`}
          </Button>
        </Card>
      )}

      {/* First-Time Login Onboarding Banner */}
      {firstLogin && (
        <Card
          elevation={0}
          sx={{
            p: 2.2,
            mb: 3,
            borderRadius: 2.5,
            border: "1.5px solid #10B981",
            bgcolor: "#ECFDF5",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Box>
            <Typography variant="subtitle1" fontWeight={800} color="#047857">
              👋 Welcome to your Wholesale Storefront Catalog!
            </Typography>
            <Typography variant="body2" color="#065F46">
              All master products below are ready for you. Simply toggle &quot;Show in store&quot; on any product to start
              selling immediately at recommended retail prices, or customize your profit margin.
            </Typography>
          </Box>
        </Card>
      )}

      {/* Filter and Search Bar */}
      <Card
        elevation={0}
        sx={{
          p: 2,
          mb: 3,
          borderRadius: 2.5,
          border: "1px solid #E2E8F0",
          bgcolor: "#FFFFFF",
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            gap: 1.5,
            alignItems: "center",
          }}
        >
          <TextField
            size="small"
            placeholder="Search by product title"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "#94A3B8" }} />
                </InputAdornment>
              ),
            }}
            sx={{
              flex: "1 1 220px",
              minWidth: { xs: "100%", sm: 220 },
              bgcolor: "#F8FAFC",
              "& .MuiOutlinedInput-root": { height: 40 },
            }}
          />

          <FormControl
            size="small"
            sx={{
              flex: { xs: "1 1 calc(50% - 6px)", md: "0 1 180px" },
              minWidth: 155,
            }}
          >
            <InputLabel id="cat-label">Category</InputLabel>
            <Select
              labelId="cat-label"
              label="Category"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              sx={{ height: 40 }}
            >
              <MenuItem value="ALL">All Categories</MenuItem>
              {categories.map((c) => (
                <MenuItem key={c.id} value={c.id}>
                  {c.name}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <FormControl
            size="small"
            sx={{
              flex: { xs: "1 1 calc(50% - 6px)", md: "0 1 190px" },
              minWidth: 165,
            }}
          >
            <InputLabel id="pub-filter-label">Store Visibility</InputLabel>
            <Select
              labelId="pub-filter-label"
              label="Store Visibility"
              value={publishedFilter}
              onChange={(e) => setPublishedFilter(e.target.value)}
              sx={{ height: 40 }}
            >
              <MenuItem value="ALL">All Products</MenuItem>
              <MenuItem value="PUBLISHED">Shown in Store Only</MenuItem>
              <MenuItem value="UNPUBLISHED">Hidden from Store Only</MenuItem>
            </Select>
          </FormControl>

          <Tooltip title="Hide products that are already shown in your store">
            <Box
              onClick={() =>
                setPublishedFilter((prev) =>
                  prev === "UNPUBLISHED" ? "ALL" : "UNPUBLISHED"
                )
              }
              sx={{
                height: 40,
                px: 1.5,
                ml: { xs: 0, lg: "auto" },
                flexShrink: 0,
                display: "inline-flex",
                alignItems: "center",
                gap: 1,
                borderRadius: 1.5,
                cursor: "pointer",
                userSelect: "none",
                border:
                  publishedFilter === "UNPUBLISHED"
                    ? "1.5px solid #0284C7"
                    : "1px solid #CBD5E1",
                bgcolor:
                  publishedFilter === "UNPUBLISHED"
                    ? alpha("#0284C7", 0.08)
                    : "#F8FAFC",
                transition: "border-color 0.15s, background-color 0.15s",
                "&:hover": {
                  borderColor: "#0284C7",
                  bgcolor: alpha("#0284C7", 0.06),
                },
              }}
            >
              <Switch
                size="small"
                inputProps={{ "aria-label": "Hide In-Store Products" }}
                checked={publishedFilter === "UNPUBLISHED"}
                onChange={(e) => {
                  e.stopPropagation();
                  setPublishedFilter(e.target.checked ? "UNPUBLISHED" : "ALL");
                }}
                onClick={(e) => e.stopPropagation()}
                color="primary"
                sx={{ mr: -0.5 }}
              />
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  fontSize: "0.82rem",
                  color:
                    publishedFilter === "UNPUBLISHED" ? "#0369A1" : "#334155",
                  whiteSpace: "nowrap",
                }}
              >
                Hide In-Store Products
              </Typography>
            </Box>
          </Tooltip>
        </Box>
      </Card>

      {/* Catalog Section-Wise Date View */}
      {loading ? (
        <Box sx={{ display: "flex", justifyContent: "center", py: 8 }}>
          <CircularProgress size={40} sx={{ color: theme.palette.primary.main }} />
        </Box>
      ) : products.length === 0 ? (
        <Card elevation={0} sx={{ p: 6, textAlign: "center", borderRadius: 2.5, border: "1px solid #E2E8F0" }}>
          <StorefrontIcon sx={{ fontSize: 50, color: "#CBD5E1", mb: 1.5 }} />
          <Typography variant="h6" fontWeight={700} color="#475569">
            No Catalog Products Match Your Filters
          </Typography>
          <Typography variant="body2" color="#94A3B8" sx={{ mt: 0.5 }}>
            {newOnly ? "No new products added since your previous login." : "Try resetting your search query or filters."}
          </Typography>
        </Card>
      ) : (
        <Box>
          {/* Date Quick-Jump & Section Controls */}
          <Card
            elevation={0}
            sx={{
              px: 2,
              py: 1.25,
              mb: 2.5,
              borderRadius: 2.5,
              border: "1px solid #E2E8F0",
              bgcolor: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              flexWrap: "wrap",
              gap: 1.25,
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
              <Stack direction="row" spacing={0.75} alignItems="center" sx={{ mr: 0.5 }}>
                <CalendarIcon sx={{ fontSize: 16, color: "#0284C7" }} />
                <Typography variant="caption" fontWeight={700} color="#475569">
                  Jump to date:
                </Typography>
              </Stack>

              {dateSections.map((section) => (
                <Chip
                  key={section.key}
                  clickable
                  size="small"
                  label={`${section.shortLabel} (${section.totalCount})`}
                  onClick={() => handleJumpToSection(section.key)}
                  sx={{
                    height: 26,
                    fontWeight: 600,
                    fontSize: "0.74rem",
                    bgcolor: section.isToday ? alpha("#0284C7", 0.1) : "#F8FAFC",
                    color: section.isToday ? "#0369A1" : "#334155",
                    border: section.isToday ? "1px solid #BAE6FD" : "1px solid #E2E8F0",
                    "&:hover": {
                      bgcolor: section.isToday ? alpha("#0284C7", 0.18) : "#F1F5F9",
                    },
                  }}
                />
              ))}
            </Stack>

            {dateSections.length > 1 && (
              <Button
                size="small"
                variant="text"
                startIcon={allCollapsed ? <ExpandAllIcon fontSize="small" /> : <CollapseAllIcon fontSize="small" />}
                onClick={handleToggleAllSections}
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  fontSize: "0.78rem",
                  color: "#475569",
                  flexShrink: 0,
                }}
              >
                {allCollapsed ? "Expand all dates" : "Collapse all dates"}
              </Button>
            )}
          </Card>

          {/* Date-Grouped Product Sections */}
          {dateSections.map((section) => (
            <CatalogDateSection
              key={section.key}
              section={section}
              collapsed={Boolean(collapsedSections[section.key])}
              onToggleCollapse={handleToggleSection}
              sectionRef={(el) => {
                if (el) sectionRefs.current[section.key] = el;
                else delete sectionRefs.current[section.key];
              }}
              highlightId={highlightId}
              highlightCardRef={highlightCardRef}
              togglingId={togglingId}
              onToggleShowInStore={handleToggleShowInStore}
              onViewProduct={setPreviewProduct}
              onEditProduct={setEditingProduct}
            />
          ))}
        </Box>
      )}

      {totalCount > limit && (
        <Stack
          direction={{ xs: "column", sm: "row" }}
          justifyContent="space-between"
          alignItems="center"
          spacing={1.5}
          sx={{ mt: 3 }}
        >
          <Typography variant="body2" color="#64748B">
            Showing {products.length} of {totalCount} master catalog products
          </Typography>
          <Pagination
            page={page}
            count={Math.ceil(totalCount / limit)}
            onChange={(_, value) => setPage(value)}
            color="primary"
            shape="rounded"
          />
        </Stack>
      )}

      {/* Catalog Product Preview Modal */}
      <CatalogProductPreviewModal
        open={Boolean(previewProduct)}
        product={previewProduct}
        shopId={shopId}
        onClose={() => setPreviewProduct(null)}
        onEdit={(prod) => setEditingProduct(prod)}
      />

      {/* Sub-Vendor Catalog Product Edit Modal */}
      <SubVendorCatalogEditModal
        open={Boolean(editingProduct)}
        product={editingProduct}
        shopId={shopId}
        onClose={() => setEditingProduct(null)}
        onSaved={fetchCatalog}
      />
    </Box>
  );
}
