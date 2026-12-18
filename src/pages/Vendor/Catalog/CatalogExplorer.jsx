import { useState, useEffect, useCallback, useMemo, useRef } from "react";
import { useSearchParams } from "react-router-dom";
import {
  Pagination,
  Box,
  Button,
  Card,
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
  ToggleButton,
  ToggleButtonGroup,
  Tooltip,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import {
  AddCircleOutline as NotAddedIcon,
  Apps as AllProductsIcon,
  CalendarTodayOutlined as CalendarIcon,
  CheckCircleOutline as PublishedIcon,
  Clear as ClearIcon,
  EditNote as DraftIcon,
  GridViewOutlined as TileViewIcon,
  NewReleases as NewBadgeIcon,
  Refresh as RefreshIcon,
  Search as SearchIcon,
  Storefront as StorefrontIcon,
  UnfoldLess as CollapseAllIcon,
  UnfoldMore as ExpandAllIcon,
  ViewAgendaOutlined as DateSectionViewIcon,
} from "@mui/icons-material";
import WholesaleCatalogService from "../../../service/WholesaleCatalogService";
import CatalogDateSection from "../../../components/Vendor/Catalog/CatalogDateSection";
import CatalogProductCard from "../../../components/Vendor/Catalog/CatalogProductCard";
import CatalogProductPreviewDrawer from "../../../components/Vendor/Catalog/CatalogProductPreviewDrawer";
import SubVendorCatalogEditModal from "../../../components/Vendor/Catalog/SubVendorCatalogEditModal";
import {
  CATALOG_LISTING_STATUS,
  getCatalogListingStatus,
  groupCatalogProductsByDate,
} from "../../../utils/catalogDateSections";
import { useShopId, useSessionCutoff } from "../../../hooks/useUserData";
import { showAlterToast } from "../../../utils/swalHelper";

const VIEW_MODES = {
  DATE_SECTIONS: "DATE_SECTIONS",
  TILE: "TILE",
};

const VIEW_MODE_STORAGE_KEY = "wholesale_catalog_explorer_view_mode";

function getInitialViewMode() {
  try {
    const saved = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY);
    if (saved === VIEW_MODES.TILE || saved === VIEW_MODES.DATE_SECTIONS) {
      return saved;
    }
  } catch {
    // Ignore storage access failures in restricted environments
  }
  return VIEW_MODES.DATE_SECTIONS;
}

