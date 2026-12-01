import {Box, Button, Card, CardContent, CardMedia, IconButton, Typography} from "@mui/material";
import {FavoriteBorder, ShoppingBagOutlined} from "@mui/icons-material";
import PropTypes from "prop-types";
import {useSelector} from "react-redux";
import {selectSelectedPalette} from "../../../../../../reducers/palletteReducer.js";
import {templateProps} from "../ProductCard.type.js";

const GoldButton = ({children, primaryColor, sx = {}, ...props}) => (
  <Button
    {...props}
    variant="outlined"
    sx={{
      borderColor: primaryColor,
      color: primaryColor,
      fontSize: "10px",
      fontWeight: 700,
      px: 2.5,
      py: 0.9,
      textTransform: "uppercase",
      letterSpacing: "0.12em",
      borderRadius: 0,
      transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
      "&:hover": {
        borderColor: primaryColor,
        backgroundColor: primaryColor,
        color: "#000",
        boxShadow: `0 4px 16px ${primaryColor}40`,
        transform: "translateY(-1px)",
      },
      ...sx,
    }}
  >
    {children}
  </Button>
);

GoldButton.propTypes = {
  children: PropTypes.node,
  primaryColor: PropTypes.string,
  sx: PropTypes.object,
};

const ProductCardBlack = ({product, selectedColorPalette: propPalette}) => {
  const reduxSelectedPalette = useSelector(selectSelectedPalette);
  const selectedColorPalette = propPalette || reduxSelectedPalette;
  const primaryColor = selectedColorPalette?.primary || "#D4AF37";

  return (
    <Card
      elevation={0}
      sx={{
        height: "100%",
        borderRadius: 0,
        overflow: "hidden",
        border: "1px solid rgba(255,255,255,0.16)",
        bgcolor: "#111",
        color: "#fff",
        transition: "all 0.3s ease",
        display: "flex",
        flexDirection: "column",
        "&:hover": {
          borderColor: primaryColor,
          boxShadow: `0 8px 24px ${primaryColor}20`,
        },
      }}
    >
      <Box sx={{height: "100%", display: "flex", flexDirection: "column"}}>
        <Box sx={{position: "relative", overflow: "hidden", bgcolor: "#222", aspectRatio: "1 / 1"}}>
          {product?.discount && (
            <Box
              sx={{
                position: "absolute",
                top: 10,
                left: 10,
                zIndex: 2,
                bgcolor: "rgba(10, 10, 10, 0.88)",
                color: primaryColor,
                border: `1px solid ${primaryColor}`,
                fontSize: "10px",
                fontWeight: 700,
                letterSpacing: "0.08em",
                px: 1,
                py: 0.3,
                textTransform: "uppercase",
              }}
            >
              {product.discount}
            </Box>
          )}

          <IconButton
            size="small"
            sx={{
              position: "absolute",
              top: 8,
              right: 8,
              zIndex: 2,
              bgcolor: "rgba(15, 15, 15, 0.75)",
              color: "rgba(255, 255, 255, 0.75)",
              border: "1px solid rgba(255, 255, 255, 0.15)",
              p: 0.6,
              borderRadius: "4px",
              transition: "all 0.2s ease",
              "&:hover": {
                bgcolor: "rgba(0, 0, 0, 0.95)",
                color: primaryColor,
                borderColor: primaryColor,
              },
            }}
          >
            <FavoriteBorder sx={{fontSize: 16}} />
          </IconButton>

          <Box
            sx={{
              position: "absolute",
              inset: 0,
              background: `linear-gradient(to bottom, transparent, ${primaryColor}0d)`,
              opacity: 0,
              transition: "opacity 0.3s ease",
              "&:hover": {opacity: 1},
            }}
          />
          <CardMedia
            component="img"
            image={product.image}
            alt={product.name || "Product image"}
            loading="lazy"
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "cover",
              transition: "transform 0.7s ease",
              "&:hover": {transform: "scale(1.05)"},
            }}
          />
        </Box>

        <CardContent sx={{textAlign: "center", pt: 2, pb: 2.5, flex: 1, display: "flex", flexDirection: "column", justifyContent: "space-between"}}>
          <Box>
            <Typography variant="h6" component="h3" sx={{fontFamily: "serif", fontSize: {xs: "1.1rem", md: "1.25rem"}, mb: 0.5, color: "#fff"}}>
              {product.name}
            </Typography>

            <Typography variant="body2" sx={{mb: 2}}>
              {product.originalPrice ? (
                <Box component="span" sx={{textDecoration: "line-through", color: "rgba(255,255,255,0.6)", mr: 1}}>
                  {product.originalPrice}
                </Box>
              ) : null}
              <Box component="span" sx={{color: primaryColor, fontWeight: 700}}>
                {product.price}
              </Box>
            </Typography>
          </Box>

          <Box sx={{mt: "auto"}}>
            <GoldButton
              primaryColor={primaryColor}
              startIcon={<ShoppingBagOutlined sx={{fontSize: "15px !important"}} />}
              sx={{
                width: "100%",
                maxWidth: 200,
                mx: "auto",
              }}
            >
              Add to Cart
            </GoldButton>
          </Box>
        </CardContent>
      </Box>
    </Card>
  );
};

ProductCardBlack.propTypes = templateProps;

export default ProductCardBlack;
