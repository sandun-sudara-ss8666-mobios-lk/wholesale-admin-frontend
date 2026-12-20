import { useState } from "react";
import {
  alpha,
  AppBar,
  Avatar,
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
  Menu,
  MenuItem,
  Toolbar,
  Typography,
} from "@mui/material";
import {
  KeyboardArrowDown,
  Menu as MenuIcon,
  PersonOutline,
  Search,
  ShoppingBagOutlined,
} from "@mui/icons-material";
import { useSelector } from "react-redux";
import { selectSelectedPalette } from "../../../../../../reducers/palletteReducer.js";
import { templateProps } from "../EditableHeader.type.js";
import { getLogoRadiusStyle } from "../../../../../../utils/logoSettings.js";

const EditableHeaderMinimalist = ({
  tempData,
  selectedColorPalette,
}) => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const [selectedNavId, setSelectedNavId] = useState(null);
  const [moreAnchorEl, setMoreAnchorEl] = useState(null);

  const reduxPalette = useSelector(selectSelectedPalette);
  const palette = selectedColorPalette || reduxPalette;

  const primaryColor = palette?.primary || "#C48464";

  const logoText = tempData?.logoText || "LUMIÈRE";
  const loginText = tempData?.loginText || "Sign In";
  const cartText = tempData?.cartText || "Cart";
  const moreMenuLabel = tempData?.moreMenuLabel || "More";
  const maxVisibleNavItems =
    typeof tempData?.maxVisibleNavItems === "number"
      ? tempData.maxVisibleNavItems
      : 3;

  // Filter visible items
  const allNavItems = (tempData?.navItems || []).filter((item) => item.visible);

  // If no items configured yet, fallback to clean defaults
  const activeNavList =
    allNavItems.length > 0
      ? allNavItems
      : [
        { id: "nav-prod", name: "Products", path: "product" },
        { id: "nav-about", name: "About", path: "about" },
        { id: "nav-contact", name: "Contact", path: "contact" },
      ];

  // Strategy: Display top N nav items directly, and remainder in a "More ▾" dropdown
  const visibleNavItems = activeNavList.slice(0, maxVisibleNavItems);
  const overflowNavItems = activeNavList.slice(maxVisibleNavItems);

  const handleOpenMoreMenu = (event) => {
    setMoreAnchorEl(event.currentTarget);
  };

  const handleCloseMoreMenu = () => {
    setMoreAnchorEl(null);
  };

  return (
    <AppBar
      position="relative"
      elevation={0}
      sx={{
        backgroundColor: "transparent",
        backgroundImage:
          "linear-gradient(180deg, rgba(16, 12, 10, 0.48) 0%, rgba(16, 12, 10, 0.16) 70%, transparent 100%)",
        boxShadow: "none",
        color: "#FFFFFF",
        transition: "all 0.3s ease",
      }}
    >
      {/* Aligned exactly with Classic Container width and padding */}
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
          {/* 1. Left Section: Logo & Mobile Hamburger */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              minWidth: { md: 190 },
              cursor: "pointer",
            }}
          >
            {/* Mobile Menu Icon */}
            <IconButton
              sx={{
                display: { xs: "flex", md: "none" },
                color: "#FFFFFF",
                mr: 0.5,
                p: 0.8,
                bgcolor: "rgba(255, 255, 255, 0.08)",
                "&:hover": { bgcolor: "rgba(255, 255, 255, 0.18)" },
              }}
              onClick={() => setMobileDrawerOpen(true)}
            >
              <MenuIcon />
            </IconButton>

            {tempData?.logo?.preview ||
              (typeof tempData?.logo === "string" && tempData?.logo) ? (
              <Box
                component="img"
                src={tempData?.logo?.preview || tempData?.logo}
                alt={logoText}
                sx={{
                  maxHeight: 42,
                  maxWidth: { xs: 110, sm: 160 },
                  height: "auto",
                  objectFit: "contain",
                  borderRadius: getLogoRadiusStyle(tempData?.logo),
                }}
              />
            ) : (
              <Box sx={{ display: "flex", alignItems: "center", gap: 1.2 }}>
                {/* Minimalist 6-dot icon */}
                <Box
                  sx={{
                    display: "grid",
                    gridTemplateColumns: "repeat(2, 4px)",
                    gridGap: "3px",
                    alignItems: "center",
                  }}
                >
                  <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: primaryColor }} />
                  <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: primaryColor }} />
                  <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: primaryColor }} />
                  <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: primaryColor }} />
                  <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: primaryColor }} />
                  <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: primaryColor }} />
                </Box>
                <Typography
                  variant="h6"
                  sx={{
                    fontFamily: "'Cinzel', 'Playfair Display', serif, sans-serif",
                    fontWeight: 700,
                    letterSpacing: { xs: "0.08em", sm: "0.15em" },
                    fontSize: { xs: "0.95rem", sm: "1.1rem", md: "1.35rem" },
                    color: "#FFFFFF",
                    textTransform: "uppercase",
                    textShadow: "0 2px 10px rgba(0, 0, 0, 0.35)",
                  }}
                >
                  {logoText}
                </Typography>
              </Box>
            )}
          </Box>

          {/* 2. Center Section: Minimalist Navigation Links + Dropdown */}
          <Box
            sx={{
              display: { xs: "none", md: "flex" },
              alignItems: "center",
              justifyContent: "center",
              flex: 1,
              gap: { md: 2, lg: 3.5 },
            }}
          >
            {visibleNavItems.map((item, idx) => {
              const isSelected = selectedNavId === item.id || (!selectedNavId && idx === 0);
              return (
                <Button
                  key={item.id || item.name || idx}
                  onClick={() => setSelectedNavId(item.id)}
                  sx={{
                    color: isSelected ? primaryColor : "rgba(255, 255, 255, 0.92)",
                    fontWeight: isSelected ? 600 : 400,
                    fontSize: "0.86rem",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    px: 1.5,
                    py: 0.8,
                    borderRadius: "20px",
                    position: "relative",
                    transition: "all 0.25s ease",
                    "&::after": {
                      content: '""',
                      position: "absolute",
                      bottom: 4,
                      left: "50%",
                      transform: isSelected
                        ? "translateX(-50%) scaleX(1)"
                        : "translateX(-50%) scaleX(0)",
                      width: "18px",
                      height: "2px",
                      bgcolor: primaryColor,
                      transition: "transform 0.25s ease",
                    },
                    "&:hover": {
                      color: "#FFFFFF",
                      bgcolor: "rgba(255, 255, 255, 0.08)",
                      "&::after": {
                        transform: "translateX(-50%) scaleX(1)",
                      },
                    },
                  }}
                >
                  {item.name}
                </Button>
              );
            })}

            {/* Dropdown for remaining nav items (Minimalist Strategy) */}
            {overflowNavItems.length > 0 && (
              <>
                <Button
                  onClick={handleOpenMoreMenu}
                  endIcon={
                    <KeyboardArrowDown
                      sx={{
                        fontSize: 16,
                        transform: moreAnchorEl
                          ? "rotate(180deg)"
                          : "rotate(0deg)",
                        transition: "transform 0.2s ease",
                      }}
                    />
                  }
                  sx={{
                    color: "rgba(255, 255, 255, 0.92)",
                    fontWeight: 500,
                    fontSize: "0.84rem",
                    letterSpacing: "0.08em",
                    textTransform: "uppercase",
                    px: 1.6,
                    py: 0.6,
                    borderRadius: "20px",
                    border: "1px solid rgba(255, 255, 255, 0.22)",
                    bgcolor: moreAnchorEl
                      ? "rgba(255, 255, 255, 0.16)"
                      : "transparent",
                    transition: "all 0.2s ease",
                    "&:hover": {
                      color: "#FFFFFF",
                      bgcolor: "rgba(255, 255, 255, 0.12)",
                      borderColor: "rgba(255, 255, 255, 0.45)",
                    },
                  }}
                >
                  {moreMenuLabel}
                </Button>

                <Menu
                  anchorEl={moreAnchorEl}
                  open={Boolean(moreAnchorEl)}
                  onClose={handleCloseMoreMenu}
                  transformOrigin={{ horizontal: "center", vertical: "top" }}
                  anchorOrigin={{ horizontal: "center", vertical: "bottom" }}
                  PaperProps={{
                    elevation: 6,
                    sx: {
                      mt: 1.5,
                      minWidth: 190,
                      borderRadius: "14px",
                      bgcolor: "rgba(24, 18, 15, 0.94)",
                      backdropFilter: "blur(20px)",
                      border: "1px solid rgba(255, 255, 255, 0.16)",
                      boxShadow: "0 12px 36px rgba(0, 0, 0, 0.5)",
                      p: 0.8,
                      color: "#FFFFFF",
                    },
                  }}
                >
                  {overflowNavItems.map((item) => {
                    const isSelected = selectedNavId === item.id;
                    return (
                      <MenuItem
                        key={item.id || item.name}
                        onClick={() => {
                          setSelectedNavId(item.id);
                          handleCloseMoreMenu();
                        }}
                        sx={{
                          borderRadius: "10px",
                          py: 1.1,
                          px: 2,
                          fontSize: "0.84rem",
                          fontWeight: isSelected ? 600 : 500,
                          letterSpacing: "0.06em",
                          textTransform: "uppercase",
                          color: isSelected
                            ? primaryColor
                            : "rgba(255, 255, 255, 0.88)",
                          bgcolor: isSelected
                            ? "rgba(255, 255, 255, 0.08)"
                            : "transparent",
                          transition: "all 0.2s ease",
                          "&:hover": {
                            bgcolor: "rgba(255, 255, 255, 0.12)",
                            color: "#FFFFFF",
                            transform: "translateX(4px)",
                          },
                        }}
                      >
                        {item.name}
                      </MenuItem>
                    );
                  })}
                </Menu>
              </>
            )}
          </Box>

          {/* 3. Right Action Icons (Cart & Sign In, matching Classic layout) */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: { xs: 1.2, sm: 2 },
            }}
          >
            {/* Search Icon Button */}
            <IconButton
              sx={{
                color: "#FFFFFF",
                p: 0.9,
                bgcolor: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(255, 255, 255, 0.14)",
                transition: "all 0.2s ease",
                "&:hover": {
                  bgcolor: "rgba(255, 255, 255, 0.18)",
                  transform: "scale(1.05)",
                },
              }}
            >
              <Search sx={{ fontSize: 20 }} />
            </IconButton>

            {/* Shopping Cart Pill matching Classic Header layout */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1.2,
                px: 1.6,
                py: 0.75,
                borderRadius: 5,
                bgcolor: "rgba(255, 255, 255, 0.12)",
                backdropFilter: "blur(12px)",
                border: "1px solid rgba(255, 255, 255, 0.24)",
                cursor: "pointer",
                transition: "all 0.2s ease",
                "&:hover": {
                  bgcolor: "rgba(255, 255, 255, 0.22)",
                  transform: "scale(1.02)",
                },
              }}
            >
              <Badge
                badgeContent={2}
                sx={{
                  "& .MuiBadge-badge": {
                    bgcolor: primaryColor,
                    color: "#FFFFFF",
                    fontWeight: 700,
                    fontSize: "0.68rem",
                    height: 18,
                    minWidth: 18,
                  },
                }}
              >
                <ShoppingBagOutlined sx={{ color: "#FFFFFF", fontSize: 21 }} />
              </Badge>
              <Typography
                variant="caption"
                sx={{
                  color: "#FFFFFF",
                  fontWeight: 600,
                  fontSize: "0.82rem",
                  display: { xs: "none", sm: "block" },
                }}
              >
                {cartText}
              </Typography>
            </Box>

            {/* Account / Sign In */}
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                px: 1.4,
                py: 0.6,
                borderRadius: "20px",
                bgcolor: "rgba(255, 255, 255, 0.08)",
                border: "1px solid rgba(255, 255, 255, 0.14)",
                cursor: "pointer",
                transition: "all 0.2s ease",
                "&:hover": {
                  bgcolor: "rgba(255, 255, 255, 0.18)",
                },
              }}
            >
              <Avatar
                sx={{
                  width: 28,
                  height: 28,
                  bgcolor: primaryColor,
                  color: "#FFFFFF",
                }}
              >
                <PersonOutline sx={{ fontSize: 18 }} />
              </Avatar>
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  color: "#FFFFFF",
                  display: { xs: "none", lg: "block" },
                }}
              >
                {loginText}
              </Typography>
            </Box>
          </Box>
        </Toolbar>
      </Container>

      {/* Mobile Drawer (Displays ALL navigation items cleanly) */}
      <Drawer
        anchor="left"
        open={mobileDrawerOpen}
        onClose={() => setMobileDrawerOpen(false)}
        PaperProps={{
          sx: {
            width: 290,
            maxWidth: "85vw",
            bgcolor: "#1C1613",
            color: "#FFFFFF",
            p: 3,
          },
        }}
      >
        <Box sx={{ mb: 4, display: "flex", alignItems: "center", gap: 1.5 }}>
          <Typography
            variant="h6"
            sx={{
              fontFamily: "'Cinzel', 'Playfair Display', serif",
              fontWeight: 700,
              letterSpacing: "0.15em",
              color: "#FFFFFF",
            }}
          >
            {logoText}
          </Typography>
        </Box>
        <List>
          {activeNavList.map((item) => (
            <ListItem key={item.id || item.name} disablePadding sx={{ mb: 1 }}>
              <ListItemButton
                onClick={() => {
                  setSelectedNavId(item.id);
                  setMobileDrawerOpen(false);
                }}
                sx={{
                  borderRadius: "12px",
                  "&:hover": { bgcolor: alpha(primaryColor, 0.16) },
                }}
              >
                <ListItemText
                  primary={item.name}
                  primaryTypographyProps={{
                    fontWeight: 600,
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    fontSize: "0.88rem",
                    color: selectedNavId === item.id ? primaryColor : "#FFFFFF",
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

EditableHeaderMinimalist.displayName = "EditableHeaderMinimalist";
EditableHeaderMinimalist.propTypes = templateProps;

export default EditableHeaderMinimalist;
