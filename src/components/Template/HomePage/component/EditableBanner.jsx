import { forwardRef, useCallback, useContext, useEffect, useImperativeHandle, useRef, useState } from "react";
import { StorefrontDeviceContext } from "../../ThemeCustomization/StorefrontDeviceContext.js";
import PropTypes from "prop-types";
import { Alert, Box, Button, FormControl, FormControlLabel, InputLabel, MenuItem, Paper, Select, Switch, TextField, Typography } from "@mui/material";
import TemplateService from "../../../../service/TemplateService.js";
import { useSelector } from "react-redux";
import defaultBanner from "../../../../assets/images/SampleBanners/default-banner.jpg";
import { createDefaultBannerEditorData } from "../homePageDefaults.js";
import ResponsiveBannerPanel from "./ResponsiveBannerPanel.jsx";
import BannerAllSizesPreview, { BannerDisplayPreviewBar } from "./BannerAllSizesPreview.jsx";
import {
  extractBannerUrl,
  normalizeResponsiveBanners,
  normalizeResponsiveHeight,
  resolveBannerImageForDevice,
} from "../utils/responsiveBanner.js";

const getBannerHeight = (height) => {
  const numericHeight = Number(height);
  return Number.isFinite(numericHeight) && numericHeight > 0 ? numericHeight : 250;
};

const StableCoverBanner = ({ height, borderRadius, backgroundImage, sx, children, ...props }) => {
  const numericHeight = getBannerHeight(height);

  return (
    <Box
      sx={[
        {
          width: "100%",
          height: `${numericHeight}px`,
          minHeight: `${numericHeight}px`,
          borderRadius: `${borderRadius || 0}px`,
          backgroundImage,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          backgroundColor: "#f5f5f5",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          overflow: "hidden",
        },
        ...(Array.isArray(sx) ? sx : sx ? [sx] : []),
      ]}
      {...props}
    >
      {children}
    </Box>
  );
};

StableCoverBanner.propTypes = {
  height: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  borderRadius: PropTypes.number,
  backgroundImage: PropTypes.string,
  sx: PropTypes.oneOfType([PropTypes.object, PropTypes.array]),
  children: PropTypes.node,
};

