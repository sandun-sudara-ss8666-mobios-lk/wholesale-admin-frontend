import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  IconButton,
  InputAdornment,
  Stack,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import {
  Search as SearchIcon,
  Storefront as StorefrontIcon,
  Edit as EditIcon,
  TrendingUp as TrendingUpIcon,
  Add as AddIcon,
  Inventory2Outlined as StockIcon,
  CheckCircle as PublishedIcon,
  VisibilityOff as HiddenIcon,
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
 */
function calculateProfitAndMargin(sellingPrice, wholesaleCost) {
  const sellNum = parseFloat(sellingPrice) || 0;
  const wholesaleNum = parseFloat(wholesaleCost) || 0;
  const profit = sellNum - wholesaleNum;
  const marginPct = sellNum > 0 ? (profit / sellNum) * 100 : 0;
  return { profit, marginPct };
}

export default function MyStoreProducts() {
  const theme = useTheme();
  const navigate = useNavigate();
  const shopId = useShopId() || 5;
  const shopName = useShopName() || "My Wholesale Shop";
  const { previousLoginAt, firstLogin } = useSessionCutoff();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabStatus, setTabStatus] = useState("ALL"); // 'ALL' | 'PUBLISHED' | 'UNPUBLISHED'
  const [search, setSearch] = useState("");
  const [togglingId, setTogglingId] = useState(null);

  // Edit Listing Dialog State
  const [editingProduct, setEditingProduct] = useState(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editPrice, setEditPrice] = useState("");
  const [saving, setSaving] = useState(false);

  const fetchStoreListings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await WholesaleCatalogService.getVendorCatalog(shopId, {
        page: 1,
        limit: 100,
        q: search,
        publishedFilter: tabStatus,
        previousLoginAt,
        firstLogin,
      });

      if (res.status === 200 && res.data?.items) {
        setProducts(res.data.items);
      }
    } catch (err) {
      console.error("Error fetching store listings:", err);
      showAlterToast({ icon: "error", title: "Could not load store listings." });
    } finally {
      setLoading(false);
    }
  }, [shopId, tabStatus, search, previousLoginAt, firstLogin]);

  useEffect(() => {
    fetchStoreListings();
  }, [fetchStoreListings]);

  // Toggle "Show in Store" Switch (Publication)
  const handleToggleShowInStore = async (item) => {
    const previousState = item.published;
    const newState = !previousState;

    // Optimistically update UI
    setProducts((prev) =>
      prev.map((p) => (p.id === item.id ? { ...p, published: newState } : p))
    );
    setTogglingId(item.id);

    try {
      const res = await WholesaleCatalogService.updateShopListing(shopId, item.id, {
        published: newState,
        sellingPrice: parseFloat(item.sellingPrice) || parseFloat(item.suggestedRetail),
      });

      if (res.status === 200) {
        showAlterToast({
          icon: "success",
          title: newState
            ? `"${item.title}" is now visible in your storefront.`
            : `"${item.title}" is now hidden from your storefront.`,
        });
      } else {
        throw new Error(res.message || "Failed to update status");
      }
    } catch (err) {
      // Revert switch on error
      setProducts((prev) =>
        prev.map((p) => (p.id === item.id ? { ...p, published: previousState } : p))
      );
      const errMsg = err?.response?.data?.message || err?.message || "Failed to update listing status.";
      showAlterToast({ icon: "error", title: errMsg });
    } finally {
      setTogglingId(null);
    }
  };

  // Open Edit Listing Modal
  const handleOpenEdit = (item) => {
    setEditingProduct(item);
    setEditTitle(item.title || "");
    setEditDesc(item.description || "");
    setEditPrice(item.sellingPrice ? item.sellingPrice.toString() : item.suggestedRetail.toString());
    setIsEditDialogOpen(true);
  };

  // Save Listing Customization
  const handleSaveListing = async () => {
    if (!editingProduct) return;

    if (!editTitle.trim()) {
      showAlterToast({ icon: "warning", title: "Product title cannot be empty." });
      return;
    }

    const priceNum = parseFloat(editPrice);
    const wholesaleFloor = parseFloat(editingProduct.wholesale) || 0;

    if (isNaN(priceNum) || priceNum <= 0) {
      showAlterToast({ icon: "warning", title: "Please enter a valid selling price." });
      return;
    }

    // Backend validation rule: selling price must be >= wholesale cost
    if (priceNum < wholesaleFloor) {
      showAlterToast({
        icon: "warning",
        title: `Selling price cannot be below the wholesale cost (${formatLKR(wholesaleFloor)}).`,
      });
      return;
    }

    setSaving(true);
    try {
      const res = await WholesaleCatalogService.updateShopListing(shopId, editingProduct.id, {
        title: editTitle.trim(),
        description: editDesc.trim(),
        sellingPrice: priceNum,
        published: editingProduct.published,
      });

      if (res.status === 200) {
        showAlterToast({ icon: "success", title: "Listing updated successfully." });
        setIsEditDialogOpen(false);
        fetchStoreListings();
      } else {
        throw new Error(res.message || "Failed to save listing");
      }
    } catch (err) {
      const errMsg = err?.response?.data?.message || err?.message || "Failed to save listing.";
      showAlterToast({ icon: "error", title: errMsg });
    } finally {
      setSaving(false);
    }
  };

  // Economics in edit dialog
  const editWholesale = parseFloat(editingProduct?.wholesale) || 0;
  const editRetail = parseFloat(editPrice) || 0;
  const { profit: dialogProfit, marginPct: dialogMarginPct } = calculateProfitAndMargin(editRetail, editWholesale);

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, bgcolor: "#F8FAFC", minHeight: "100vh" }}>
      {/* Top Header */}
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
          mb: 3,
        }}
      >
        <Box>
          <Typography variant="h5" fontWeight={700} color="#0F172A">
            My Store Listings ({shopName})
          </Typography>
          <Typography variant="body2" color="#64748B">
            Manage your store-specific titles, selling prices, and live visibility on your storefront.
          </Typography>
        </Box>

        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={() => navigate("/catalog/browse")}
          sx={{
            bgcolor: "#0284C7",
            color: "#FFFFFF",
            textTransform: "none",
            fontWeight: 600,
            boxShadow: "0 2px 8px rgba(2, 132, 199, 0.25)",
            "&:hover": { bgcolor: "#0369A1" },
          }}
        >
          Browse Master Catalog
        </Button>
      </Box>

      {/* Tabs & Search */}
      <Card elevation={0} sx={{ border: "1px solid #E2E8F0", borderRadius: 2.5, bgcolor: "#FFFFFF", mb: 3 }}>
        <Box
          sx={{
            p: 2,
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          <Tabs
            value={tabStatus}
            onChange={(_, val) => setTabStatus(val)}
            sx={{ "& .MuiTab-root": { textTransform: "none", fontWeight: 700 } }}
          >
            <Tab label="All Catalog Listings" value="ALL" />
            <Tab label="Live on Storefront" value="PUBLISHED" />
            <Tab label="Hidden / Off" value="UNPUBLISHED" />
          </Tabs>

          <TextField
            size="small"
            placeholder="Search listings..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon sx={{ color: "#94A3B8", fontSize: 18 }} />
                </InputAdornment>
              ),
            }}
            sx={{ width: { xs: "100%", sm: 280 }, bgcolor: "#F8FAFC" }}
          />
        </Box>

        <Divider />

        {/* Listings Table */}
        <TableContainer>
          <Table sx={{ minWidth: 900 }}>
            <TableHead sx={{ bgcolor: "#F8FAFC" }}>
              <TableRow>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Storefront Listing</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Wholesale Cost (Floor)</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Suggested Retail (MSRP)</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Selling Price</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Profit & Margin</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Central Stock</TableCell>
                <TableCell sx={{ fontWeight: 700, color: "#475569" }}>Show in Store</TableCell>
                <TableCell align="center" sx={{ fontWeight: 700, color: "#475569" }}>
                  Actions
                </TableCell>
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                    <CircularProgress size={36} sx={{ color: "#0284C7" }} />
                  </TableCell>
                </TableRow>
              ) : products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                    <StorefrontIcon sx={{ fontSize: 48, color: "#CBD5E1", mb: 1 }} />
                    <Typography variant="subtitle1" fontWeight={600} color="#475569">
                      No Listings Found
                    </Typography>
                    <Typography variant="body2" color="#94A3B8" sx={{ mb: 2 }}>
                      All central catalog products are automatically available for your shop.
                    </Typography>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => navigate("/catalog/browse")}
                      sx={{ textTransform: "none", color: "#0284C7", borderColor: "#0284C7" }}
                    >
                      Browse Central Catalog
                    </Button>
                  </TableCell>
                </TableRow>
              ) : (
                products.map((item) => {
                  const wholesale = parseFloat(item.wholesale) || 0;
                  const suggested = parseFloat(item.suggestedRetail) || 0;
                  const selling = parseFloat(item.sellingPrice) || suggested;
                  const { profit, marginPct } = calculateProfitAndMargin(selling, wholesale);
                  const isLive = Boolean(item.published);
                  const isToggling = togglingId === item.id;
                  const primaryImg = (item.images && item.images[0]) || "https://placehold.co/60x60?text=No+Image";

                  return (
                    <TableRow key={item.id} hover>
                      {/* Storefront Title & Image */}
                      <TableCell>
                        <Stack direction="row" spacing={1.5} alignItems="center">
                          <Box
                            component="img"
                            src={primaryImg}
                            alt={item.title}
                            sx={{ width: 48, height: 48, borderRadius: 2, objectFit: "cover", bgcolor: "#F1F5F9" }}
                          />
                          <Box sx={{ maxWidth: 220 }}>
                            <Typography variant="subtitle2" fontWeight={700} color="#0F172A" noWrap>
                              {item.title}
                            </Typography>
                            {item.description && (
                              <Typography variant="caption" color="#64748B" noWrap display="block">
                                {item.description}
                              </Typography>
                            )}
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* Wholesale Cost */}
                      <TableCell>
                        <Typography variant="body2" fontWeight={700} color="#0284C7">
                          {formatLKR(wholesale)}
                        </Typography>
                        <Typography variant="caption" color="#94A3B8">
                          Cost floor
                        </Typography>
                      </TableCell>

                      {/* Suggested Retail */}
                      <TableCell>
                        <Typography variant="body2" color="#64748B">
                          {formatLKR(suggested)}
                        </Typography>
                        <Typography variant="caption" color="#94A3B8">
                          A-Z MSRP
                        </Typography>
                      </TableCell>

                      {/* Your Selling Price */}
                      <TableCell>
                        <Typography variant="body2" fontWeight={800} color="#059669">
                          {formatLKR(selling)}
                        </Typography>
                        <Typography variant="caption" color="#64748B">
                          Storefront price
                        </Typography>
                      </TableCell>

                      {/* Profit & Margin */}
                      <TableCell>
                        <Chip
                          icon={<TrendingUpIcon style={{ fontSize: 13 }} />}
                          label={`+${formatLKR(profit)} (${marginPct.toFixed(1)}%)`}
                          size="small"
                          sx={{
                            fontWeight: 700,
                            bgcolor: profit >= 0 ? alpha("#059669", 0.12) : alpha("#DC2626", 0.12),
                            color: profit >= 0 ? "#059669" : "#DC2626",
                          }}
                        />
                      </TableCell>

                      {/* Central Stock */}
                      <TableCell>
                        <Stack direction="row" spacing={0.5} alignItems="center">
                          <StockIcon sx={{ fontSize: 16, color: "#64748B" }} />
                          <Typography variant="body2" fontWeight={600} color={item.stock > 0 ? "#334155" : "#DC2626"}>
                            {item.stock > 0 ? `${item.stock} in stock` : "Out of stock"}
                          </Typography>
                        </Stack>
                      </TableCell>

                      {/* Show in Store Switch */}
                      <TableCell>
                        <Stack direction="row" spacing={1} alignItems="center">
                          {isToggling ? (
                            <CircularProgress size={20} sx={{ color: "#059669", mx: 1 }} />
                          ) : (
                            <Switch
                              size="small"
                              checked={isLive}
                              onChange={() => handleToggleShowInStore(item)}
                              color="success"
                            />
                          )}
                          <Chip
                            label={isLive ? "Visible" : "Hidden"}
                            size="small"
                            sx={{
                              fontWeight: 700,
                              fontSize: "0.72rem",
                              bgcolor: isLive ? alpha("#059669", 0.12) : "#F1F5F9",
                              color: isLive ? "#059669" : "#64748B",
                            }}
                          />
                        </Stack>
                      </TableCell>

                      {/* Action */}
                      <TableCell align="center">
                        <Tooltip title="Customize Listing (Title, Description, Selling Price)">
                          <IconButton size="small" onClick={() => handleOpenEdit(item)} sx={{ color: "#0284C7" }}>
                            <EditIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Card>

      {/* Edit Listing Modal */}
      <Dialog
        open={isEditDialogOpen}
        onClose={() => setIsEditDialogOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{ sx: { borderRadius: 3 } }}
      >
        <DialogTitle sx={{ fontWeight: 700, color: "#0F172A", pb: 1 }}>
          Customize Storefront Listing
        </DialogTitle>
        <DialogContent dividers>
          {editingProduct && (
            <Stack spacing={2.5}>
              <Box sx={{ p: 1.5, bgcolor: "#F8FAFC", borderRadius: 2 }}>
                <Typography variant="caption" color="#64748B">
                  Central Catalog Item:
                </Typography>
                <Typography variant="subtitle2" fontWeight={700}>
                  {editingProduct.title}
                </Typography>
                <Stack direction="row" spacing={2} sx={{ mt: 0.5 }}>
                  <Typography variant="caption" color="#0284C7" fontWeight={700}>
                    Wholesale Cost: {formatLKR(editingProduct.wholesale)}
                  </Typography>
                  <Typography variant="caption" color="#64748B">
                    Suggested Retail: {formatLKR(editingProduct.suggestedRetail)}
                  </Typography>
                </Stack>
              </Box>

              <TextField
                fullWidth
                label="Storefront Product Title *"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                helperText="Custom title displayed on your store (defaults to catalog title)"
              />

              <TextField
                fullWidth
                multiline
                rows={3}
                label="Storefront Product Description"
                value={editDesc}
                onChange={(e) => setEditDesc(e.target.value)}
                helperText="Custom marketing description for your storefront visitors"
              />

              <TextField
                fullWidth
                type="number"
                label="Your Selling Price (LKR) *"
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                InputProps={{
                  startAdornment: <InputAdornment position="start">LKR</InputAdornment>,
                }}
                helperText={`Must be equal to or higher than the wholesale floor (${formatLKR(editingProduct.wholesale)})`}
              />

              {/* Real-time Profit Preview */}
              <Box
                sx={{
                  p: 1.8,
                  borderRadius: 2,
                  bgcolor: dialogProfit >= 0 ? alpha("#059669", 0.08) : alpha("#DC2626", 0.08),
                  border: `1px dashed ${dialogProfit >= 0 ? "#059669" : "#DC2626"}`,
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                }}
              >
                <Box>
                  <Typography variant="subtitle2" fontWeight={700}>
                    Your Unit Profit & Margin:
                  </Typography>
                  <Typography variant="caption" color="#64748B">
                    Selling Price ({formatLKR(editRetail)}) - Wholesale Cost ({formatLKR(editWholesale)})
                  </Typography>
                </Box>
                <Typography variant="h6" fontWeight={800} color={dialogProfit >= 0 ? "#059669" : "#DC2626"}>
                  +{formatLKR(dialogProfit)} ({dialogMarginPct.toFixed(1)}%)
                </Typography>
              </Box>
            </Stack>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, py: 2 }}>
          <Button onClick={() => setIsEditDialogOpen(false)} sx={{ textTransform: "none", color: "#64748B" }}>
            Cancel
          </Button>
          <Button
            variant="contained"
            onClick={handleSaveListing}
            disabled={saving}
            sx={{ textTransform: "none", bgcolor: "#0284C7", fontWeight: 700 }}
          >
            {saving ? "Saving..." : "Save Listing"}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}
