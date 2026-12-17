import { useEffect, useMemo, useState } from "react";
import PropTypes from "prop-types";
import {
  Box,
  Button,
  Chip,
  Grid,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from "@mui/material";
import {
  CheckCircle,
  Computer,
  PhoneIphone,
  RestartAlt,
  TabletMac,
} from "@mui/icons-material";
import {
  BANNER_DEVICES,
  MAX_BANNER_HEIGHT,
  MIN_BANNER_HEIGHT,
  clampBannerHeight,
  extractBannerUrl,
  getDefaultResponsiveHeights,
  normalizeDeviceBannerEntry,
  normalizeResponsiveBanners,
  normalizeResponsiveHeight,
  resolveBannerImageForDevice,
} from "../utils/responsiveBanner";

const DEVICE_ICONS = {
  desktop: Computer,
  tablet: TabletMac,
  mobile: PhoneIphone,
};

const FRAME_SCALE_WIDTHS = {
  desktop: "100%",
  tablet: "74%",
  mobile: "44%",
};

const ResponsiveBannerPanel = ({
  bannerData,
  onChange,
  shopBanners = [],
  fallbackImage = "",
  defaultDesktopHeight = 340,
  darkMode = false,
  accentColor = "#0EA5E9",
  disabled = false,
  previewTitle = "",
  previewSubtitle = "",
  showTextSection = false,
  layoutStyle = "split",
  textPosition = "left",
  activeDevice: controlledDevice,
  onDeviceChange,
}) => {
  const [internalDevice, setInternalDevice] = useState("desktop");
  const activeDevice = controlledDevice || internalDevice;
  const setActiveDevice = (nextDevice) => {
    if (!nextDevice) return;
    if (!controlledDevice) {
      setInternalDevice(nextDevice);
    }
    onDeviceChange?.(nextDevice);
  };

  const responsiveHeight = useMemo(
    () => normalizeResponsiveHeight(bannerData, defaultDesktopHeight),
    [bannerData, defaultDesktopHeight]
  );

  const responsiveBanners = useMemo(
    () => normalizeResponsiveBanners(bannerData),
    [bannerData]
  );

  const availableBanners = useMemo(() => {
    const seen = new Set();
    const list = [];

    (shopBanners || []).forEach((item, idx) => {
      const url = extractBannerUrl(item);
      if (!url || seen.has(url)) return;
      seen.add(url);
      list.push({
        id: item?.id ?? `shop-${idx}`,
        image: url,
        title: item?.title || "",
        subtitle: item?.subtitle || "",
      });
    });

    const configuredPrimary =
      extractBannerUrl(bannerData?.bannerImage) ||
      extractBannerUrl(bannerData?.image) ||
      extractBannerUrl(bannerData?.banners?.[0]);

    if (configuredPrimary && !seen.has(configuredPrimary)) {
      seen.add(configuredPrimary);
      list.unshift({ id: "current-primary", image: configuredPrimary, title: "Current Primary" });
    }

    return list;
  }, [shopBanners, bannerData?.bannerImage, bannerData?.image, bannerData?.banners]);

  const activeHeight = responsiveHeight[activeDevice];
  const [heightInput, setHeightInput] = useState(String(activeHeight));
  const activeDeviceOverride = responsiveBanners[activeDevice];
  const activeDeviceUrl = resolveBannerImageForDevice(bannerData, activeDevice, fallbackImage);

  useEffect(() => {
    setHeightInput(String(activeHeight));
  }, [activeHeight, activeDevice]);

  const commitHeightValue = (device, rawValue) => {
    if (disabled) return;
    const parsed = parseInt(rawValue, 10);
    if (Number.isNaN(parsed)) {
      setHeightInput(String(responsiveHeight[device]));
      return;
    }

    const nextHeight = clampBannerHeight(parsed, responsiveHeight[device]);
    const nextResponsiveHeight = {
      ...responsiveHeight,
      [device]: nextHeight,
    };
    setHeightInput(String(nextHeight));

    onChange({
      responsiveHeight: nextResponsiveHeight,
      height: nextResponsiveHeight.desktop,
    });
  };

  const handleHeightInputChange = (rawValue) => {
    setHeightInput(rawValue);
    const parsed = parseInt(rawValue, 10);
    if (!Number.isNaN(parsed) && parsed >= MIN_BANNER_HEIGHT && parsed <= MAX_BANNER_HEIGHT) {
      const nextResponsiveHeight = {
        ...responsiveHeight,
        [activeDevice]: parsed,
      };
      onChange({
        responsiveHeight: nextResponsiveHeight,
        height: nextResponsiveHeight.desktop,
      });
    }
  };

  const handleResetDevice = (device) => {
    if (disabled) return;
    const defaults = getDefaultResponsiveHeights(defaultDesktopHeight);
    const nextResponsiveHeight = {
      ...responsiveHeight,
      [device]: defaults[device],
    };
    const nextResponsiveBanners = {
      ...responsiveBanners,
      [device]: null,
    };

    onChange({
      responsiveHeight: nextResponsiveHeight,
      height: nextResponsiveHeight.desktop,
      responsiveBanners: nextResponsiveBanners,
    });
  };

  const handleSelectDeviceBanner = (device, item) => {
    if (disabled) return;
    const entry = item ? normalizeDeviceBannerEntry(item) : null;
    const nextResponsiveBanners = {
      ...responsiveBanners,
      [device]: entry,
    };

    const nextPatch = {
      responsiveBanners: nextResponsiveBanners,
    };

    onChange(nextPatch);
  };

  const surfaceBg = darkMode ? "#1A1A1A" : "#F8FAFC";
  const cardBg = darkMode ? "#121212" : "#FFFFFF";
  const borderColor = darkMode ? "rgba(255, 255, 255, 0.1)" : "rgba(15, 23, 42, 0.12)";
  const textPrimary = darkMode ? "#FFFFFF" : "#0F172A";
  const textMuted = darkMode ? "rgba(255, 255, 255, 0.65)" : "#64748B";

  return (
    <Box
      sx={{
        p: { xs: 1.5, sm: 2 },
        borderRadius: 2,
        bgcolor: surfaceBg,
        border: `1px solid ${borderColor}`,
        opacity: disabled ? 0.55 : 1,
        pointerEvents: disabled ? "none" : "auto",
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1.5,
          mb: 2,
        }}
      >
        <Box>
          <Typography variant="subtitle2" sx={{ fontWeight: 700, color: textPrimary }}>
            Responsive Display Views & Heights
          </Typography>
          <Typography variant="caption" sx={{ color: textMuted, display: "block" }}>
            Preview all 3 screen sizes and customize each banner view and height ({MIN_BANNER_HEIGHT}–{MAX_BANNER_HEIGHT}px).
          </Typography>
        </Box>

        <ToggleButtonGroup
          value={activeDevice}
          exclusive
          onChange={(_, val) => {
            if (val) setActiveDevice(val);
          }}
          size="small"
          sx={{
            bgcolor: cardBg,
            border: `1px solid ${borderColor}`,
            borderRadius: 1.5,
            maxWidth: "100%",
            flexWrap: "wrap",
            "& .MuiToggleButton-root": {
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.78rem",
              px: 1.5,
              py: 0.6,
              color: textMuted,
              border: "none",
              gap: 0.6,
              "&.Mui-selected": {
                bgcolor: accentColor,
                color: darkMode ? "#000000" : "#FFFFFF",
                "&:hover": { bgcolor: accentColor },
              },
            },
          }}
        >
          {BANNER_DEVICES.map(({ key, label }) => {
            const Icon = DEVICE_ICONS[key];
            return (
              <ToggleButton key={key} value={key} aria-label={`${label} view settings`}>
                <Icon sx={{ fontSize: 16 }} />
                {label}
              </ToggleButton>
            );
          })}
        </ToggleButtonGroup>
      </Box>

      {/* All 3 Displays Side-by-Side Live Preview */}
      <Grid container spacing={1.5} sx={{ mb: 2 }}>
        {BANNER_DEVICES.map(({ key, label, viewportLabel }) => {
          const Icon = DEVICE_ICONS[key];
          const isSelected = activeDevice === key;
          const devHeight = responsiveHeight[key];
          const devImage = resolveBannerImageForDevice(bannerData, key, fallbackImage);
          const hasCustomBanner = Boolean(responsiveBanners[key]?.image);
          const scaledPreviewHeight = Math.max(44, Math.min(360, Math.round(devHeight * 0.36)));

          return (
            <Grid item xs={12} md={key === "desktop" ? 5 : key === "tablet" ? 4 : 3} key={key}>
              <Box
                onClick={() => setActiveDevice(key)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setActiveDevice(key);
                  }
                }}
                sx={{
                  p: 1.25,
                  height: "100%",
                  borderRadius: 2,
                  bgcolor: cardBg,
                  border: "2px solid",
                  borderColor: isSelected ? accentColor : borderColor,
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  transition: "border-color 0.2s ease, transform 0.2s ease",
                  "&:hover": {
                    borderColor: accentColor,
                  },
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 0.5,
                    mb: 1,
                  }}
                >
                  <Stack direction="row" spacing={0.6} alignItems="center">
                    <Icon sx={{ fontSize: 16, color: isSelected ? accentColor : textMuted }} />
                    <Typography variant="caption" sx={{ fontWeight: 700, color: textPrimary }}>
                      {label}
                    </Typography>
                    <Typography variant="caption" sx={{ color: textMuted, fontSize: "0.7rem" }}>
                      ({viewportLabel})
                    </Typography>
                  </Stack>

                  <Stack direction="row" spacing={0.5} alignItems="center">
                    {hasCustomBanner && (
                      <Chip
                        label="Custom"
                        size="small"
                        sx={{
                          height: 18,
                          fontSize: "0.65rem",
                          fontWeight: 700,
                          bgcolor: darkMode ? "rgba(255,255,255,0.12)" : "rgba(14,165,233,0.12)",
                          color: accentColor,
                        }}
                      />
                    )}
                    <Chip
                      label={`${devHeight}px`}
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: "0.7rem",
                        fontWeight: 700,
                        bgcolor: isSelected ? accentColor : darkMode ? "rgba(255,255,255,0.08)" : "#E2E8F0",
                        color: isSelected ? (darkMode ? "#000" : "#FFF") : textPrimary,
                      }}
                    />
                  </Stack>
                </Box>

                {/* Scaled Viewport Frame */}
                <Box
                  sx={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    minHeight: 110,
                    bgcolor: darkMode ? "#090909" : "#F1F5F9",
                    borderRadius: 1.5,
                    p: 0.5,
                  }}
                >
                  {(() => {
                    const isSplit = showTextSection && layoutStyle !== "overlay";
                    const isOverlay = showTextSection && layoutStyle === "overlay";
                    const isStacked = isSplit && (key === "mobile" || key === "tablet");
                    const cardHeight = isStacked
                      ? Math.max(scaledPreviewHeight + (key === "mobile" ? 44 : 52), key === "mobile" ? 115 : 135)
                      : scaledPreviewHeight;
                    const cardWidth = isStacked
                      ? (key === "mobile" ? "62%" : "84%")
                      : FRAME_SCALE_WIDTHS[key];

                    return (
                      <Box
                        sx={{
                          width: cardWidth,
                          height: cardHeight,
                          borderRadius: `${Math.min(16, Number(bannerData?.borderRadius) || 8)}px`,
                          overflow: "hidden",
                          position: "relative",
                          border: `1.5px solid ${isSelected ? accentColor : borderColor}`,
                          bgcolor: darkMode ? "#1E1E1E" : "#CBD5E1",
                          display: "flex",
                          flexDirection: isStacked
                            ? textPosition === "right"
                              ? "column-reverse"
                              : "column"
                            : isSplit
                              ? textPosition === "right"
                                ? "row-reverse"
                                : "row"
                              : "column",
                          transition: "height 0.2s ease, width 0.2s ease",
                        }}
                      >
                        {isSplit && (
                          <Box
                            sx={{
                              flex: isStacked ? "0 0 auto" : "0 0 42%",
                              p: isStacked ? (key === "mobile" ? 0.6 : 0.8) : 1,
                              bgcolor: darkMode ? "#141414" : "#F8FAFC",
                              display: "flex",
                              flexDirection: "column",
                              justifyContent: "center",
                              alignItems: isStacked ? "center" : textPosition === "right" ? "flex-end" : "flex-start",
                              textAlign: isStacked ? "center" : textPosition === "right" ? "right" : "left",
                              overflow: "hidden",
                            }}
                          >
                            <Box
                              sx={{
                                width: isStacked ? 16 : 20,
                                height: 1.5,
                                bgcolor: accentColor,
                                borderRadius: 1,
                                mb: 0.3,
                              }}
                            />
                            {previewTitle && (
                              <Typography
                                sx={{
                                  fontSize: isStacked ? (key === "mobile" ? "0.56rem" : "0.64rem") : "0.68rem",
                                  fontWeight: 700,
                                  color: textPrimary,
                                  lineHeight: 1.15,
                                  fontFamily: "'Cinzel', 'Playfair Display', Georgia, serif",
                                  display: "-webkit-box",
                                  WebkitLineClamp: isStacked ? 1 : 2,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                  width: "100%",
                                }}
                              >
                                {previewTitle}
                              </Typography>
                            )}
                            {previewSubtitle && (
                              <Typography
                                sx={{
                                  fontSize: "0.48rem",
                                  color: textMuted,
                                  display: "-webkit-box",
                                  WebkitLineClamp: 1,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                  width: "100%",
                                }}
                              >
                                {previewSubtitle}
                              </Typography>
                            )}
                          </Box>
                        )}

                        {/* Image section */}
                        <Box
                          sx={{
                            flex: 1,
                            position: "relative",
                            width: "100%",
                            height: isStacked ? "auto" : "100%",
                            minHeight: isStacked ? (key === "mobile" ? 55 : 70) : undefined,
                            bgcolor: darkMode ? "#0F0F0F" : "#CBD5E1",
                            overflow: "hidden",
                          }}
                        >
                          {devImage ? (
                            <Box
                              component="img"
                              src={devImage}
                              alt={`${label} banner preview`}
                              onError={(e) => {
                                if (fallbackImage && e.currentTarget.src !== fallbackImage) {
                                  e.currentTarget.src = fallbackImage;
                                }
                              }}
                              sx={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                objectPosition: "center",
                                display: "block",
                              }}
                            />
                          ) : (
                            <Box sx={{ width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                              <Typography variant="caption" sx={{ color: textMuted, fontSize: "0.68rem" }}>
                                No banner
                              </Typography>
                            </Box>
                          )}

                          {isOverlay && (
                            <Box
                              sx={{
                                position: "absolute",
                                inset: 0,
                                background: textPosition === "right"
                                  ? "linear-gradient(270deg, rgba(8,8,8,0.92) 0%, rgba(8,8,8,0.4) 60%, transparent 100%)"
                                  : "linear-gradient(90deg, rgba(8,8,8,0.92) 0%, rgba(8,8,8,0.4) 60%, transparent 100%)",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: textPosition === "right" ? "flex-end" : "flex-start",
                                justifyContent: "center",
                                p: 1,
                              }}
                            >
                              <Box sx={{ width: 18, height: 1.5, bgcolor: accentColor, mb: 0.3 }} />
                              {previewTitle && (
                                <Typography
                                  noWrap
                                  sx={{
                                    color: "#FFFFFF",
                                    fontWeight: 700,
                                    fontSize: key === "mobile" ? "0.55rem" : "0.65rem",
                                    fontFamily: "'Cinzel', 'Playfair Display', Georgia, serif",
                                    maxWidth: "100%",
                                  }}
                                >
                                  {previewTitle}
                                </Typography>
                              )}
                            </Box>
                          )}

                          {!showTextSection && (previewTitle || previewSubtitle) && (
                            <Box
                              sx={{
                                position: "absolute",
                                inset: 0,
                                bgcolor: "rgba(15, 23, 42, 0.35)",
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                px: 1,
                                textAlign: "center",
                              }}
                            >
                              {previewTitle && (
                                <Typography
                                  variant="caption"
                                  noWrap
                                  sx={{
                                    color: "#FFFFFF",
                                    fontWeight: 700,
                                    fontSize: key === "mobile" ? "0.58rem" : "0.68rem",
                                    maxWidth: "100%",
                                  }}
                                >
                                  {previewTitle}
                                </Typography>
                              )}
                            </Box>
                          )}
                        </Box>
                      </Box>
                    );
                  })()}
                </Box>
              </Box>
            </Grid>
          );
        })}
      </Grid>

      {/* Active Device Settings */}
      <Box
        sx={{
          p: 1.5,
          borderRadius: 2,
          bgcolor: cardBg,
          border: `1px solid ${borderColor}`,
        }}
      >
        <Box
          sx={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            justifyContent: "space-between",
            gap: 2,
            mb: 1.5,
          }}
        >
          <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap", width: { xs: "100%", sm: "auto" } }}>
            <TextField
              size="small"
              type="number"
              label={`${BANNER_DEVICES.find((d) => d.key === activeDevice)?.label} Height (px)`}
              value={heightInput}
              onChange={(e) => handleHeightInputChange(e.target.value)}
              onBlur={() => commitHeightValue(activeDevice, heightInput)}
              inputProps={{ min: MIN_BANNER_HEIGHT, max: MAX_BANNER_HEIGHT, step: 10 }}
              sx={{
                width: { xs: "100%", sm: 190 },
                "& .MuiInputBase-input": { color: textPrimary },
                "& .MuiInputLabel-root": { color: textMuted },
                "& .MuiOutlinedInput-notchedOutline": { borderColor },
              }}
            />

            <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
              {[200, 280, 340, 480].map((preset) => (
                <Button
                  key={preset}
                  size="small"
                  variant={activeHeight === preset ? "contained" : "outlined"}
                  onClick={() => commitHeightValue(activeDevice, String(preset))}
                  sx={{
                    minWidth: 52,
                    px: 1,
                    fontSize: "0.72rem",
                    textTransform: "none",
                    borderColor,
                    color:
                      activeHeight === preset
                        ? darkMode
                          ? "#000000"
                          : "#FFFFFF"
                        : textPrimary,
                    bgcolor: activeHeight === preset ? accentColor : "transparent",
                  }}
                >
                  {preset}px
                </Button>
              ))}
            </Stack>
          </Box>

          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {activeDeviceOverride && (
              <Button
                size="small"
                variant="outlined"
                onClick={() => handleSelectDeviceBanner(activeDevice, null)}
                sx={{
                  textTransform: "none",
                  fontSize: "0.75rem",
                  color: textPrimary,
                  borderColor,
                }}
              >
                Use Default Banner
              </Button>
            )}
            <Button
              size="small"
              startIcon={<RestartAlt sx={{ fontSize: 16 }} />}
              onClick={() => handleResetDevice(activeDevice)}
              sx={{ textTransform: "none", fontSize: "0.75rem", color: textMuted }}
            >
              Reset {BANNER_DEVICES.find((d) => d.key === activeDevice)?.label}
            </Button>
          </Stack>
        </Box>

        {availableBanners.length > 0 && (
          <Box sx={{ mt: 1.5, pt: 1.5, borderTop: `1px solid ${borderColor}` }}>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                mb: 1,
                gap: 1,
                flexWrap: "wrap",
              }}
            >
              <Typography
                variant="caption"
                sx={{ fontWeight: 600, color: textPrimary, display: "block" }}
              >
                {BANNER_DEVICES.find((d) => d.key === activeDevice)?.label} Banner Image
              </Typography>
              <Typography variant="caption" sx={{ color: textMuted }}>
                {activeDeviceOverride
                  ? "Custom banner selected for this display size"
                  : "Using default primary banner (click any image below to override)"}
              </Typography>
            </Box>

            <Box
              sx={{
                display: "flex",
                gap: 1.25,
                overflowX: "auto",
                pb: 0.5,
              }}
            >
              {availableBanners.map((item) => {
                const isSelected = activeDeviceOverride
                  ? activeDeviceOverride.image === item.image
                  : activeDeviceUrl === item.image;
                return (
                  <Box
                    key={item.id}
                    onClick={() => handleSelectDeviceBanner(activeDevice, item)}
                    sx={{
                      position: "relative",
                      flexShrink: 0,
                      width: 120,
                      height: 64,
                      borderRadius: 1.5,
                      overflow: "hidden",
                      cursor: disabled ? "default" : "pointer",
                      border: isSelected
                        ? `2px solid ${accentColor}`
                        : `1px solid ${borderColor}`,
                      boxShadow: isSelected
                        ? `0 0 0 2px ${darkMode ? "rgba(255,255,255,0.16)" : "rgba(25,118,210,0.18)"}`
                        : "none",
                      transition: "border-color 0.2s ease, transform 0.15s ease",
                      "&:hover": disabled ? undefined : { transform: "translateY(-1px)" },
                    }}
                  >
                    <Box
                      component="img"
                      src={item.image}
                      alt={item.title || "Banner option"}
                      sx={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        display: "block",
                      }}
                    />
                    {isSelected && (
                      <Box
                        sx={{
                          position: "absolute",
                          top: 4,
                          right: 4,
                          bgcolor: darkMode ? "rgba(0,0,0,0.75)" : "rgba(255,255,255,0.92)",
                          borderRadius: "50%",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          p: 0.2,
                        }}
                      >
                        <CheckCircle sx={{ fontSize: 16, color: accentColor }} />
                      </Box>
                    )}
                    {item.title && (
                      <Box
                        sx={{
                          position: "absolute",
                          left: 0,
                          right: 0,
                          bottom: 0,
                          px: 0.75,
                          py: 0.25,
                          bgcolor: "rgba(0,0,0,0.58)",
                          color: "#fff",
                          fontSize: "0.65rem",
                          whiteSpace: "nowrap",
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                        }}
                      >
                        {item.title}
                      </Box>
                    )}
                  </Box>
                );
              })}
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
};

ResponsiveBannerPanel.propTypes = {
  bannerData: PropTypes.object,
  onChange: PropTypes.func.isRequired,
  shopBanners: PropTypes.array,
  fallbackImage: PropTypes.string,
  defaultDesktopHeight: PropTypes.number,
  darkMode: PropTypes.bool,
  accentColor: PropTypes.string,
  disabled: PropTypes.bool,
  previewTitle: PropTypes.string,
  previewSubtitle: PropTypes.string,
  showTextSection: PropTypes.bool,
  layoutStyle: PropTypes.string,
  textPosition: PropTypes.string,
  activeDevice: PropTypes.oneOf(["desktop", "tablet", "mobile"]),
  onDeviceChange: PropTypes.func,
};

export default ResponsiveBannerPanel;
