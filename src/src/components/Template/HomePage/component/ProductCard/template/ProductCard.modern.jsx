import React, { useState } from "react";
import {
  alpha,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  IconButton,
  Rating,
  Stack,
  Typography,
} from "@mui/material";
import {
  Favorite,
  FavoriteBorder,
  ShoppingBagOutlined,
} from "@mui/icons-material";
import { useSelector } from "react-redux";
import { templateProps } from "../ProductCard.type.js";
import {
  selectAllThemeData,
  selectSelectedPalette,
} from "../../../../../../reducers/palletteReducer.js";

const ProductCardModern = ({ product = {}, selectedColorPalette: propPalette }) => {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const reduxSelectedPalette = useSelector(selectSelectedPalette);
  const allThemeData = useSelector(selectAllThemeData);
  const selectedColorPalette = propPalette || reduxSelectedPalette;

  const primaryColor = selectedColorPalette?.primary || "#0EA5E9";
  const secondaryColor = selectedColorPalette?.secondary || "#E0F2FE";
  const accentColor = selectedColorPalette?.accent || "#0369A1";
  const backgroundColor = selectedColorPalette?.background || "#F8FAFC";

  const fontSettings = allThemeData?.fontSettings;
  const titleFont = fontSettings?.header2?.font || fontSettings?.header3?.font || "inherit";
  const bodyFont = fontSettings?.header3?.font || "inherit";

  const buttonSettings = allThemeData?.buttonSettings;
  const resolvedButtonRadius =
    buttonSettings?.cornerRadius != null
      ? `${buttonSettings.cornerRadius}px`
      : buttonSettings?.primary?.borderRadius || "50px";

  const buttonBg =
    buttonSettings?.primaryBg ||
    `linear-gradient(135deg, ${primaryColor} 0%, ${accentColor || primaryColor} 100%)`;
  const buttonHoverBg = buttonSettings?.primaryBg
    ? alpha(buttonSettings.primaryBg, 0.88)
    : `linear-gradient(135deg, ${accentColor || primaryColor} 0%, ${primaryColor} 100%)`;
  const buttonTextColor = buttonSettings?.primaryText || "#FFFFFF";

  const title = product?.name || product?.title || "Product Name";
  const image =
    product?.image ||
    (Array.isArray(product?.images) ? product.images[0] : null) ||
    "";
  const price = product?.price || "$0.00";
  const originalPrice = product?.originalPrice;
  const discount = product?.discount;
  const isNew = product?.isNew;
  const rating = Number(product?.rating || 4.5);
  const description = product?.description || "";

  return (
    <Card
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      sx={{
        width: "100%",
        maxWidth: 280,
        mx: "auto",
        borderRadius: "22px",
        position: "relative",
        background: allThemeData?.card?.bg || "#FFFFFF",
        border: isHovered
          ? `1.5px solid ${alpha(primaryColor, 0.4)}`
          : "1.5px solid rgba(226, 232, 240, 0.85)",
        boxShadow: isHovered
          ? `0 22px 35px -10px ${alpha(primaryColor, 0.2)}, 0 10px 15px -3px rgba(0, 0, 0, 0.04)`
          : "0 4px 20px -2px rgba(15, 23, 42, 0.05)",
        transform: isHovered ? "translateY(-6px)" : "translateY(0)",
        transition: "all 0.35s cubic-bezier(0.16, 1, 0.3, 1)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
      }}
    >
      {/* Product Image Stage */}
      <Box
        sx={{
          position: "relative",
          width: "100%",
          height: 195,
          bgcolor: backgroundColor || alpha(secondaryColor, 0.35),
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          p: 2,
        }}
      >
        {/* Floating Badges */}
        <Stack
          direction="column"
          spacing={0.8}
          sx={{
            position: "absolute",
            top: 12,
            left: 12,
            zIndex: 2,
          }}
        >
          {discount && (
            <Chip
              label={discount}
              size="small"
              sx={{
                background: `linear-gradient(135deg, ${primaryColor} 0%, ${accentColor || primaryColor} 100%)`,
                color: "#FFFFFF",
                fontWeight: 800,
                fontSize: "0.68rem",
                height: 22,
                borderRadius: "6px",
                boxShadow: `0 2px 8px ${alpha(primaryColor, 0.35)}`,
              }}
            />
          )}
          {isNew && (
            <Chip
              label="NEW"
              size="small"
              sx={{
                background: secondaryColor || alpha(primaryColor, 0.15),
                color: accentColor || primaryColor,
                fontWeight: 800,
                fontSize: "0.65rem",
                height: 20,
                borderRadius: "6px",
                border: `1px solid ${alpha(primaryColor, 0.25)}`,
                boxShadow: `0 2px 8px ${alpha(primaryColor, 0.15)}`,
              }}
            />
          )}
        </Stack>

        {/* Wishlist Button */}
        <IconButton
          onClick={(e) => {
            e.stopPropagation();
            setIsWishlisted(!isWishlisted);
          }}
          size="small"
          sx={{
            position: "absolute",
            top: 12,
            right: 12,
            zIndex: 2,
            bgcolor: "rgba(255, 255, 255, 0.9)",
            backdropFilter: "blur(8px)",
            border: isHovered
              ? `1px solid ${alpha(primaryColor, 0.35)}`
              : "1px solid rgba(226, 232, 240, 0.8)",
            boxShadow: "0 2px 8px rgba(0, 0, 0, 0.06)",
            color: isWishlisted ? primaryColor : "#64748B",
            transition: "all 0.2s ease",
            "&:hover": {
              bgcolor: "#FFFFFF",
              transform: "scale(1.1)",
              color: primaryColor,
            },
          }}
        >
          {isWishlisted ? (
            <Favorite sx={{ fontSize: 18 }} />
          ) : (
            <FavoriteBorder sx={{ fontSize: 18 }} />
          )}
        </IconButton>

        {/* Media */}
        <CardMedia
          component="img"
          image={image}
          alt={title}
          sx={{
            maxHeight: 160,
            maxWidth: "100%",
            objectFit: "contain",
            transform: isHovered ? "scale(1.08)" : "scale(1)",
            transition: "transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)",
          }}
        />
      </Box>

      {/* Product Content Details */}
      <CardContent sx={{ p: 2, flex: 1, display: "flex", flexDirection: "column" }}>
        {/* Rating and Reviews */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 0.8, mb: 0.8 }}>
          <Rating
            value={rating}
            precision={0.5}
            readOnly
            size="small"
            sx={{ fontSize: "0.95rem", color: "#F59E0B" }}
          />
          <Typography
            variant="caption"
            sx={{
              color: "#94A3B8",
              fontWeight: 600,
              fontSize: "0.72rem",
              fontFamily: bodyFont,
            }}
          >
            ({rating})
          </Typography>
        </Box>

        {/* Product Title */}
        <Typography
          variant="subtitle2"
          sx={{
            fontWeight: 800,
            color: "#0F172A",
            fontFamily: titleFont,
            fontSize: "0.92rem",
            lineHeight: 1.3,
            mb: 0.5,
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
            transition: "color 0.2s ease",
            "&:hover": {
              color: primaryColor,
            },
          }}
        >
          {title}
        </Typography>

        {/* Description */}
        <Typography
          variant="caption"
          sx={{
            color: "#64748B",
            fontFamily: bodyFont,
            lineHeight: 1.4,
            fontSize: "0.78rem",
            mb: 1.5,
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "-webkit-box",
            WebkitLineClamp: 2,
            WebkitBoxOrient: "vertical",
            flex: 1,
          }}
        >
          {description}
        </Typography>

        {/* Pricing & Add to Cart Action */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            pt: 1,
            borderTop: `1px dashed ${alpha(primaryColor, 0.2)}`,
            mt: "auto",
          }}
        >
          <Box>
            <Typography
              variant="subtitle1"
              sx={{
                fontWeight: 900,
                color: primaryColor,
                fontFamily: titleFont,
                fontSize: "1.05rem",
                lineHeight: 1.1,
              }}
            >
              {price}
            </Typography>
            {originalPrice && (
              <Typography
                variant="caption"
                sx={{
                  color: "#94A3B8",
                  fontFamily: bodyFont,
                  textDecoration: "line-through",
                  fontSize: "0.72rem",
                }}
              >
                {originalPrice}
              </Typography>
            )}
          </Box>

          <Button
            size="small"
            variant="contained"
            startIcon={<ShoppingBagOutlined sx={{ fontSize: 16 }} />}
            sx={{
              borderRadius: resolvedButtonRadius,
              px: 1.6,
              py: 0.6,
              fontSize: "0.75rem",
              fontWeight: 700,
              fontFamily: bodyFont,
              textTransform: "none",
              color: buttonTextColor,
              background: buttonBg,
              boxShadow: `0 4px 12px ${alpha(primaryColor, 0.25)}`,
              transition: "all 0.25s ease",
              "&:hover": {
                background: buttonHoverBg,
                boxShadow: `0 6px 16px ${alpha(primaryColor, 0.35)}`,
                transform: "translateY(-1px)",
              },
            }}
          >
            Add
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};

ProductCardModern.propTypes = templateProps;

export default ProductCardModern;
