import PropTypes from "prop-types";
import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  CardMedia,
  Chip,
  Divider,
  Stack,
  Switch,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import {
  AccessTimeOutlined as TimeIcon,
  CheckCircle as CheckIcon,
  Edit as EditIcon,
  Inventory2Outlined as StockIcon,
  TrendingUp as TrendingUpIcon,
  VisibilityOutlined as ViewIcon,
} from "@mui/icons-material";
import {
  formatAddedFullTimestamp,
  formatAddedTime,
  getCatalogItemAddedAt,
} from "../../../utils/catalogDateSections";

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
  isToggling,
  onToggleShowInStore,
  onView,
  onEdit,
}) {
  const wholesaleCost = parseFloat(item.wholesale) || 0;
  const suggestedRetail = parseFloat(item.suggestedRetail) || 0;
  const effectiveSellingPrice = parseFloat(item.sellingPrice) || suggestedRetail;
  const { profit, marginPct } = calculateProfitAndMargin(effectiveSellingPrice, wholesaleCost);
  const isShownInStore = Boolean(item.published);

  const addedAt = getCatalogItemAddedAt(item);
  const addedTimeLabel = formatAddedTime(addedAt);
  const addedFullLabel = formatAddedFullTimestamp(addedAt);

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
          : isShownInStore
          ? "2px solid #059669"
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
        image={item.images?.[0] || "/no-image.png"}
        alt={item.title}
        onError={(e) => {
          e.currentTarget.onerror = null;
          e.currentTarget.src = "/no-image.png";
        }}
        sx={{ objectFit: "cover", bgcolor: "#F8FAFC" }}
      />

      {/* Body Content */}
      <CardContent sx={{ flexGrow: 1, p: 2 }}>
        <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
          <Typography variant="caption" color="text.secondary" fontWeight={600} textTransform="uppercase" noWrap>
            Master Catalog Item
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
              mb: addedTimeLabel ? 0.5 : 1.5,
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

        {addedTimeLabel && (
          <Tooltip title={addedFullLabel}>
            <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mb: 1.25, color: "#64748B" }}>
              <TimeIcon sx={{ fontSize: 13 }} />
              <Typography variant="caption" fontWeight={500} color="#64748B">
                Added {addedTimeLabel}
              </Typography>
            </Stack>
          </Tooltip>
        )}

        <Divider sx={{ my: 1 }} />

        {/* Pricing Matrix */}
        <Stack spacing={0.8} sx={{ mb: 1.5 }}>
          <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
            <Typography variant="caption" color="text.secondary">
              Wholesale Cost (Read-Only):
            </Typography>
            <Typography variant="caption" fontWeight={700} color="#0284C7" sx={{ whiteSpace: "nowrap" }}>
              {formatLKR(wholesaleCost)}
            </Typography>
          </Box>
          <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1 }}>
            <Typography variant="caption" color="text.secondary">
              Suggested Retail (MSRP):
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

      {/* Store visibility toggle, View & Edit buttons */}
      <CardActions
        sx={{
          px: 1.25,
          py: 1.15,
          bgcolor: alpha("#F8FAFC", 0.8),
          borderTop: "1px solid #F1F5F9",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 0.75,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={0.25} sx={{ minWidth: 0 }}>
          <Switch
            size="small"
            checked={isShownInStore}
            disabled={isToggling}
            onChange={() => onToggleShowInStore(item)}
            color="success"
          />
          <Typography
            variant="caption"
            fontWeight={700}
            noWrap
            color={isShownInStore ? "#059669" : "#64748B"}
          >
            {isToggling ? "Saving..." : "Show in store"}
          </Typography>
        </Stack>

        <Stack direction="row" alignItems="center" spacing={0.75} sx={{ flexShrink: 0, ml: "auto" }}>
          <Tooltip title="Preview product details & images">
            <Button
              size="small"
              variant="outlined"
              startIcon={<ViewIcon sx={{ fontSize: 14 }} />}
              onClick={() => onView(item)}
              sx={{
                textTransform: "none",
                fontWeight: 600,
                fontSize: "0.73rem",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
                flexShrink: 0,
                py: 0.4,
                px: 0.85,
                minWidth: "auto",
                borderColor: "#CBD5E1",
                color: "#334155",
                "& .MuiButton-startIcon": { mr: 0.4 },
                "&:hover": { borderColor: "#0284C7", color: "#0284C7", bgcolor: "#F0F9FF" },
              }}
            >
              View
            </Button>
          </Tooltip>

          <Button
            size="small"
            variant="outlined"
            startIcon={<EditIcon sx={{ fontSize: 14 }} />}
            onClick={() => onEdit(item)}
            sx={{
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.73rem",
              lineHeight: 1.2,
              whiteSpace: "nowrap",
              flexShrink: 0,
              py: 0.4,
              px: 0.85,
              minWidth: "auto",
              "& .MuiButton-startIcon": { mr: 0.4 },
            }}
          >
            {item.listingId ? "Edit Product" : "Customize"}
          </Button>
        </Stack>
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
    wholesale: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    suggestedRetail: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    sellingPrice: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    published: PropTypes.bool,
    isNew: PropTypes.bool,
    listingId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  }).isRequired,
  isHighlighted: PropTypes.bool,
  isToggling: PropTypes.bool,
  onToggleShowInStore: PropTypes.func.isRequired,
  onView: PropTypes.func.isRequired,
  onEdit: PropTypes.func.isRequired,
};
