import React from "react";
import {
  Box,
  Button,
  Chip,
  Divider,
  Grid,
  IconButton,
  Paper,
  Rating,
  Stack,
  Typography,
} from "@mui/material";
import AddIcon from "@mui/icons-material/Add";
import RemoveIcon from "@mui/icons-material/Remove";
import LocalShippingIcon from "@mui/icons-material/LocalShipping";
import VerifiedUserIcon from "@mui/icons-material/VerifiedUser";
import AssignmentReturnIcon from "@mui/icons-material/AssignmentReturn";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import FlashOnIcon from "@mui/icons-material/FlashOn";
import EditableButton from "../../component/EditableButton.jsx";
import { templateProps } from "../EditProductCom.type.js";
import product1 from "../../../../assets/images/SampleProducts/product1.png";
import product2 from "../../../../assets/images/SampleProducts/product2.png";
import product3 from "../../../../assets/images/SampleProducts/product3.png";
import product4 from "../../../../assets/images/SampleProducts/product4.png";

const thumbnailImages = [product1, product2, product3, product4];

const EditProductComClassic = ({
  selectedColorPalette,
  isEditMode,
  isLoading,
  tempComponentContent,
  handelValueChange,
  handleRestoreDefault,
  selectedImageIndex,
  setSelectedImageIndex,
  quantity,
  setQuantity,
  renderToggleSettings,
  productStyles,
  fontSettings,
  buttonSettings,
}) => {
  if (isLoading) return null;

  const palette = productStyles?.palette || selectedColorPalette || { primary: "#FF7A00", secondary: "#FFF7ED" };
  const primaryColor = palette?.primary || "#FF7A00";
  const secondaryColor = palette?.secondary || "#FFF7ED";
  const typography = productStyles?.typography || {};
  const button = productStyles?.button || {};

  return (
    <Box sx={{ width: "100%", bgcolor: "#FFFFFF", p: { xs: 2, md: 4 }, borderRadius: "12px", border: "1px solid #E2E8F0" }}>
      {/* Settings Row in Edit Mode */}
      {isEditMode && typeof renderToggleSettings === "function" && (
        <Paper elevation={0} sx={{ p: 2.5, mb: 3, bgcolor: "#F8FAFC", border: "1px solid #E2E8F0", borderRadius: "8px" }}>
          {renderToggleSettings({
            tempComponentContent,
            handelValueChange,
            selectedColorPalette,
          })}
        </Paper>
      )}

      <Grid container spacing={4}>
        {/* Left Column: Image Gallery (Vertical Thumbnails + Main Stage) */}
        <Grid item xs={12} md={5.5}>
          <Box sx={{ display: "flex", gap: 2, flexDirection: { xs: "column-reverse", sm: "row" } }}>
            {/* Thumbnails */}
            {tempComponentContent?.showAllImages !== false && (
              <Stack direction={{ xs: "row", sm: "column" }} spacing={1.5} sx={{ overflowX: "auto", pb: { xs: 0.5, sm: 0 } }}>
                {thumbnailImages.map((img, idx) => (
                  <Box
                    key={idx}
                    onClick={() => setSelectedImageIndex && setSelectedImageIndex(idx)}
                    sx={{
                      width: 68,
                      height: 68,
                      flexShrink: 0,
                      borderRadius: "6px",
                      border: idx === selectedImageIndex ? `2px solid ${primaryColor}` : "1px solid #E2E8F0",
                      p: 0.5,
                      cursor: "pointer",
                      bgcolor: "#FFFFFF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      transition: "all 0.2s ease",
                      "&:hover": { borderColor: primaryColor },
                    }}
                  >
                    <Box component="img" src={img} alt="Thumbnail" sx={{ width: "100%", height: "100%", objectFit: "contain" }} />
                  </Box>
                ))}
              </Stack>
            )}

            {/* Main Stage Image */}
            <Box
              sx={{
                flex: 1,
                minHeight: { xs: 260, sm: 380 },
                borderRadius: "8px",
                border: "1px solid #E2E8F0",
                bgcolor: "#FFFFFF",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                position: "relative",
                p: { xs: 2, sm: 3 },
              }}
            >
              <Box
                component="img"
                src={thumbnailImages[selectedImageIndex] || product1}
                alt="Product Preview"
                sx={{ maxWidth: "100%", maxHeight: 340, objectFit: "contain" }}
              />

              <IconButton
                sx={{
                  position: "absolute",
                  top: 12,
                  right: 12,
                  bgcolor: "#F8FAFC",
                  border: "1px solid #E2E8F0",
                  "&:hover": { bgcolor: "#FFFFFF", color: "#EF4444" },
                }}
              >
                <FavoriteBorderIcon sx={{ fontSize: 20 }} />
              </IconButton>
            </Box>
          </Box>
        </Grid>

        {/* Middle & Right Column: Details & Classic Purchase Box */}
        <Grid item xs={12} md={6.5}>
          <Box sx={{ mb: 1 }}>
            <Typography
              variant="caption"
              sx={{
                ...typography?.meta,
                fontWeight: 700,
                textTransform: "uppercase",
              }}
            >
              Brand: Premium Marketplace Selection · SKU: SB-9482
            </Typography>
            <Typography
              variant="h5"
              sx={{
                ...typography?.title,
                fontWeight: 800,
                mt: 0.5,
                lineHeight: 1.3,
              }}
            >
              High-Precision Wireless Multi-Device Productivity Hub
            </Typography>
          </Box>

          {/* Rating */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 2, flexWrap: "wrap" }}>
            <Rating value={4.8} precision={0.1} readOnly size="small" sx={{ color: "#F59E0B" }} />
            <Typography variant="caption" sx={{ fontWeight: 700, color: primaryColor }}>
              4.8 Stars (184 Reviews)
            </Typography>
            <Typography variant="caption" sx={{ color: "#CBD5E1" }}>|</Typography>
            <Typography variant="caption" sx={{ color: "#10B981", fontWeight: 700 }}>
              Verified Purchase Rating
            </Typography>
          </Box>

          <Divider sx={{ my: 1.5 }} />

          {/* Pricing */}
          <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.5, my: 2, flexWrap: "wrap" }}>
            <Typography
              variant="h4"
              sx={{
                ...typography?.price,
                fontWeight: 900,
              }}
            >
              $129.99
            </Typography>
            <Typography
              variant="body1"
              sx={{
                ...typography?.body,
                color: "#94A3B8",
                textDecoration: "line-through",
              }}
            >
              $179.99
            </Typography>
            <Chip
              label="SAVE 28%"
              size="small"
              sx={{
                bgcolor: `${primaryColor}18`,
                color: primaryColor,
                fontWeight: 800,
                borderRadius: "4px",
              }}
            />
          </Box>

          {/* Stock status */}
          {tempComponentContent?.showAvailableStock !== false && (
            <Box sx={{ mb: 2.5, p: 1.5, bgcolor: "#F0FDF4", border: "1px solid #BBF7D0", borderRadius: "6px", display: "inline-block" }}>
              <Typography variant="caption" sx={{ color: "#166534", fontWeight: 700 }}>
                ✓ In Stock — Ready to ship from warehouse within 24 hours
              </Typography>
            </Box>
          )}

          {/* Quantity selector */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 3 }}>
            <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#334155" }}>
              Quantity:
            </Typography>
            <Box sx={{ display: "flex", alignItems: "center", border: "1px solid #CBD5E1", borderRadius: "6px" }}>
              <IconButton size="small" onClick={() => setQuantity && setQuantity(Math.max(1, (quantity || 1) - 1))} sx={{ p: 0.8 }}>
                <RemoveIcon sx={{ fontSize: 16 }} />
              </IconButton>
              <Typography sx={{ px: 2, fontWeight: 700, fontSize: "0.9rem" }}>{quantity || 1}</Typography>
              <IconButton size="small" onClick={() => setQuantity && setQuantity((quantity || 1) + 1)} sx={{ p: 0.8 }}>
                <AddIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Box>
          </Box>

          {/* Action Buttons */}
          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={6}>
              <EditableButton
                field="addToCartBtnText"
                value={tempComponentContent?.addToCartBtnText || "Add to Cart"}
                isEdit={isEditMode}
                handelValueChange={(e) => handelValueChange && handelValueChange("addToCartBtnText", e.target.value)}
                handleRestoreDefault={() => handleRestoreDefault && handleRestoreDefault("addToCartBtnText")}
                variant={button?.secondary?.variant || "outlined"}
                selectedColorPalette={selectedColorPalette}
                sx={{
                  py: button?.paddingY || 1.4,
                  borderRadius: button?.borderRadius || "6px",
                  fontWeight: button?.fontWeight || 800,
                  fontSize: button?.fontSize || "0.92rem",
                  fontFamily: button?.fontFamily,
                  borderColor: primaryColor,
                  color: primaryColor,
                  "&:hover": { bgcolor: `${primaryColor}10`, borderColor: primaryColor },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <EditableButton
                field="buyNowBtnText"
                value={tempComponentContent?.buyNowBtnText || "Buy Now"}
                isEdit={isEditMode}
                handelValueChange={(e) => handelValueChange && handelValueChange("buyNowBtnText", e.target.value)}
                handleRestoreDefault={() => handleRestoreDefault && handleRestoreDefault("buyNowBtnText")}
                variant={button?.primary?.variant || "contained"}
                selectedColorPalette={selectedColorPalette}
                sx={{
                  py: button?.paddingY || 1.4,
                  borderRadius: button?.borderRadius || "6px",
                  fontWeight: button?.fontWeight || 800,
                  fontSize: button?.fontSize || "0.92rem",
                  fontFamily: button?.fontFamily,
                  bgcolor: primaryColor,
                  color: "#FFFFFF",
                  boxShadow: "none",
                  "&:hover": { bgcolor: primaryColor, opacity: 0.95, boxShadow: "none" },
                }}
              />
            </Grid>
          </Grid>

          {/* Trust Highlights */}
          <Box sx={{ p: 2, bgcolor: "#F8FAFC", borderRadius: "8px", border: "1px solid #E2E8F0" }}>
            <Stack spacing={1.5}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                <LocalShippingIcon sx={{ fontSize: 18, color: primaryColor }} />
                <Typography variant="caption" sx={{ color: "#475569", fontWeight: 600 }}>
                  Free standard shipping on orders over $50
                </Typography>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                <AssignmentReturnIcon sx={{ fontSize: 18, color: primaryColor }} />
                <Typography variant="caption" sx={{ color: "#475569", fontWeight: 600 }}>
                  30-day hassle-free return and exchange policy
                </Typography>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                <VerifiedUserIcon sx={{ fontSize: 18, color: primaryColor }} />
                <Typography variant="caption" sx={{ color: "#475569", fontWeight: 600 }}>
                  100% Genuine product guaranteed by verified marketplace seller
                </Typography>
              </Box>
            </Stack>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
};

EditProductComClassic.propTypes = templateProps;

export default EditProductComClassic;
