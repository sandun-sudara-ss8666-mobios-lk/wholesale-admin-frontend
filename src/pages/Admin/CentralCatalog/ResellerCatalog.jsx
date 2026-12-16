import { useEffect, useState } from "react";
import {
  Box,
  Card,
  Chip,
  CircularProgress,
  FormControl,
  Grid,
  InputAdornment,
  InputLabel,
  MenuItem,
  Pagination,
  Select,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from "@mui/material";
import { Search as SearchIcon } from "@mui/icons-material";
import ResellerCatalogService from "../../../service/ResellerCatalogService";
import { showAlterToast } from "../../../utils/swalHelper";

const PAGE_SIZE = 10;

function formatLKR(value) {
  const amount = Number(value);
  if (!Number.isFinite(amount)) return "—";
  return `LKR ${amount.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getPriceComparison(row) {
  const sellingPrice = Number(row.resellerSellingPrice);
  const marketPrice = Number(row.suggestedMarketPrice);
  if (
    !Number.isFinite(sellingPrice) ||
    !Number.isFinite(marketPrice) ||
    marketPrice <= 0
  ) {
    return {
      label: "Market price not set",
      color: "default",
      difference: null,
    };
  }
  if (sellingPrice > marketPrice) {
    return {
      label: "Above market",
      color: "success",
      difference: sellingPrice - marketPrice,
    };
  }
  if (sellingPrice < marketPrice) {
    return {
      label: "Below market",
      color: "error",
      difference: marketPrice - sellingPrice,
    };
  }
  return { label: "At market price", color: "default", difference: 0 };
}

export default function ResellerCatalog() {
  const [vendors, setVendors] = useState([]);
  const [vendorId, setVendorId] = useState("");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [vendorsLoading, setVendorsLoading] = useState(true);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    ResellerCatalogService.getVendors()
      .then((items) => {
        if (active) setVendors(items);
      })
      .catch((error) => {
        console.error("Could not load reseller catalog vendors:", error);
        showAlterToast({ icon: "error", title: "Could not load vendors." });
      })
      .finally(() => {
        if (active) setVendorsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    ResellerCatalogService.getProducts({
      page,
      limit: PAGE_SIZE,
      vendorId,
      search,
    })
      .then((response) => {
        if (!active) return;
        if (response.status !== 200) {
          throw new Error("Unexpected reseller catalog response.");
        }
        setProducts(response.data.items);
        setTotal(Number(response.data.total) || 0);
      })
      .catch((error) => {
        if (!active) return;
        console.error("Could not load reseller catalog:", error);
        showAlterToast({
          icon: "error",
          title: "Could not load reseller catalog.",
        });
        setProducts([]);
        setTotal(0);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [page, search, vendorId]);

  const totalPages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, bgcolor: "#F8FAFC", minHeight: "100vh" }}>
      <Box sx={{ mb: 3 }}>
        <Typography variant="h5" fontWeight={700} color="#0F172A">
          Reseller Catalog
        </Typography>
        <Typography variant="body2" color="#64748B">
          Products published by resellers, with selling prices compared to the
          recommended market price.
        </Typography>
      </Box>

      <Card
        elevation={0}
        sx={{ p: 2.5, mb: 3, borderRadius: 2.5, border: "1px solid #E2E8F0" }}
      >
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={5}>
            <FormControl fullWidth size="small">
              <InputLabel id="reseller-vendor-filter">Vendor</InputLabel>
              <Select
                labelId="reseller-vendor-filter"
                label="Vendor"
                value={vendorId}
                onChange={(event) => {
                  setVendorId(event.target.value);
                  setPage(1);
                }}
                disabled={vendorsLoading}
              >
                <MenuItem value="">All vendors</MenuItem>
                {vendors.map((vendor) => (
                  <MenuItem key={vendor.id} value={String(vendor.id)}>
                    {vendor.name || vendor.shopName || `Vendor #${vendor.id}`}
                    {vendor.shopName && vendor.name
                      ? ` — ${vendor.shopName}`
                      : ""}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={7}>
            <TextField
              fullWidth
              size="small"
              label="Search products or vendors"
              value={search}
              onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ color: "#94A3B8", fontSize: 20 }} />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
        </Grid>
      </Card>

      <Card
        elevation={0}
        sx={{
          borderRadius: 2.5,
          border: "1px solid #E2E8F0",
          bgcolor: "#FFFFFF",
        }}
      >
        <TableContainer sx={{ overflowX: "auto" }}>
          <Table sx={{ minWidth: 980 }}>
            <TableHead sx={{ bgcolor: "#F8FAFC" }}>
              <TableRow>
                {[
                  "Product",
                  "Vendor / Store",
                  "Reseller's Selling Price",
                  "Recommended Selling Price (market price)",
                  "Price comparison",
                  "Status",
                ].map((heading) => (
                  <TableCell
                    key={heading}
                    sx={{
                      fontWeight: 700,
                      color: "#475569",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {heading}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {loading ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 7 }}>
                    <CircularProgress size={32} />
                  </TableCell>
                </TableRow>
              ) : products.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} align="center" sx={{ py: 7 }}>
                    <Typography color="text.secondary">
                      No published reseller products match these filters.
                    </Typography>
                  </TableCell>
                </TableRow>
              ) : (
                products.map((product) => {
                  const comparison = getPriceComparison(product);
                  return (
                    <TableRow key={product.productId} hover>
                      <TableCell sx={{ minWidth: 230 }}>
                        <Stack
                          direction="row"
                          spacing={1.5}
                          alignItems="center"
                        >
                          {product.image && (
                            <Box
                              component="img"
                              src={product.image}
                              alt=""
                              sx={{
                                width: 44,
                                height: 44,
                                borderRadius: 1,
                                objectFit: "cover",
                                border: "1px solid #E2E8F0",
                              }}
                            />
                          )}
                          <Box>
                            <Typography fontWeight={600} color="#0F172A">
                              {product.productName}
                            </Typography>
                            {product.sku && (
                              <Typography variant="caption" color="#64748B">
                                SKU: {product.sku}
                              </Typography>
                            )}
                          </Box>
                        </Stack>
                      </TableCell>
                      <TableCell>
                        <Typography fontWeight={600}>
                          {product.vendorName || `Vendor #${product.vendorId}`}
                        </Typography>
                        <Typography variant="caption" color="#64748B">
                          {product.shopName}
                        </Typography>
                      </TableCell>
                      <TableCell sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>
                        {formatLKR(product.resellerSellingPrice)}
                      </TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        {formatLKR(product.suggestedMarketPrice)}
                      </TableCell>
                      <TableCell>
                        <Stack alignItems="flex-start" spacing={0.5}>
                          <Chip
                            size="small"
                            label={comparison.label}
                            color={comparison.color}
                            variant={
                              comparison.color === "default"
                                ? "outlined"
                                : "filled"
                            }
                          />
                          {comparison.difference > 0 && (
                            <Typography
                              variant="caption"
                              fontWeight={600}
                              color={
                                comparison.color === "success"
                                  ? "success.main"
                                  : "error.main"
                              }
                            >
                              {comparison.color === "success" ? "+" : "-"}
                              {formatLKR(comparison.difference)}
                            </Typography>
                          )}
                        </Stack>
                      </TableCell>
                      <TableCell sx={{ whiteSpace: "nowrap" }}>
                        <Chip
                          size="small"
                          label="Published"
                          color="success"
                          variant="outlined"
                        />
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </TableContainer>
        {!loading && total > 0 && (
          <Stack
            direction={{ xs: "column", sm: "row" }}
            alignItems="center"
            justifyContent="space-between"
            spacing={1}
            sx={{ px: 2, py: 1.5, borderTop: "1px solid #E2E8F0" }}
          >
            <Typography variant="body2" color="#64748B">
              {total} published reseller {total === 1 ? "product" : "products"}
            </Typography>
            <Pagination
              count={totalPages}
              page={page}
              onChange={(_, value) => setPage(value)}
              color="primary"
              size="small"
            />
          </Stack>
        )}
      </Card>
    </Box>
  );
}
