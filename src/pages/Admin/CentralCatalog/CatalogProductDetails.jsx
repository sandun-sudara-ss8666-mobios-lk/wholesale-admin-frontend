import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Typography,
  alpha,
  useTheme,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
  Storefront as StorefrontIcon,
  Inventory2 as InventoryIcon,
  TrendingUp as TrendingUpIcon,
  AttachMoney as MoneyIcon,
  CheckCircle as ActiveIcon,
  OpenInNew as OpenInNewIcon,
} from "@mui/icons-material";
import CentralCatalogService from "../../../service/CentralCatalogService";
import { showAlterToast } from "../../../utils/swalHelper";

function formatLKR(amount) {
  const num = Number(amount) || 0;
  return `LKR ${num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

export default function CatalogProductDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const theme = useTheme();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentTab, setCurrentTab] = useState(0);

  useEffect(() => {
    const fetchDetails = async () => {
      setLoading(true);
      try {
        const res = await CentralCatalogService.getCatalogProductById(id);
        if (res.status === 200 && res.data) {
          setProduct(res.data);
        } else {
          showAlterToast({ icon: "error", title: "Product not found." });
          navigate("/central-catalog/products");
        }
      } catch (err) {
        console.error("Error loading product details:", err);
        showAlterToast({ icon: "error", title: "Could not load product details." });
      } finally {
        setLoading(false);
      }
    };
    fetchDetails();
  }, [id, navigate]);

  if (loading) {
    return (
      <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "80vh" }}>
        <CircularProgress size={44} sx={{ color: "#0284C7" }} />
      </Box>
    );
  }

  if (!product) return null;

  const wholesale = Number(product.wholesalePrice) || 0;
  const msrp = Number(product.suggestedRetailPrice) || 0;
  const profit = msrp - wholesale;
  const marginPct = msrp > 0 ? ((profit / msrp) * 100).toFixed(1) : 0;
  const stock = product.centralStockQty;
  const adoptions = product.subVendorAdoptions || [];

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
        <Stack direction="row" spacing={1.5} alignItems="center">
          <IconButton onClick={() => navigate("/central-catalog/products")} sx={{ bgcolor: "#FFFFFF", border: "1px solid #E2E8F0" }}>
            <ArrowBackIcon />
          </IconButton>
          <Box>
            <Typography variant="h5" fontWeight={700} color="#0F172A">
              {product.title}
            </Typography>
            <Typography variant="body2" color="#64748B">
              Master SKU: <strong>{product.sku}</strong> • {product.category} • {product.brand}
            </Typography>
          </Box>
        </Stack>

        <Stack direction="row" spacing={1.5}>
          <Button
            variant="outlined"
            startIcon={<EditIcon />}
            onClick={() => navigate(`/central-catalog/products/edit/${product.id}`)}
            sx={{ borderColor: "#0284C7", color: "#0284C7", textTransform: "none", fontWeight: 600 }}
          >
            Edit Master Product
          </Button>
        </Stack>
      </Box>

      {/* KPI Stats Summary */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={0} sx={{ p: 2, borderRadius: 2.5, border: "1px solid #E2E8F0", bgcolor: "#FFFFFF" }}>
            <Typography variant="caption" fontWeight={600} color="#64748B" textTransform="uppercase">
              Wholesale Supply Cost
            </Typography>
            <Typography variant="h4" fontWeight={800} color="#0284C7" sx={{ mt: 0.5 }}>
              {formatLKR(wholesale)}
            </Typography>
            <Typography variant="caption" color="#94A3B8">
              A-Z base revenue per unit
            </Typography>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={0} sx={{ p: 2, borderRadius: 2.5, border: "1px solid #E2E8F0", bgcolor: "#FFFFFF" }}>
            <Typography variant="caption" fontWeight={600} color="#64748B" textTransform="uppercase">
              Suggested Retail (MSRP)
            </Typography>
            <Typography variant="h4" fontWeight={800} color="#0F172A" sx={{ mt: 0.5 }}>
              {formatLKR(msrp)}
            </Typography>
            <Typography variant="caption" color="#059669" fontWeight={600}>
              {marginPct}% Suggested Margin (+{formatLKR(profit)})
            </Typography>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={0} sx={{ p: 2, borderRadius: 2.5, border: "1px solid #E2E8F0", bgcolor: "#FFFFFF" }}>
            <Typography variant="caption" fontWeight={600} color="#64748B" textTransform="uppercase">
              Central Warehouse Stock
            </Typography>
            <Typography
              variant="h4"
              fontWeight={800}
              color={stock <= 0 ? "#DC2626" : stock <= (product.lowStockThreshold || 20) ? "#D97706" : "#059669"}
              sx={{ mt: 0.5 }}
            >
              {stock} units
            </Typography>
            <Typography variant="caption" color="#64748B">
              Alert threshold: {product.lowStockThreshold || 20} units
            </Typography>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={0} sx={{ p: 2, borderRadius: 2.5, border: "1px solid #E2E8F0", bgcolor: "#FFFFFF" }}>
            <Typography variant="caption" fontWeight={600} color="#64748B" textTransform="uppercase">
              Sub-Vendor Store Placements
            </Typography>
            <Typography variant="h4" fontWeight={800} color="#6366F1" sx={{ mt: 0.5 }}>
              {adoptions.length} Shops
            </Typography>
            <Typography variant="caption" color="#64748B">
              Active published storefronts
            </Typography>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs */}
      <Card elevation={0} sx={{ border: "1px solid #E2E8F0", borderRadius: 2.5, bgcolor: "#FFFFFF", mb: 3 }}>
        <Tabs
          value={currentTab}
          onChange={(_, val) => setCurrentTab(val)}
          sx={{
            px: 2,
            borderBottom: "1px solid #E2E8F0",
            "& .MuiTab-root": { textTransform: "none", fontWeight: 600, fontSize: "0.95rem" },
          }}
        >
          <Tab label="Product Overview & Specifications" />
          <Tab label={`Sub-Vendor Placements (${adoptions.length})`} />
        </Tabs>

        {/* Tab 0: Overview & Specs */}
        {currentTab === 0 && (
          <Box sx={{ p: 3 }}>
            <Grid container spacing={4}>
              {/* Media Preview */}
              <Grid item xs={12} md={5}>
                <Box
                  component="img"
                  src={product.primaryImage || "https://placehold.co/400x400?text=No+Image"}
                  alt={product.title}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = "https://placehold.co/400x400?text=No+Image";
                  }}
                  sx={{
                    width: "100%",
                    height: 320,
                    borderRadius: 2.5,
                    objectFit: "cover",
                    border: "1px solid #E2E8F0",
                    mb: 2,
                  }}
                />

                {product.galleryImages?.length > 0 && (
                  <Grid container spacing={1}>
                    {product.galleryImages.map((gImg, idx) => (
                      <Grid item xs={3} key={idx}>
                        <Box
                          component="img"
                          src={gImg}
                          alt={`Gallery ${idx}`}
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = "https://placehold.co/150x150?text=No+Image";
                          }}
                          sx={{
                            width: "100%",
                            height: 70,
                            borderRadius: 1.5,
                            objectFit: "cover",
                            border: "1px solid #E2E8F0",
                          }}
                        />
                      </Grid>
                    ))}
                  </Grid>
                )}
              </Grid>

              {/* Details & Specs */}
              <Grid item xs={12} md={7}>
                <Typography variant="h6" fontWeight={700} color="#0F172A" sx={{ mb: 1 }}>
                  About this Product
                </Typography>
                <Typography variant="body1" color="#334155" sx={{ mb: 2, lineHeight: 1.7 }}>
                  {product.description || product.shortDescription}
                </Typography>

                <Divider sx={{ my: 2.5 }} />

                <Typography variant="subtitle1" fontWeight={700} color="#0F172A" sx={{ mb: 1.5 }}>
                  Master Specifications
                </Typography>

                <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #E2E8F0", borderRadius: 2 }}>
                  <Table size="small">
                    <TableBody>
                      {product.specifications?.map((spec, i) => (
                        <TableRow key={i} sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                          <TableCell sx={{ fontWeight: 600, width: "40%", bgcolor: "#F8FAFC" }}>
                            {spec.key}
                          </TableCell>
                          <TableCell>{spec.value}</TableCell>
                        </TableRow>
                      ))}
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600, bgcolor: "#F8FAFC" }}>Shipping Weight</TableCell>
                        <TableCell>{product.shippingWeightKg || 0.5} kg</TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600, bgcolor: "#F8FAFC" }}>Package Dimensions</TableCell>
                        <TableCell>
                          {product.packageDimensionsCm?.length || 10} × {product.packageDimensionsCm?.width || 10} ×{" "}
                          {product.packageDimensionsCm?.height || 10} cm
                        </TableCell>
                      </TableRow>
                      <TableRow>
                        <TableCell sx={{ fontWeight: 600, bgcolor: "#F8FAFC" }}>Barcode / UPC</TableCell>
                        <TableCell>{product.barcode || "N/A"}</TableCell>
                      </TableRow>
                    </TableBody>
                  </Table>
                </TableContainer>

                <Box sx={{ mt: 3 }}>
                  <Typography variant="subtitle2" fontWeight={600} color="#64748B" sx={{ mb: 1 }}>
                    Search Tags:
                  </Typography>
                  <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                    {product.tags?.map((t, i) => (
                      <Chip key={i} label={`#${t}`} size="small" sx={{ bgcolor: "#F1F5F9", color: "#475569" }} />
                    ))}
                  </Stack>
                </Box>
              </Grid>
            </Grid>
          </Box>
        )}

        {/* Tab 1: Sub-Vendor Placements (BR-06) */}
        {currentTab === 1 && (
          <Box sx={{ p: 3 }}>
            <Box sx={{ mb: 2.5 }}>
              <Typography variant="subtitle1" fontWeight={700} color="#0F172A">
                Active Sub-Vendor Store Placements
              </Typography>
              <Typography variant="body2" color="#64748B">
                Sub-vendors who have selected this catalog product, customized their listings, and published them for sale (BR-05 & BR-06).
              </Typography>
            </Box>

            {adoptions.length === 0 ? (
              <Box sx={{ p: 6, textAlign: "center" }}>
                <StorefrontIcon sx={{ fontSize: 48, color: "#CBD5E1", mb: 1.5 }} />
                <Typography variant="subtitle1" fontWeight={600} color="#475569">
                  No Sub-Vendor Placements Yet
                </Typography>
                <Typography variant="body2" color="#94A3B8">
                  When sub-vendors browse the central catalog and publish this item, their shop details and custom selling prices will show up here.
                </Typography>
              </Box>
            ) : (
              <TableContainer component={Paper} elevation={0} sx={{ border: "1px solid #E2E8F0", borderRadius: 2 }}>
                <Table>
                  <TableHead sx={{ bgcolor: "#F8FAFC" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Sub-Vendor Shop</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Custom Listing Title in Store</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Wholesale Cost</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Sub-Vendor Retail Price</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Sub-Vendor Margin</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Units Sold</TableCell>
                      <TableCell sx={{ fontWeight: 700 }}>Published Date</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {adoptions.map((adv, idx) => {
                      const selling = Number(adv.subVendorSellingPrice) || 0;
                      const vendorProfit = selling - wholesale;
                      const vendorMargin = selling > 0 ? ((vendorProfit / selling) * 100).toFixed(1) : 0;
                      return (
                        <TableRow key={idx} hover>
                          <TableCell sx={{ fontWeight: 600, color: "#0F172A" }}>
                            {adv.shopName}
                            <Typography variant="caption" color="#94A3B8" display="block">
                              Shop ID #{adv.shopId}
                            </Typography>
                          </TableCell>
                          <TableCell sx={{ color: "#334155" }}>
                            <strong>{adv.subVendorCustomTitle}</strong>
                          </TableCell>
                          <TableCell sx={{ color: "#0284C7", fontWeight: 600 }}>
                            {formatLKR(wholesale)}
                          </TableCell>
                          <TableCell sx={{ color: "#059669", fontWeight: 700 }}>
                            {formatLKR(selling)}
                          </TableCell>
                          <TableCell>
                            <Chip
                              label={`+${vendorMargin}% (+${formatLKR(vendorProfit)})`}
                              size="small"
                              sx={{
                                fontWeight: 700,
                                bgcolor: alpha("#059669", 0.12),
                                color: "#059669",
                              }}
                            />
                          </TableCell>
                          <TableCell sx={{ fontWeight: 600 }}>{adv.salesCount || 0} units</TableCell>
                          <TableCell sx={{ color: "#64748B", fontSize: "0.85rem" }}>
                            {new Date(adv.publishedAt).toLocaleDateString()}
                          </TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </TableContainer>
            )}
          </Box>
        )}
      </Card>
    </Box>
  );
}
