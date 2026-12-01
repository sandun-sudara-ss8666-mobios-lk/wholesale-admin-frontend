import React, { useState } from "react";
import {
  Box,
  Button,
  ButtonGroup,
  Chip,
  Container,
  Grid,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Paper,
  TextField,
  Typography,
} from "@mui/material";
import {
  Category,
  Checkroom,
  ChevronRight,
  Devices,
  DirectionsCar,
  FitnessCenter,
  FormatAlignLeft,
  FormatAlignRight,
  Kitchen,
  LocalGroceryStore,
  Menu as MenuIcon,
  Spa,
  Toys,
} from "@mui/icons-material";
import EditableFeatureSection from "../component/EditableFeatureSection";
import EditableFooter from "../component/EditableFooter";
import EditableHeader from "../component/EditableHeader";
import EditableBanner from "../component/EditableBanner.jsx";
import EditableSection from "../component/EditableSection";
import SettingSwitch from "../component/SettingSwitch.jsx";
import { templateProps } from "../EditHomeCom.type.js";
import { useSelector } from "react-redux";
import { selectSelectedPalette, selectAllThemeData } from "../../../../reducers/palletteReducer.js";

const CLASSIC_CATEGORIES = [
  { label: "Consumer Electronics", badge: "HOT", badgeColor: "#EF4444", icon: <Devices sx={{ fontSize: 18 }} /> },
  { label: "Fashion & Apparel", badge: "SALE", badgeColor: "#FF7A00", icon: <Checkroom sx={{ fontSize: 18 }} /> },
  { label: "Home & Furniture", badge: "", icon: <Kitchen sx={{ fontSize: 18 }} /> },
  { label: "Beauty & Health Care", badge: "NEW", badgeColor: "#10B981", icon: <Spa sx={{ fontSize: 18 }} /> },
  { label: "Sports & Outdoor Gear", badge: "", icon: <FitnessCenter sx={{ fontSize: 18 }} /> },
  { label: "Toys, Baby & Nursery", badge: "", icon: <Toys sx={{ fontSize: 18 }} /> },
  { label: "Automotive & Tools", badge: "", icon: <DirectionsCar sx={{ fontSize: 18 }} /> },
  { label: "Daily Groceries", badge: "TOP", badgeColor: "#3B82F6", icon: <LocalGroceryStore sx={{ fontSize: 18 }} /> },
];

