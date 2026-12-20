import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  Box,
  Button,
  Card,
  CardHeader,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  IconButton,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Typography,
} from "@mui/material";
import {
  ArrowBack as ArrowBackIcon,
  Edit as EditIcon,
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

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);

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
        <Stack direction="row" spacing={1.5} alignItems="center" sx={{ minWidth: 0 }}>
          <IconButton onClick={() => navigate("/central-catalog/products")} sx={{ bgcolor: "#FFFFFF", border: "1px solid #E2E8F0", flexShrink: 0 }}>
            <ArrowBackIcon />
          </IconButton>
          <Box sx={{ minWidth: 0 }}>
            <Typography variant="h5" fontWeight={700} color="#0F172A" sx={{ overflowWrap: "anywhere" }}>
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
        <Grid item xs={12} sm={6} md={4}>
          <Card elevation={0} sx={{ p: 2, borderRadius: 2.5, border: "1px solid #E2E8F0", bgcolor: "#FFFFFF" }}>
            <Typography variant="caption" fontWeight={600} color="#64748B" textTransform="uppercase">
              Drop Shipping Price
            </Typography>
            <Typography variant="h4" fontWeight={800} color="#0284C7" sx={{ mt: 0.5 }}>
              {formatLKR(wholesale)}
            </Typography>
            <Typography variant="caption" color="#94A3B8">
              Base revenue per unit
            </Typography>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
          <Card elevation={0} sx={{ p: 2, borderRadius: 2.5, border: "1px solid #E2E8F0", bgcolor: "#FFFFFF" }}>
            <Typography variant="caption" fontWeight={600} color="#64748B" textTransform="uppercase">
              Recommended Selling Price (market price)
            </Typography>
            <Typography variant="h4" fontWeight={800} color="#0F172A" sx={{ mt: 0.5 }}>
              {formatLKR(msrp)}
            </Typography>
            <Typography variant="caption" color="#059669" fontWeight={600}>
              {marginPct}% Suggested Margin (+{formatLKR(profit)})
            </Typography>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={4}>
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

      </Grid>

      <Card elevation={0} sx={{ border: "1px solid #E2E8F0", borderRadius: 2.5, bgcolor: "#FFFFFF", mb: 3 }}>
        <CardHeader title="Product Overview & Specifications" />
        <Box sx={{ px: { xs: 2, sm: 3 }, pb: { xs: 2, sm: 3 } }}>
            <Grid container spacing={{ xs: 2.5, md: 4 }}>
              {/* Media Preview */}
              <Grid item xs={12} md={5}>
                <Box
                  component="img"
                  src={product.primaryImage || "/no-image.png"}
                  alt={product.title}
                  sx={{
                    width: "100%",
                    height: { xs: 220, sm: 320 },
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
      </Card>
    </Box>
  );
}
