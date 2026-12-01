import { useState, useRef, useEffect } from "react";
import {
  alpha,
  Box,
  Button,
  Card,
  CardMedia,
  Chip,
  IconButton,
  Tooltip,
  Typography,
} from "@mui/material";
import { AddShoppingCart, Favorite, FavoriteBorder, ShoppingBag } from "@mui/icons-material";
import { useSelector } from "react-redux";
import { templateProps } from "../ProductCard.type.js";
import { selectAllThemeData, selectSelectedPalette } from "../../../../../../reducers/palletteReducer.js";

const ProductCardMinimalist = ({ product }) => {
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [isHovered, setIsHovered] = useState(false);
  const [isTitleOverflowing, setIsTitleOverflowing] = useState(false);
  const titleRef = useRef(null);

  // Extract dynamic theme and palette from template-page/view (path: "main") Redux state
  const selectedColorPalette = useSelector(selectSelectedPalette);
  const allThemeData = useSelector(selectAllThemeData);

  const primaryColor = selectedColorPalette?.primary || "#C48464";
  const secondaryColor = selectedColorPalette?.secondary || alpha(primaryColor, 0.12);
  const textPrimary = selectedColorPalette?.accent || "#1F1B18";
  const textSecondary = alpha(textPrimary, 0.55);

  const cardBg = allThemeData?.card?.bg || "#FFFFFF";
  const cardBorder = alpha(textPrimary, 0.08);
  const cardShadow = `0 8px 24px -4px ${alpha(textPrimary, 0.06)}`;
  const cardHoverShadow = `0 22px 42px -10px ${alpha(textPrimary, 0.14)}`;

  const buttonBg = allThemeData?.buttonSettings?.primaryBg || selectedColorPalette?.accent || textPrimary;
  const buttonTextColor = allThemeData?.buttonSettings?.primaryText || cardBg;
  const buttonHoverBg = primaryColor;

  const fontSettings = allThemeData?.fontSettings;
  const primaryFont = fontSettings?.header3?.font || "'Inter', sans-serif";

  const title = product?.title || product?.name || "LUMIERE Purifying Face Wash";

  const checkTitleOverflow = () => {
    if (titleRef.current) {
      setIsTitleOverflowing(titleRef.current.scrollWidth > titleRef.current.clientWidth);
    }
  };

  useEffect(() => {
    checkTitleOverflow();
    window.addEventListener("resize", checkTitleOverflow);
    return () => window.removeEventListener("resize", checkTitleOverflow);
  }, [title]);
  const rawPrice = product?.price;
  const formattedPrice =
    typeof rawPrice === "number"
      ? `$${rawPrice.toFixed(2)}`
      : typeof rawPrice === "string" && rawPrice.trim() !== ""
        ? rawPrice.startsWith("$") || rawPrice.startsWith("Rs")
          ? rawPrice
          : `$${rawPrice}`
        : "$68.99";

  const image =
    product?.image ||
    (Array.isArray(product?.images) ? product.images[0] : null) ||
    "";

  return (
    <Card
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      sx={{
        width: "100%",
        maxWidth: 290,
        height: "100%",
        mx: "auto",
        borderRadius: "26px",
        position: "relative",
        background: cardBg,
        border: `1px solid ${cardBorder}`,
        boxShadow: isHovered ? cardHoverShadow : cardShadow,
        transform: isHovered ? "translateY(-5px)" : "translateY(0)",
        transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        p: { xs: 1.8, sm: 2 },
      }}
    >
      {/* Product Image Area - Clean White & Centered (matching user UI reference) */}
      <Box
        sx={{
          position: "relative",
          width: "100%",
          height: { xs: 150, sm: 165 },
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          overflow: "hidden",
          mb: 1.2,
          bgcolor: cardBg,
        }}
      >
        {/* Optional Badges from usual product card */}
        {product?.isNew && (
          <Chip
            label="New"
            size="small"
            sx={{
              position: "absolute",
              top: 2,
              left: 2,
              zIndex: 2,
              fontSize: "0.68rem",
              fontWeight: 700,
              bgcolor: alpha(textPrimary, 0.08),
              color: textPrimary,
              height: 20,
            }}
          />
        )}
        {product?.discount && (
          <Chip
            label={product.discount}
            size="small"
            sx={{
              position: "absolute",
              top: 2,
              left: product?.isNew ? 52 : 2,
              zIndex: 2,
              fontSize: "0.66rem",
              fontWeight: 700,
              bgcolor: secondaryColor,
              color: primaryColor,
              height: 20,
            }}
          />
        )}

        {/* Wishlist Button */}
        <IconButton
          size="small"
          onClick={(e) => {
            e.stopPropagation();
            setIsWishlisted(!isWishlisted);
          }}
          sx={{
            position: "absolute",
            top: 2,
            right: 2,
            zIndex: 2,
            bgcolor: alpha(cardBg, 0.9),
            color: isWishlisted ? primaryColor : alpha(textPrimary, 0.3),
            transition: "all 0.2s ease",
            "&:hover": {
              bgcolor: cardBg,
              color: primaryColor,
              transform: "scale(1.1)",
            },
          }}
        >
          {isWishlisted ? (
            <Favorite sx={{ fontSize: 18 }} />
          ) : (
            <FavoriteBorder sx={{ fontSize: 18 }} />
          )}
        </IconButton>

        {image ? (
          <CardMedia
            component="img"
            image={image}
            alt={title}
            sx={{
              maxHeight: "100%",
              maxWidth: "100%",
              objectFit: "contain",
              transform: isHovered ? "scale(1.05)" : "scale(1)",
              transition: "transform 0.35s ease",
            }}
          />
        ) : (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "column",
              color: textSecondary,
            }}
          >
            <ShoppingBag sx={{ fontSize: 48, opacity: 0.35, mb: 1 }} />
            <Typography variant="caption" sx={{ letterSpacing: "0.08em" }}>
              LUMIÈRE
            </Typography>
          </Box>
        )}
      </Box>

      {/* Product Title (Single line with matching minimalist Tooltip if overflowing) */}
      <Tooltip
        title={title}
        disableHoverListener={!isTitleOverflowing}
        disableFocusListener={!isTitleOverflowing}
        disableTouchListener={!isTitleOverflowing}
        arrow
        placement="top"
        enterDelay={250}
        leaveDelay={100}
        slotProps={{
          popper: {
            modifiers: [
              {
                name: "offset",
                options: {
                  offset: [0, -4],
                },
              },
            ],
          },
          tooltip: {
            sx: {
              bgcolor: textPrimary,
              color: cardBg,
              fontFamily: primaryFont,
              fontSize: "0.78rem",
              fontWeight: 600,
              borderRadius: "10px",
              px: 1.4,
              py: 0.7,
              maxWidth: 240,
              textAlign: "center",
              lineHeight: 1.35,
              boxShadow: `0 6px 20px -2px ${alpha(textPrimary, 0.28)}`,
              letterSpacing: "0.01em",
              "& .MuiTooltip-arrow": {
                color: textPrimary,
              },
            },
          },
        }}
      >
        <Typography
          ref={titleRef}
          variant="body1"
          onMouseEnter={checkTitleOverflow}
          sx={{
            fontWeight: 700,
            fontSize: "0.95rem",
            fontFamily: primaryFont,
            color: textPrimary,
            lineHeight: 1.25,
            minHeight: 20,
            width: "100%",
            maxWidth: "100%",
            display: "block",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            mb: 1,
            cursor: "pointer",
            transition: "color 0.2s ease",
            "&:hover": {
              color: primaryColor,
            },
          }}
        >
          {title}
        </Typography>
      </Tooltip>

      {/* Price & Pill Buy Now Button (matching user UI reference) */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          mt: "auto",
          pt: 0.5,
        }}
      >
        <Typography
          variant="h6"
          sx={{
            fontWeight: 800,
            fontSize: "1.35rem",
            color: textPrimary,
            fontFamily: primaryFont,
            letterSpacing: "-0.02em",
          }}
        >
          {formattedPrice}
        </Typography>

        <Button
          variant="contained"
          size="small"
          sx={{
            bgcolor: buttonBg,
            color: buttonTextColor,
            borderRadius: "24px",
            p: 1,
            textTransform: "none",
            letterSpacing: "0.01em",
            boxShadow: "none",
            transition: "all 0.2s ease",
            "&:hover": {
              bgcolor: buttonHoverBg,
              boxShadow: `0 4px 14px ${alpha(buttonBg, 0.25)}`,
              transform: "translateY(-1px)",
            },
          }}
        >
          <AddShoppingCart sx={{ fontSize: 20 }} />
        </Button>
      </Box>
    </Card>
  );
};

ProductCardMinimalist.displayName = "ProductCardMinimalist";
ProductCardMinimalist.propTypes = templateProps;

export default ProductCardMinimalist;
