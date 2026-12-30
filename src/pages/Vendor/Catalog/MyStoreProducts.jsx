import { useState, useEffect, useCallback, useMemo } from "react";
import { useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import {
  Box,
  Button,
  Chip,
  CircularProgress,
  IconButton,
  InputAdornment,
  MenuItem,
  Pagination,
  Paper,
  Select,
  Skeleton,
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
  Add as AddIcon,
  CheckCircleOutline as CheckCircleIcon,
  Close as CloseIcon,
  Edit as EditIcon,
  ErrorOutline as ErrorOutlineIcon,
  Facebook as FacebookIcon,
  InfoOutlined as InfoOutlinedIcon,
  Inventory2Outlined as StockIcon,
  OpenInNew as OpenInNewIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  StorefrontOutlined as MarketplaceIcon,
  TrendingUp as TrendingUpIcon,
  VisibilityOutlined as ViewIcon,
} from "@mui/icons-material";
import NoData from "../../../assets/images/nodata.png";
import WholesaleCatalogService from "../../../service/WholesaleCatalogService";
import MetaService from "../../../service/MetaService";
import CatalogProductPreviewDrawer from "../../../components/Vendor/Catalog/CatalogProductPreviewDrawer";
import SubVendorCatalogEditModal from "../../../components/Vendor/Catalog/SubVendorCatalogEditModal";
import FacebookPostConfirmDialog from "../../../components/Vendor/Catalog/FacebookPostConfirmDialog";
import MarketplaceListingDialog from "../../../components/Vendor/Catalog/MarketplaceListingDialog";
import { useShopId, useSessionCutoff } from "../../../hooks/useUserData";
import { showAlterToast } from "../../../utils/swalHelper";
import {
  indexPostsByProductId,
  isMainVendorOwner,
} from "../../../utils/metaConnection";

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

const TABLE_COLUMNS = [
  { id: "listing", label: "Storefront Listing", align: "left" },
  {
    id: "dropShippingPrice",
    label: (
      <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="flex-end" sx={{ display: "inline-flex" }}>
        <span>Drop Shipping Price</span>
        <Tooltip title="Drop shipping price floor">
          <InfoOutlinedIcon sx={{ fontSize: 13, color: "#94A3B8", cursor: "help" }} />
        </Tooltip>
      </Stack>
    ),
    align: "right",
  },
  {
    id: "recommendedSellingPrice",
    label: (
      <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="flex-end" sx={{ display: "inline-flex" }}>
        <span>Recommended Selling Price (market price)</span>
        <Tooltip title="Recommended Selling Price (market price)">
          <InfoOutlinedIcon sx={{ fontSize: 13, color: "#94A3B8", cursor: "help" }} />
        </Tooltip>
      </Stack>
    ),
    align: "right",
  },
  { id: "sellingPrice", label: "Selling Price", align: "right" },
  { id: "profitMargin", label: "Profit & Margin", align: "right" },
  { id: "centralStock", label: "Central Stock", align: "center" },
  { id: "showInStore", label: "Show in Store", align: "center" },
  { id: "actions", label: "Actions", align: "center" },
];

export default function MyStoreProducts() {
  const navigate = useNavigate();
  const theme = useTheme();
  const shopId = useShopId();
  const userData = useSelector((state) => state.auth?.userData);
  const canPublishToFacebook = isMainVendorOwner(userData);
  const shopSlug = userData?.shop?.slug || "";
  const { previousLoginAt, firstLogin } = useSessionCutoff();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [tabStatus, setTabStatus] = useState("ALL"); // 'ALL' | 'PUBLISHED' | 'UNPUBLISHED'
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [togglingId, setTogglingId] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [previewProduct, setPreviewProduct] = useState(null);
  const [postsByProductId, setPostsByProductId] = useState({});
  const [facebookPostProduct, setFacebookPostProduct] = useState(null);
  const [marketplaceProduct, setMarketplaceProduct] = useState(null);

  const tableColumns = useMemo(() => {
    if (!canPublishToFacebook) return TABLE_COLUMNS;
    return [
      ...TABLE_COLUMNS.slice(0, -1),
      { id: "facebook", label: "Facebook", align: "center" },
      TABLE_COLUMNS[TABLE_COLUMNS.length - 1],
    ];
  }, [canPublishToFacebook]);

  const fetchMetaPosts = useCallback(async () => {
    if (!canPublishToFacebook) return;
    try {
      const res = await MetaService.listProductPosts();
      setPostsByProductId(indexPostsByProductId(res?.posts));
    } catch {
      // Non-fatal: table remains usable even if Meta integration is not configured yet
    }
  }, [canPublishToFacebook]);

  const fetchStoreListings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await WholesaleCatalogService.getVendorCatalog(shopId, {
        page,
        listed: true,
        limit,
        q: search,
        publishedFilter: tabStatus,
        previousLoginAt,
        firstLogin,
      });

      if (res.status === 200 && res.data?.items) {
        setProducts(res.data.items);
        setTotal(Number(res.data.total) || 0);
      }
    } catch (err) {
      console.error("Error fetching store listings:", err);
      showAlterToast({ icon: "error", title: "Could not load store listings." });
    } finally {
      setLoading(false);
    }
  }, [shopId, page, limit, tabStatus, search, previousLoginAt, firstLogin]);

  useEffect(() => {
    if (shopId) fetchStoreListings();
  }, [fetchStoreListings, shopId]);

  useEffect(() => {
    fetchMetaPosts();
  }, [fetchMetaPosts]);

  const handleMetaPostUpdated = useCallback((productId, savedPost) => {
    if (!productId || !savedPost) return;
    setPostsByProductId((prev) => ({
      ...prev,
      [productId]: savedPost,
    }));
  }, []);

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

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const bodyCellSx = {
    py: "7px",
    px: "14px",
    fontSize: "11px",
    lineHeight: "15px",
    color: "#526171",
    borderBottom: "1px solid #e8ecf0",
    verticalAlign: "middle",
    whiteSpace: "nowrap",
    "@container (min-width: 961px)": {
      fontSize: "12.5px",
    },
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

      {/* Listings Table Card (consistent with Orders page) */}
      <Paper
        elevation={0}
        sx={{
          containerType: "inline-size",
          borderRadius: "21px",
          border: "1px solid #e4e8ed",
          bgcolor: "#FFFFFF",
          boxShadow: "none",
          overflow: "hidden",
        }}
      >
        {/* Toolbar */}
        <Box
          sx={{
            px: "20px",
            py: "14px",
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "16px",
            "@container (max-width: 680px)": {
              flexDirection: "column",
              alignItems: "stretch",
              gap: "12px",
            },
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "10px",
              flexWrap: "wrap",
            }}
          >
            <Typography
              component="h2"
              sx={{
                fontSize: "19px",
                fontWeight: 700,
                color: "#17212e",
                m: 0,
                lineHeight: 1.3,
              }}
            >
              Store Listings
            </Typography>
            {!loading && (
              <Box
                component="span"
                sx={{
                  display: "inline-block",
                  borderRadius: "20px",
                  fontSize: "10px",
                  px: "8px",
                  py: "4px",
                  lineHeight: "15px",
                  fontWeight: 600,
                  whiteSpace: "nowrap",
                  bgcolor: "#fff7e9",
                  color: "#b7720d",
                }}
              >
                {total} {total === 1 ? "listing" : "listings"}
              </Box>
            )}
          </Box>

          <Stack
            direction="row"
            spacing={1.25}
            useFlexGap
            alignItems="center"
            justifyContent="flex-end"
            sx={{
              flexShrink: 0,
              "@container (max-width: 680px)": {
                width: "100%",
                flexWrap: "wrap",
                justifyContent: "stretch",
              },
            }}
          >
            <TextField
              size="small"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search listings..."
              inputProps={{ "aria-label": "Search listings" }}
              sx={{
                width: 305,
                "@container (max-width: 680px)": {
                  width: "100%",
                },
                "& .MuiOutlinedInput-root": {
                  height: 38,
                  borderRadius: "24px",
                  bgcolor: "#FFFFFF",
                  fontSize: "12px",
                  color: "#17212e",
                  transition: "border-color 0.15s ease, box-shadow 0.15s ease",
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#dce1e6",
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#9ba6b2",
                  },
                  "&.Mui-focused": {
                    bgcolor: "#FFFFFF",
                    boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.12)}`,
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: "primary.main",
                    borderWidth: "1.5px",
                  },
                },
                "& .MuiInputBase-input": {
                  py: 0,
                },
                "& .MuiInputBase-input::placeholder": {
                  color: "#9ba6b2",
                  opacity: 1,
                },
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start" sx={{ mr: 0.75 }}>
                    <SearchIcon sx={{ fontSize: 17, color: "#9ba6b2" }} />
                  </InputAdornment>
                ),
                endAdornment: search ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      aria-label="Clear search"
                      onClick={() => {
                        setSearch("");
                        setPage(1);
                      }}
                      sx={{ p: 0.35, color: "#76818c", "&:hover": { color: "#17212e" } }}
                    >
                      <CloseIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
            />
          </Stack>
        </Box>

        {/* Status Filter Tabs */}
        <Box sx={{ px: "20px", borderTop: "1px solid #f0f2f5" }}>
          <Tabs
            value={tabStatus}
            onChange={(_, val) => {
              setTabStatus(val);
              setPage(1);
            }}
            variant="scrollable"
            scrollButtons="auto"
            sx={{
              minHeight: 42,
              maxWidth: "100%",
              "& .MuiTab-root": {
                minHeight: 42,
                py: 1,
                textTransform: "none",
                fontWeight: 600,
                fontSize: "12.5px",
                color: "#596575",
              },
              "& .MuiTab-root.Mui-selected": {
                color: "primary.main",
                fontWeight: 700,
              },
            }}
          >
            <Tab label="All Catalog Listings" value="ALL" />
            <Tab label="Live on Storefront" value="PUBLISHED" />
            <Tab label="Hidden / Off" value="UNPUBLISHED" />
          </Tabs>
        </Box>

        {/* Table Section */}
        <TableContainer
          sx={{
            overflowX: "auto",
            scrollbarColor: "#bfc6cd #f4f5f7",
            scrollbarWidth: "thin",
          }}
        >
          <Table sx={{ minWidth: 960, tableLayout: "auto" }}>
            <TableHead>
              <TableRow sx={{ bgcolor: "#f8fafc" }}>
                {tableColumns.map((col) => (
                  <TableCell
                    key={col.id}
                    align={col.align}
                    sx={{
                      py: "10px",
                      px: "14px",
                      fontWeight: 600,
                      fontSize: "11px",
                      letterSpacing: "0.15px",
                      lineHeight: "16px",
                      color: "#596575",
                      bgcolor: "#f8fafc",
                      whiteSpace: "nowrap",
                      borderTop: "1px solid #f0f2f5",
                      borderBottom: "1px solid #e1e6ec",
                      "@container (min-width: 961px)": {
                        fontSize: "12px",
                      },
                    }}
                  >
                    {col.label}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                Array.from({ length: 5 }).map((_, rowIdx) => (
                  <TableRow key={rowIdx}>
                    <TableCell sx={bodyCellSx}>
                      <Stack direction="row" spacing={1.25} alignItems="center">
                        <Skeleton variant="rounded" width={40} height={40} />
                        <Skeleton width={140} />
                      </Stack>
                    </TableCell>
                    <TableCell align="right" sx={bodyCellSx}>
                      <Skeleton width={85} sx={{ ml: "auto" }} />
                    </TableCell>
                    <TableCell align="right" sx={bodyCellSx}>
                      <Skeleton width={85} sx={{ ml: "auto" }} />
                    </TableCell>
                    <TableCell align="right" sx={bodyCellSx}>
                      <Skeleton width={85} sx={{ ml: "auto" }} />
                    </TableCell>
                    <TableCell align="right" sx={bodyCellSx}>
                      <Skeleton width={115} height={22} sx={{ ml: "auto", borderRadius: 4 }} />
                    </TableCell>
                    <TableCell align="center" sx={bodyCellSx}>
                      <Skeleton width={75} sx={{ mx: "auto" }} />
                    </TableCell>
                    <TableCell align="center" sx={bodyCellSx}>
                      <Skeleton width={90} height={24} sx={{ mx: "auto", borderRadius: 4 }} />
                    </TableCell>
                    {canPublishToFacebook && (
                      <TableCell align="center" sx={bodyCellSx}>
                        <Skeleton width={160} height={26} sx={{ mx: "auto", borderRadius: 2 }} />
                      </TableCell>
                    )}
                    <TableCell align="center" sx={bodyCellSx}>
                      <Skeleton width={56} height={24} sx={{ mx: "auto", borderRadius: 2 }} />
                    </TableCell>
                  </TableRow>
                ))
              ) : products.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={tableColumns.length}
                    align="center"
                    sx={{ py: "50px", px: 2, borderBottom: "1px solid #e8ecf0", color: "#85919d" }}
                  >
                    <Stack spacing={1} alignItems="center">
                      <Box
                        component="img"
                        src={NoData}
                        alt="No listings found"
                        sx={{ width: 120, opacity: 0.85, mb: 0.5 }}
                      />
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, fontSize: "14px", color: "#17212e" }}>
                        No listings found
                      </Typography>
                      <Typography variant="body2" sx={{ color: "#85919d", fontSize: "12px" }}>
                        All central catalog products are automatically available for your shop.
                      </Typography>
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => navigate("/catalog/browse")}
                        sx={{
                          mt: 0.5,
                          borderRadius: "11px",
                          textTransform: "none",
                          fontWeight: 600,
                          fontSize: "12px",
                          color: "#0284C7",
                          borderColor: "#0284C7",
                        }}
                      >
                        Browse Central Catalog
                      </Button>
                    </Stack>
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
                  const postRecord = item.listingId ? postsByProductId[item.listingId] : null;

                  return (
                    <TableRow
                      key={item.id}
                      hover
                      sx={{
                        transition: "background-color 0.15s ease",
                        "&:hover": { bgcolor: "#f7fbfc" },
                      }}
                    >
                      {/* Storefront Title & Image */}
                      <TableCell align="left" sx={{ ...bodyCellSx, minWidth: 200, maxWidth: 280 }}>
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
                              width: 40,
                              height: 40,
                              flexShrink: 0,
                              borderRadius: 1.5,
                              objectFit: "cover",
                              border: "1px solid #e4e8ed",
                              bgcolor: "#F1F5F9",
                            }}
                          />
                          <Box sx={{ minWidth: 0, flex: 1 }}>
                            <Tooltip title={item.title || ""}>
                              <Typography
                                variant="subtitle2"
                                fontWeight={600}
                                color="#253444"
                                noWrap
                                sx={{ fontSize: "inherit", lineHeight: "16px" }}
                              >
                                {item.title}
                              </Typography>
                            </Tooltip>
                          </Box>
                        </Stack>
                      </TableCell>

                      {/* Drop Shipping Price */}
                      <TableCell align="right" sx={bodyCellSx}>
                        <Typography
                          variant="body2"
                          fontWeight={700}
                          color="#0284C7"
                          noWrap
                          sx={{ fontSize: "inherit", fontVariantNumeric: "tabular-nums", lineHeight: "15px" }}
                        >
                          {formatLKR(wholesale)}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="#76818c"
                          noWrap
                          display="block"
                          sx={{ fontSize: "11px", lineHeight: "14px" }}
                        >
                          Cost floor
                        </Typography>
                      </TableCell>

                      {/* Recommended Selling Price */}
                      <TableCell align="right" sx={bodyCellSx}>
                        <Typography
                          variant="body2"
                          color="#253444"
                          fontWeight={600}
                          noWrap
                          sx={{ fontSize: "inherit", fontVariantNumeric: "tabular-nums", lineHeight: "15px" }}
                        >
                          {formatLKR(suggested)}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="#76818c"
                          noWrap
                          display="block"
                          sx={{ fontSize: "11px", lineHeight: "14px" }}
                        >
                          Catalog MSRP
                        </Typography>
                      </TableCell>

                      {/* Your Selling Price */}
                      <TableCell align="right" sx={bodyCellSx}>
                        <Typography
                          variant="body2"
                          fontWeight={700}
                          color="#059669"
                          noWrap
                          sx={{ fontSize: "inherit", fontVariantNumeric: "tabular-nums", lineHeight: "15px" }}
                        >
                          {formatLKR(selling)}
                        </Typography>
                        <Typography
                          variant="caption"
                          color="#76818c"
                          noWrap
                          display="block"
                          sx={{ fontSize: "11px", lineHeight: "14px" }}
                        >
                          Storefront price
                        </Typography>
                      </TableCell>

                      {/* Profit & Margin */}
                      <TableCell align="right" sx={bodyCellSx}>
                        <Tooltip title={`+${formatLKR(profit)} (${marginPct.toFixed(1)}%)`}>
                          <Chip
                            icon={<TrendingUpIcon style={{ fontSize: 12 }} />}
                            label={`+${formatLKR(profit)} (${marginPct.toFixed(1)}%)`}
                            size="small"
                            sx={{
                              height: "auto",
                              minHeight: 22,
                              fontWeight: 600,
                              fontSize: "11px",
                              lineHeight: "14px",
                              borderRadius: "20px",
                              fontVariantNumeric: "tabular-nums",
                              bgcolor: profit >= 0 ? "#e9faf3" : "#fdecec",
                              color: profit >= 0 ? "#078d6d" : "#DC2626",
                              "& .MuiChip-icon": {
                                color: profit >= 0 ? "#078d6d" : "#DC2626",
                                ml: 0.75,
                              },
                              "& .MuiChip-label": {
                                px: "9px",
                                py: "2px",
                              },
                            }}
                          />
                        </Tooltip>
                      </TableCell>

                      {/* Central Stock */}
                      <TableCell align="center" sx={bodyCellSx}>
                        <Stack direction="row" spacing={0.5} alignItems="center" justifyContent="center">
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
                              fontSize: "inherit",
                              fontVariantNumeric: "tabular-nums",
                              color: item.stock > 0 ? "#253444" : "#DC2626",
                            }}
                          >
                            {item.stock > 0 ? `${item.stock} in stock` : "Out of stock"}
                          </Typography>
                        </Stack>
                      </TableCell>

                      {/* Show in Store Switch */}
                      <TableCell align="center" sx={bodyCellSx}>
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
                              height: "auto",
                              minHeight: 22,
                              fontWeight: 600,
                              fontSize: "11px",
                              lineHeight: "14px",
                              borderRadius: "20px",
                              bgcolor: isLive ? "#e9faf3" : "#f0f2f5",
                              color: isLive ? "#078d6d" : "#6b7580",
                              "& .MuiChip-label": { px: "9px", py: "2px" },
                            }}
                          />
                        </Stack>
                      </TableCell>

                      {/* Facebook Page & Marketplace (Main Vendor only) */}
                      {canPublishToFacebook && (
                        <TableCell align="center" sx={bodyCellSx}>
                          <Stack
                            direction="row"
                            spacing={0.75}
                            alignItems="center"
                            justifyContent="center"
                            flexWrap="wrap"
                            useFlexGap
                          >
                            {isLive && item.listingId && (
                              postRecord?.status === "POSTED" ? (
                                <Tooltip
                                  title={
                                    postRecord.postUrl
                                      ? "Posted to Facebook Page — click to view post"
                                      : "Posted to Facebook Page"
                                  }
                                >
                                  <Chip
                                    component={postRecord.postUrl ? "a" : "div"}
                                    href={postRecord.postUrl || undefined}
                                    target={postRecord.postUrl ? "_blank" : undefined}
                                    rel={postRecord.postUrl ? "noopener noreferrer" : undefined}
                                    clickable={Boolean(postRecord.postUrl)}
                                    icon={<CheckCircleIcon style={{ fontSize: 13 }} />}
                                    label={
                                      <Box
                                        component="span"
                                        sx={{ display: "inline-flex", alignItems: "center", gap: 0.4 }}
                                      >
                                        <span>Posted</span>
                                        {postRecord.postUrl && (
                                          <OpenInNewIcon sx={{ fontSize: 12 }} />
                                        )}
                                      </Box>
                                    }
                                    size="small"
                                    sx={{
                                      height: 26,
                                      fontWeight: 600,
                                      fontSize: "11px",
                                      borderRadius: "14px",
                                      textDecoration: "none",
                                      bgcolor: "#e9faf3",
                                      color: "#078d6d",
                                      border: "1px solid #a7f3d0",
                                      "& .MuiChip-icon": { color: "#078d6d" },
                                    }}
                                  />
                                </Tooltip>
                              ) : postRecord?.status === "FAILED" ? (
                                <>
                                  <Tooltip
                                    title={
                                      postRecord.errorMessage ||
                                      "Facebook Page post failed"
                                    }
                                  >
                                    <Chip
                                      icon={<ErrorOutlineIcon style={{ fontSize: 13 }} />}
                                      label="Failed"
                                      size="small"
                                      sx={{
                                        height: 24,
                                        fontWeight: 600,
                                        fontSize: "11px",
                                        bgcolor: "#fef2f2",
                                        color: "#dc2626",
                                        border: "1px solid #fecaca",
                                        "& .MuiChip-icon": { color: "#dc2626" },
                                      }}
                                    />
                                  </Tooltip>
                                  <Button
                                    size="small"
                                    variant="outlined"
                                    startIcon={<RefreshIcon sx={{ fontSize: 14 }} />}
                                    onClick={() => setFacebookPostProduct(item)}
                                    sx={{
                                      textTransform: "none",
                                      fontSize: "11px",
                                      fontWeight: 600,
                                      py: "2px",
                                      px: 1,
                                      minHeight: 26,
                                      borderRadius: "8px",
                                      color: "#b45309",
                                      borderColor: "#f59e0b",
                                      "&:hover": {
                                        borderColor: "#d97706",
                                        bgcolor: "#fffbeb",
                                      },
                                    }}
                                  >
                                    Retry
                                  </Button>
                                </>
                              ) : (
                                <Button
                                  size="small"
                                  variant="outlined"
                                  disabled={postRecord?.status === "PENDING"}
                                  startIcon={<FacebookIcon sx={{ fontSize: 14 }} />}
                                  onClick={() => setFacebookPostProduct(item)}
                                  sx={{
                                    textTransform: "none",
                                    fontSize: "11px",
                                    fontWeight: 600,
                                    py: "2px",
                                    px: 1,
                                    minHeight: 26,
                                    borderRadius: "8px",
                                    color: "#1877F2",
                                    borderColor: alpha("#1877F2", 0.45),
                                    "&:hover": {
                                      borderColor: "#1877F2",
                                      bgcolor: alpha("#1877F2", 0.06),
                                    },
                                  }}
                                >
                                  {postRecord?.status === "PENDING"
                                    ? "Posting..."
                                    : "Post to Facebook Page"}
                                </Button>
                              )
                            )}

                            <Button
                              size="small"
                              variant="outlined"
                              startIcon={<MarketplaceIcon sx={{ fontSize: 14 }} />}
                              onClick={() => setMarketplaceProduct(item)}
                              sx={{
                                textTransform: "none",
                                fontSize: "11px",
                                fontWeight: 600,
                                py: "2px",
                                px: 1,
                                minHeight: 26,
                                borderRadius: "8px",
                                color: "#334155",
                                borderColor: "#CBD5E1",
                                "&:hover": {
                                  borderColor: "#94A3B8",
                                  bgcolor: "#F8FAFC",
                                },
                              }}
                            >
                              List on Marketplace
                            </Button>
                          </Stack>
                        </TableCell>
                      )}

                      {/* Action */}
                      <TableCell align="center" sx={bodyCellSx}>
                        <Box sx={{ display: "inline-flex", alignItems: "center", gap: 0.5, whiteSpace: "nowrap" }}>
                          <Tooltip title="View Product Details & Share">
                            <IconButton
                              size="small"
                              onClick={() => setPreviewProduct(item)}
                              sx={{ color: "#475569", p: 0.4, "&:focus": { outline: "none" } }}
                            >
                              <ViewIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                          </Tooltip>
                          <Tooltip title="Edit Listing (Price, Title, Description, Images)">
                            <IconButton
                              size="small"
                              onClick={() => setEditingProduct(item)}
                              sx={{ color: "#0284C7", p: 0.4, "&:focus": { outline: "none" } }}
                            >
                              <EditIcon sx={{ fontSize: 18 }} />
                            </IconButton>
                          </Tooltip>
                        </Box>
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
            px: "20px",
            py: "11px",
            bgcolor: "#fbfcfe",
            color: "#8993a0",
            fontSize: "11px",
            display: "flex",
            flexWrap: "wrap",
            flexDirection: { xs: "column", sm: "row" },
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
          }}
        >
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: "12px",
              flexWrap: "wrap",
              justifyContent: { xs: "center", sm: "flex-start" },
            }}
          >
            <Stack direction="row" spacing={1} alignItems="center">
              <Typography
                component="label"
                htmlFor="listings-rows-per-page"
                sx={{ color: "#8993a0", fontSize: "11px", fontWeight: 500, whiteSpace: "nowrap" }}
              >
                Rows per page:
              </Typography>
              <Select
                id="listings-rows-per-page"
                value={limit}
                onChange={(e) => {
                  setLimit(Number(e.target.value));
                  setPage(1);
                }}
                size="small"
                sx={{
                  height: 30,
                  minWidth: 64,
                  borderRadius: "14px",
                  bgcolor: "#FFFFFF",
                  fontSize: "11px",
                  fontWeight: 600,
                  color: "#536172",
                  "& .MuiSelect-select": {
                    py: "5px",
                    pl: "12px",
                    pr: "28px !important",
                  },
                  "& .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#dce1e6",
                  },
                  "&:hover .MuiOutlinedInput-notchedOutline": {
                    borderColor: "#9ba6b2",
                  },
                  "&.Mui-focused .MuiOutlinedInput-notchedOutline": {
                    borderColor: "primary.main",
                    borderWidth: "1.5px",
                  },
                }}
              >
                <MenuItem value={10} sx={{ fontSize: "12px" }}>10</MenuItem>
                <MenuItem value={25} sx={{ fontSize: "12px" }}>25</MenuItem>
                <MenuItem value={50} sx={{ fontSize: "12px" }}>50</MenuItem>
                <MenuItem value={100} sx={{ fontSize: "12px" }}>100</MenuItem>
              </Select>
            </Stack>

            <Typography
              component="span"
              sx={{ color: "#8993a0", fontSize: "11px", textAlign: { xs: "center", sm: "left" } }}
            >
              Showing {products.length} {products.length === 1 ? "listing" : "listings"} · Page {page} of {totalPages}
            </Typography>
          </Box>

          <Pagination
            count={totalPages}
            page={page}
            color="primary"
            shape="rounded"
            size="small"
            onChange={(_, newPage) => setPage(newPage)}
            sx={{
              "& .MuiPagination-ul": {
                flexWrap: "wrap",
                justifyContent: "center",
                gap: "4px",
              },
              "& .MuiPaginationItem-root": {
                fontSize: "11px",
                fontWeight: 600,
                minWidth: 28,
                height: 28,
                borderRadius: "8px",
                color: "#536172",
                "&:hover": {
                  bgcolor: "#eff8fa",
                  color: "#17212e",
                },
                "&.Mui-selected": {
                  color: "primary.contrastText",
                },
              },
              "& .MuiPaginationItem-previousNext": {
                bgcolor: "#eff8fa",
                color: "#2592a3",
                "&:hover": {
                  bgcolor: "#e1f2f5",
                },
                "&.Mui-disabled": {
                  opacity: 0.45,
                  bgcolor: "#eff8fa",
                },
              },
            }}
          />
        </Box>
      </Paper>

      {/* View Product Details Drawer */}
      <CatalogProductPreviewDrawer
        open={Boolean(previewProduct)}
        product={previewProduct}
        shopId={shopId}
        onClose={() => setPreviewProduct(null)}
        onEdit={(prod) => setEditingProduct(prod)}
      />

      {/* Edit Listing Drawer */}
      <SubVendorCatalogEditModal
        open={Boolean(editingProduct)}
        product={editingProduct}
        shopId={shopId}
        onClose={() => setEditingProduct(null)}
        onSaved={fetchStoreListings}
      />

      {/* Facebook Page Post Confirmation Dialog */}
      {canPublishToFacebook && (
        <FacebookPostConfirmDialog
          open={Boolean(facebookPostProduct)}
          product={facebookPostProduct}
          postRecord={
            facebookPostProduct?.listingId
              ? postsByProductId[facebookPostProduct.listingId] || null
              : null
          }
          onClose={() => setFacebookPostProduct(null)}
          onPostUpdated={handleMetaPostUpdated}
        />
      )}

      {/* Facebook Marketplace Manual Helper Dialog */}
      {canPublishToFacebook && (
        <MarketplaceListingDialog
          open={Boolean(marketplaceProduct)}
          product={marketplaceProduct}
          shopSlug={shopSlug}
          onClose={() => setMarketplaceProduct(null)}
        />
      )}
    </Box>
  );
}
