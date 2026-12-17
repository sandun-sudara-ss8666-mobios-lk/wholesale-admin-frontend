import Pagination from "@mui/material/Pagination";
import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  Chip,
  CircularProgress,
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
} from "@mui/material";
import {
  Search as SearchIcon,
  Storefront as StorefrontIcon,
  Edit as EditIcon,
  TrendingUp as TrendingUpIcon,
  Add as AddIcon,
  Inventory2Outlined as StockIcon,
  InfoOutlined as InfoOutlinedIcon,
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
 */
function calculateProfitAndMargin(sellingPrice, wholesaleCost) {
  const sellNum = parseFloat(sellingPrice) || 0;
  const wholesaleNum = parseFloat(wholesaleCost) || 0;
  const profit = sellNum - wholesaleNum;
  const marginPct = sellNum > 0 ? (profit / sellNum) * 100 : 0;
  return { profit, marginPct };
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
  px: 0.75,
  verticalAlign: "middle",
  borderBottom: "1px solid #F1F5F9",
};

export default function MyStoreProducts() {
  const navigate = useNavigate();
  const shopId = useShopId();
  const { previousLoginAt, firstLogin } = useSessionCutoff();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabStatus, setTabStatus] = useState("ALL"); // 'ALL' | 'PUBLISHED' | 'UNPUBLISHED'
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [togglingId, setTogglingId] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);

  const fetchStoreListings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await WholesaleCatalogService.getVendorCatalog(shopId, {
        page, listed: true,
        limit: 100,
        q: search,
        publishedFilter: tabStatus,
        previousLoginAt,
        firstLogin,
      });

      if (res.status === 200 && res.data?.items) {
        setProducts(res.data.items);
        setTotal(res.data.total);
      }
    } catch (err) {
      console.error("Error fetching store listings:", err);
      showAlterToast({ icon: "error", title: "Could not load store listings." });
    } finally {
      setLoading(false);
    }
  }, [shopId, page, tabStatus, search, previousLoginAt, firstLogin]);

  useEffect(() => {
    if (shopId) fetchStoreListings();
  }, [fetchStoreListings, shopId]);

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
      });

      if (res.status === 200 && res.data?.published === newState) {
        showAlterToast({
          icon: "success",
          title: newState
            ? `"${item.title}" is now visible in your storefront.`
            : `"${item.title}" is now hidden from your storefront.`,
        });
        await fetchStoreListings();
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
            My Store Listings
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
      <Card
        elevation={0}
        sx={{
          border: "1px solid #E2E8F0",
          borderRadius: 2.5,
          bgcolor: "#FFFFFF",
          mb: 3,
          overflow: "hidden",
        }}
      >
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
            variant="scrollable"
            scrollButtons="auto"
            sx={{ maxWidth: "100%", "& .MuiTab-root": { textTransform: "none", fontWeight: 700 } }}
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
                <TableCell align="left" sx={{ ...HEAD_CELL_SX, pl: 2, width: "19%" }}>
                  Storefront Listing
                </TableCell>
                <TableCell align="right" sx={{ ...HEAD_CELL_SX, width: "12.5%" }}>
                  <Stack direction="row" spacing={0.4} alignItems="center" justifyContent="flex-end">
                    <span>Drop Shipping Price</span>
                    <Tooltip title="Drop shipping price floor">
                      <InfoOutlinedIcon sx={{ fontSize: 13, color: "#94A3B8", cursor: "help" }} />
                    </Tooltip>
                  </Stack>
                </TableCell>
                <TableCell align="right" sx={{ ...HEAD_CELL_SX, width: "11.5%" }}>
                  <Stack direction="row" spacing={0.4} alignItems="center" justifyContent="flex-end">
                    <span>Recommended Selling Price (market price)</span>
                    <Tooltip title="Recommended Selling Price (market price)">
                      <InfoOutlinedIcon sx={{ fontSize: 13, color: "#94A3B8", cursor: "help" }} />
                    </Tooltip>
                  </Stack>
                </TableCell>
                <TableCell align="right" sx={{ ...HEAD_CELL_SX, width: "12.5%" }}>
                  Selling Price
                </TableCell>
                <TableCell align="right" sx={{ ...HEAD_CELL_SX, width: "16.5%" }}>
                  Profit &amp; Margin
                </TableCell>
                <TableCell align="center" sx={{ ...HEAD_CELL_SX, width: "10.5%" }}>
                  Central Stock
                </TableCell>
                <TableCell align="center" sx={{ ...HEAD_CELL_SX, width: "11%" }}>
                  Show in Store
                </TableCell>
                <TableCell align="center" sx={{ ...HEAD_CELL_SX, pr: 2, width: "6.5%" }}>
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
                  const primaryImg = (item.images && item.images[0]) || "/no-image.png";

                  return (
                    <TableRow
                      key={item.id}
                      hover
                      sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                    >
                      {/* Storefront Title & Image */}
                      <TableCell align="left" sx={{ ...BODY_CELL_SX, pl: 2, overflow: "hidden" }}>
                        <Stack direction="row" spacing={1.25} alignItems="center">
                          <Box
                            component="img"
                            src={primaryImg}
                            alt={item.title}
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = "https://placehold.co/60x60?text=No+Image";
                            }}
                            sx={{
                              width: 44,
                              height: 44,
                              flexShrink: 0,
                              borderRadius: 1.5,
                              objectFit: "cover",
                              border: "1px solid #E2E8F0",
                              bgcolor: "#F1F5F9",
                            }}
                          />
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Tooltip title={item.title || ""}>
                              <Typography
                                variant="subtitle2"
                                fontWeight={700}
                                color="#0F172A"
                                noWrap
                                sx={{ fontSize: "0.8125rem" }}
                              >
                                {item.title}
                              </Typography>
                            </Tooltip>
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* Drop Shipping Price */}
                      <TableCell align="right" sx={{ ...BODY_CELL_SX, overflow: "hidden" }}>
                        <Typography
                          variant="body2"
                          fontWeight={700}
                          color="#0284C7"
                          noWrap
                          sx={{ fontSize: "0.78rem", fontVariantNumeric: "tabular-nums" }}
                        >
                          {formatLKR(wholesale)}
                        </Typography>
                        <Typography variant="caption" color="#94A3B8" noWrap display="block" sx={{ fontSize: "0.68rem" }}>
                          Cost floor
                        </Typography>
                      </TableCell>

                      {/* Recommended Selling Price */}
                      <TableCell align="right" sx={{ ...BODY_CELL_SX, overflow: "hidden" }}>
                        <Typography
                          variant="body2"
                          color="#475569"
                          fontWeight={600}
                          noWrap
                          sx={{ fontSize: "0.78rem", fontVariantNumeric: "tabular-nums" }}
                        >
                          {formatLKR(suggested)}
                        </Typography>
                        <Typography variant="caption" color="#94A3B8" noWrap display="block" sx={{ fontSize: "0.68rem" }}>
                          Catalog MSRP
                        </Typography>
                      </TableCell>

                      {/* Your Selling Price */}
                      <TableCell align="right" sx={{ ...BODY_CELL_SX, overflow: "hidden" }}>
                        <Typography
                          variant="body2"
                          fontWeight={800}
                          color="#059669"
                          noWrap
                          sx={{ fontSize: "0.78rem", fontVariantNumeric: "tabular-nums" }}
                        >
                          {formatLKR(selling)}
                        </Typography>
                        <Typography variant="caption" color="#64748B" noWrap display="block" sx={{ fontSize: "0.68rem" }}>
                          Storefront price
                        </Typography>
                      </TableCell>

                      {/* Profit & Margin */}
                      <TableCell align="right" sx={{ ...BODY_CELL_SX, overflow: "hidden" }}>
                        <Tooltip title={`+${formatLKR(profit)} (${marginPct.toFixed(1)}%)`}>
                          <Chip
                            icon={<TrendingUpIcon style={{ fontSize: 12 }} />}
                            label={`+${formatLKR(profit)} (${marginPct.toFixed(1)}%)`}
                            size="small"
                            sx={{
                              maxWidth: "100%",
                              height: 22,
                              fontWeight: 700,
                              fontSize: "0.7rem",
                              fontVariantNumeric: "tabular-nums",
                              bgcolor: profit >= 0 ? alpha("#059669", 0.12) : alpha("#DC2626", 0.12),
                              color: profit >= 0 ? "#059669" : "#DC2626",
                              "& .MuiChip-icon": {
                                color: profit >= 0 ? "#059669" : "#DC2626",
                                ml: 0.6,
                              },
                              "& .MuiChip-label": {
                                overflow: "hidden",
                                textOverflow: "ellipsis",
                                px: 0.8,
                              },
                            }}
                          />
                        </Tooltip>
                      </TableCell>

                      {/* Central Stock */}
                      <TableCell align="center" sx={{ ...BODY_CELL_SX, whiteSpace: "nowrap" }}>
                        <Stack direction="row" spacing={0.4} alignItems="center" justifyContent="center">
                          <StockIcon
                            sx={{
                              fontSize: 15,
                              color: item.stock > 0 ? "#64748B" : "#DC2626",
                              flexShrink: 0,
                            }}
                          />
                          <Typography
                            variant="body2"
                            fontWeight={600}
                            noWrap
                            sx={{
                              fontSize: "0.78rem",
                              fontVariantNumeric: "tabular-nums",
                              color: item.stock > 0 ? "#334155" : "#DC2626",
                            }}
                          >
                            {item.stock > 0 ? `${item.stock} in stock` : "Out of stock"}
                          </Typography>
                        </Stack>
                      </TableCell>

                      {/* Show in Store Switch */}
                      <TableCell align="center" sx={{ ...BODY_CELL_SX, whiteSpace: "nowrap" }}>
                        <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="center">
                          {isToggling ? (
                            <CircularProgress size={18} sx={{ color: "#059669", mx: 1 }} />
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
                              height: 22,
                              fontWeight: 700,
                              fontSize: "0.7rem",
                              bgcolor: isLive ? alpha("#059669", 0.12) : "#F1F5F9",
                              color: isLive ? "#059669" : "#64748B",
                              "& .MuiChip-label": { px: 0.8 },
                            }}
                          />
                        </Stack>
                      </TableCell>

                      {/* Action */}
                      <TableCell align="center" sx={{ ...BODY_CELL_SX, pr: 2, whiteSpace: "nowrap" }}>
                        <Tooltip title="Edit Listing (Price, Title, Description, Images)">
                          <IconButton size="small" onClick={() => setEditingProduct(item)} sx={{ color: "#0284C7", p: 0.4 }}>
                            <EditIcon sx={{ fontSize: 18 }} />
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
      <SubVendorCatalogEditModal
        open={Boolean(editingProduct)}
        product={editingProduct}
        shopId={shopId}
        onClose={() => setEditingProduct(null)}
        onSaved={fetchStoreListings}
      />

      {total > 100 && (
        <Pagination
          count={Math.ceil(total / 100)}
          page={page}
          onChange={(_, n) => setPage(n)}
          sx={{
            display: "flex",
            justifyContent: "center",
            "& .MuiPagination-ul": { flexWrap: "wrap", justifyContent: "center" },
          }}
        />
      )}
    </Box>
  );
}
