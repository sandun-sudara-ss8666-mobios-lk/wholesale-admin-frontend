import React from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  IconButton,
  Rating,
  Typography,
} from "@mui/material";
import { FavoriteBorder, ShoppingCart } from "@mui/icons-material";
import { templateProps } from "../ProductCard.type.js";
import { useSelector } from "react-redux";
import { selectSelectedPalette, selectAllThemeData } from "../../../../../../reducers/palletteReducer.js";

const formatPrice = (val) => {
  if (!val) return "";
  const str = String(val).trim();
  if (
    str.startsWith("$") ||
    str.startsWith("Rs") ||
    str.startsWith("LKR") ||
    str.startsWith("€") ||
    str.startsWith("£")
  ) {
    return str;
  }
  return `$${str}`;
};

const ProductCardClassic = ({ product }) => {
  const selectedColorPalette = useSelector(selectSelectedPalette);
  const allThemeData = useSelector(selectAllThemeData);
  const primaryColor = selectedColorPalette?.primary || "#FF7A00";

  const fontSettings = allThemeData?.fontSettings;
  const header2 = fontSettings?.header2;
  const header3 = fontSettings?.header3;

  return (
    <Card
      elevation={0}
      sx={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        bgcolor: "#FFFFFF",
        border: "1px solid #E2E8F0",
        borderRadius: "12px",
        overflow: "hidden",
        position: "relative",
        transition: "all 0.25s ease-in-out",
        boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
        "&:hover": {
          borderColor: primaryColor,
          boxShadow: `0 10px 25px -5px ${primaryColor}25`,
          transform: "translateY(-3px)",
        },
      }}
    >
      {/* Top Floating Badges & Image */}
      <Box
        sx={{
          position: "relative",
          width: "100%",
          pt: "95%",
          bgcolor: "#FFFFFF",
          borderBottom: "1px solid #F1F5F9",
        }}
      >
        {product?.discount && (
          <Chip
            label={product.discount}
            size="small"
            sx={{
              position: "absolute",
              top: 10,
              left: 10,
              zIndex: 2,
              bgcolor: primaryColor,
              color: "#FFFFFF",
              fontWeight: 800,
              fontSize: "0.72rem",
              borderRadius: "6px",
              height: 24,
              boxShadow: "0 2px 6px rgba(0,0,0,0.12)",
            }}
          />
        )}

        <IconButton
          size="small"
          aria-label="Add to wishlist"
          sx={{
            position: "absolute",
            top: 10,
            right: 10,
            zIndex: 2,
            bgcolor: "#FFFFFF",
            color: "#64748B",
            width: 32,
            height: 32,
            boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
            transition: "all 0.2s ease",
            "&:hover": {
              color: "#EF4444",
              bgcolor: "#FFFFFF",
              transform: "scale(1.08)",
            },
          }}
        >
          <FavoriteBorder sx={{ fontSize: 18 }} />
        </IconButton>

        <CardMedia
          component="img"
          image={product?.image || "https://placehold.co/300x300?text=Product"}
          alt={product?.name || "Product"}
          sx={{
            position: "absolute",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            objectFit: "contain",
            p: 2,
            transition: "transform 0.3s ease",
            "&:hover": { transform: "scale(1.05)" },
          }}
        />
      </Box>

      {/* Content */}
      <CardContent
        sx={{
          p: 2,
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          "&:last-child": { pb: 2 },
        }}
      >
        <Box>
          <Typography
            variant="caption"
            sx={{
              color: "#94A3B8",
              fontSize: "0.72rem",
              fontWeight: 700,
              textTransform: "uppercase",
              letterSpacing: "0.04em",
              display: "block",
              mb: 0.5,
              fontFamily: header3?.font || "inherit",
            }}
          >
            {product?.category || "General Store"}
          </Typography>

          <Typography
            variant="subtitle2"
            sx={{
              fontWeight: 700,
              color: "#0F172A",
              fontSize: "0.92rem",
              lineHeight: 1.35,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
              minHeight: 40,
              mb: 1,
              fontFamily: header2?.font || "inherit",
            }}
          >
            {product?.name || "Marketplace Product"}
          </Typography>

          {/* Rating */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, mb: 1.5 }}>
            <Rating
              value={Number(product?.rating) || 4.5}
              precision={0.5}
              size="small"
              readOnly
              sx={{ fontSize: "0.95rem", color: "#F59E0B" }}
            />
            <Typography
              variant="caption"
              sx={{ color: "#64748B", fontSize: "0.75rem", fontWeight: 600 }}
            >
              ({product?.reviewsCount || 42})
            </Typography>
          </Box>
        </Box>

        <Box sx={{ mt: "auto" }}>
          {/* Price Row */}
          <Box
            sx={{
              display: "flex",
              alignItems: "baseline",
              gap: 1,
              mb: 1.5,
              flexWrap: "nowrap",
              overflow: "hidden",
            }}
          >
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                color: "#0F172A",
                fontSize: "1.1rem",
                lineHeight: 1.2,
                whiteSpace: "nowrap",
                letterSpacing: "-0.01em",
                fontFamily: header2?.font || "inherit",
              }}
            >
              {formatPrice(product?.price || "49.99")}
            </Typography>
            {product?.originalPrice && (
              <Typography
                variant="caption"
                sx={{
                  color: "#94A3B8",
                  textDecoration: "line-through",
                  fontSize: "0.8rem",
                  whiteSpace: "nowrap",
                  fontWeight: 500,
                  fontFamily: header3?.font || "inherit",
                }}
              >
                {formatPrice(product.originalPrice)}
              </Typography>
            )}
          </Box>

          {/* Add to Cart Button */}
          <Button
            fullWidth
            variant="contained"
            startIcon={<ShoppingCart sx={{ fontSize: 17 }} />}
            sx={{
              bgcolor: primaryColor,
              color: "#FFFFFF",
              fontWeight: 700,
              fontSize: "0.85rem",
              textTransform: "none",
              py: 0.9,
              borderRadius: "8px",
              boxShadow: "none",
              fontFamily: header2?.font || "inherit",
              transition: "all 0.2s ease",
              "&:hover": {
                bgcolor: primaryColor,
                filter: "brightness(0.92)",
                boxShadow: `0 4px 12px ${primaryColor}35`,
              },
            }}
          >
            Add to Cart
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

ProductCardClassic.propTypes = templateProps;

export default ProductCardClassic;