const STATUS_FILTER_OPTIONS = [
  {
    value: "ALL",
    label: "All Products",
    tooltip: "Show all master catalog products (Not Added, Drafts, and Published)",
    color: "#0284C7",
    bg: "#E0F2FE",
    Icon: AllProductsIcon,
  },
  {
    value: CATALOG_LISTING_STATUS.NOT_ADDED,
    label: "Not Added",
    tooltip: "Newly added master products not yet drafted or published",
    color: "#334155",
    bg: "#E2E8F0",
    Icon: NotAddedIcon,
  },
  {
    value: CATALOG_LISTING_STATUS.DRAFT,
    label: "Drafts",
    tooltip: "Products edited or saved as draft, not yet published to your store",
    color: "#4338CA",
    bg: "#E0E7FF",
    Icon: DraftIcon,
  },
  {
    value: CATALOG_LISTING_STATUS.PUBLISHED,
    label: "Published",
    tooltip: "Products currently live and visible in your store",
    color: "#047857",
    bg: "#D1FAE5",
    Icon: PublishedIcon,
  },
];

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
  useEffect(() => {
    let active = true;
    WholesaleCatalogService.getCatalogCategories()
      .then((items) => { if (active) setCategories(items); })
      .catch((error) => console.error("Could not load catalog categories:", error));
    return () => { active = false; };
  }, []);
  const [categoryId, setCategoryId] = useState("ALL");
  const [newOnly, setNewOnly] = useState(() => searchParams.get("new") === "true");
  const [statusFilter, setStatusFilter] = useState("ALL"); // ALL | NOT_ADDED | DRAFT | PUBLISHED
  const [viewMode, setViewMode] = useState(getInitialViewMode);
  const [page, setPage] = useState(1);
  const [limit] = useState(24);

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
      setStatusFilter("ALL");
      if (newParam !== "true") {
        setNewOnly(false);
      }
    }
  }, [highlightId, newParam]);

  // Fetch Catalog & accurate total New Arrivals count
  const fetchCatalog = useCallback(async () => {
    setLoading(true);
    try {
      const normalizedCategoryId = categoryId === "ALL" ? null : categoryId;

      const fetchCatalogPromise =
        statusFilter === CATALOG_LISTING_STATUS.NOT_ADDED
          ? (async () => {
              const batchLimit = 100;
              const firstRes = await WholesaleCatalogService.getVendorCatalog(shopId, {
                page: 1,
                limit: batchLimit,
                q: search,
                categoryId: normalizedCategoryId,
                newOnly,
                publishedFilter: "UNPUBLISHED",
                sort: "newFirst",
                previousLoginAt,
                firstLogin,
              });
              const firstItems = firstRes?.data?.items || [];
              const totalUnpublished = firstRes?.data?.total ?? firstItems.length;
              const extraPages = Math.min(Math.ceil(totalUnpublished / batchLimit), 10);
              let allUnpublished = [...firstItems];

              if (extraPages > 1) {
                const restResponses = await Promise.all(
                  Array.from({ length: extraPages - 1 }, (_, idx) =>
                    WholesaleCatalogService.getVendorCatalog(shopId, {
                      page: idx + 2,
                      limit: batchLimit,
                      q: search,
                      categoryId: normalizedCategoryId,
                      newOnly,
                      publishedFilter: "UNPUBLISHED",
                      sort: "newFirst",
                      previousLoginAt,
                      firstLogin,
                    })
                  )
                );
                restResponses.forEach((res) => {
                  if (res?.data?.items?.length) {
                    allUnpublished = [...allUnpublished, ...res.data.items];
                  }
                });
              }

              const notAddedItems = allUnpublished.filter(
                (item) => getCatalogListingStatus(item) === CATALOG_LISTING_STATUS.NOT_ADDED
              );
              const startIdx = (page - 1) * limit;
              return {
                status: 200,
                data: {
                  items: notAddedItems.slice(startIdx, startIdx + limit),
                  total: notAddedItems.length,
                  page,
                  limit,
                },
              };
            })()
          : WholesaleCatalogService.getVendorCatalog(shopId, {
              page,
              limit,
              q: search,
              categoryId: normalizedCategoryId,
              newOnly,
              listed: statusFilter === CATALOG_LISTING_STATUS.DRAFT,
              publishedFilter:
                statusFilter === CATALOG_LISTING_STATUS.PUBLISHED
                  ? "PUBLISHED"
                  : statusFilter === CATALOG_LISTING_STATUS.DRAFT
                  ? "UNPUBLISHED"
                  : "ALL",
              sort: "newFirst",
              previousLoginAt,
              firstLogin,
            });

      const [catalogRes, newArrivalsRes] = await Promise.all([
        fetchCatalogPromise,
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
        statusFilter === "ALL" &&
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
  }, [shopId, highlightId, page, limit, search, categoryId, newOnly, statusFilter, previousLoginAt, firstLogin]);

  useEffect(() => {
    if (shopId) fetchCatalog();
  }, [fetchCatalog, shopId]);

  useEffect(() => { setPage(1); }, [search, newOnly, categoryId, statusFilter]);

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

  const handleViewModeChange = useCallback((_, nextMode) => {
    if (!nextMode) return;
    setViewMode(nextMode);
    try {
      window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage write errors
    }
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
            Browse master products added by the main vendor. Add new items, save edits as draft, or publish directly to your store.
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
      {/* {firstLogin && (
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
              All master products below are ready for you. Click &quot;Add Product&quot; on any product to customize your
              profit margin, save as a draft, or publish directly to your store.
            </Typography>
          </Box>
        </Card>
      )} */}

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
        <Stack spacing={1.75}>
          {/* Top Row: Search, Category, New Arrivals & Reset */}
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
              placeholder="Search by product title..."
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
                flex: "1 1 240px",
                minWidth: { xs: "100%", sm: 220 },
                bgcolor: "#F8FAFC",
                "& .MuiOutlinedInput-root": { height: 40 },
              }}
            />

            <FormControl
              size="small"
              sx={{
                flex: { xs: "1 1 100%", sm: "0 1 210px" },
                minWidth: 170,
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

            {(!firstLogin && (newProductsCount > 0 || newOnly)) && (
              <Tooltip title="Show only newly added products since your previous login">
                <Box
                  onClick={() => setNewOnly((prev) => !prev)}
                  sx={{
                    height: 40,
                    px: 1.5,
                    flexShrink: 0,
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 1,
                    borderRadius: 1.5,
                    cursor: "pointer",
                    userSelect: "none",
                    border: newOnly ? "1.5px solid #0284C7" : "1px solid #CBD5E1",
                    bgcolor: newOnly ? alpha("#0284C7", 0.08) : "#F8FAFC",
                    transition: "border-color 0.15s, background-color 0.15s",
                    "&:hover": {
                      borderColor: "#0284C7",
                      bgcolor: alpha("#0284C7", 0.06),
                    },
                  }}
                >
                  <Switch
                    size="small"
                    inputProps={{ "aria-label": "New Arrivals Only" }}
                    checked={newOnly}
                    onChange={(e) => {
                      e.stopPropagation();
                      setNewOnly(e.target.checked);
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
                      color: newOnly ? "#0369A1" : "#334155",
                      whiteSpace: "nowrap",
                    }}
                  >
                    New Arrivals
                  </Typography>
                </Box>
              </Tooltip>
            )}

            {(search || categoryId !== "ALL" || statusFilter !== "ALL" || newOnly) && (
              <Button
                size="small"
                variant="text"
                startIcon={<ClearIcon fontSize="small" />}
                onClick={() => {
                  setSearch("");
                  setCategoryId("ALL");
                  setStatusFilter("ALL");
                  setNewOnly(false);
                }}
                sx={{
                  height: 40,
                  textTransform: "none",
                  fontWeight: 600,
                  color: "#64748B",
                  "&:hover": { color: "#0F172A", bgcolor: "#F1F5F9" },
                }}
              >
                Reset
              </Button>
            )}
          </Box>

          <Divider />

          {/* Bottom Row: Segmented Product Status Filter & View Mode Switcher */}
          <Stack
            direction={{ xs: "column", md: "row" }}
            justifyContent="space-between"
            alignItems={{ xs: "flex-start", md: "center" }}
            spacing={1.5}
          >
            <Stack
              direction="row"
              spacing={1}
              alignItems="center"
              flexWrap="wrap"
              useFlexGap
            >
              <Typography
                variant="caption"
                sx={{ fontWeight: 700, color: "#475569", mr: 0.5, textTransform: "uppercase", letterSpacing: 0.3 }}
              >
                Product Status:
              </Typography>
              {STATUS_FILTER_OPTIONS.map((opt) => {
                const isSelected = statusFilter === opt.value;
                const IconComp = opt.Icon;
                return (
                  <Tooltip key={opt.value} title={opt.tooltip}>
                    <Chip
                      clickable
                      icon={
                        <IconComp
                          style={{
                            fontSize: 16,
                            color: isSelected ? opt.color : "#64748B",
                          }}
                        />
                      }
                      label={opt.label}
                      onClick={() => setStatusFilter(opt.value)}
                      sx={{
                        height: 32,
                        px: 0.5,
                        fontWeight: isSelected ? 700 : 600,
                        fontSize: "0.8rem",
                        borderRadius: 1.5,
                        bgcolor: isSelected ? opt.bg : "#F8FAFC",
                        color: isSelected ? opt.color : "#475569",
                        border: isSelected
                          ? `1.5px solid ${alpha(opt.color, 0.55)}`
                          : "1px solid #E2E8F0",
                        "&:hover": {
                          bgcolor: isSelected ? opt.bg : "#F1F5F9",
                        },
                      }}
                    />
                  </Tooltip>
                );
              })}
            </Stack>

            <Stack direction="row" spacing={1} alignItems="center" sx={{ flexShrink: 0 }}>
              <Typography
                variant="caption"
                sx={{ fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: 0.3 }}
              >
                View:
              </Typography>
              <ToggleButtonGroup
                value={viewMode}
                exclusive
                size="small"
                onChange={handleViewModeChange}
                aria-label="Catalog display view"
                sx={{
                  bgcolor: "#F8FAFC",
                  p: 0.35,
                  borderRadius: 1.5,
                  border: "1px solid #E2E8F0",
                  "& .MuiToggleButton-root": {
                    border: "none",
                    borderRadius: "6px !important",
                    px: 1.25,
                    py: 0.5,
                    textTransform: "none",
                    fontSize: "0.78rem",
                    fontWeight: 600,
                    color: "#475569",
                    gap: 0.6,
                    "&.Mui-selected": {
                      bgcolor: "#FFFFFF",
                      color: "#0284C7",
                      fontWeight: 700,
                      boxShadow: "0 1px 3px rgba(15, 23, 42, 0.1)",
                      "&:hover": {
                        bgcolor: "#FFFFFF",
                      },
                    },
                  },
                }}
              >
                <ToggleButton value={VIEW_MODES.DATE_SECTIONS} aria-label="Date-wise section view">
                  <DateSectionViewIcon sx={{ fontSize: 16 }} />
                  <span>Date Sections</span>
                </ToggleButton>
                <ToggleButton value={VIEW_MODES.TILE} aria-label="Tile view">
                  <TileViewIcon sx={{ fontSize: 16 }} />
                  <span>Tile View</span>
                </ToggleButton>
              </ToggleButtonGroup>
            </Stack>
          </Stack>
        </Stack>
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
            {statusFilter === CATALOG_LISTING_STATUS.NOT_ADDED
              ? "No Unadded Master Products Found"
              : statusFilter === CATALOG_LISTING_STATUS.DRAFT
              ? "No Draft Products Found"
              : statusFilter === CATALOG_LISTING_STATUS.PUBLISHED
              ? "No Published Products Found"
              : "No Catalog Products Match Your Filters"}
          </Typography>
          <Typography variant="body2" color="#94A3B8" sx={{ mt: 0.5 }}>
            {newOnly
              ? "No new products added since your previous login."
              : statusFilter === CATALOG_LISTING_STATUS.NOT_ADDED
              ? "All matching master products have already been drafted or published."
              : statusFilter === CATALOG_LISTING_STATUS.DRAFT
              ? "Save any product as a draft to continue editing it before publishing."
              : statusFilter === CATALOG_LISTING_STATUS.PUBLISHED
              ? "Publish any catalog product to make it live in your storefront."
              : "Try resetting your search query or filters."}
          </Typography>
          {(search || categoryId !== "ALL" || statusFilter !== "ALL" || newOnly) && (
            <Button
              variant="outlined"
              size="small"
              onClick={() => {
                setSearch("");
                setCategoryId("ALL");
                setStatusFilter("ALL");
                setNewOnly(false);
              }}
              sx={{ mt: 2, textTransform: "none", fontWeight: 600 }}
            >
              Show All Products
            </Button>
          )}
        </Card>
      ) : viewMode === VIEW_MODES.TILE ? (
        /* Flat Tile View (Grid without date-wise sections) */
        <Grid container spacing={2.5}>
          {products.map((item) => {
            const isHighlighted = Boolean(highlightId) && String(item.id) === String(highlightId);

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
                <CatalogProductCard
                  item={item}
                  isHighlighted={isHighlighted}
                  onView={setPreviewProduct}
                  onEdit={setEditingProduct}
                />
              </Grid>
            );
          })}
        </Grid>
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

      {/* Catalog Product Preview Drawer */}
      <CatalogProductPreviewDrawer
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
