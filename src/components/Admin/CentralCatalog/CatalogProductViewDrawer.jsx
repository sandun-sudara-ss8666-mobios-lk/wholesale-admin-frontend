import { useCallback, useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Card,
  Chip,
  Divider,
  Link,
  Paper,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  alpha,
} from "@mui/material";
import {
  AccessTime as AccessTimeIcon,
  CheckCircleOutline as CheckCircleOutlineIcon,
  OpenInNew as OpenInNewIcon,
  PauseCircleOutline as PauseCircleOutlineIcon,
  SmartDisplayOutlined as VideoIcon,
} from "@mui/icons-material";
import CentralCatalogService from "../../../service/CentralCatalogService";
import ReusableDrawer from "../../Drawer/ReusableDrawer";

const fallbackImage = "/no-image.png";

/** @param {import("react").SyntheticEvent<HTMLImageElement>} event */
function handleImageError({ currentTarget }) {
  if (currentTarget.getAttribute("src") !== fallbackImage) {
    currentTarget.src = fallbackImage;
  }
}

function formatLKR(amount) {
  const num = Number(amount) || 0;
  return `LKR ${num.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
}

function getStatusConfig(status) {
  const normalized = String(status || "ACTIVE").toUpperCase();
  if (normalized === "ACTIVE" || normalized === "PUBLISHED") {
    return {
      label: "Published",
      bgcolor: "#DCFCE7",
      color: "#15803D",
      icon: <CheckCircleOutlineIcon sx={{ fontSize: 14 }} />,
    };
  }
  if (normalized === "DRAFT") {
    return {
      label: "Draft",
      bgcolor: "#E0E7FF",
      color: "#3730A3",
      icon: <AccessTimeIcon sx={{ fontSize: 14 }} />,
    };
  }
  if (normalized === "ARCHIVED") {
    return {
      label: "Archived",
      bgcolor: "#F1F5F9",
      color: "#475569",
      icon: <PauseCircleOutlineIcon sx={{ fontSize: 14 }} />,
    };
  }
  return {
    label: "Inactive",
    bgcolor: "#FEE2E2",
    color: "#B91C1C",
    icon: <PauseCircleOutlineIcon sx={{ fontSize: 14 }} />,
  };
}

function sanitizeDescriptionHtml(rawHtml) {
  if (!rawHtml || typeof rawHtml !== "string") return "";
  if (typeof window === "undefined" || typeof DOMParser === "undefined") {
    return rawHtml;
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(rawHtml, "text/html");
  doc.querySelectorAll("script, style, iframe, object, embed").forEach((el) => el.remove());
  doc.querySelectorAll("*").forEach((el) => {
    Array.from(el.attributes).forEach((attr) => {
      const name = attr.name.toLowerCase();
      const val = attr.value.trim().toLowerCase();
      if (
        name.startsWith("on") ||
        ((name === "href" || name === "src") && val.startsWith("javascript:"))
      ) {
        el.removeAttribute(attr.name);
      }
    });
  });
  return doc.body.innerHTML;
}

function containsHtml(value) {
  return typeof value === "string" && /<[a-z][\s\S]*>/i.test(value);
}

function SectionCard({ title, children }) {
  return (
    <Card
      elevation={0}
      sx={{
        width: "100%",
        p: { xs: 2, sm: 2.25 },
        borderRadius: 2.5,
        border: "1px solid #E2E8F0",
        bgcolor: "#FFFFFF",
      }}
    >
      {title && (
        <Typography variant="subtitle1" fontWeight={700} color="#0F172A" sx={{ mb: 1.5 }}>
          {title}
        </Typography>
      )}
      {children}
    </Card>
  );
}

SectionCard.propTypes = {
  title: PropTypes.node,
  children: PropTypes.node.isRequired,
};

function DescriptionBlock({ text }) {
  if (!text) {
    return (
      <Typography variant="body2" color="#64748B">
        No description provided.
      </Typography>
    );
  }
  if (containsHtml(text)) {
    return (
      <Box
        sx={{
          color: "#334155",
          fontSize: "0.9rem",
          lineHeight: 1.7,
          wordBreak: "break-word",
          "& p": { mt: 0, mb: 1 },
          "& p:last-child": { mb: 0 },
          "& ul, & ol": { pl: 2.5, my: 1 },
        }}
        dangerouslySetInnerHTML={{ __html: sanitizeDescriptionHtml(text) }}
      />
    );
  }
  return (
    <Typography variant="body2" color="#334155" sx={{ lineHeight: 1.7, whiteSpace: "pre-line" }}>
      {text}
    </Typography>
  );
}

DescriptionBlock.propTypes = {
  text: PropTypes.string,
};

export default function CatalogProductViewDrawer({ open, product, onClose }) {
  const [details, setDetails] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [selectedImage, setSelectedImage] = useState("");
  const [revision, setRevision] = useState(0);

  const productId = product?.id;

  const retryLoad = useCallback(() => {
    setRevision((n) => n + 1);
  }, []);

  useEffect(() => {
    if (!open || !productId) {
      setDetails(null);
      setError("");
      setLoading(false);
      return undefined;
    }

    let active = true;
    setLoading(true);
    setError("");

    CentralCatalogService.getCatalogProductById(productId)
      .then((res) => {
        if (!active) return;
        if (res?.status === 200 && res?.data) {
          setDetails(res.data);
        } else {
          setError(res?.message || "Could not load full product details.");
        }
      })
      .catch(() => {
        if (active) {
          setError("Could not load full product details.");
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
    };
  }, [open, productId, revision]);

  const activeProduct = details || product;

  const images = useMemo(() => {
    if (!activeProduct) return [];
    const list = [
      activeProduct.primaryImage,
      ...(Array.isArray(activeProduct.galleryImages) ? activeProduct.galleryImages : []),
    ].filter((img) => Boolean(img) && img !== "/no-image.png");
    const unique = Array.from(new Set(list));
    return unique.length > 0 ? unique : ["/no-image.png"];
  }, [activeProduct]);

  useEffect(() => {
    setSelectedImage(images[0] || "/no-image.png");
  }, [images]);

  const statusConfig = getStatusConfig(activeProduct?.status);
  const wholesale = Number(activeProduct?.wholesalePrice) || 0;
  const msrp = Number(activeProduct?.suggestedRetailPrice) || 0;
  const profit = msrp - wholesale;
  const marginPct = msrp > 0 ? ((profit / msrp) * 100).toFixed(1) : "0.0";
  const stock = Number(activeProduct?.centralStockQty ?? 0);
  const threshold = activeProduct?.lowStockThreshold || 20;

  const rawDetails = activeProduct?.details || {};
  const sku = activeProduct?.sku || (productId ? `AZ-CAT-${productId}` : "—");
  const categoryName = activeProduct?.category || rawDetails.category?.label || "General";
  const subCategoryName = rawDetails.subCategory?.label || "";
  const brandName = activeProduct?.brand || rawDetails.brand?.label || "General";

  const specificationRows = useMemo(() => {
    const rawSpecs =
      Array.isArray(activeProduct?.specifications) && activeProduct.specifications.length > 0
        ? activeProduct.specifications
        : Array.isArray(rawDetails.specifications)
          ? rawDetails.specifications
          : [];

    return rawSpecs
      .map((spec) => ({
        key: spec?.key || spec?.specification || spec?.name || "",
        value: spec?.value ?? spec?.details ?? "",
      }))
      .filter((spec) => spec.key || spec.value);
  }, [activeProduct?.specifications, rawDetails.specifications]);

  const variantRows = useMemo(() => {
    const combinations = Array.isArray(rawDetails.combinations) ? rawDetails.combinations : [];
    if (Array.isArray(activeProduct?.variants) && activeProduct.variants.length > 0) {
      return activeProduct.variants.map((variant) => {
        const saved = combinations.find(
          (row) => row.attributeVariation === variant.name
        );
        return {
          name: variant.name,
          stock: variant.stock ?? 0,
          price: saved?.price ?? msrp,
          sku: saved?.sku || "",
        };
      });
    }
    return combinations.map((row) => ({
      name: row.attributeVariation || row.variation || "Variant",
      stock: row.stock ?? 0,
      price: row.price ?? msrp,
      sku: row.sku || "",
    }));
  }, [activeProduct?.variants, rawDetails.combinations, msrp]);

  const tags = useMemo(() => {
    if (Array.isArray(activeProduct?.tags) && activeProduct.tags.length > 0) {
      return activeProduct.tags;
    }
    if (Array.isArray(rawDetails.searchtags) && rawDetails.searchtags.length > 0) {
      return rawDetails.searchtags;
    }
    return [];
  }, [activeProduct?.tags, rawDetails.searchtags]);

  const shippingDimensions = activeProduct?.packageDimensionsCm
    ? `${activeProduct.packageDimensionsCm.length || 10} × ${activeProduct.packageDimensionsCm.width || 10} × ${activeProduct.packageDimensionsCm.height || 10} cm`
    : "10 × 10 × 10 cm";

  const mainDescription = activeProduct?.description || activeProduct?.shortDescription || "";
  const shortDescription =
    activeProduct?.shortDescription && activeProduct.shortDescription !== mainDescription
      ? activeProduct.shortDescription
      : "";

  return (
    <ReusableDrawer
      open={open}
      onClose={onClose}
      mode="view"
      size="lg"
      title={activeProduct?.title || "Product Details"}
      subtitle={
        activeProduct ? (
          <>
            <Box component="span" sx={{ whiteSpace: "nowrap" }}>
              Master SKU: {sku}
            </Box>
            {` • ${categoryName}${brandName ? ` • ${brandName}` : ""}`}
          </>
        ) : undefined
      }
      headerBadge={
        activeProduct ? (
          <Chip
            icon={statusConfig.icon}
            label={statusConfig.label}
            size="small"
            sx={{
              height: 22,
              fontWeight: 600,
              fontSize: "0.72rem",
              bgcolor: statusConfig.bgcolor,
              color: statusConfig.color,
              "& .MuiChip-icon": { color: statusConfig.color, ml: 0.6 },
            }}
          />
        ) : undefined
      }
      loading={loading && !details}
      loadingText="Loading master product details..."
      error={error || null}
      onRetry={error ? retryLoad : undefined}
    >
      {activeProduct && (
        <>
          {/* Pricing & Stock KPIs */}
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "repeat(3, minmax(0, 1fr))" },
              gap: 2,
              width: "100%",
            }}
          >
            <Card
              elevation={0}
              sx={{
                p: { xs: 2, sm: 2.25 },
                borderRadius: 2.5,
                border: "1px solid #E2E8F0",
                bgcolor: "#FFFFFF",
                height: "100%",
              }}
            >
              <Typography variant="caption" fontWeight={600} color="#64748B" textTransform="uppercase">
                Drop Ship Price
              </Typography>
              <Typography variant="h6" fontWeight={800} color="#0284C7" sx={{ mt: 0.5 }}>
                {formatLKR(wholesale)}
              </Typography>
              <Typography variant="caption" color="#94A3B8">
                Base cost per unit
              </Typography>
            </Card>

            <Card
              elevation={0}
              sx={{
                p: { xs: 2, sm: 2.25 },
                borderRadius: 2.5,
                border: "1px solid #E2E8F0",
                bgcolor: "#FFFFFF",
                height: "100%",
              }}
            >
              <Typography variant="caption" fontWeight={600} color="#64748B" textTransform="uppercase">
                Market Price{" "}
                <Typography
                  component="span"
                  display="block"
                  fontSize="10px"
                  fontWeight={400}
                  textTransform="none"
                >
                  (decide your own selling price)
                </Typography>
              </Typography>
              <Typography variant="h6" fontWeight={800} color="#0F172A" sx={{ mt: 0.5 }}>
                {formatLKR(msrp)}
              </Typography>
              <Typography variant="caption" color="#059669" fontWeight={600}>
                {marginPct}% margin (+{formatLKR(profit)})
              </Typography>
            </Card>

            <Card
              elevation={0}
              sx={{
                p: { xs: 2, sm: 2.25 },
                borderRadius: 2.5,
                border: "1px solid #E2E8F0",
                bgcolor: "#FFFFFF",
                height: "100%",
              }}
            >
              <Typography variant="caption" fontWeight={600} color="#64748B" textTransform="uppercase">
                Central Stock
              </Typography>
              <Typography
                variant="h6"
                fontWeight={800}
                color={stock <= 0 ? "#DC2626" : stock <= threshold ? "#D97706" : "#059669"}
                sx={{ mt: 0.5 }}
              >
                {stock} units
              </Typography>
              <Typography variant="caption" color="#64748B">
                Alert threshold: {threshold} units
              </Typography>
            </Card>
          </Box>

          {/* Product Media */}
          <SectionCard title="Product Media">
            <Box
              component="img"
              src={selectedImage || fallbackImage}
              alt={activeProduct.title || "Product"}
              onError={handleImageError}
              sx={{
                width: "100%",
                height: 260,
                borderRadius: 2,
                objectFit: "contain",
                bgcolor: "#F8FAFC",
                border: "1px solid #E2E8F0",
              }}
            />

            {images.length > 1 && (
              <Stack direction="row" spacing={1} sx={{ mt: 1.5, overflowX: "auto", pb: 0.5 }}>
                {images.map((img, idx) => {
                  const isSelected = img === selectedImage;
                  return (
                    <Box
                      key={`${img}-${idx}`}
                      component="img"
                      src={img}
                      alt={`Gallery ${idx + 1}`}
                      onClick={() => setSelectedImage(img)}
                      onError={handleImageError}
                      sx={{
                        width: 60,
                        height: 60,
                        flexShrink: 0,
                        borderRadius: 1.5,
                        objectFit: "cover",
                        cursor: "pointer",
                        border: isSelected ? "2px solid #0284C7" : "1px solid #E2E8F0",
                        opacity: isSelected ? 1 : 0.8,
                        "&:hover": { opacity: 1 },
                      }}
                    />
                  );
                })}
              </Stack>
            )}

            {activeProduct.videoUrl && (
              <Stack
                direction="row"
                alignItems="center"
                justifyContent="space-between"
                spacing={1}
                sx={{
                  mt: 1.5,
                  px: 1.5,
                  py: 1,
                  borderRadius: 1.5,
                  bgcolor: alpha("#0284C7", 0.06),
                  border: "1px solid",
                  borderColor: alpha("#0284C7", 0.2),
                }}
              >
                <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
                  <VideoIcon sx={{ fontSize: 18, color: "#0284C7", flexShrink: 0 }} />
                  <Typography variant="body2" color="#0F172A" noWrap>
                    {activeProduct.videoUrl}
                  </Typography>
                </Stack>
                <Link
                  href={activeProduct.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  underline="hover"
                  sx={{
                    display: "inline-flex",
                    alignItems: "center",
                    gap: 0.4,
                    fontSize: "0.8rem",
                    fontWeight: 600,
                    color: "#0284C7",
                    flexShrink: 0,
                  }}
                >
                  Open
                  <OpenInNewIcon sx={{ fontSize: 14 }} />
                </Link>
              </Stack>
            )}
          </SectionCard>

          {/* Description */}
          <SectionCard title="About this Product">
            {shortDescription && (
              <>
                <Typography variant="caption" fontWeight={600} color="#64748B" display="block" sx={{ mb: 0.5 }}>
                  Short Summary
                </Typography>
                <Typography variant="body2" color="#334155" sx={{ mb: 1.5 }}>
                  {shortDescription}
                </Typography>
                <Divider sx={{ mb: 1.5 }} />
              </>
            )}
            <DescriptionBlock text={mainDescription} />
          </SectionCard>

          {/* Specifications & Shipping */}
          <SectionCard title="Master Specifications">
            <TableContainer
              component={Paper}
              elevation={0}
              sx={{ border: "1px solid #E2E8F0", borderRadius: 2 }}
            >
              <Table size="small">
                <TableBody>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, width: "40%", bgcolor: "#F8FAFC", whiteSpace: "nowrap" }}>
                      Master SKU
                    </TableCell>
                    <TableCell sx={{ whiteSpace: "nowrap" }}>{sku}</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, bgcolor: "#F8FAFC" }}>Category</TableCell>
                    <TableCell>
                      {categoryName}
                      {subCategoryName ? ` / ${subCategoryName}` : ""}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, bgcolor: "#F8FAFC" }}>Brand</TableCell>
                    <TableCell>{brandName || "—"}</TableCell>
                  </TableRow>
                  {rawDetails.unit && (
                    <TableRow>
                      <TableCell sx={{ fontWeight: 600, bgcolor: "#F8FAFC" }}>Unit</TableCell>
                      <TableCell>{rawDetails.unit}</TableCell>
                    </TableRow>
                  )}
                  {specificationRows.map((spec, idx) => (
                    <TableRow key={`${spec.key}-${idx}`}>
                      <TableCell sx={{ fontWeight: 600, bgcolor: "#F8FAFC" }}>
                        {spec.key || "Specification"}
                      </TableCell>
                      <TableCell>{spec.value || "—"}</TableCell>
                    </TableRow>
                  ))}
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, bgcolor: "#F8FAFC" }}>Shipping Weight</TableCell>
                    <TableCell>{activeProduct.shippingWeightKg || 0.5} kg</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ fontWeight: 600, bgcolor: "#F8FAFC" }}>Package Dimensions</TableCell>
                    <TableCell>{shippingDimensions}</TableCell>
                  </TableRow>
                  <TableRow sx={{ "&:last-child td, &:last-child th": { border: 0 } }}>
                    <TableCell sx={{ fontWeight: 600, bgcolor: "#F8FAFC" }}>Barcode / UPC</TableCell>
                    <TableCell>{activeProduct.barcode || "N/A"}</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </SectionCard>

          {/* Variants */}
          {variantRows.length > 0 && (
            <SectionCard title="Product Variations">
              <TableContainer
                component={Paper}
                elevation={0}
                sx={{ border: "1px solid #E2E8F0", borderRadius: 2 }}
              >
                <Table size="small">
                  <TableHead sx={{ bgcolor: "#F8FAFC" }}>
                    <TableRow>
                      <TableCell sx={{ fontWeight: 700 }}>Variation</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Stock</TableCell>
                      <TableCell align="right" sx={{ fontWeight: 700 }}>Price</TableCell>
                      <TableCell sx={{ fontWeight: 700, whiteSpace: "nowrap" }}>SKU</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {variantRows.map((variant, idx) => (
                      <TableRow
                        key={`${variant.name}-${idx}`}
                        sx={{ "&:last-child td, &:last-child th": { border: 0 } }}
                      >
                        <TableCell>{variant.name}</TableCell>
                        <TableCell align="right">{variant.stock}</TableCell>
                        <TableCell align="right">{formatLKR(variant.price)}</TableCell>
                        <TableCell sx={{ whiteSpace: "nowrap" }}>{variant.sku || "—"}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </SectionCard>
          )}

          {/* Search Tags */}
          {tags.length > 0 && (
            <SectionCard title="Search Tags">
              <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                {tags.map((tag, idx) => (
                  <Chip
                    key={`${tag}-${idx}`}
                    label={`#${tag}`}
                    size="small"
                    sx={{ bgcolor: "#F1F5F9", color: "#475569" }}
                  />
                ))}
              </Stack>
            </SectionCard>
          )}
        </>
      )}
    </ReusableDrawer>
  );
}

CatalogProductViewDrawer.propTypes = {
  open: PropTypes.bool.isRequired,
  product: PropTypes.object,
  onClose: PropTypes.func.isRequired,
};