const EditableBanner = forwardRef(function EditableBanner(
  { isEditMode = false, onToggleEditMode, bannerData, setBannerData },
  ref
) {
  const shopId = useSelector((state) => state.auth?.userData?.shop?.id);
  const vendorId = useSelector((state) => {
    const user = state.auth?.userData;
    if (user?.role === "vendor") {
      return user.roleType === "sub-vendor" ? user.main_vendor?.id : user.id;
    }
    return user?.id || null;
  });
  const [banner, setBanner] = useState(() => {
    if (Array.isArray(bannerData?.banners) && bannerData.banners.length > 0) {
      return bannerData.banners
        .map((item) => ({
          ...item,
          image: extractBannerUrl(item) || item.image || "",
        }))
        .filter((item) => item.image);
    }
    return [];
  });
  const [loadingBanners, setLoadingBanners] = useState(false);
  const [imageError, setImageError] = useState("");
  const fetchVersion = useRef(0);
  const [activeBanner, setActiveBanner] = useState(0);
  const [previewDevice, setPreviewDevice] = useState("desktop");
  const storefrontDevice = useContext(StorefrontDeviceContext);
  const [localView, setPreviewView] = useState("desktop");
  const previewView = storefrontDevice ?? localView;
  const [tempBannerData, setTempBannerData] = useState(() => ({
    ...createDefaultBannerEditorData(),
    autoPlay: bannerData?.autoPlay ?? true,
    ...(bannerData || {}),
    responsiveHeight: normalizeResponsiveHeight(bannerData, 340),
    responsiveBanners: normalizeResponsiveBanners(bannerData),
    banners: bannerData?.banners?.length
      ? bannerData.banners
      : createDefaultBannerEditorData().banners,
  }));
  // Get banner data from Redux store

  const handleInputChange = (field, value) => {
    setTempBannerData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleResponsiveChange = (patch) => {
    setTempBannerData((prev) => ({
      ...prev,
      ...patch,
    }));
  };

  const handleSave = () => {
    const normalizedHeights = normalizeResponsiveHeight(tempBannerData, 340);
    const normalizedBanners = normalizeResponsiveBanners(tempBannerData);
    const { bannerImage, image, ...restTempData } = tempBannerData;
    const nextData = {
      ...restTempData,
      height: normalizedHeights.desktop,
      responsiveHeight: normalizedHeights,
      responsiveBanners: normalizedBanners,
      banners: banner.length ? banner : tempBannerData.banners,
    };
    setTempBannerData(nextData);
    setBannerData(nextData);
    setPreviewView(previewDevice || "desktop");
    onToggleEditMode?.();
  };

  useImperativeHandle(ref, () => ({
    handleSave: () => handleSave(),
    handleCancel: () => {
      setTempBannerData({
        ...createDefaultBannerEditorData(),
        autoPlay: bannerData?.autoPlay ?? true,
        ...(bannerData || {}),
        responsiveHeight: normalizeResponsiveHeight(bannerData, 340),
        responsiveBanners: normalizeResponsiveBanners(bannerData),
        banners: bannerData?.banners?.length
          ? bannerData.banners
          : createDefaultBannerEditorData().banners,
      });
      onToggleEditMode?.();
    },
    getTempBannerData: () => {
      const { bannerImage, image, ...restTempData } = tempBannerData;
      return {
        ...restTempData,
        height: normalizeResponsiveHeight(tempBannerData, 340).desktop,
        responsiveHeight: normalizeResponsiveHeight(tempBannerData, 340),
        responsiveBanners: normalizeResponsiveBanners(tempBannerData),
        banners: banner.length ? banner : tempBannerData.banners,
      };
    },
  }));

  const fetchBanners = useCallback(async () => {
    const version = ++fetchVersion.current;
    if (!vendorId && !shopId) return;
    setLoadingBanners(true);
    setImageError("");
    try {
      const response = await TemplateService.getBanners({ shop_id: shopId, vendor_id: vendorId });
      if (![200, 201].includes(response.status) || ![200, 201].includes(response.data?.status)) {
        throw new Error(response.data?.message || "Could not load banners.");
      }
      const items = response.data?.data?.data;
      if (!Array.isArray(items)) throw new Error("Could not load banners.");
      if (version === fetchVersion.current) {
        const formatted = items.filter((item) => item.banner_image).map((item) => ({
          ...item,
          image: TemplateService.getBannerImageUrl(item.banner_image),
        }));
        setBanner(formatted);
        if (formatted.length > 0) {
          setTempBannerData((prev) => ({
            ...prev,
            banners: formatted,
          }));
        }
      }
    } catch (error) {
      if (version === fetchVersion.current) {
        setImageError(error.response?.data?.message || error.message || "Could not load banners.");
      }
    } finally {
      if (version === fetchVersion.current) setLoadingBanners(false);
    }
  }, [shopId, vendorId]);

  useEffect(() => {
    fetchBanners();
    return () => { fetchVersion.current += 1; };
  }, [fetchBanners]);

  useEffect(() => {
    if (bannerData) {
      const normalizedHeights = normalizeResponsiveHeight(bannerData, 340);
      const normalizedBanners = normalizeResponsiveBanners(bannerData);
      setTempBannerData({
        ...createDefaultBannerEditorData(),
        autoPlay: bannerData?.autoPlay ?? true,
        ...(bannerData || {}),
        responsiveHeight: normalizedHeights,
        responsiveBanners: normalizedBanners,
        banners: bannerData?.banners?.length
          ? bannerData.banners
          : createDefaultBannerEditorData().banners,
      });

      if (Array.isArray(bannerData.banners) && bannerData.banners.length > 0) {
        const mapped = bannerData.banners
          .map((item) => ({
            ...item,
            image: extractBannerUrl(item) || item.image || "",
          }))
          .filter((item) => item.image);
        if (mapped.length > 0) {
          setBanner(mapped);
        }
      }
    }
  }, [bannerData]);

  useEffect(() => {
    if (
      tempBannerData.autoPlay && banner.length > 1 &&
      tempBannerData.showBanner
    ) {
      const interval = setInterval(() => {
        setActiveBanner((perv) => ((perv + 1) % banner.length));
      }, tempBannerData.autoPlayInterval);

      return () => clearInterval(interval);
    }
  }, [
    banner.length,
    tempBannerData.autoPlay,
    tempBannerData.autoPlayInterval,
    tempBannerData.showBanner,
  ]);

  const resolvedResponsiveHeight = normalizeResponsiveHeight(tempBannerData, 340);
  const focusedPreviewDevice = previewView === "all" ? "desktop" : previewView;
  const currentViewHeight = resolvedResponsiveHeight[focusedPreviewDevice];
  const activeSlideItem = banner[activeBanner];

  if (isEditMode) {
    return (
      <Box sx={{ width: "100%", minWidth: 0 }}>
        <Paper variant="outlined" sx={{ p: { xs: 2, sm: 3 }, borderRadius: 2, minWidth: 0 }}>
          {imageError && (
            <Alert severity="error" sx={{ mb: 2 }} action={<Button aria-label="Retry loading banners" onClick={fetchBanners} disabled={loadingBanners}>Retry</Button>}>
              {imageError}
            </Alert>
          )}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              mb: 3,
            }}
          >
            <Typography variant="h6">Edit Banner Section</Typography>

          </Box>

          <Box>

            <Box sx={{ mb: 3 }}>
              <ResponsiveBannerPanel
                bannerData={tempBannerData}
                onChange={handleResponsiveChange}
                shopBanners={banner}
                fallbackImage={banner[activeBanner]?.image || defaultBanner}
                defaultDesktopHeight={340}
                disabled={!tempBannerData.showBanner}
                activeDevice={previewDevice}
                onDeviceChange={setPreviewDevice}
              />
            </Box>

            <Box>
              <Typography variant="subtitle1" gutterBottom>
                Banner Settings
              </Typography>

              <Box sx={{ display: "grid", gridTemplateColumns: { xs: "minmax(0, 1fr)", sm: "repeat(6, minmax(0, 1fr))" }, gap: 2, alignItems: "center" }}>
                <Box sx={{ gridColumn: { xs: "1 / -1", sm: "span 3" }, minWidth: 0 }}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={tempBannerData.showBanner}
                        onChange={(e) =>
                          handleInputChange("showBanner", e.target.checked)
                        }
                      />
                    }
                    label="Show Banner Section"
                  />
                </Box>

                <Box sx={{ gridColumn: { xs: "1 / -1", sm: "span 3" }, minWidth: 0 }}>
                  <TextField
                    fullWidth
                    label="Border Radius"
                    type="number"
                    value={tempBannerData.borderRadius}
                    onChange={(e) =>
                      handleInputChange(
                        "borderRadius",
                        parseInt(e.target.value)
                      )
                    }
                    margin="none"
                    disabled={!tempBannerData.showBanner}
                  />
                </Box>

                <Box sx={{ gridColumn: { xs: "1 / -1", sm: "span 3" }, minWidth: 0 }}>
                  <FormControl fullWidth size="small" sx={{ minWidth: 0 }}>
                    <InputLabel id="banner-alignment-label">Banner Content Alignment</InputLabel>
                    <Select
                      labelId="banner-alignment-label"
                      value={tempBannerData.alignment || "center"}
                      label="Banner Content Alignment"
                      onChange={(e) => handleInputChange("alignment", e.target.value)}
                      disabled={!tempBannerData.showBanner}
                    >
                      <MenuItem value="center">Center</MenuItem>
                      <MenuItem value="left">Left</MenuItem>
                      <MenuItem value="right">Right</MenuItem>
                    </Select>
                  </FormControl>
                </Box>

                <Box sx={{ gridColumn: { xs: "1 / -1", sm: "span 3" }, minWidth: 0 }}>
                  <FormControl fullWidth size="small" sx={{ minWidth: 0 }}>
                    <InputLabel id="banner-style-label">Banner Visual Style</InputLabel>
                    <Select
                      labelId="banner-style-label"
                      value={tempBannerData.style || "modern"}
                      label="Banner Visual Style"
                      onChange={(e) => handleInputChange("style", e.target.value)}
                      disabled={!tempBannerData.showBanner}
                    >
                      <MenuItem value="modern">Modern Floating Card</MenuItem>
                      <MenuItem value="default">Default Boxed</MenuItem>
                      <MenuItem value="full-bleed">Full Bleed Hero</MenuItem>
                      <MenuItem value="minimalist">Minimalist Editorial Hero</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Box>

              <FormControlLabel
                control={
                  <Switch
                    checked={tempBannerData.showIndicators}
                    onChange={(e) =>
                      handleInputChange("showIndicators", e.target.checked)
                    }
                  />
                }
                label="Show Carousel Indicators"
                disabled={!tempBannerData.showBanner}
              />

              <FormControlLabel
                control={
                  <Switch
                    checked={tempBannerData.autoPlay}
                    onChange={(e) =>
                      handleInputChange("autoPlay", e.target.checked)
                    }
                  />
                }
                label="Auto Play Banners"
                disabled={!tempBannerData.showBanner}
              />

              {tempBannerData.autoPlay && (
                <TextField
                  fullWidth
                  label="Auto Play Interval (ms)"
                  type="number"
                  value={tempBannerData.autoPlayInterval}
                  onChange={(e) =>
                    handleInputChange(
                      "autoPlayInterval",
                      parseInt(e.target.value)
                    )
                  }
                  margin="none"
                  sx={{ mt: 2 }}
                  disabled={!tempBannerData.showBanner}
                />
              )}
            </Box>

          </Box>
        </Paper>
      </Box>
    );
  }

  // Render mode - Show banner only if showBanner is true
  if (!tempBannerData.showBanner) {
    return null;
  }

  return (
    <Box sx={{ width: "100%", p: 0, m: 0 }}>
      {!storefrontDevice && (
        <BannerDisplayPreviewBar
          value={previewView}
          onChange={setPreviewView}
          responsiveHeight={resolvedResponsiveHeight}
          sx={{ mb: 1.5 }}
        />
      )}

      {previewView === "all" ? (
        <BannerAllSizesPreview
          bannerData={tempBannerData}
          responsiveHeight={resolvedResponsiveHeight}
          fallbackImage={activeSlideItem?.image || defaultBanner}
          borderRadius={tempBannerData.borderRadius}
          title={activeSlideItem?.title || ""}
          subtitle={activeSlideItem?.subtitle || ""}
          showTextSection={Boolean(activeSlideItem?.title || activeSlideItem?.subtitle)}
          layoutStyle="overlay"
          onSelectDevice={(deviceKey) => setPreviewView(deviceKey)}
        />
      ) : (
        <Box
          sx={{
            width: "100%",
            maxWidth:
              focusedPreviewDevice === "mobile"
                ? 375
                : focusedPreviewDevice === "tablet"
                ? 768
                : "100%",
            mx: "auto",
            transition: "max-width 0.25s ease",
          }}
        >
          {!storefrontDevice && focusedPreviewDevice !== "desktop" && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                px: 1.5,
                py: 0.6,
                mb: 1,
                borderRadius: 1.5,
                bgcolor: "background.paper",
                border: "1px solid",
                borderColor: "divider",
              }}
            >
              <Typography variant="caption" sx={{ fontWeight: 600, color: "text.secondary" }}>
                {focusedPreviewDevice === "mobile" ? "Mobile View · 375px" : "Tablet View · 768px"}
              </Typography>
              <Typography variant="caption" sx={{ color: "primary.main", fontWeight: 700 }}>
                {currentViewHeight}px
              </Typography>
            </Box>
          )}

          <StableCoverBanner
            key={focusedPreviewDevice}
            height={currentViewHeight}
            borderRadius={tempBannerData.borderRadius}
            backgroundImage={`url("${extractBannerUrl(activeSlideItem) || activeSlideItem?.image || resolveBannerImageForDevice(
              tempBannerData,
              focusedPreviewDevice,
              defaultBanner
            )}"), url("${defaultBanner}")`}
            role="region"
            aria-label="Banner preview"
            sx={{
              cursor: activeSlideItem?.link ? "pointer" : "default",
              boxShadow: focusedPreviewDevice !== "desktop" ? "0 6px 24px rgba(0,0,0,0.12)" : "none",
              border: focusedPreviewDevice !== "desktop" ? "1px solid" : "none",
              borderColor: "divider",
            }}
            onClick={() => {
              if (activeSlideItem?.link) {
                window.open(activeSlideItem.link, "_blank");
              }
            }}
          >
            {(activeSlideItem?.title || activeSlideItem?.subtitle) && (
              <Box
                sx={{
                  position: "absolute",
                  top: "50%",
                  left: "50%",
                  transform: "translate(-50%, -50%)",
                  textAlign: "center",
                  color: "white",
                  textShadow: "2px 2px 4px rgba(0,0,0,0.7)",
                  width: "90%",
                  maxWidth:
                    focusedPreviewDevice === "mobile"
                      ? 320
                      : focusedPreviewDevice === "tablet"
                      ? 620
                      : 800,
                  px: 1.5,
                }}
              >
                {activeSlideItem?.title && (
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize:
                        focusedPreviewDevice === "mobile"
                          ? "1.15rem"
                          : focusedPreviewDevice === "tablet"
                          ? "1.65rem"
                          : "2.4rem",
                      lineHeight: 1.2,
                      mb: 0.5,
                    }}
                  >
                    {activeSlideItem.title}
                  </Typography>
                )}
                {activeSlideItem?.subtitle && (
                  <Typography
                    sx={{
                      fontSize:
                        focusedPreviewDevice === "mobile"
                          ? "0.75rem"
                          : focusedPreviewDevice === "tablet"
                          ? "0.92rem"
                          : "1.15rem",
                      opacity: 0.9,
                      lineHeight: 1.4,
                    }}
                  >
                    {activeSlideItem.subtitle}
                  </Typography>
                )}
              </Box>
            )}

            {tempBannerData.showIndicators && banner.length > 1 && (
              <Box
                sx={{
                  position: "absolute",
                  bottom: focusedPreviewDevice === "mobile" ? 10 : focusedPreviewDevice === "tablet" ? 14 : 20,
                  left: "50%",
                  transform: "translateX(-50%)",
                  display: "flex",
                  alignItems: "center",
                  gap: focusedPreviewDevice === "mobile" ? 0.6 : 0.8,
                  bgcolor: "rgba(15, 23, 42, 0.4)",
                  backdropFilter: "blur(8px)",
                  px: focusedPreviewDevice === "mobile" ? 1 : 1.6,
                  py: focusedPreviewDevice === "mobile" ? 0.4 : 0.8,
                  borderRadius: "50px",
                  border: "1px solid rgba(255, 255, 255, 0.15)",
                  zIndex: 3,
                }}
              >
                {banner.map((b, index) => (
                  <Box
                    component="button"
                    type="button"
                    aria-label={`Show banner ${index + 1}`}
                    aria-pressed={index === activeBanner}
                    key={b.id || index}
                    sx={{
                      padding: 0,
                      border: "1px solid white",
                      width:
                        index === activeBanner
                          ? focusedPreviewDevice === "mobile"
                            ? 18
                            : 26
                          : focusedPreviewDevice === "mobile"
                          ? 6
                          : 8,
                      height: focusedPreviewDevice === "mobile" ? 6 : 8,
                      borderRadius: "4px",
                      background:
                        index === activeBanner
                          ? "linear-gradient(90deg, #0EA5E9, #6366F1)"
                          : "rgba(255, 255, 255, 0.55)",
                      boxShadow:
                        index === activeBanner
                          ? "0 0 10px rgba(14, 165, 233, 0.6)"
                          : "none",
                      cursor: "pointer",
                      transition: "all 0.3s cubic-bezier(0.16, 1, 0.3, 1)",
                    }}
                    onClick={(e) => {
                      e.stopPropagation();
                      setActiveBanner(index);
                    }}
                  />
                ))}
              </Box>
            )}
          </StableCoverBanner>
        </Box>
      )}
    </Box>
  );
});

EditableBanner.propTypes = {
  isEditMode: PropTypes.bool,
  onToggleEditMode: PropTypes.func,
  bannerData: PropTypes.shape({ banners: PropTypes.array }),
  setBannerData: PropTypes.func.isRequired,
};

export default EditableBanner;
