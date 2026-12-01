import React, { useState, useEffect, useCallback, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Avatar,
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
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
  Paper,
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
  AttachMoney as MoneyIcon,
  FilterList as FilterIcon,
  Refresh as RefreshIcon,
  HelpOutline as HelpIcon,
} from "@mui/icons-material";
import WholesaleCatalogService from "../../../service/WholesaleCatalogService";
import { useShopId, useShopName, useSessionCutoff } from "../../../hooks/useUserData";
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

  const shopId = useShopId() || 5;
  const shopName = useShopName() || "My Wholesale Shop";

  // Server session cutoff (Increment 3)
  const { previousLoginAt, firstLogin } = useSessionCutoff();

  // State
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);

  // Filters
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("ALL");
  const [newOnly, setNewOnly] = useState(false);
  const [publishedFilter, setPublishedFilter] = useState("ALL"); // ALL | PUBLISHED | UNPUBLISHED
  const [page, setPage] = useState(1);
  const [limit] = useState(24);

  // Toggling state per product to show spinner during PATCH
  const [togglingId, setTogglingId] = useState(null);

  // Edit Listing Dialog State
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [customTitle, setCustomTitle] = useState("");
  const [customDescription, setCustomDescription] = useState("");
  const [customPrice, setCustomPrice] = useState("");
  const [customImage, setCustomImage] = useState("");
  const [editShowInStore, setEditShowInStore] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editValidationError, setEditValidationError] = useState("");

  const highlightCardRef = useRef(null);

  // Fetch Catalog
  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const res = await WholesaleCatalogService.getVendorCatalog(shopId, {
        page,
        limit,
        q: search,
        categoryId: categoryId === "ALL" ? null : categoryId,
        newOnly,
        sort: "newFirst",
        previousLoginAt,
        firstLogin,
      });

      if (res.status === 200 && res.data?.items) {
        let items = res.data.items;

        // Optional local filter by published state if selected
        if (publishedFilter === "PUBLISHED") {
          items = items.filter((p) => p.published === true);
        } else if (publishedFilter === "UNPUBLISHED") {
          items = items.filter((p) => p.published === false);
        }

        setProducts(items);
        setTotalCount(res.data.total);
      }
    } catch (err) {
      console.error("Error fetching vendor catalog:", err);
      showAlterToast({ icon: "error", title: "Could not load wholesale catalog." });
    } finally {
      setLoading(false);
    }
  }, [shopId, page, limit, search, categoryId, newOnly, publishedFilter, previousLoginAt, firstLogin]);

  useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog]);

  // Count new products
  const newProductsCount = products.filter((p) => p.isNew === true).length;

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

  /**
   * Open Edit Listing Modal (BR-04)
   * Vendor can edit title, description, image, and selling price while keeping switch off
   */
  const handleOpenEdit = (product) => {
    setEditingProduct(product);
    setCustomTitle(product.title);
    setCustomDescription(product.description || "");
    setCustomPrice(product.sellingPrice || product.suggestedRetail);
    setCustomImage(product.images?.[0] || "");
    setEditShowInStore(Boolean(product.published));
    setEditValidationError("");
    setIsEditDialogOpen(true);
  };

  /**
   * Live price change in Edit Dialog
   */
  const handlePriceChange = (val) => {
    setCustomPrice(val);
    if (!editingProduct) return;
    const priceNum = parseFloat(val);
    const wholesaleFloor = parseFloat(editingProduct.wholesale);
    if (!isNaN(priceNum) && priceNum < wholesaleFloor) {
      setEditValidationError(
        `Selling price cannot be below wholesale floor of ${formatLKR(wholesaleFloor)}`
      );
    } else {
      setEditValidationError("");
    }
  };

  /**
   * Save Edit Listing Changes
   */
  const handleSaveEdit = async () => {
    if (!editingProduct) return;

    const wholesaleFloor = parseFloat(editingProduct.wholesale);
    const sellNum = parseFloat(customPrice);

    if (isNaN(sellNum) || sellNum < wholesaleFloor) {
      setEditValidationError(
        `Selling price must meet wholesale floor of ${formatLKR(wholesaleFloor)} in LKR`
      );
      return;
    }

    setSavingEdit(true);
    try {
      const payload = {
        title: customTitle.trim() || editingProduct.title,
        description: customDescription.trim(),
        sellingPrice: Number(sellNum).toFixed(2),
        published: editShowInStore,
        images: customImage ? [customImage] : editingProduct.images,
      };

      const res = await WholesaleCatalogService.updateShopListing(shopId, editingProduct.id, payload);

      if (res.status === 200) {
        showAlterToast({
          icon: "success",
          title: "Shop listing overrides saved successfully!",
        });
        setIsEditDialogOpen(false);
        fetchCatalog();
      }
    } catch (err) {
      console.error("Save edit error:", err);
      const errMsg = err?.response?.data?.message || err.message || "Failed to save listing overrides.";
      setEditValidationError(errMsg);
      showAlterToast({ icon: "error", title: errMsg });
    } finally {
      setSavingEdit(false);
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
            {shopName} • Every master product appears automatically. Toggle &quot;Show in store&quot; to publish instantly.
          </Typography>
        </Box>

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
                {newProductsCount} New Master Products Added!
              </Typography>
              <Typography variant="body2" color="#0284C7">
                Products added to catalog since your previous login (
                {previousLoginAt ? new Date(previousLoginAt).toLocaleDateString() : "earlier session"}
                ). Review and toggle to show in your shop.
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
            {newOnly ? "Showing New Products Only" : `Review New Arrivals (${newProductsCount})`}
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
      <Card elevation={0} sx={{ p: 2.5, mb: 3, borderRadius: 2.5, border: "1px solid #E2E8F0", bgcolor: "#FFFFFF" }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} sm={6} md={4}>
            <TextField
              fullWidth
              size="small"
              placeholder="Search by title, SKU, or keywords..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "#94A3B8" }} />
                  </InputAdornment>
                ),
              }}
              sx={{ bgcolor: "#F8FAFC" }}
            />
          </Grid>

          <Grid item xs={6} sm={3} md={3}>
            <FormControl fullWidth size="small">
              <InputLabel id="cat-label">Category</InputLabel>
              <Select
                labelId="cat-label"
                label="Category"
                value={categoryId}
                onChange={(e) => setCategoryId(e.target.value)}
              >
                <MenuItem value="ALL">All Categories</MenuItem>
                <MenuItem value="1">Electronics & Audio</MenuItem>
                <MenuItem value="2">Home & Living</MenuItem>
                <MenuItem value="3">Beauty & Personal Care</MenuItem>
                <MenuItem value="4">Spices & Pantry</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={6} sm={3} md={2.5}>
            <FormControl fullWidth size="small">
              <InputLabel id="pub-filter-label">Store Visibility</InputLabel>
              <Select
                labelId="pub-filter-label"
                label="Store Visibility"
                value={publishedFilter}
                onChange={(e) => setPublishedFilter(e.target.value)}
              >
                <MenuItem value="ALL">All Products</MenuItem>
                <MenuItem value="PUBLISHED">Shown in Store Only</MenuItem>
                <MenuItem value="UNPUBLISHED">Hidden from Store Only</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12} sm={12} md={2.5}>
            <Stack direction="row" spacing={1} justifyContent="flex-end" alignItems="center">
              <Chip
                clickable
                label={newOnly ? "Filter: New Products Only" : "Filter: All Products"}
                color={newOnly ? "primary" : "default"}
                onClick={() => setNewOnly((prev) => !prev)}
                sx={{ fontWeight: 700 }}
              />
            </Stack>
          </Grid>
        </Grid>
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
            const isHighlighted = item.id === highlightId;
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
                      onClick={() => handleOpenEdit(item)}
                      sx={{
                        textTransform: "none",
                        fontWeight: 600,
                        fontSize: "0.78rem",
                        py: 0.3,
                        px: 1.2,
                      }}
                    >
                      Edit Listing
                    </Button>
                  </CardActions>
                </Card>
              </Grid>
            );
          })}
        </Grid>
      )}

      {/* Requirement 2: Edit Listing Dialog (edit title, description, price, and images while keeping switch off) */}
      <Dialog
        open={isEditDialogOpen}
        onClose={() => !savingEdit && setIsEditDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ fontWeight: 800, color: "#0F172A", pb: 1 }}>
          Edit Shop Listing Overrides
        </DialogTitle>
        <DialogContent dividers>
          {editingProduct && (
            <Stack spacing={2.5}>
              <Box sx={{ p: 2, bgcolor: "#F8FAFC", borderRadius: 2, border: "1px solid #E2E8F0" }}>
                <Typography variant="caption" color="text.secondary">
                  Master Product Title:
                </Typography>
                <Typography variant="subtitle2" fontWeight={700} color="#0F172A">
                  {editingProduct.title}
                </Typography>
                <Stack direction="row" spacing={3} sx={{ mt: 1 }}>
                  <Typography variant="caption" color="#0284C7" fontWeight={700}>
                    Wholesale Supply Floor: {formatLKR(editingProduct.wholesale)}
                  </Typography>
                  <Typography variant="caption" color="#64748B" fontWeight={600}>
                    Suggested Retail: {formatLKR(editingProduct.suggestedRetail)}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Shared stock: {editingProduct.stock ?? "—"}
                  </Typography>
                </Stack>
              </Box>

              {editValidationError && (
                <Box
                  sx={{
                    p: 1.5,
                    bgcolor: alpha(theme.palette.error.main, 0.08),
                    borderRadius: 1.5,
                    border: `1px solid ${theme.palette.error.main}`,
                  }}
                >
                  <Typography variant="caption" color="error" fontWeight={700}>
                    {editValidationError}
                  </Typography>
                </Box>
              )}

              <TextField
                fullWidth
                label="Storefront Product Name"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                helperText="Leave empty to inherit master product title"
              />

              <TextField
                fullWidth
                multiline
                rows={3}
                label="Storefront Product Description"
                value={customDescription}
                onChange={(e) => setCustomDescription(e.target.value)}
                placeholder="Custom marketing description for your storefront"
              />

              <TextField
                fullWidth
                type="number"
                label="Your Storefront Selling Price (LKR) *"
                value={customPrice}
                onChange={(e) => handlePriceChange(e.target.value)}
                error={Boolean(editValidationError)}
                InputProps={{
                  startAdornment: <InputAdornment position="start">LKR</InputAdornment>,
                }}
                helperText={`Must be equal to or greater than wholesale floor of ${formatLKR(editingProduct.wholesale)}`}
              />

              {/* Live Margin Calculation Inside Modal */}
              {customPrice && !isNaN(parseFloat(customPrice)) && (
                <Box
                  sx={{
                    p: 2,
                    bgcolor: alpha("#059669", 0.08),
                    borderRadius: 2,
                    border: "1px solid rgba(5, 150, 105, 0.3)",
                  }}
                >
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="caption" fontWeight={700} color="#065F46">
                      Estimated Profit per Sale:
                    </Typography>
                    <Typography variant="subtitle2" fontWeight={800} color="#059669">
                      {formatLKR(calculateProfitAndMargin(customPrice, editingProduct.wholesale).profit)} (
                      {calculateProfitAndMargin(customPrice, editingProduct.wholesale).marginPct.toFixed(1)}% margin)
                    </Typography>
                  </Stack>
                </Box>
              )}

              <TextField
                fullWidth
                label="Custom Image URL (Optional)"
                value={customImage}
                onChange={(e) => setCustomImage(e.target.value)}
                placeholder="https://... custom product image URL"
                helperText="Leave empty to use master product image"
              />

              <Divider />

              {/* Requirement 2: Can edit while keeping switch off */}
              <Stack direction="row" justifyContent="space-between" alignItems="center">
                <Box>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Show in Storefront
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    You can save your customized title and price while keeping this switch off.
                  </Typography>
                </Box>
                <Switch
                  checked={editShowInStore}
                  onChange={(e) => setEditShowInStore(e.target.checked)}
                  color="success"
                />
              </Stack>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ p: 2.5 }}>
          <Button onClick={() => setIsEditDialogOpen(false)} disabled={savingEdit}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveEdit}
            disabled={savingEdit || Boolean(editValidationError)}
            startIcon={savingEdit ? <CircularProgress size={16} color="inherit" /> : null}
            sx={{ fontWeight: 700, px: 3 }}
          >
            Save Overrides
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
