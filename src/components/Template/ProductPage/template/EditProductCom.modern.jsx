import {
  Box,
  Button,
  Card,
  CardContent,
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
import ArrowBackIosIcon from "@mui/icons-material/ArrowBackIos";
import ArrowForwardIosIcon from "@mui/icons-material/ArrowForwardIos";
import FavoriteBorderIcon from "@mui/icons-material/FavoriteBorder";
import ShieldOutlinedIcon from "@mui/icons-material/ShieldOutlined";
import BoltIcon from "@mui/icons-material/Bolt";
import { alpha } from "@mui/material/styles";
import EditableButton from "../../component/EditableButton.jsx";
import { templateProps } from "../EditProductCom.type.js";
import product1 from "../../../../assets/images/SampleProducts/product1.png";
import product2 from "../../../../assets/images/SampleProducts/product2.png";
import product3 from "../../../../assets/images/SampleProducts/product3.png";
import product4 from "../../../../assets/images/SampleProducts/product4.png";

const thumbnailImages = [product1, product2, product3, product4];

const EditProductComModern = ({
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
}) => {
  if (isLoading) return null;

  const primaryColor = selectedColorPalette?.primary || "#0EA5E9";
  const secondaryColor = selectedColorPalette?.secondary || "#38BDF8";

  const handlePreviousImage = () => setSelectedImageIndex(Math.max(0, selectedImageIndex - 1));
  const handleNextImage = () => setSelectedImageIndex(Math.min(thumbnailImages.length - 1, selectedImageIndex + 1));

  return (
    <Paper
      elevation={0}
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: "28px",
        border: `1.5px solid ${alpha(primaryColor, 0.25)}`,
        boxShadow: `0 30px 60px -15px ${alpha(primaryColor, 0.12)}, 0 0 0 1px rgba(255, 255, 255, 0.8) inset`,
        background: `radial-gradient(circle at 90% 10%, ${alpha(primaryColor, 0.04)} 0%, transparent 40%), #FFFFFF`,
        p: { xs: 2.5, md: 4 },
      }}
    >
      {/* Top Banner Tag */}
      <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 1, flexWrap: "wrap", mb: 3 }}>
        <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
          <Chip
            label="Template 04 · Modern View"
            size="small"
            sx={{
              background: alpha(primaryColor, 0.1),
              color: primaryColor,
              fontWeight: 800,
              fontSize: "0.72rem",
              borderRadius: "8px",
            }}
          />
          <Chip
            label="In Stock (20 items)"
            size="small"
            sx={{
              background: "#ECFDF5",
              color: "#059669",
              fontWeight: 700,
              fontSize: "0.72rem",
              borderRadius: "8px",
            }}
          />
        </Box>
        <IconButton sx={{ background: "#F8FAFC", border: "1px solid #E2E8F0" }}>
          <FavoriteBorderIcon sx={{ color: "#64748B" }} />
        </IconButton>
      </Box>

      <Grid container spacing={4}>
        {/* Gallery Section - Left Side */}
        <Grid item xs={12} md={6}>
          <Box
            sx={{
              borderRadius: "24px",
              overflow: "hidden",
              border: "1.5px solid #E2E8F0",
              background: "#F8FAFC",
              position: "relative",
              height: { xs: 280, sm: 380 },
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Box
              component="img"
              src={thumbnailImages[selectedImageIndex] || product1}
              alt="Product Showcase"
              sx={{
                maxHeight: "85%",
                maxWidth: "85%",
                objectFit: "contain",
                transition: "transform 0.3s ease",
                "&:hover": { transform: "scale(1.05)" },
              }}
            />

            {/* Slider arrows */}
            <IconButton
              onClick={handlePreviousImage}
              disabled={selectedImageIndex === 0}
              sx={{
                position: "absolute",
                left: 12,
                top: "50%",
                transform: "translateY(-50%)",
                background: "rgba(255, 255, 255, 0.9)",
                backdropFilter: "blur(6px)",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              }}
            >
              <ArrowBackIosIcon sx={{ fontSize: 14, ml: 0.5 }} />
            </IconButton>
            <IconButton
              onClick={handleNextImage}
              disabled={selectedImageIndex === thumbnailImages.length - 1}
              sx={{
                position: "absolute",
                right: 12,
                top: "50%",
                transform: "translateY(-50%)",
                background: "rgba(255, 255, 255, 0.9)",
                backdropFilter: "blur(6px)",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              }}
            >
              <ArrowForwardIosIcon sx={{ fontSize: 14 }} />
            </IconButton>
          </Box>

          {/* Thumbnails */}
          <Stack direction="row" spacing={1.5} sx={{ mt: 2, justifyContent: { xs: "flex-start", sm: "center" }, overflowX: "auto", pb: 0.5 }}>
            {thumbnailImages.map((thumb, index) => (
              <Box
                key={index}
                onClick={() => setSelectedImageIndex(index)}
                sx={{
                  width: 65,
                  height: 65,
                  flexShrink: 0,
                  borderRadius: "14px",
                  overflow: "hidden",
                  cursor: "pointer",
                  p: 0.5,
                  border: `2px solid ${selectedImageIndex === index ? primaryColor : "#E2E8F0"}`,
                  background: "#FFFFFF",
                  transition: "all 0.2s ease",
                  "&:hover": { borderColor: primaryColor },
                }}
              >
                <Box component="img" src={thumb} sx={{ width: "100%", height: "100%", objectFit: "contain" }} />
              </Box>
            ))}
          </Stack>
        </Grid>

        {/* Product Details - Right Side */}
        <Grid item xs={12} md={6}>
          <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
            <Typography variant="overline" sx={{ color: primaryColor, fontWeight: 800, letterSpacing: 1.5 }}>
              Furniture & Living
            </Typography>

            <Typography variant="h4" sx={{ fontWeight: 900, color: "#0F172A", letterSpacing: "-0.02em", mt: 0.5 }}>
              EverRest Recliner Sofa
            </Typography>

            {/* Ratings row */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1, my: 1.5 }}>
              <Rating value={4.8} precision={0.1} readOnly size="small" />
              <Typography variant="caption" sx={{ fontWeight: 700, color: "#334155" }}>
                4.8 (124 reviews)
              </Typography>
            </Box>

            {/* Price Box */}
            <Box sx={{ p: 2, borderRadius: "18px", background: "#F8FAFC", border: "1px solid #E2E8F0", my: 1.5 }}>
              <Box sx={{ display: "flex", alignItems: "baseline", gap: 1.5, flexWrap: "wrap" }}>
                <Typography variant="h4" sx={{ fontWeight: 900, color: primaryColor, letterSpacing: "-0.02em" }}>
                  Rs 250,000.00
                </Typography>
                <Typography variant="body1" sx={{ textDecoration: "line-through", color: "#94A3B8" }}>
                  Rs 275,000.00
                </Typography>
                <Chip label="SAVE 10%" size="small" sx={{ bgcolor: "#ECFDF5", color: "#059669", fontWeight: 800, fontSize: "0.7rem" }} />
              </Box>
              <Typography variant="caption" sx={{ color: "#64748B", mt: 0.5, display: "block" }}>
                Minimum order quantity: 1 unit
              </Typography>
            </Box>

            {/* Quantity Selector */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 2, my: 2 }}>
              <Typography variant="subtitle2" sx={{ fontWeight: 700, color: "#1E293B" }}>
                Quantity:
              </Typography>
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  background: "#F1F5F9",
                  borderRadius: "12px",
                  p: 0.5,
                }}
              >
                <IconButton size="small" onClick={() => setQuantity(Math.max(1, quantity - 1))} sx={{ color: "#0F172A" }}>
                  <RemoveIcon fontSize="small" />
                </IconButton>
                <Typography sx={{ px: 2, fontWeight: 800, color: "#0F172A" }}>{quantity}</Typography>
                <IconButton size="small" onClick={() => setQuantity(quantity + 1)} sx={{ color: "#0F172A" }}>
                  <AddIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>

            {/* Action Buttons */}
            <Grid container spacing={2} sx={{ my: 1 }}>
              <Grid item xs={12} sm={6}>
                <Button
                  fullWidth
                  variant="outlined"
                  sx={{
                    py: 1.4,
                    borderRadius: "14px",
                    fontWeight: 800,
                    textTransform: "none",
                    borderColor: primaryColor,
                    color: primaryColor,
                    "&:hover": { background: alpha(primaryColor, 0.08), borderColor: primaryColor },
                  }}
                >
                  Add to Cart
                </Button>
              </Grid>
              <Grid item xs={12} sm={6}>
                <Button
                  fullWidth
                  variant="contained"
                  sx={{
                    py: 1.4,
                    borderRadius: "14px",
                    fontWeight: 800,
                    textTransform: "none",
                    background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                    boxShadow: `0 10px 24px -6px ${alpha(primaryColor, 0.45)}`,
                    "&:hover": { transform: "translateY(-1px)" },
                  }}
                >
                  Buy Now
                </Button>
              </Grid>
            </Grid>

            {/* Trust Assurances */}
            <Box sx={{ mt: "auto", pt: 2.5, borderTop: "1px solid #E2E8F0", display: "flex", flexWrap: "wrap", gap: 2 }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <LocalShippingIcon sx={{ color: primaryColor, fontSize: 20 }} />
                <Typography variant="caption" sx={{ fontWeight: 600, color: "#475569" }}>
                  Free Islandwide Shipping
                </Typography>
              </Box>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                <ShieldOutlinedIcon sx={{ color: "#10B981", fontSize: 20 }} />
                <Typography variant="caption" sx={{ fontWeight: 600, color: "#475569" }}>
                  1 Year Official Warranty
                </Typography>
              </Box>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Paper>
  );
};

EditProductComModern.propTypes = templateProps;

export default EditProductComModern;
