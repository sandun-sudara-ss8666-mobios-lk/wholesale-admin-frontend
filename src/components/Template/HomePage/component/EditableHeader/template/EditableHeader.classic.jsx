import { useState } from "react";
import {
  alpha,
  AppBar,
  Badge,
  Box,
  Button,
  Container,
  Drawer,
  IconButton,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  TextField,
  Toolbar,
  Typography,
} from "@mui/material";
import {
  Menu as MenuIcon,
  PersonOutline,
  Search,
  ShoppingCartOutlined,
} from "@mui/icons-material";
import { useSelector } from "react-redux";
import { templateProps } from "../EditableHeader.type.js";
import { selectSelectedPalette } from "../../../../../../reducers/palletteReducer.js";
import { getLogoRadiusStyle } from "../../../../../../utils/logoSettings.js";

const getContrastYIQ = (hexColor) => {
  if (!hexColor || typeof hexColor !== "string") return "#000000";
  let hex = hexColor.replace("#", "").trim();
  if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  if (hex.length !== 6) return "#000000";
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return "#000000";
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 135 ? "#0F172A" : "#FFFFFF";
};

const EditableHeaderClassic = ({ tempData, selectedColorPalette }) => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [selectedNavId, setSelectedNavId] = useState(null);

  const reduxPalette = useSelector(selectSelectedPalette);
  const palette = selectedColorPalette || reduxPalette;

  const primaryColor = palette?.primary || "#FF7A00";
  const secondaryColor = palette?.secondary || "#FFF7ED";
  const accentColor = palette?.accent || "#0F172A";
  const backgroundColor = palette?.background || "#FFFFFF";

  const isDarkBg = getContrastYIQ(backgroundColor) === "#FFFFFF";
  const textColor = isDarkBg ? "#F8FAFC" : "#1E293B";
  const textMuted = isDarkBg ? "rgba(248, 250, 252, 0.7)" : "#64748B";
  const borderColor = isDarkBg ? "rgba(255, 255, 255, 0.12)" : "#E2E8F0";
  const subNavContrast = getContrastYIQ(accentColor);
  const primaryContrast = getContrastYIQ(primaryColor);

  const logoText = tempData?.logoText || "Shop Buddy";
  const loginText = tempData?.loginText || "Sign In";
  const navItems = (tempData?.navItems || []).filter((item) => item.visible);

  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        backgroundColor,
        color: textColor,
        borderBottom: `1px solid ${borderColor}`,
        transition: "all 0.25s ease",
      }}
    >

      {/* 2. Main Header Toolbar */}
      {tempData?.showTopBar && (
        <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3 } }}>
          <Toolbar
            disableGutters
            sx={{
              minHeight: { xs: 68, md: 76 },
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: { xs: 1.5, md: 3 },
            }}
          >
            {/* Mobile Menu Icon */}
            <IconButton
              sx={{ display: { xs: "flex", md: "none" }, color: textColor }}
              onClick={() => setMobileDrawerOpen(true)}
            >
              <MenuIcon />
            </IconButton>

            {/* Brand Logo & Name */}
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, minWidth: { xs: 0, md: 190 } }}>
              <Box
                component="img"
                src={tempData?.logo?.preview || "/Logo2.png"}
                alt="Logo"
                onError={(e) => {
                  e.target.style.display = "none";
                }}
                sx={{
                  maxHeight: 44,
                  maxWidth: { xs: 110, sm: 160 },
                  height: "auto",
                  objectFit: "contain",
                  borderRadius: getLogoRadiusStyle(tempData?.logo),
                }}
              />
              {!tempData?.logo?.preview && (
                <Typography
                  variant="h6"
                  noWrap
                  sx={{
                    fontWeight: 900,
                    letterSpacing: "-0.02em",
                    color: textColor,
                    fontSize: { xs: "1.05rem", sm: "1.15rem", md: "1.35rem" },
                  }}
                >
                  {logoText}
                </Typography>
              )}
            </Box>

            {/* Classic Integrated Mega Search Bar */}
            <Box
              sx={{
                flex: 1,
                maxWidth: { xs: "100%", md: 680 },
                display: { xs: "none", sm: "flex" },
                alignItems: "center",
                borderRadius: "8px",
                border: `2px solid ${primaryColor}`,
                overflow: "hidden",
                bgcolor: isDarkBg ? alpha("#FFFFFF", 0.06) : "#FFFFFF",
              }}
            >
              <TextField
                fullWidth
                variant="standard"
                placeholder="Search thousands of products, brands and essentials..."
                InputProps={{
                  disableUnderline: true,
                  sx: {
                    px: 2,
                    fontSize: "0.875rem",
                    color: textColor,
                    "& input::placeholder": {
                      color: textMuted,
                      opacity: 1,
                    },
                  },
                }}
              />

              <Button
                variant="contained"
                sx={{
                  borderRadius: 0,
                  minWidth: 54,
                  height: 44,
                  bgcolor: primaryColor,
                  color: primaryContrast,
                  boxShadow: "none",
                  "&:hover": {
                    bgcolor: primaryColor,
                    opacity: 0.9,
                    boxShadow: "none",
                  },
                }}
              >
                <Search sx={{ fontSize: 22 }} />
              </Button>
            </Box>

            {/* Right Action Icons: Cart & Account */}
            <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1.5, md: 3 } }}>
              {/* Shopping Cart Pill */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1.2,
                  px: 1.8,
                  py: 0.9,
                  borderRadius: "10px",
                  bgcolor: secondaryColor
                    ? alpha(secondaryColor, 0.55)
                    : alpha(primaryColor, 0.08),
                  border: `1.5px solid ${alpha(primaryColor, 0.35)}`,
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    bgcolor: secondaryColor
                      ? alpha(secondaryColor, 0.85)
                      : alpha(primaryColor, 0.16),
                    borderColor: primaryColor,
                  },
                }}
              >
                <Badge
                  badgeContent={2}
                  color="warning"
                  sx={{
                    "& .MuiBadge-badge": {
                      bgcolor: primaryColor,
                      color: primaryContrast,
                      fontWeight: 800,
                    },
                  }}
                >
                  <ShoppingCartOutlined sx={{ color: primaryColor, fontSize: 24 }} />
                </Badge>
                <Box sx={{ display: { xs: "none", sm: "block" } }}>
                  <Typography variant="body2" sx={{ fontWeight: 800, color: textColor, lineHeight: 1.2 }}>
                    Rs 0.00
                  </Typography>
                </Box>
              </Box>

              {/* Account Dropdown */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  cursor: "pointer",
                  p: 0.5,
                  borderRadius: "8px",
                  border: `1.5px solid ${alpha(primaryColor, 0.35)}`,
                  transition: "background-color 0.2s ease",
                  "&:hover": {
                    bgcolor: secondaryColor
                      ? alpha(secondaryColor, 0.28)
                      : alpha(primaryColor, 0.08),
                  },
                }}
              >
                <PersonOutline sx={{ color: primaryColor, fontSize: 26 }} />
                <Box sx={{ display: { xs: "none", lg: "block" }, textAlign: "left" }}>
                  <Typography
                    variant="body2"
                    sx={{
                      fontWeight: 700,
                      color: textColor,
                      lineHeight: 1.2,
                      transition: "color 0.2s ease",
                      "&:hover": { color: primaryColor },
                    }}
                  >
                    {loginText}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Toolbar>
        </Container>
      )}

      {/* 3. Classic Sub-Navigation Bar */}
      {tempData?.showNavigation && (
        <Box
          sx={{
            bgcolor: "#0F172A",
            color: "#FFFFFF",
            borderTop: "1px solid #1E293B",
            py: 0.5,
            px: { xs: 2, sm: 3 },
          }}
        >
          <Container maxWidth="xl" disableGutters>
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <Box sx={{ display: "flex", alignItems: "center", gap: 1, overflowX: "auto" }}>
                {navItems.map((item, idx) => {
                  const isSelected = selectedNavId === item.id || (!selectedNavId && idx === 0);
                  return (
                    <Button
                      key={`classic-nav-${item.id}`}
                      onClick={() => setSelectedNavId(item.id)}
                      size="small"
                      sx={{
                        color: isSelected ? primaryColor : alpha(subNavContrast, 0.88),
                        bgcolor: isSelected ? alpha(primaryColor, 0.16) : "transparent",
                        borderBottom: isSelected ? `2px solid ${primaryColor}` : "2px solid transparent",
                        fontSize: "0.82rem",
                        fontWeight: isSelected ? 700 : 600,
                        textTransform: "none",
                        px: 1.8,
                        py: 0.8,
                        whiteSpace: "nowrap",
                        borderRadius: "6px",
                        transition: "all 0.2s ease",
                        "&:hover": {
                          color: primaryColor,
                          bgcolor: alpha(primaryColor, 0.15),
                        },
                      }}
                    >
                      {item.name}
                    </Button>
                  );
                })}
              </Box>
            </Box>
          </Container>
        </Box>
      )}

      {/* Mobile Drawer */}
      <Drawer
        anchor="left"
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        PaperProps={{
          sx: {
            backgroundColor,
            color: textColor,
          },
        }}
      >
        <Box sx={{ width: 280, maxWidth: "85vw", p: 2 }}>
          <Typography variant="h6" sx={{ fontWeight: 800, color: primaryColor, mb: 2 }}>
            {logoText}
          </Typography>
          <List>
            {navItems.map((item, idx) => {
              const isSelected = selectedNavId === item.id || (!selectedNavId && idx === 0);
              return (
                <ListItem key={item.id} disablePadding>
                  <ListItemButton
                    onClick={() => {
                      setSelectedNavId(item.id);
                      setMobileDrawerOpen(false);
                    }}
                    sx={{
                      borderRadius: "6px",
                      bgcolor: isSelected ? alpha(primaryColor, 0.12) : "transparent",
                      color: isSelected ? primaryColor : "inherit",
                      borderLeft: isSelected ? `3px solid ${primaryColor}` : "3px solid transparent",
                      "&:hover": {
                        bgcolor: alpha(primaryColor, 0.08),
                        color: primaryColor,
                      },
                    }}
                  >
                    <ListItemText
                      primary={item.name}
                      primaryTypographyProps={{ fontWeight: isSelected ? 700 : 600, fontSize: "0.9rem" }}
                    />
                  </ListItemButton>
                </ListItem>
              );
            })}
          </List>
        </Box>
      </Drawer>
    </AppBar>
  );
};

EditableHeaderClassic.propTypes = templateProps;

export default EditableHeaderClassic;
