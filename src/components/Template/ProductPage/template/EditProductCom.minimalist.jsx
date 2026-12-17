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
import SpaOutlinedIcon from "@mui/icons-material/SpaOutlined";
import VerifiedOutlinedIcon from "@mui/icons-material/VerifiedOutlined";
import { alpha } from "@mui/material/styles";
import EditableButton from "../../component/EditableButton.jsx";
import { templateProps } from "../EditProductCom.type.js";

import facewashImg from "../../../../assets/images/SampleProducts/lumiere_facewash.jpg";
import tonerImg from "../../../../assets/images/SampleProducts/lumiere_toner.jpg";
import serumImg from "../../../../assets/images/SampleProducts/lumiere_serum.jpg";
import creamImg from "../../../../assets/images/SampleProducts/lumiere_cream.jpg";

const thumbnailImages = [facewashImg, tonerImg, serumImg, creamImg];

const EditProductComMinimalist = ({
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

  const primaryColor = selectedColorPalette?.primary || "#C48464";
  const accentColor = selectedColorPalette?.accent || "#2A211B";

  const handlePreviousImage = () => setSelectedImageIndex(Math.max(0, selectedImageIndex - 1));
  const handleNextImage = () => setSelectedImageIndex(Math.min(thumbnailImages.length - 1, selectedImageIndex + 1));

  return (
    <Paper
      elevation={0}
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: "32px",
        border: "1px solid rgba(226, 218, 208, 0.5)",
        boxShadow: "0 20px 50px -15px rgba(42, 33, 27, 0.08)",
        bgcolor: "#FAF7F2",
        p: { xs: 2.5, sm: 4, md: 5 },
      }}
    >
      <Grid container spacing={{ xs: 4, md: 6 }}>
        {/* Left: Product Imagery Showcase */}
        <Grid item xs={12} md={6}>
          <Box
            sx={{
              position: "relative",
              borderRadius: "28px",
              bgcolor: "#FFFFFF",
              border: "1px solid rgba(226, 218, 208, 0.6)",
              p: 3,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              height: { xs: 320, sm: 440 },
              overflow: "hidden",
            }}
          >
            <IconButton
              onClick={handlePreviousImage}
              disabled={selectedImageIndex === 0}
              sx={{
                position: "absolute",
                left: 14,
                bgcolor: "rgba(250, 247, 242, 0.8)",
                "&:hover": { bgcolor: "#FAF7F2" },
              }}
            >
              <ArrowBackIosIcon sx={{ fontSize: 16, ml: 0.5 }} />
            </IconButton>

            <Box
              component="img"
              src={thumbnailImages[selectedImageIndex] || facewashImg}
              alt="LUMIÈRE Product"
              sx={{
                maxHeight: "85%",
                maxWidth: "85%",
                objectFit: "contain",
                transition: "transform 0.3s ease",
              }}
            />

            <IconButton
              onClick={handleNextImage}
              disabled={selectedImageIndex === thumbnailImages.length - 1}
              sx={{
                position: "absolute",
                right: 14,
                bgcolor: "rgba(250, 247, 242, 0.8)",
                "&:hover": { bgcolor: "#FAF7F2" },
              }}
            >
              <ArrowForwardIosIcon sx={{ fontSize: 16 }} />
            </IconButton>
          </Box>

          {/* Thumbnails Row */}
          <Stack direction="row" spacing={{ xs: 1, sm: 2 }} sx={{ mt: 2.5, justifyContent: { xs: "flex-start", sm: "center" }, overflowX: "auto", pb: 0.5 }}>
            {thumbnailImages.map((img, idx) => (
              <Box
                key={idx}
                onClick={() => setSelectedImageIndex(idx)}
                sx={{
                  width: 68,
                  height: 68,
                  flexShrink: 0,
                  borderRadius: "16px",
                  bgcolor: "#FFFFFF",
                  border: `2px solid ${selectedImageIndex === idx ? primaryColor : "rgba(226, 218, 208, 0.7)"}`,
                  p: 0.8,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  transition: "all 0.2s ease",
                  transform: selectedImageIndex === idx ? "scale(1.05)" : "none",
                }}
              >
                <Box
                  component="img"
                  src={img}
                  alt={`Thumbnail ${idx}`}
                  sx={{ maxHeight: "100%", maxWidth: "100%", objectFit: "contain" }}
                />
              </Box>
            ))}
          </Stack>
        </Grid>

        {/* Right: Editorial Product Details & Purchase */}
        <Grid item xs={12} md={6}>
          <Box sx={{ display: "flex", flexDirection: "column", height: "100%" }}>
            <Box sx={{ mb: 2 }}>
              <Chip
                icon={<SpaOutlinedIcon sx={{ "&&": { color: primaryColor, fontSize: 14 } }} />}
                label="MINDFUL FORMULATION"
                size="small"
                sx={{
                  bgcolor: alpha(primaryColor, 0.12),
                  color: primaryColor,
                  fontWeight: 700,
                  fontSize: "0.72rem",
                  letterSpacing: "0.08em",
                  mb: 1.5,
                }}
              />

              <Typography
                variant="h3"
                sx={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 600,
                  fontSize: { xs: "1.8rem", sm: "2.3rem" },
                  color: "#1F1B18",
                  lineHeight: 1.2,
                  mb: 1,
                }}
              >
                {tempComponentContent?.title || "LUMIÈRE Purifying Botanical Cleanser"}
              </Typography>

              <Stack direction="row" spacing={1.5} alignItems="center" sx={{ mb: 2 }}>
                <Rating value={5} readOnly size="small" sx={{ color: primaryColor }} />
                <Typography variant="caption" sx={{ color: "#7A6C62", fontWeight: 500 }}>
                  (48 verified reviews)
                </Typography>
              </Stack>

              <Typography
                variant="h4"
                sx={{
                  fontWeight: 700,
                  fontSize: "1.75rem",
                  color: "#1F1B18",
                  fontFamily: "'Inter', sans-serif",
                  mb: 2.5,
                }}
              >
                {tempComponentContent?.price || "$68.99"}
              </Typography>

              <Typography
                variant="body1"
                sx={{
                  color: "#6E6057",
                  lineHeight: 1.7,
                  fontSize: "0.95rem",
                  mb: 3,
                }}
              >
                {tempComponentContent?.description ||
                  "A delicate botanical emulsion crafted to dissolve impurities while preserving moisture barrier integrity. Infused with soothing extracts for pure, revitalized skin."}
              </Typography>
            </Box>

            <Divider sx={{ borderColor: "rgba(226, 218, 208, 0.5)", my: 2 }} />

            {/* Quantity Selector & Action Button */}
            <Box sx={{ mt: "auto" }}>
              <Stack direction="row" spacing={2.5} alignItems="center" sx={{ mb: 3 }}>
                <Typography variant="subtitle2" sx={{ fontWeight: 600, color: "#3A2E27" }}>
                  Quantity
                </Typography>
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    bgcolor: "#FFFFFF",
                    border: "1px solid rgba(226, 218, 208, 0.8)",
                    borderRadius: "24px",
                    px: 1,
                  }}
                >
                  <IconButton
                    size="small"
                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                    disabled={quantity <= 1}
                  >
                    <RemoveIcon fontSize="small" />
                  </IconButton>
                  <Typography sx={{ px: 2, fontWeight: 600, fontSize: "0.95rem" }}>
                    {quantity}
                  </Typography>
                  <IconButton size="small" onClick={() => setQuantity(quantity + 1)}>
                    <AddIcon fontSize="small" />
                  </IconButton>
                </Box>
              </Stack>

              <Stack direction={{ xs: "column", sm: "row" }} spacing={2}>
                <Button
                  fullWidth
                  variant="contained"
                  sx={{
                    bgcolor: "#1A1512",
                    color: "#FFFFFF",
                    borderRadius: "28px",
                    py: 1.5,
                    fontSize: "0.95rem",
                    fontWeight: 600,
                    textTransform: "none",
                    boxShadow: "none",
                    transition: "all 0.25s ease",
                    "&:hover": {
                      bgcolor: primaryColor,
                      boxShadow: `0 8px 24px ${alpha(primaryColor, 0.4)}`,
                    },
                  }}
                >
                  Add to Ritual Bag
                </Button>
                <IconButton
                  sx={{
                    borderRadius: "50%",
                    border: "1px solid rgba(226, 218, 208, 0.8)",
                    bgcolor: "#FFFFFF",
                    p: 1.5,
                    width: 48,
                    height: 48,
                    flexShrink: 0,
                    alignSelf: { xs: "center", sm: "auto" },
                  }}
                >
                  <FavoriteBorderIcon sx={{ color: "#3A2E27" }} />
                </IconButton>
              </Stack>

              {/* Quality Badges */}
              <Stack direction={{ xs: "column", sm: "row" }} spacing={{ xs: 1.5, sm: 3 }} sx={{ mt: 4, pt: 2, borderTop: "1px solid rgba(226, 218, 208, 0.4)" }}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <LocalShippingIcon sx={{ fontSize: 18, color: primaryColor }} />
                  <Typography variant="caption" sx={{ color: "#7A6C62" }}>
                    Complimentary Express Shipping
                  </Typography>
                </Box>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <VerifiedOutlinedIcon sx={{ fontSize: 18, color: primaryColor }} />
                  <Typography variant="caption" sx={{ color: "#7A6C62" }}>
                    100% Botanical Authenticity
                  </Typography>
                </Box>
              </Stack>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Paper>
  );
};

EditProductComMinimalist.displayName = "EditProductComMinimalist";
EditProductComMinimalist.propTypes = templateProps;

export default EditProductComMinimalist;