const EditHomeComClassic = ({
  isEditMode,
  headerData,
  setHeaderData,
  bannerData,
  setBannerData,
  featuresData,
  setFeaturesData,
  footerData,
  setFooterData,
  sections,
  setSections,
  setIsChanged,
  headerRef,
  bannerRef,
  featuresRef,
  footerRef,
  onRequestCreatePage,
}) => {
  const selectedColorPalette = useSelector(selectSelectedPalette);
  const allThemeData = useSelector(selectAllThemeData);
  const primaryColor = selectedColorPalette?.primary || "#FF7A00";
  const fontSettings = allThemeData?.fontSettings;
  const header2 = fontSettings?.header2;
  const header3 = fontSettings?.header3;

  // Sidebar position customizable by Admin ("left" or "right")
  const currentCategoryPosition = headerData?.categoryPosition === "right" ? "right" : "left";
  const [localCategoryPos, setLocalCategoryPos] = useState(currentCategoryPosition);
  const featurePosition = featuresData?.position || "below_banner";

  // Sync when headerData updates
  React.useEffect(() => {
    if (headerData?.categoryPosition) {
      setLocalCategoryPos(headerData.categoryPosition);
    }
  }, [headerData?.categoryPosition]);

  const handlePositionChange = (newPos) => {
    setLocalCategoryPos(newPos);
    if (setHeaderData) {
      setHeaderData((prev) => ({
        ...prev,
        categoryPosition: newPos,
      }));
    }
    if (setIsChanged) {
      setIsChanged(true);
    }
  };

  const isRight = localCategoryPos === "right";
  const showCategorySidebar = headerData?.showCategorySidebar !== false;

  return (
    <Box
      sx={{
        minHeight: "100vh",
        bgcolor: "#F8FAFC",
        color: "#0F172A",
      }}
    >
      {/* 1. Header */}
      {isEditMode ? (
        <Container maxWidth="xl" sx={{ mt: 2.5, px: { xs: 1.5, sm: 2.5, md: 3 } }}>
          <EditableHeader
            ref={headerRef}
            isEditMode={isEditMode}
            headerData={headerData}
            setHeaderData={setHeaderData}
            onRequestCreatePage={onRequestCreatePage}
            selectedColorPalette={selectedColorPalette}
            templateName="classic"
          />
        </Container>
      ) : (
        <Box
          sx={{
            position: headerData?.position === "static" ? "static" : "sticky",
            top: 0,
            zIndex: 100,
          }}
        >
          <EditableHeader
            ref={headerRef}
            isEditMode={isEditMode}
            headerData={headerData}
            setHeaderData={setHeaderData}
            onRequestCreatePage={onRequestCreatePage}
            selectedColorPalette={selectedColorPalette}
            templateName="classic"
          />
        </Box>
      )}

      {/* 2. Full-Width Banner under Header */}
      {isEditMode ? (
        <Container maxWidth="xl" sx={{ my: 2.5, px: { xs: 1.5, sm: 2.5, md: 3 } }}>
          <EditableBanner
            ref={bannerRef}
            isEditMode={isEditMode}
            bannerData={bannerData}
            setBannerData={setBannerData}
          />
        </Container>
      ) : (
        <Container maxWidth="xl" sx={{ my: 2, px: { xs: 1, sm: 2, md: 3 } }}>
          <Box
            sx={{
              borderRadius: `${bannerData?.borderRadius}px`,
              overflow: "hidden",
              boxShadow: "0 4px 18px -2px rgba(15, 23, 42, 0.06)",
            }}
          >
            <EditableBanner
              ref={bannerRef}
              isEditMode={isEditMode}
              bannerData={bannerData}
              setBannerData={setBannerData}
            />
          </Box>
        </Container>
      )}

      {/* Top Features Strip - Displayed under hero/banner if position !== 'above_footer' */}
      {featurePosition !== "above_footer" && (
        <Container maxWidth="xl" sx={{ mt: 2.5, mb: 1.5, px: { xs: 1.5, sm: 2.5, md: 3 } }}>
          <EditableFeatureSection
            ref={featuresRef}
            isEditMode={isEditMode}
            features={featuresData}
            setFeatures={setFeaturesData}
          />
        </Container>
      )}

      {/* 3. Side Category Section Edit Controls (Visible in Edit Mode) */}
      {isEditMode && (
        <Container maxWidth="xl" sx={{ my: 2.5, px: { xs: 1.5, sm: 2.5, md: 3 } }}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, sm: 3 },
              borderRadius: 2,
              border: "1px solid",
              borderColor: "divider",
              bgcolor: "background.paper",
            }}
          >
            <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 2.5 }}>
              <Box
                sx={{
                  width: 38,
                  height: 38,
                  borderRadius: 1.5,
                  bgcolor: `${primaryColor}15`,
                  color: primaryColor,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Category sx={{ fontSize: 22 }} />
              </Box>
              <Box>
                <Typography variant="subtitle1" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
                  Side Category Section Settings
                </Typography>
                <Typography variant="caption" sx={{ color: "text.secondary" }}>
                  Configure the sidebar categories heading text, layout position, and visibility on the homepage.
                </Typography>
              </Box>
            </Box>

            <Grid container spacing={3} alignItems="center">
              {/* Category Heading Input */}
              <Grid item xs={12} sm={6} md={5}>
                <TextField
                  fullWidth
                  label="Category Section Heading"
                  size="small"
                  value={headerData?.allCategoriesText ?? "All Categories"}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (setHeaderData) {
                      setHeaderData((prev) => ({
                        ...prev,
                        allCategoriesText: val,
                      }));
                    }
                    if (setIsChanged) {
                      setIsChanged(true);
                    }
                  }}
                  placeholder="e.g. All Categories, Departments"
                  helperText="Displayed at the top of the side category menu"
                />
              </Grid>

              {/* Sidebar Position: Left / Right Toggle */}
              <Grid item xs={12} sm={6} md={4}>
                <Box>
                  <Typography variant="caption" sx={{ fontWeight: 600, color: "text.secondary", display: "block", mb: 0.8 }}>
                    Category Section Position
                  </Typography>
                  <ButtonGroup fullWidth size="small">
                    <Button
                      onClick={() => handlePositionChange("left")}
                      variant={!isRight ? "contained" : "outlined"}
                      startIcon={<FormatAlignLeft sx={{ fontSize: 16 }} />}
                      sx={{
                        textTransform: "none",
                        fontWeight: 700,
                        py: 0.8,
                        bgcolor: !isRight ? primaryColor : "transparent",
                        borderColor: primaryColor,
                        color: !isRight ? "#FFFFFF" : primaryColor,
                        "&:hover": {
                          bgcolor: !isRight ? primaryColor : `${primaryColor}15`,
                          borderColor: primaryColor,
                        },
                      }}
                    >
                      Left Side
                    </Button>
                    <Button
                      onClick={() => handlePositionChange("right")}
                      variant={isRight ? "contained" : "outlined"}
                      endIcon={<FormatAlignRight sx={{ fontSize: 16 }} />}
                      sx={{
                        textTransform: "none",
                        fontWeight: 700,
                        py: 0.8,
                        bgcolor: isRight ? primaryColor : "transparent",
                        borderColor: primaryColor,
                        color: isRight ? "#FFFFFF" : primaryColor,
                        "&:hover": {
                          bgcolor: isRight ? primaryColor : `${primaryColor}15`,
                          borderColor: primaryColor,
                        },
                      }}
                    >
                      Right Side
                    </Button>
                  </ButtonGroup>
                </Box>
              </Grid>

              {/* Show/Hide Switch */}
              <Grid item xs={12} sm={12} md={3}>
                <SettingSwitch
                  label="Show Category Section"
                  checked={showCategorySidebar}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    if (setHeaderData) {
                      setHeaderData((prev) => ({
                        ...prev,
                        showCategorySidebar: checked,
                      }));
                    }
                    if (setIsChanged) {
                      setIsChanged(true);
                    }
                  }}
                />
              </Grid>
            </Grid>
          </Paper>
        </Container>
      )}

      {/* 4. Main Catalog Row: Sticky Category Section + Product Catalog Sections */}
      <Container maxWidth="xl" sx={{ mb: 4, px: { xs: 1, sm: 2, md: 3 } }}>
        <Box
          sx={{
            display: "flex",
            flexDirection: {
              xs: "column",
              sm: isRight ? "row-reverse" : "row",
            },
            alignItems: "flex-start",
            gap: { xs: 2, sm: 2.5, md: 3 },
            width: "100%",
          }}
        >
          {/* Category Sidebar (Sticky on Left or Right) */}
          {showCategorySidebar && (
            <Box
              sx={{
                width: { xs: "100%", sm: "240px", md: "260px" },
                minWidth: { sm: "220px", md: "250px" },
                maxWidth: { sm: "260px", md: "280px" },
                flexShrink: 0,
                position: { xs: "relative", sm: "sticky" },
                top: { xs: "auto", sm: isEditMode ? "24px" : "88px" },
                alignSelf: "flex-start",
                zIndex: 10,
              }}
            >
              <Paper
                elevation={0}
                sx={{
                  borderRadius: "12px",
                  border: "1px solid #E2E8F0",
                  bgcolor: "#FFFFFF",
                  overflow: "hidden",
                  boxShadow: "0 4px 18px -2px rgba(15, 23, 42, 0.06)",
                  display: "flex",
                  flexDirection: "column",
                  transition: "all 0.3s ease",
                }}
              >
                {/* Category Header */}
                <Box
                  sx={{
                    bgcolor: primaryColor,
                    color: "#FFFFFF",
                    px: 2.2,
                    py: 1.6,
                    display: "flex",
                    alignItems: "center",
                    gap: 1.2,
                    boxShadow: `0 2px 8px ${primaryColor}40`,
                  }}
                >
                  <MenuIcon sx={{ fontSize: 20 }} />
                  <Typography
                    variant="subtitle2"
                    sx={{
                      fontWeight: 800,
                      letterSpacing: "0.03em",
                      fontSize: header2?.size ? `${header2.size}px` : "0.88rem",
                      fontFamily: header2?.font || "inherit",
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {headerData?.allCategoriesText || "All Categories"}
                  </Typography>
                </Box>

                {/* Category List */}
                <List
                  sx={{
                    py: 0.8,
                    maxHeight: { xs: 360, sm: "calc(100vh - 280px)" },
                    overflowY: "auto",
                    "&::-webkit-scrollbar": { width: 5 },
                    "&::-webkit-scrollbar-thumb": {
                      bgcolor: "rgba(0,0,0,0.12)",
                      borderRadius: 3,
                    },
                  }}
                >
                  {CLASSIC_CATEGORIES.map((cat, idx) => (
                    <ListItem key={idx} disablePadding>
                      <ListItemButton
                        sx={{
                          py: 1.1,
                          px: 2,
                          transition: "all 0.2s ease",
                          "&:hover": {
                            bgcolor: `${primaryColor}12`,
                            color: primaryColor,
                            "& .MuiListItemIcon-root": { color: primaryColor },
                            "& .MuiSvgIcon-root": { color: primaryColor },
                            transform: isRight ? "translateX(-3px)" : "translateX(3px)",
                          },
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 32, color: "#64748B" }}>
                          {cat.icon}
                        </ListItemIcon>
                        <ListItemText
                          primary={cat.label}
                          primaryTypographyProps={{
                            fontSize: "0.84rem",
                            fontWeight: 600,
                            color: "inherit",
                            fontFamily: header3?.font || "inherit",
                          }}
                        />
                        {cat.badge && (
                          <Chip
                            label={cat.badge}
                            size="small"
                            sx={{
                              height: 18,
                              fontSize: "0.65rem",
                              fontWeight: 800,
                              bgcolor: `${cat.badgeColor || primaryColor}18`,
                              color: cat.badgeColor || primaryColor,
                              mr: 0.8,
                              borderRadius: "4px",
                            }}
                          />
                        )}
                        <ChevronRight sx={{ fontSize: 16, color: "#CBD5E1" }} />
                      </ListItemButton>
                    </ListItem>
                  ))}
                </List>
              </Paper>
            </Box>
          )}

          {/* Product Sections (Displayed Directly Next to Category Sidebar) */}
          <Box
            sx={{
              flex: 1,
              minWidth: 0,
              width: "100%",
              display: "flex",
              flexDirection: "column",
              gap: 3,
            }}
          >
            <EditableSection
              sections={sections}
              isEditMode={isEditMode}
              setSections={setSections}
              setIsChanged={setIsChanged}
            />
          </Box>
        </Box>
      </Container>

      {/* 2. Full-Width Features Strip - Displayed top of footer if position === 'above_footer' */}
      {featurePosition === "above_footer" && (
        <Container maxWidth="xl" sx={{ mt: 2.5, mb: 1.5, px: { xs: 1.5, sm: 2.5, md: 3 } }}>
          <EditableFeatureSection
            ref={featuresRef}
            isEditMode={isEditMode}
            features={featuresData}
            setFeatures={setFeaturesData}
          />
        </Container>
      )}

      {/* 4. Classic Footer */}
      <Box sx={{ mt: 5 }}>
        <EditableFooter
          ref={footerRef}
          isEditMode={isEditMode}
          footerData={footerData}
          setFooterData={setFooterData}
        />
      </Box>
    </Box>
  );
};

EditHomeComClassic.propTypes = templateProps;

export default EditHomeComClassic;
