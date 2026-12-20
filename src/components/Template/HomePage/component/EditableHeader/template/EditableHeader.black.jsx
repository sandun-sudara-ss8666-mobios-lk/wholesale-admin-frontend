import { useMemo, useState } from "react";
import {
  AppBar,
  Box,
  Button,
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
  ThemeProvider,
  createTheme,
  alpha,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import SearchIcon from "@mui/icons-material/Search";
import PersonIcon from "@mui/icons-material/Person";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import { useSelector } from "react-redux";
import { selectSelectedPalette } from "../../../../../../reducers/palletteReducer.js";
import { templateProps } from "../EditableHeader.type.js";
import { getLogoRadiusStyle } from "../../../../../../utils/logoSettings.js";

const EditableHeaderBlack = ({ tempData, selectedColorPalette }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [moreAnchorEl, setMoreAnchorEl] = useState(null);

  const reduxPalette = useSelector(selectSelectedPalette);
  const palette = selectedColorPalette || reduxPalette;

  const primaryColor = palette?.primary || "#C9A84C";
  const secondaryColor = palette?.secondary || "#E8D8A6";
  const backgroundColor = palette?.background || "#0F0F0F";

  const maxVisibleNavItems =
    typeof tempData?.maxVisibleNavItems === "number"
      ? tempData.maxVisibleNavItems
      : 3;
  const moreMenuLabel = tempData?.moreMenuLabel || "More";

  const allNavItems = (tempData?.navItems || []).filter((item) => item.visible);
  const activeNavList =
    allNavItems.length > 0
      ? allNavItems
      : [
        { id: "nav-home", name: "Home" },
        { id: "nav-shop", name: "Shop" },
        { id: "nav-about", name: "About" },
      ];

  const visibleNavItems = activeNavList.slice(0, maxVisibleNavItems);
  const overflowNavItems = activeNavList.slice(maxVisibleNavItems);

  const logoSrc =
    tempData?.logo?.preview ||
    (typeof tempData?.logo === "string" && tempData.logo ? tempData.logo : null) ||
    (!tempData?.showLogoText ? "/Logo2.png" : null);

  const handleOpenMoreMenu = (event) => {
    setMoreAnchorEl(event.currentTarget);
  };

  const handleCloseMoreMenu = () => {
    setMoreAnchorEl(null);
  };

  const dynamicDarkTheme = useMemo(
    () =>
      createTheme({
        palette: {
          mode: "dark",
          primary: { main: primaryColor },
          secondary: { main: secondaryColor },
          background: { default: backgroundColor, paper: "#161616" },
          text: { primary: "#ffffff", secondary: "#cccccc" },
        },
      }),
    [primaryColor, secondaryColor, backgroundColor]
  );

  return (
    <ThemeProvider theme={dynamicDarkTheme}>
      <AppBar
        position={tempData?.position === "static" ? "static" : "sticky"}
        sx={{
          top: 0,
          zIndex: 100,
          background: backgroundColor || "rgba(15,15,15,1)",
          backdropFilter: "blur(12px)",
          borderBottom: "1px solid rgba(255,255,255,0.1)",
        }}
        elevation={0}
      >
        <Toolbar
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            px: { xs: 2, sm: 3, md: 4 },
            minHeight: { xs: 64, md: 74 },
          }}
        >
          {/* 1. Left Section: Limited Nav Items + Overflow Dropdown */}
          <Box
            sx={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-start",
              gap: { md: 2, lg: 3 },
            }}
          >
            {/* Mobile Menu Icon */}
            <IconButton
              sx={{ display: { xs: "flex", md: "none" }, color: primaryColor }}
              onClick={() => setDrawerOpen(true)}
              aria-label="open mobile navigation"
            >
              <MenuIcon />
            </IconButton>

            {/* Desktop Direct Visible Nav Items */}
            <Box
              sx={{
                display: { xs: "none", md: "flex" },
                alignItems: "center",
                gap: { md: 2.5, lg: 3.5 },
              }}
            >
              {visibleNavItems.map((item) => (
                <Typography
                  key={item.id || item.name}
                  sx={{
                    cursor: "pointer",
                    fontSize: "0.85rem",
                    fontWeight: 500,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: "rgba(255, 255, 255, 0.78)",
                    transition: "all 0.2s ease",
                    whiteSpace: "nowrap",
                    py: 0.5,
                    "&:hover": {
                      color: primaryColor,
                      textShadow: `0 0 8px ${alpha(primaryColor, 0.35)}`,
                    },
                  }}
                >
                  {item.name}
                </Typography>
              ))}

              {/* Excess Nav Items Dropdown */}
              {overflowNavItems.length > 0 && (
                <>
                  <Button
                    size="small"
                    onClick={handleOpenMoreMenu}
                    endIcon={
                      <KeyboardArrowDownIcon
                        sx={{
                          fontSize: 16,
                          transform: moreAnchorEl ? "rotate(180deg)" : "rotate(0deg)",
                          transition: "transform 0.2s ease",
                          color: moreAnchorEl ? primaryColor : "inherit",
                        }}
                      />
                    }
                    sx={{
                      color: moreAnchorEl ? primaryColor : "rgba(255, 255, 255, 0.78)",
                      fontSize: "0.82rem",
                      fontWeight: 500,
                      letterSpacing: "0.12em",
                      textTransform: "uppercase",
                      px: 1.4,
                      py: 0.4,
                      borderRadius: "16px",
                      border: "1px solid",
                      borderColor: moreAnchorEl ? primaryColor : "rgba(255, 255, 255, 0.2)",
                      bgcolor: moreAnchorEl ? alpha(primaryColor, 0.1) : "transparent",
                      transition: "all 0.2s ease",
                      "&:hover": {
                        color: primaryColor,
                        borderColor: primaryColor,
                        bgcolor: alpha(primaryColor, 0.12),
                      },
                    }}
                  >
                    {moreMenuLabel}
                  </Button>

                  <Menu
                    anchorEl={moreAnchorEl}
                    open={Boolean(moreAnchorEl)}
                    onClose={handleCloseMoreMenu}
                    transformOrigin={{ horizontal: "left", vertical: "top" }}
                    anchorOrigin={{ horizontal: "left", vertical: "bottom" }}
                    PaperProps={{
                      elevation: 8,
                      sx: {
                        mt: 1.5,
                        minWidth: 180,
                        borderRadius: "10px",
                        bgcolor: "#141414",
                        border: "1px solid rgba(255, 255, 255, 0.12)",
                        boxShadow: `0 12px 32px rgba(0, 0, 0, 0.7), 0 0 1px ${primaryColor}40`,
                        py: 0.8,
                        color: "#ffffff",
                      },
                    }}
                  >
                    {overflowNavItems.map((item) => (
                      <MenuItem
                        key={item.id || item.name}
                        onClick={handleCloseMoreMenu}
                        sx={{
                          fontSize: "0.82rem",
                          letterSpacing: "0.08em",
                          textTransform: "uppercase",
                          px: 2,
                          py: 1,
                          color: "rgba(255, 255, 255, 0.8)",
                          transition: "all 0.2s ease",
                          "&:hover": {
                            bgcolor: alpha(primaryColor, 0.14),
                            color: primaryColor,
                          },
                        }}
                      >
                        {item.name}
                      </MenuItem>
                    ))}
                  </Menu>
                </>
              )}
            </Box>
          </Box>

          {/* 2. Middle Section: Centered Logo & Brand Name */}
          <Box
            sx={{
              flex: "0 0 auto",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              textAlign: "center",
              cursor: "pointer",
              p: 1,
            }}
          >
            {logoSrc && (
              <Box
                component="img"
                src={logoSrc}
                alt={(tempData?.showLogoText && tempData?.logoText) ? tempData.logoText : "Logo"}
                sx={{
                  maxHeight: 46,
                  maxWidth: { xs: 110, sm: 160 },
                  height: "auto",
                  objectFit: "cover",
                  borderRadius: getLogoRadiusStyle(tempData?.logo),
                  mb: (tempData?.showLogoText && (tempData?.logoText || "Black Edition")) ? 0.3 : 0,
                }}
              />
            )}
            {tempData?.showLogoText && (
              <Typography
                sx={{
                  fontFamily: "'Cinzel', 'Playfair Display', serif",
                  fontSize: { xs: "0.8rem", md: "1rem" },
                  fontWeight: 700,
                  letterSpacing: { xs: "0.12em", sm: "0.3em" },
                  color: primaryColor,
                  textTransform: "uppercase",
                  whiteSpace: "nowrap",
                  maxWidth: { xs: 140, sm: "none" },
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                  textShadow: `0 1px 12px ${alpha(primaryColor, 0.25)}`,
                }}
              >
                {tempData?.logoText || "Black Edition"}
              </Typography>
            )}
          </Box>

          {/* 3. Right Section: Search Icon, Cart, and Profile */}
          <Box
            sx={{
              flex: 1,
              display: "flex",
              alignItems: "center",
              justifyContent: "flex-end",
              gap: { xs: 0.8, sm: 1.5 },
            }}
          >
            <IconButton
              size="small"
              sx={{
                color: primaryColor,
                transition: "all 0.2s ease",
                "&:hover": {
                  bgcolor: alpha(primaryColor, 0.12),
                  transform: "scale(1.08)",
                },
              }}
              aria-label="search"
            >
              <SearchIcon sx={{ fontSize: { xs: 20, md: 22 } }} />
            </IconButton>

            <IconButton
              size="small"
              sx={{
                color: primaryColor,
                transition: "all 0.2s ease",
                "&:hover": {
                  bgcolor: alpha(primaryColor, 0.12),
                  transform: "scale(1.08)",
                },
              }}
              aria-label="shopping cart"
            >
              <ShoppingCartIcon sx={{ fontSize: { xs: 20, md: 22 } }} />
            </IconButton>

            <IconButton
              size="small"
              sx={{
                color: primaryColor,
                transition: "all 0.2s ease",
                "&:hover": {
                  bgcolor: alpha(primaryColor, 0.12),
                  transform: "scale(1.08)",
                },
              }}
              aria-label="user profile"
            >
              <PersonIcon sx={{ fontSize: { xs: 20, md: 22 } }} />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      {/* Mobile Navigation Drawer */}
      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 270, maxWidth: "85vw", p: 2.5, bgcolor: "#141414", height: "100%", color: "#ffffff" }}>
          {/* Drawer Header with Logo & Brand */}
          <Box
            sx={{
              mb: 3,
              pb: 2,
              borderBottom: "1px solid rgba(255, 255, 255, 0.1)",
              textAlign: "center",
            }}
          >
            {logoSrc && (
              <Box
                component="img"
                src={logoSrc}
                alt={(tempData?.showLogoText && tempData?.logoText) ? tempData.logoText : "Logo"}
                sx={{
                  maxHeight: 42,
                  maxWidth: 140,
                  objectFit: "contain",
                  borderRadius: getLogoRadiusStyle(tempData?.logo),
                  mx: "auto",
                  mb: (tempData?.showLogoText && (tempData?.logoText || "Shop Buddy")) ? 1 : 0,
                }}
              />
            )}
            {tempData?.showLogoText && (
              <Typography
                sx={{
                  fontFamily: "'Cinzel', 'Playfair Display', serif",
                  fontSize: "1.05rem",
                  letterSpacing: "0.25em",
                  color: primaryColor,
                  textTransform: "uppercase",
                }}
              >
                {tempData?.logoText || "Shop Buddy"}
              </Typography>
            )}
          </Box>

          <List sx={{ pt: 0 }}>
            {activeNavList.map((item) => (
              <ListItem key={item.id || item.name} disablePadding sx={{ mb: 0.5 }}>
                <ListItemButton
                  onClick={() => setDrawerOpen(false)}
                  sx={{
                    borderRadius: "8px",
                    py: 1,
                    px: 1.5,
                    "&:hover": {
                      bgcolor: alpha(primaryColor, 0.14),
                      "& .MuiListItemText-primary": { color: primaryColor },
                    },
                  }}
                >
                  <ListItemText
                    primary={item.name}
                    primaryTypographyProps={{
                      sx: {
                        letterSpacing: "0.12em",
                        fontSize: "0.88rem",
                        textTransform: "uppercase",
                        transition: "color 0.2s ease",
                      },
                    }}
                  />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
        </Box>
      </Drawer>
    </ThemeProvider>
  );
};

EditableHeaderBlack.propTypes = templateProps;

export default EditableHeaderBlack;
