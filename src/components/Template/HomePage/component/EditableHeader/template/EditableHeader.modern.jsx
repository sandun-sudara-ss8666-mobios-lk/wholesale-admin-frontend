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
  InputAdornment,
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  TextField,
  Toolbar,
  Typography,
} from "@mui/material";
import {
  DashboardCustomize,
  ExpandMore,
  Menu as MenuIcon,
  PersonOutline,
  Search,
  ShoppingBagOutlined,
} from "@mui/icons-material";
import { useSelector } from "react-redux";
import { selectSelectedPalette } from "../../../../../../reducers/palletteReducer.js";
import { templateProps } from "../EditableHeader.type.js";
import { getLogoRadiusStyle } from "../../../../../../utils/logoSettings.js";

const EditableHeaderModern = ({ tempData, selectedColorPalette }) => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const reduxPalette = useSelector(selectSelectedPalette);
  const palette = selectedColorPalette || reduxPalette;

  const primaryColor = palette?.primary || "#0EA5E9";
  const secondaryColor = palette?.secondary || "#E0F2FE";
  const accentColor = palette?.accent || "#0F172A";
  const backgroundColor = palette?.background || "#FFFFFF";

  const logoText = tempData?.logoText || "Shop Buddy";
  const loginText = tempData?.loginText || "Sign In";
  const cartText = tempData?.cartText || "Cart";
  const allCategoriesText = tempData?.allCategoriesText || "Categories";
  const navItems = (tempData?.navItems || []).filter((item) => item.visible);
  const isCategoriesRight = tempData?.navLayout === "categories-right";
  return (
    <AppBar
      position="static"
      elevation={0}
      sx={{
        backgroundColor: backgroundColor
          ? alpha(backgroundColor, 0.94)
          : "rgba(255, 255, 255, 0.94)",
        backdropFilter: "blur(20px)",
        borderBottom: "1px solid rgba(226, 232, 240, 0.8)",
        color: "#0F172A",
        transition: "all 0.3s ease",
      }}
    >
      {/* Top Main Navigation Bar */}
      {tempData?.showTopBar && (
        <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3 } }}>
          <Toolbar
            disableGutters
            sx={{
              minHeight: { xs: 64, md: 74 },
              py: { xs: 1, sm: 0 },
              display: "flex",
              flexWrap: { xs: "wrap", sm: "nowrap" },
              alignItems: "center",
              justifyContent: "space-between",
              gap: { xs: 1, sm: 1.5, md: 3 },
            }}
          >
            {/* Mobile Hamburger Button */}
            <IconButton
              sx={{
                display: { xs: "flex", md: "none" },
                color: "#334155",
                bgcolor: "#F1F5F9",
                borderRadius: "12px",
                "&:hover": { bgcolor: "#E2E8F0" },
              }}
              onClick={() => setMobileDrawerOpen(true)}
            >
              <MenuIcon />
            </IconButton>

            {/* Brand Logo & Name */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.5,
                cursor: "pointer",
              }}
            >
              <Box
                sx={{
                  width: { xs: 38, sm: 44 },
                  height: { xs: 38, sm: 44 },
                  borderRadius: getLogoRadiusStyle(tempData?.logo),
                  p: 0.5,
                  background: `linear-gradient(135deg, ${alpha(primaryColor, 0.15)} 0%, ${alpha(secondaryColor, 0.25)} 100%)`,
                  border: `1px solid ${alpha(primaryColor, 0.3)}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                }}
              >
                <img
                  src={tempData?.logo?.preview || "/Logo2.png"}
                  alt={tempData?.showLogoText ? logoText : "Logo"}
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                    borderRadius: getLogoRadiusStyle(tempData?.logo),
                  }}
                />
              </Box>
              {tempData?.showLogoText && (
                <Box sx={{ display: { xs: "none", sm: "block" } }}>
                  <Typography
                    variant="h6"
                    sx={{
                      fontWeight: 900,
                      letterSpacing: "-0.02em",
                      fontSize: { xs: "1.1rem", md: "1.25rem" },
                      background: "linear-gradient(135deg, #0F172A 0%, #334155 100%)",
                      WebkitBackgroundClip: "text",
                      WebkitTextFillColor: "transparent",
                      lineHeight: 1.1,
                    }}
                  >
                    {logoText}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color: primaryColor,
                      fontWeight: 700,
                      fontSize: "0.68rem",
                      letterSpacing: "0.08em",
                      textTransform: "uppercase",
                    }}
                  >
                    Modern Storefront
                  </Typography>
                </Box>
              )}
            </Box>

            {/* Pill Search Bar */}
            <Box
              sx={{
                flex: 1,
                order: { xs: 3, sm: 0 },
                flexBasis: { xs: "100%", sm: "auto" },
                minWidth: { xs: "100%", sm: 0 },
                maxWidth: { xs: "100%", md: 480, lg: 560 },
                mx: { xs: 0, sm: 1, md: 3 },
              }}
            >
              <TextField
                fullWidth
                size="small"
                placeholder="Search products, brands and essentials..."
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ color: primaryColor, fontSize: 20 }} />
                    </InputAdornment>
                  ),
                  sx: {
                    borderRadius: "50px",
                    bgcolor: "#F8FAFC",
                    fontSize: "0.88rem",
                    "& fieldset": {
                      borderColor: "#E2E8F0",
                      transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                    },
                    "&:hover fieldset": {
                      borderColor: primaryColor,
                    },
                    "&.Mui-focused fieldset": {
                      borderColor: primaryColor,
                      boxShadow: `0 0 0 3px ${alpha(primaryColor, 0.15)}`,
                    },
                    height: 42,
                  },
                }}
              />
            </Box>

            {/* Right Action Icons & Login */}
            <Box sx={{ display: "flex", alignItems: "center", gap: { xs: 1, sm: 1.5 } }}>
              {/* Account Button */}
              <Box
                sx={{
                  display: { xs: "none", sm: "flex" },
                  alignItems: "center",
                  gap: 0.8,
                  px: 1.5,
                  py: 0.8,
                  borderRadius: "50px",
                  bgcolor: "#F8FAFC",
                  border: "1px solid #E2E8F0",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    bgcolor: "#F1F5F9",
                    borderColor: "#CBD5E1",
                  },
                }}
              >
                <PersonOutline sx={{ fontSize: 18, color: "#475569" }} />
                <Typography variant="body2" sx={{ fontWeight: 600, color: "#334155", fontSize: "0.82rem" }}>
                  Account
                </Typography>
              </Box>

              {/* Modern Cart Pill */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  px: { xs: 1.2, sm: 1.8 },
                  py: 0.8,
                  borderRadius: "50px",
                  bgcolor: alpha(primaryColor, 0.08),
                  border: `1px solid ${alpha(primaryColor, 0.25)}`,
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                  "&:hover": {
                    bgcolor: alpha(primaryColor, 0.15),
                    transform: "translateY(-1px)",
                  },
                }}
              >
                <Badge
                  badgeContent={0}
                  showZero
                  sx={{
                    "& .MuiBadge-badge": {
                      backgroundColor: primaryColor,
                      color: "#FFFFFF",
                      fontSize: "0.68rem",
                      height: 16,
                      minWidth: 16,
                      fontWeight: 700,
                    },
                  }}
                >
                  <ShoppingBagOutlined sx={{ fontSize: 19, color: primaryColor }} />
                </Badge>
                <Typography
                  variant="body2"
                  sx={{
                    display: { xs: "none", sm: "inline" },
                    fontWeight: 700,
                    color: "#0F172A",
                    fontSize: "0.82rem",
                  }}
                >
                  {cartText}
                </Typography>
              </Box>

              {/* Login Button */}
              <Button
                variant="contained"
                size="small"
                sx={{
                  borderRadius: "50px",
                  px: { xs: 2, sm: 2.8 },
                  py: 0.9,
                  fontWeight: 700,
                  fontSize: "0.82rem",
                  textTransform: "none",
                  background: `linear-gradient(135deg, ${primaryColor} 0%, ${accentColor} 100%)`,
                  boxShadow: `0 4px 14px ${alpha(primaryColor, 0.35)}`,
                  "&:hover": {
                    background: `linear-gradient(135deg, ${primaryColor} 15%, ${accentColor} 85%)`,
                    boxShadow: `0 6px 20px ${alpha(primaryColor, 0.45)}`,
                  },
                }}
              >
                {loginText}
              </Button>
            </Box>
          </Toolbar>
        </Container>
      )}

      {/* Sub Navigation Bar */}
      {tempData?.showNavigation && (
        <Box
          sx={{
            borderTop: "1px solid rgba(241, 245, 249, 0.9)",
            bgcolor: "rgba(255, 255, 255, 0.8)",
            display: { xs: "none", md: "block" },
          }}
        >
          <Container maxWidth="xl" sx={{ px: { xs: 2, sm: 3 } }}>
            <Box
              sx={{
                py: 1,
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexDirection: isCategoriesRight ? "row-reverse" : "row",
              }}
            >
              {/* Modern Category Dropdown Pill */}
              {tempData?.showAllCategories && (
                <Button
                  variant="contained"
                  startIcon={<DashboardCustomize sx={{ fontSize: 18 }} />}
                  endIcon={<ExpandMore sx={{ fontSize: 18 }} />}
                  sx={{
                    borderRadius: "50px",
                    px: 2.2,
                    py: 0.7,
                    fontWeight: 700,
                    fontSize: "0.82rem",
                    textTransform: "none",
                    bgcolor: accentColor,
                    color: "#FFFFFF",
                    "&:hover": {
                      bgcolor: alpha(accentColor, 0.85),
                    },
                  }}
                >
                  {allCategoriesText}
                </Button>
              )}

              {/* Nav Links */}
              <Box
                sx={{
                  display: "flex",
                  alignItems: "center",
                  gap: 1,
                  flexWrap: "wrap",
                }}
              >
                {navItems.map((item) => (
                  <Button
                    key={`nav-${item.id}`}
                    sx={{
                      borderRadius: "10px",
                      px: 1.8,
                      py: 0.6,
                      fontSize: "0.84rem",
                      fontWeight: 600,
                      color: "#475569",
                      textTransform: "none",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        color: primaryColor,
                        bgcolor: alpha(primaryColor, 0.08),
                      },
                    }}
                  >
                    {item.name}
                  </Button>
                ))}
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
            width: 290,
            maxWidth: "85vw",
            p: 2.5,
            bgcolor: "#FFFFFF",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
          },
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 3 }}>
          <Box
            component="img"
            src={tempData?.logo?.preview || "/Logo2.png"}
            alt={tempData?.showLogoText ? logoText : "Logo"}
            sx={{
              width: 36,
              height: 36,
              objectFit: "contain",
              borderRadius: getLogoRadiusStyle(tempData?.logo),
            }}
          />
          {tempData?.showLogoText && (
            <Typography variant="h6" sx={{ fontWeight: 800, color: primaryColor }}>
              {logoText}
            </Typography>
          )}
        </Box>

        <List sx={{ pt: 0 }}>
          {navItems.map((item) => (
            <ListItem key={item.id} disablePadding sx={{ mb: 0.5 }}>
              <ListItemButton
                onClick={() => setMobileDrawerOpen(false)}
                sx={{
                  borderRadius: "10px",
                  "&:hover": { bgcolor: alpha(primaryColor, 0.08) },
                }}
              >
                <ListItemText
                  primary={item.name}
                  primaryTypographyProps={{
                    fontWeight: 600,
                    color: "#334155",
                    fontSize: "0.92rem",
                  }}
                />
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Drawer>
    </AppBar>
  );
};

EditableHeaderModern.propTypes = templateProps;

export default EditableHeaderModern;
