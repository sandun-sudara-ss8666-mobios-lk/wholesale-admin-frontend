import { AppBar, Box, Button, IconButton, InputAdornment, TextField, Toolbar, Typography } from "@mui/material";
import { Menu, Search, ShoppingCart } from "@mui/icons-material";
import { templateProps } from "../EditableHeader.type.js";
import { useSelector } from "react-redux";
import { selectSelectedPalette } from "../../../../../../reducers/palletteReducer.js";
import { getLogoRadiusStyle } from "../../../../../../utils/logoSettings.js";

const getContrastYIQ = (hexColor) => {
  if (!hexColor || typeof hexColor !== "string") return "#FFFFFF";
  let hex = hexColor.replace("#", "").trim();
  if (hex.length === 3) hex = hex[0] + hex[0] + hex[1] + hex[1] + hex[2] + hex[2];
  if (hex.length !== 6) return "#FFFFFF";
  const r = parseInt(hex.substring(0, 2), 16);
  const g = parseInt(hex.substring(2, 4), 16);
  const b = parseInt(hex.substring(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return "#FFFFFF";
  const yiq = (r * 299 + g * 587 + b * 114) / 1000;
  return yiq >= 135 ? "#0F172A" : "#FFFFFF";
};

const EditableHeaderDefault = ({ tempData, selectedColorPalette }) => {
  const reduxPalette = useSelector(selectSelectedPalette);
  const palette = selectedColorPalette || reduxPalette;

  const primaryColor = palette?.primary || "#4EC25C";
  const primaryContrast = getContrastYIQ(primaryColor);

  const logoText = tempData?.logoText || "Shop Buddy";
  const loginText = tempData?.loginText || "Login";
  const allCategoriesText = tempData?.allCategoriesText || "All Categories";

  const elementsOrder = tempData?.elementsOrder || [
    { id: "logo", type: "logo", label: "Logo & Text", visible: true },
    { id: "search", type: "search", label: "Search Bar", visible: true },
    { id: "cart", type: "cart", label: "Cart", visible: true },
    { id: "login", type: "login", label: "Login Button", visible: true },
  ];

  const renderElement = (element) => {
    if (!element.visible) return null;
    switch (element.type) {
      case "logo":
        return (
          <Box key="logo" sx={{ display: "flex", alignItems: "center", mr: { xs: 0, sm: 2 }, minWidth: 0 }}>
            <img
              src={tempData?.logo?.preview || "/Logo2.png"}
              alt="Logo"
              style={{
                height: 40,
                marginRight: 8,
                objectFit: "contain",
                borderRadius: getLogoRadiusStyle(tempData?.logo),
              }}
            />
            <Typography variant="h6" sx={{ fontWeight: "bold", color: "#333" }}>
              {logoText}
            </Typography>
          </Box>
        );
      case "search":
        return (
          <TextField
            key="search"
            variant="outlined"
            size="small"
            placeholder="Search products..."
            sx={{
              flexGrow: 1,
              maxWidth: { xs: "100%", sm: 400 },
              mr: { xs: 0, sm: 2 },
              width: "100%",
              order: { xs: 3, sm: 0 },
              flexBasis: { xs: "100%", sm: "auto" },
              "& .MuiOutlinedInput-root.Mui-focused fieldset": {
                borderColor: primaryColor,
              },
            }}
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <Search sx={{ color: primaryColor }} />
                </InputAdornment>
              ),
            }}
          />
        );
      case "cart":
        return (
          <IconButton key="cart" color="inherit">
            <ShoppingCart sx={{ color: primaryColor }} />
          </IconButton>
        );
      case "login":
        return (
          <Button
            key="login"
            variant="contained"
            size="small"
            sx={{
              ml: 1,
              px: 3,
              py: 1,
              fontWeight: "bold",
              textTransform: "none",
              fontSize: "0.875rem",
              backgroundColor: primaryColor,
              color: primaryContrast,
              "&:hover": {
                backgroundColor: primaryColor,
                opacity: 0.9,
              },
            }}
          >
            {loginText}
          </Button>
        );
      default:
        return null;
    }
  };

  return (
    <AppBar
      position="static"
      color="default"
      elevation={1}
      sx={{
        width: "100%",
        boxSizing: "border-box",
      }}
    >
      {tempData?.showTopBar && (
        <Box sx={{ width: "100%", minHeight: 28, px: 2, display: "flex", alignItems: "center", justifyContent: "center", bgcolor: primaryColor, color: primaryContrast, fontSize: 12 }}>
          Welcome to your store · Everything you need, all in one place
        </Box>
      )}

      <Toolbar
        disableGutters
        sx={{
          width: "100%",
          minHeight: "76px !important",
          px: { xs: 1, sm: 2 },
          gap: { xs: 1, md: 2 },
          flexWrap: "nowrap",
        }}
      >
        {elementsOrder.some((element) => element.type === "logo" && element.visible) && (
          <Box sx={{ height: 60, minWidth: 60, px: 1, display: "flex", alignItems: "center", justifyContent: "center", bgcolor: "background.paper", borderRadius: 2 }}>
            {renderElement({ type: "logo", visible: true })}
          </Box>
        )}

        {tempData?.showNavigation && (
          <Box sx={{ height: 60, px: 1, display: "flex", alignItems: "center", gap: 1, border: 1, borderColor: primaryColor, bgcolor: "background.paper", borderRadius: 2, flexShrink: 0 }}>
            {(tempData?.navItems || []).filter((item) => item.visible).slice(0, 3).map((item) => (
              <Button key={`nav-${item.id}`} color="inherit" sx={{ height: "100%", textTransform: "none", fontWeight: "medium", color: "#333", whiteSpace: "nowrap", "&:hover": { color: primaryColor } }}>
                {item.name}
              </Button>
            ))}
            {(tempData?.navItems || []).filter((item) => item.visible).length > 3 && (
              <Button color="inherit" sx={{ textTransform: "none", color: "#333" }}>More</Button>
            )}
          </Box>
        )}

        <Box sx={{ height: 60, flex: "1 1 0", minWidth: 0, display: "flex", alignItems: "center", border: 1, borderColor: primaryColor, bgcolor: "background.paper", borderRadius: 2, overflow: "hidden" }}>
          {tempData?.showAllCategories && (
            <Button startIcon={<Menu />} sx={{ height: "100%", minWidth: 150, px: 2, borderRadius: 0, borderRight: 1, borderColor: "divider", color: "text.primary", textTransform: "none", whiteSpace: "nowrap" }}>
              {allCategoriesText}
            </Button>
          )}
          <TextField variant="standard" placeholder="I'm Shopping for . . ." InputProps={{ disableUnderline: true, endAdornment: <InputAdornment position="end"><Search sx={{ color: primaryColor }} /></InputAdornment> }} sx={{ flex: 1, minWidth: 0, px: 2, "& .MuiInputBase-root": { height: 58 } }} />
        </Box>

        <Box sx={{ height: 60, px: 1, display: "flex", alignItems: "center", gap: 0.5, border: 1, borderColor: primaryColor, bgcolor: "background.paper", borderRadius: 2, flexShrink: 0 }}>
          {elementsOrder.filter((element) => ["cart", "login"].includes(element.type) && element.visible).map(renderElement)}
        </Box>
      </Toolbar>
    </AppBar>
  );
};

EditableHeaderDefault.propTypes = templateProps;

export default EditableHeaderDefault;
