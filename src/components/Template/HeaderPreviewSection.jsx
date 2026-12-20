import {useEffect, useState} from "react";
import PropTypes from "prop-types";
import {Box, Button, Divider, Grid, IconButton, TextField, Typography, useTheme,} from "@mui/material";
import {createIcon} from "../../utils/iconHelper";
import {useSelector} from "react-redux";
import {selectAllThemeData} from "../../reducers/palletteReducer";
import {getLogoImageSrc, getLogoRadiusStyle} from "../../utils/logoSettings.js";

const HeaderPreviewSection = ({ headerData = {}, onHeaderChange }) => {
  const theme = useTheme();
  const allThemeData = useSelector(selectAllThemeData);
  const selectedPalette = allThemeData?.selectedPalette;
  const logoPreview = getLogoImageSrc(allThemeData?.logoSettings, null);


  // Initialize navItems with proper default values
    const [navItems, setNavItems] = useState(headerData.navItems || [
      { id: 1, name: "Home" },
      { id: 2, name: "Products" },
      { id: 3, name: "About" },
      { id: 4, name: "Contact" },
    ]);

  // Helper functions for navigation items
  const addNavItem = () => {
    try {
      if (navItems.length >= 8) {
        alert("Maximum 8 navigation items allowed");
        return;
      }
      const newItem = {
        id: Date.now(),
        name: "New Item",
      };
      const updatedItems = [...navItems, newItem];
      setNavItems(updatedItems);
      if (onHeaderChange && typeof onHeaderChange === "function") {
        onHeaderChange("navItems", updatedItems);
      }
    } catch (error) {
      console.error("Error adding navigation item:", error);
    }
  };

  const updateNavItem = (id, newName) => {
    try {
      const updatedItems = navItems.map((item) =>
        item.id === id ? { ...item, name: newName } : item
      );
      setNavItems(updatedItems);
      if (onHeaderChange && typeof onHeaderChange === "function") {
        onHeaderChange("navItems", updatedItems);
      }
    } catch (error) {
      console.error("Error updating navigation item:", error);
    }
  };

  const removeNavItem = (id) => {
    try {
      const updatedItems = navItems.filter((item) => item.id !== id);
      setNavItems(updatedItems);
      if (onHeaderChange && typeof onHeaderChange === "function") {
        onHeaderChange("navItems", updatedItems);
      }
    } catch (error) {
      console.error("Error removing navigation item:", error);
    }
  };

    useEffect(() => {
        if (headerData.navItems) {
            setNavItems(headerData.navItems);
        }
    }, [headerData.navItems]);

  return (
    <Box
      sx={{
        border: 1,
        borderColor: theme.palette.primary.main,
        borderRadius: "10px",
          p: { xs: 2, sm: 3 },
          height: "100%",
      }}
    >
      <Typography variant="subtitle1" sx={{ mb: 3, fontWeight: 600 }}>
        Header
      </Typography>

      <Grid container spacing={3}>
        {/* Logo Preview Section */}
        <Grid item xs={12} md={4}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            Logo
          </Typography>
          <Box
            sx={{
              width: "100%",
              height: "146px",
              borderRadius: 2,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              border: "1px solid #ddd",
              mb: 2,
              position: "relative",
              backgroundColor: "rgba(0,0,0,0.02)",
              overflow: "hidden",
            }}
          >
            {logoPreview ? (
              <Box
                component="img"
                src={logoPreview}
                alt="Logo preview"
                sx={{
                  width: "100%",
                  height: "100%",
                  objectFit: "contain",
                  borderRadius: getLogoRadiusStyle(allThemeData?.logoSettings),
                }}
              />
            ) : (
              <Box sx={{ textAlign: "center", p: 2 }}>
                {createIcon("majesticons:image", {
                  fontSize: 32,
                  color: "#999",
                })()}
                <Typography variant="body2" sx={{ mt: 1, fontWeight: 500 }}>
                  Add logo in Logo Settings
                </Typography>
              </Box>
            )}
          </Box>
        </Grid>
        {/* Header Configuration */}
        <Grid item xs={12} md={8}>
          <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
            Header Configuration
          </Typography>

          {/* Header Text Input */}
          <Box sx={{ mb: 3 }}>
            <TextField
              fullWidth
              label="Logo Text / Company Name"
              value={headerData?.logoText || ""}
              onChange={(e) =>
                onHeaderChange && onHeaderChange("logoText", e.target.value)
              }
              size="small"
              sx={{ mb: 2 }}
            />
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Navigation Items */}
          <Box sx={{ mb: 3 }}>
            <Box
              sx={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: 1,
                mb: 2,
              }}
            >
              <Typography variant="body2" sx={{ fontWeight: 500 }}>
                Navigation Items (
                {Array.isArray(navItems) ? navItems.length : 0}/8)
              </Typography>
              <Button
                variant="outlined"
                size="small"
                onClick={addNavItem}
                disabled={!Array.isArray(navItems) || navItems.length >= 8}
                sx={{
                  fontSize: "0.75rem",
                  textTransform: "capitalize",
                  borderColor:
                    selectedPalette?.primary || theme.palette.primary.main,
                  color: selectedPalette?.primary || theme.palette.primary.main,
                  "&:disabled": {
                    borderColor: "#ccc",
                    color: "#ccc",
                  },
                }}
              >
                + Add Item
              </Button>
            </Box>

            <Grid container spacing={2}>
              {Array.isArray(navItems) &&
                navItems.map((item) => (
                  <Grid
                    item
                    xs={12}
                    sm={6}
                    md={4}
                    key={item?.id || Math.random()}
                  >
                    <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
                      <TextField
                        fullWidth
                        label="Navigation Item"
                        value={item?.name || ""}
                        onChange={(e) =>
                          updateNavItem(item?.id, e.target.value)
                        }
                        size="small"
                      />
                      <IconButton
                        size="small"
                        onClick={() => removeNavItem(item?.id)}
                        sx={{
                          color: "error.main",
                          "&:hover": {
                            backgroundColor: "error.light",
                            color: "white",
                          },
                        }}
                      >
                        {createIcon("mdi:delete-outline", { fontSize: 18 })()}
                      </IconButton>
                    </Box>
                  </Grid>
                ))}
            </Grid>

            {(!Array.isArray(navItems) || navItems.length === 0) && (
              <Box
                sx={{
                  textAlign: "center",
                  py: 3,
                  border: "1px dashed #ccc",
                  borderRadius: 1,
                  backgroundColor: "#f9f9f9",
                }}
              >
                <Typography variant="body2" color="text.secondary">
                  No navigation items. Click &quot;Add Item&quot; to create your first
                  navigation item.
                </Typography>
              </Box>
            )}
          </Box>

          <Divider sx={{ my: 2 }} />

          {/* Header Style Options */}
          {/* <Box sx={{ mb: 2 }}>
            <FormControl component="fieldset">
              <FormLabel component="legend" sx={{ fontSize: "0.875rem", fontWeight: 500 }}>
                Header Style
              </FormLabel>
              <RadioGroup
                row
                value={headerData?.style || "horizontal"}
                onChange={(e) => onHeaderChange && onHeaderChange('style', e.target.value)}
              >
                <FormControlLabel value="horizontal" control={<Radio size="small" />} label="Horizontal" />
                <FormControlLabel value="vertical" control={<Radio size="small" />} label="Vertical" />
              </RadioGroup>
            </FormControl>
          </Box> */}
        </Grid>
      </Grid>

      {/* Header Preview */}
      <Box sx={{ mt: 4 }}>
        <Typography variant="subtitle2" sx={{ mb: 2, fontWeight: 600 }}>
          Header Preview
        </Typography>
        <Box
          sx={{
            backgroundColor: selectedPalette?.secondary
              ? `${selectedPalette.secondary}20`
              : "#f8f9fa",
            p: 2,
            borderRadius: 2,
            minHeight: 80,
            border: `1px solid ${selectedPalette?.primary || "#e9ecef"}`,
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          {/* Left side - Logo and Company Name */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
            {logoPreview && (
              <Box
                component="img"
                src={logoPreview}
                alt="Logo"
                sx={{
                  width: 40,
                  height: 40,
                  objectFit: "contain",
                  borderRadius: getLogoRadiusStyle(allThemeData?.logoSettings),
                }}
              />
            )}
            <Typography
              variant="h6"
              sx={{
                fontWeight: 600,
                color: selectedPalette?.primary || theme.palette.primary.main,
              }}
            >
              {headerData?.logoText || "Shop Buddy"}
            </Typography>
          </Box>

          {/* Center - Navigation */}
          <Box
            sx={{
              display: "flex",
              gap: 2,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            {Array.isArray(navItems) &&
              navItems.map((item) => (
                <Typography
                  key={item?.id || Math.random()}
                  variant="body2"
                  sx={{
                    cursor: "pointer",
                    color: "text.secondary",
                    padding: "4px 8px",
                    borderRadius: 1,
                    transition: "all 0.2s ease",
                    "&:hover": {
                      color:
                        selectedPalette?.primary || theme.palette.primary.main,
                      backgroundColor: selectedPalette?.secondary
                        ? `${selectedPalette.secondary}20`
                        : "rgba(0,0,0,0.05)",
                    },
                  }}
                >
                  {item?.name || "Navigation Item"}
                </Typography>
              ))}
          </Box>

          {/* Right side - Login/Cart */}
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <Button
              variant="outlined"
              size="small"
              sx={{
                fontSize: "0.75rem",
                textTransform: "capitalize",
                borderColor:
                  selectedPalette?.primary || theme.palette.primary.main,
                color: selectedPalette?.primary || theme.palette.primary.main,
              }}
            >
              {headerData?.loginText || "Login"}
            </Button>
            <Button
              variant="contained"
              size="small"
              sx={{
                fontSize: "0.75rem",
                textTransform: "capitalize",
                backgroundColor:
                  selectedPalette?.primary || theme.palette.primary.main,
              }}
            >
              {headerData?.cartText || "Cart"}
            </Button>
          </Box>
        </Box>
      </Box>
    </Box>
  );
};

HeaderPreviewSection.propTypes = {
  headerData: PropTypes.object,
  onHeaderChange: PropTypes.func,
};

export default HeaderPreviewSection;
