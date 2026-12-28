import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Chip,
  Divider,
  Stack,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import {
  AddCircleOutline as AddIcon,
  CheckCircle as CheckIcon,
  EditOutlined as EditIcon,
  Inventory2Outlined as StockIcon,
  TrendingUp as TrendingUpIcon,
  UpdateOutlined as UpdateIcon,
  VisibilityOutlined as ViewIcon,
} from "@mui/icons-material";
import {
  CATALOG_LISTING_STATUS,
  formatCatalogDate,
  formatUpdatedFullTimestamp,
  getCatalogItemUpdatedAt,
  getCatalogListingStatus,
} from "../../../utils/catalogDateSections";
import { formatPortalUnitsSold } from "../../../utils/catalogSales";

function formatLKR(amount) {
  const num = Number(amount) || 0;
  return `LKR ${num.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
}

function calculateProfitAndMargin(sellingPrice, wholesaleCost) {
  const sellNum = parseFloat(sellingPrice) || 0;
  const wholesaleNum = parseFloat(wholesaleCost) || 0;
  const profit = sellNum - wholesaleNum;
  const marginPct = sellNum > 0 ? (profit / sellNum) * 100 : 0;
  return { profit, marginPct };
}

export default function CatalogProductCard({
  item,
  isHighlighted,
  onView,
  onEdit,
}) {
  const wholesaleCost = parseFloat(item.wholesale) || 0;
  const suggestedRetail = parseFloat(item.suggestedRetail) || 0;
  const effectiveSellingPrice = parseFloat(item.sellingPrice) || suggestedRetail;
  const { profit, marginPct } = calculateProfitAndMargin(effectiveSellingPrice, wholesaleCost);
  const listingStatus = getCatalogListingStatus(item);
  const isPublished = listingStatus === CATALOG_LISTING_STATUS.PUBLISHED;
  const isDraft = listingStatus === CATALOG_LISTING_STATUS.DRAFT;

  const updatedAt = getCatalogItemUpdatedAt(item);
  const updatedDateLabel = formatCatalogDate(updatedAt);
  const updatedFullLabel = formatUpdatedFullTimestamp(updatedAt);

  const primaryImageSrc = item.images?.[0] || "/no-image.png";
  const [imgSrc, setImgSrc] = useState(primaryImageSrc);

  useEffect(() => {
    setImgSrc(primaryImageSrc);
  }, [primaryImageSrc]);

  const actionLabel = isPublished
    ? "Edit Product"
    : isDraft
    ? "Edit Draft"
    : "Add Product";

  const actionColor = isPublished ? "#059669" : isDraft ? "#4F46E5" : "#0284C7";

  return (
    <Card
      elevation={isHighlighted ? 4 : 0}
      sx={{
        height: "100%",
        display: "flex",
        flexDirection: "column",
        borderRadius: 2.5,
        border: isHighlighted
          ? "2px solid #F59E0B"
          : isPublished
          ? "2px solid #059669"
          : isDraft
          ? "1.5px solid #A5B4FC"
          : "1px solid #E2E8F0",
        bgcolor: "#FFFFFF",
        position: "relative",
        overflow: "hidden",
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
          right: 10,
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
        {isPublished ? (
          <Chip
            icon={<CheckIcon style={{ fontSize: 13, color: "#FFF" }} />}
            label="Published"
            size="small"
            sx={{ bgcolor: "#059669", color: "#FFF", fontWeight: 700, fontSize: "0.68rem" }}
          />
        ) : isDraft ? (
          <Chip
            label="Draft"
            size="small"
            sx={{ bgcolor: "#4F46E5", color: "#FFF", fontWeight: 700, fontSize: "0.68rem" }}
          />
        ) : (
          <Chip
            label="Not Added"
            size="small"
            sx={{ bgcolor: "#475569", color: "#FFF", fontWeight: 700, fontSize: "0.68rem" }}
          />
        )}
      </Box>

      {/* Uniform 1:1 Thumbnail Frame (Uncropped & Unstretched) */}
      <Box
        sx={{
          position: "relative",
          width: "100%",
          aspectRatio: "1 / 1",
          bgcolor: "#F8FAFC",
          borderBottom: "1px solid #F1F5F9",
          overflow: "hidden",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          flexShrink: 0,
        }}
      >
        {/* Soft edge-matched ambient fill for non-1:1 aspect ratio images */}
        <Box
          component="img"
          src={imgSrc}
          alt=""
          aria-hidden="true"
          sx={{
            position: "absolute",
            inset: 0,
            width: "100%",
            height: "100%",
            objectFit: "cover",
            filter: "blur(16px) saturate(1.05)",
            transform: "scale(1.15)",
            opacity: 0.35,
            pointerEvents: "none",
          }}
        />
        <Box
          component="img"
          src={imgSrc}
          alt={item.title}
          onError={() => {
            if (imgSrc !== "/no-image.png") {
              setImgSrc("/no-image.png");
            }
          }}
          sx={{
            position: "relative",
            zIndex: 1,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            display: "block",
          }}
        />
      </Box>

      {/* Body Content */}
      <CardContent sx={{ flexGrow: 1, p: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" useFlexGap spacing={0.5}>
          <Typography variant="caption" color="text.secondary" fontWeight={600}>
            Units sold:{" "}
            <Box component="strong" sx={{ color: "#0F172A", fontVariantNumeric: "tabular-nums" }}>
              {formatPortalUnitsSold(item)}
            </Box>{" "}
            across A2Z
          </Typography>
          <Typography variant="caption" color="text.secondary" fontWeight={600} noWrap sx={{ flexShrink: 0 }}>
            <StockIcon sx={{ fontSize: 13, verticalAlign: "middle", mr: 0.3 }} />
            Stock: {item.stock}
          </Typography>
        </Stack>

        <Tooltip title={item.title || ""}>
          <Typography
            variant="subtitle2"
            fontWeight={700}
            color="#0F172A"
            sx={{
              mt: 0.5,
              mb: updatedDateLabel ? 0.5 : 1.5,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              minHeight: 40,
            }}
          >
            {item.title}
          </Typography>
        </Tooltip>

        {updatedDateLabel && (
          <Tooltip title={`Updated ${updatedFullLabel}`}>
            <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: 1.25, color: "#64748B" }}>
              <UpdateIcon sx={{ fontSize: 13 }} />
              <Typography variant="caption" fontWeight={500} color="#64748B">
                Updated {updatedDateLabel}
              </Typography>
            </Stack>
          </Tooltip>
        )}

        <Divider sx={{ my: 1 }} />

        {/* Pricing Matrix */}
        <Stack spacing={0.8} sx={{ mb: 1.5 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
            <Typography variant="caption" color="text.secondary">
              Drop Shipping Price :
            </Typography>
            <Typography variant="caption" fontWeight={700} color="#0284C7" sx={{ whiteSpace: "nowrap" }}>
              {formatLKR(wholesaleCost)}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
            <Typography variant="caption" color="text.secondary">
              Recommended Selling Price (market price):
            </Typography>
            <Typography variant="caption" fontWeight={600} color="#64748B" sx={{ whiteSpace: "nowrap" }}>
              {formatLKR(suggestedRetail)}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 1 }}>
            <Typography variant="caption" fontWeight={700} color="#0F172A">
              Your Selling Price:
            </Typography>
            <Typography variant="body2" fontWeight={800} color="#0F172A" sx={{ whiteSpace: "nowrap" }}>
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

      {/* View & Add Product buttons */}
      <CardActions
        disableSpacing
        sx={{
          px: 2,
          py: 1.25,
          bgcolor: alpha("#F8FAFC", 0.8),
          borderTop: "1px solid #F1F5F9",
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 1,
        }}
      >
        <Tooltip title="Preview product details & images">
          <Button
            fullWidth
            size="small"
            variant="outlined"
            startIcon={<ViewIcon sx={{ fontSize: 15 }} />}
            onClick={() => onView(item)}
            sx={{
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.75rem",
              lineHeight: 1.2,
              whiteSpace: "nowrap",
              py: 0.6,
              px: 1,
              minWidth: 0,
              minHeight: { xs: 36, sm: "auto" },
              borderColor: "#CBD5E1",
              color: "#334155",
              "& .MuiButton-startIcon": { mr: 0.5 },
              "&:hover": { borderColor: "#0284C7", color: "#0284C7", bgcolor: "#F0F9FF" },
            }}
          >
            View
          </Button>
        </Tooltip>

        <Button
          fullWidth
          size="small"
          variant="outlined"
          startIcon={
            isPublished || isDraft ? (
              <EditIcon sx={{ fontSize: 15 }} />
            ) : (
              <AddIcon sx={{ fontSize: 15 }} />
            )
          }
          onClick={() => onEdit(item)}
          sx={{
            textTransform: "none",
            fontWeight: 600,
            fontSize: "0.75rem",
            lineHeight: 1.2,
            whiteSpace: "nowrap",
            py: 0.6,
            px: 1,
            minWidth: 0,
            minHeight: { xs: 36, sm: "auto" },
            borderColor: alpha(actionColor, 0.55),
            color: actionColor,
            "& .MuiButton-startIcon": { mr: 0.5 },
            "&:hover": {
              borderColor: actionColor,
              bgcolor: alpha(actionColor, 0.08),
            },
          }}
        >
          {actionLabel}
        </Button>
      </CardActions>
    </Card>
  );
}

CatalogProductCard.propTypes = {
  item: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]).isRequired,
    title: PropTypes.string,
    images: PropTypes.arrayOf(PropTypes.string),
    stock: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    portalUnitsSold: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    wholesale: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    suggestedRetail: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    sellingPrice: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    published: PropTypes.bool,
    isNew: PropTypes.bool,
    listingId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    createdAt: PropTypes.string,
    created_at: PropTypes.string,
    updatedAt: PropTypes.string,
    updated_at: PropTypes.string,
  }).isRequired,
  isHighlighted: PropTypes.bool,
  onView: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
};
