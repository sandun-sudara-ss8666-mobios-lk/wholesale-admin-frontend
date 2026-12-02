import { apiPost } from "../../../api/apiManager";
import { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Pagination,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Chip,
  CircularProgress,
  Divider,
  FormControl,
  Grid,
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
  CheckCircle as CheckIcon,
  TrendingUp as TrendingUpIcon,
  Edit as EditIcon,
  NewReleases as NewBadgeIcon,
  Inventory2Outlined as StockIcon,
  Refresh as RefreshIcon,
} from "@mui/icons-material";
import WholesaleCatalogService from "../../../service/WholesaleCatalogService";
import SubVendorCatalogEditModal from "../../../components/Vendor/Catalog/SubVendorCatalogEditModal";
import { useShopId, useSessionCutoff } from "../../../hooks/useUserData";
import { showAlterToast } from "../../../utils/swalHelper";

/**
 * Format currency in LKR per Wholesale API Contract
 */
function formatLKR(amount) {
  const num = Number(amount) || 0;
  return `LKR ${num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

/**
 * Calculate profit and margin safely handling zero selling price
 * profit = sellingPrice - wholesale
 * margin = sellingPrice > 0 ? (profit / sellingPrice) * 100 : 0
 */
function calculateProfitAndMargin(sellingPrice, wholesaleCost) {
  const sellNum = parseFloat(sellingPrice) || 0;
  const wholesaleNum = parseFloat(wholesaleCost) || 0;
  const profit = sellNum - wholesaleNum;
  const marginPct = sellNum > 0 ? (profit / sellNum) * 100 : 0;
  return { profit, marginPct };
}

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
  const [editingProduct, setEditingProduct] = useState(null);

  const highlightCardRef = useRef(null);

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

  // Auto-scroll to highlighted product from notification
  useEffect(() => {
    if (highlightId && !loading && highlightCardRef.current) {
      const timer = setTimeout(() => {
        highlightCardRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [highlightId, loading, products]);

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

      {/* Catalog Grid View */}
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
        <Grid container spacing={2.5}>
          {products.map((item) => {
            const wholesaleCost = parseFloat(item.wholesale) || 0;
            const suggestedRetail = parseFloat(item.suggestedRetail) || 0;
            const effectiveSellingPrice = parseFloat(item.sellingPrice) || suggestedRetail;

            const { profit, marginPct } = calculateProfitAndMargin(effectiveSellingPrice, wholesaleCost);
            const isShownInStore = Boolean(item.published);
            const isHighlighted = Boolean(highlightId) && String(item.id) === String(highlightId);
            const isTogglingThis = togglingId === item.id;

            return (
              <Grid
                item
                xs={12}
                sm={6}
                md={4}
                lg={3}
                key={item.id}
                ref={isHighlighted ? highlightCardRef : null}
              >
                <Card
                  elevation={isHighlighted ? 4 : 0}
                  sx={{
                    height: "100%",
                    display: "flex",
                    flexDirection: "column",
                    borderRadius: 2.5,
                    border: isHighlighted
                      ? "2px solid #F59E0B"
                      : isShownInStore
                      ? "2px solid #059669"
                      : "1px solid #E2E8F0",
                    bgcolor: "#FFFFFF",
                    position: "relative",
                    boxShadow: isHighlighted ? "0 0 0 3px rgba(245, 158, 11, 0.25)" : "none",
                    transition: "transform 0.2s, box-shadow 0.2s",
                    "&:hover": {
                      transform: "translateY(-3px)",
                      boxShadow: isHighlighted
                        ? "0 8px 24px rgba(245, 158, 11, 0.3)"
                        : "0 8px 20px rgba(0,0,0,0.06)",
                    },
                  }}
                >
                  {/* Status Badges */}
                  <Box
                    sx={{
                      position: "absolute",
                      top: 10,
                      left: 10,
                      zIndex: 2,
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 0.5,
                    }}
                  >
                    {item.isNew && (
                      <Chip
                        label="NEW PRODUCT"
                        size="small"
                        sx={{ bgcolor: "#0284C7", color: "#FFF", fontWeight: 800, fontSize: "0.68rem" }}
                      />
                    )}
                    {isShownInStore ? (
                      <Chip
                        icon={<CheckIcon style={{ fontSize: 13, color: "#FFF" }} />}
                        label="Shown in Store"
                        size="small"
                        sx={{ bgcolor: "#059669", color: "#FFF", fontWeight: 700, fontSize: "0.68rem" }}
                      />
                    ) : (
                      <Chip
                        label="Hidden"
                        size="small"
                        sx={{ bgcolor: "#64748B", color: "#FFF", fontWeight: 700, fontSize: "0.68rem" }}
                      />
                    )}
                  </Box>

                  {/* Thumbnail Image */}
                  <CardMedia
                    component="img"
                    height="180"
                    image={item.images?.[0] || "https://placehold.co/300x200?text=Master+Product"}
                    alt={item.title}
                    sx={{ objectFit: "cover", bgcolor: "#F8FAFC" }}
                  />

                  {/* Body Content */}
                  <CardContent sx={{ flexGrow: 1, p: 2 }}>
                    <Stack direction="row" justifyContent="space-between" alignItems="center">
                      <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase">
                        Master Catalog Item
                      </Typography>
                      <Typography variant="caption" color="text.secondary" fontWeight={600}>
                        <StockIcon sx={{ fontSize: 13, verticalAlign: "middle", mr: 0.3 }} />
                        Stock: {item.stock}
                      </Typography>
                    </Stack>

                    <Typography
                      variant="subtitle2"
                      fontWeight={700}
                      color="#0F172A"
                      sx={{
                        mt: 0.5,
                        mb: 1.5,
                        display: "-webkit-box",
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: "vertical",
                        overflow: "hidden",
                        minHeight: 40,
                      }}
                      title={item.title}
                    >
                      {item.title}
                    </Typography>

                    <Divider sx={{ my: 1 }} />

                    {/* Pricing Matrix */}
                    <Stack spacing={0.8} sx={{ mb: 1.5 }}>
                      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                        <Typography variant="caption" color="text.secondary">
                          Wholesale Cost (Read-Only):
                        </Typography>
                        <Typography variant="caption" fontWeight={700} color="#0284C7">
                          {formatLKR(wholesaleCost)}
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                        <Typography variant="caption" color="text.secondary">
                          Suggested Retail (MSRP):
                        </Typography>
                        <Typography variant="caption" fontWeight={600} color="#64748B">
                          {formatLKR(suggestedRetail)}
                        </Typography>
                      </Box>
                      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                        <Typography variant="caption" fontWeight={700} color="#0F172A">
                          Your Selling Price:
                        </Typography>
                        <Typography variant="body2" fontWeight={800} color="#0F172A">
                          {formatLKR(effectiveSellingPrice)}
                        </Typography>
                      </Box>
                    </Stack>

                    {/* Live Margin Calculation */}
                    <Chip
                      icon={<TrendingUpIcon style={{ fontSize: 13 }} />}
                      label={`Profit: ${formatLKR(profit)} (${marginPct.toFixed(1)}%)`}
                      size="small"
                      sx={{
                        width: "100%",
                        fontWeight: 700,
                        fontSize: "0.72rem",
                        bgcolor: alpha("#059669", 0.1),
                        color: "#059669",
                        border: "1px solid rgba(5, 150, 105, 0.25)",
                      }}
                    />
                  </CardContent>

                  {/* Requirement 2: Clearly labeled "Show in store" switch & Edit button */}
                  <CardActions
                    sx={{
                      p: 2,
                      pt: 0,
                      bgcolor: alpha("#F8FAFC", 0.8),
                      borderTop: "1px solid #F1F5F9",
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                    }}
                  >
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <Switch
                        size="small"
                        checked={isShownInStore}
                        disabled={isTogglingThis}
                        onChange={() => handleToggleShowInStore(item)}
                        color="success"
                      />
                      <Typography variant="caption" fontWeight={700} color={isShownInStore ? "#059669" : "#64748B"}>
                        {isTogglingThis ? "Saving..." : "Show in store"}
                      </Typography>
                    </Stack>

                    <Button
                      size="small"
                      variant="outlined"
                      startIcon={<EditIcon sx={{ fontSize: 14 }} />}
                      onClick={() => setEditingProduct(item)}
                      sx={{
                        textTransform: "none",
                        fontWeight: 600,
                        fontSize: "0.78rem",
                        py: 0.3,
                        px: 1.2,
                      }}
                    >
                      {item.listingId ? "Edit Product" : "Customize"}
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {totalCount > limit && (
        <Pagination
          page={page}
          count={Math.ceil(totalCount / limit)}
          onChange={(_, value) => setPage(value)}
          sx={{ mt: 3 }}
        />
      )}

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
