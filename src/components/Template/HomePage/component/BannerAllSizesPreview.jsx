import PropTypes from "prop-types";
import { Box, Button, Chip, Grid, Stack, Typography } from "@mui/material";
import {
  Computer,
  Devices,
  PhoneIphone,
  TabletMac,
} from "@mui/icons-material";
import defaultPreviewBanner from "../../../../assets/images/SampleBanners/default-banner.jpg";
import {
  BANNER_DEVICES,
  normalizeResponsiveBanners,
  normalizeResponsiveHeight,
  resolveBannerImageForDevice,
} from "../utils/responsiveBanner";

const DEVICE_ICONS = {
  desktop: Computer,
  tablet: TabletMac,
  mobile: PhoneIphone,
};

const VIEWPORT_WIDTHS = {
  desktop: 1200,
  tablet: 768,
  mobile: 375,
};

/**
 * Compact view switcher shown in Admin preview mode so users can inspect
 * all three display sizes together or focus a single device viewport.
 */
export const BannerDisplayPreviewBar = ({
  value = "desktop",
  onChange,
  responsiveHeight,
  darkMode = false,
  defaultDesktopHeight = 340,
  sx = {},
}) => {
  const heights = normalizeResponsiveHeight({ responsiveHeight }, defaultDesktopHeight);
  const barBg = darkMode ? "rgba(18, 18, 18, 0.92)" : "rgba(255, 255, 255, 0.95)";
  const borderColor = darkMode ? "rgba(255, 255, 255, 0.14)" : "rgba(15, 23, 42, 0.12)";
  const textPrimary = darkMode ? "#FFFFFF" : "#0F172A";
  const textMuted = darkMode ? "rgba(255, 255, 255, 0.72)" : "#475569";
  const activeBg = darkMode ? "#FFFFFF" : "#0F172A";
  const activeColor = darkMode ? "#0F172A" : "#FFFFFF";

  const options = [
    ...BANNER_DEVICES.map((device) => ({
      key: device.key,
      label: `${device.label} · ${heights[device.key]}px`,
      icon: DEVICE_ICONS[device.key] || Computer,
    })),
    { key: "all", label: "All 3 Views", icon: Devices },
  ];

  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: "wrap",
        alignItems: "center",
        justifyContent: "space-between",
        gap: 1,
        px: 1.5,
        py: 1,
        bgcolor: barBg,
        border: `1px solid ${borderColor}`,
        borderRadius: 2,
        ...sx,
      }}
    >
      <Typography
        variant="caption"
        sx={{
          fontWeight: 600,
          color: textMuted,
          letterSpacing: "0.02em",
        }}
      >
        Preview Display Size
      </Typography>
      <Stack direction="row" spacing={0.75} useFlexGap sx={{ flexWrap: "wrap" }}>
        {options.map((opt) => {
          const Icon = opt.icon;
          const isSelected = value === opt.key;
          return (
            <Button
              key={opt.key}
              size="small"
              variant={isSelected ? "contained" : "outlined"}
              startIcon={<Icon sx={{ fontSize: 15 }} />}
              onClick={() => onChange?.(opt.key)}
              sx={{
                textTransform: "none",
                fontSize: "0.75rem",
                fontWeight: 600,
                px: 1.25,
                py: 0.4,
                minHeight: 30,
                borderRadius: 1.5,
                borderColor,
                bgcolor: isSelected ? activeBg : "transparent",
                color: isSelected ? activeColor : textPrimary,
                boxShadow: "none",
                "&:hover": {
                  bgcolor: isSelected
                    ? activeBg
                    : darkMode
                    ? "rgba(255,255,255,0.08)"
                    : "rgba(15,23,42,0.05)",
                  boxShadow: "none",
                },
              }}
            >
              {opt.label}
            </Button>
          );
        })}
      </Stack>
    </Box>
  );
};

BannerDisplayPreviewBar.propTypes = {
  value: PropTypes.oneOf(["all", "desktop", "tablet", "mobile"]),
  onChange: PropTypes.func.isRequired,
  responsiveHeight: PropTypes.object,
  darkMode: PropTypes.bool,
  defaultDesktopHeight: PropTypes.number,
  sx: PropTypes.object,
};

/**
 * Renders the saved banner across Desktop, Tablet, and Mobile display sizes
 * simultaneously in Admin preview mode so height and per-device banner selections
 * can be verified side by side.
 */
const BannerAllSizesPreview = ({
  bannerData,
  responsiveHeight,
  fallbackImage = "",
  borderRadius = 0,
  darkMode = false,
  layoutStyle = "cover",
  textPosition = "left",
  showTextSection = false,
  title = "",
  subtitle = "",
  defaultDesktopHeight = 340,
  onSelectDevice,
}) => {
  const heights = normalizeResponsiveHeight(
    { ...(bannerData || {}), responsiveHeight: responsiveHeight || bannerData?.responsiveHeight },
    defaultDesktopHeight
  );
  const responsiveBanners = normalizeResponsiveBanners(bannerData);

  const surfaceBg = darkMode ? "#121212" : "#F8FAFC";
  const cardBg = darkMode ? "#1A1A1A" : "#FFFFFF";
  const frameBg = darkMode ? "#0A0A0A" : "#E2E8F0";
  const borderColor = darkMode ? "rgba(255, 255, 255, 0.14)" : "rgba(15, 23, 42, 0.12)";
  const textPrimary = darkMode ? "#FFFFFF" : "#0F172A";
  const textMuted = darkMode ? "rgba(255, 255, 255, 0.68)" : "#64748B";
  const resolvedRadius = typeof borderRadius === "number" ? `${borderRadius}px` : borderRadius || 0;

  return (
    <Box
      sx={{
        p: { xs: 1.5, md: 2 },
        bgcolor: surfaceBg,
        border: `1px solid ${borderColor}`,
        borderRadius: 2.5,
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexWrap: "wrap",
          alignItems: "center",
          justifyContent: "space-between",
          gap: 1,
          mb: 1.5,
        }}
      >
        <Typography variant="subtitle2" sx={{ fontWeight: 700, color: textPrimary }}>
          All 3 Display Sizes Preview
        </Typography>
        <Typography variant="caption" sx={{ color: textMuted }}>
          Click any display card to inspect that viewport full width
        </Typography>
      </Box>

      <Grid container spacing={2} alignItems="stretch">
        {BANNER_DEVICES.map((device) => {
          const Icon = DEVICE_ICONS[device.key] || Computer;
          const heightPx = heights[device.key];
          const imageUrl = resolveBannerImageForDevice(bannerData, device.key, fallbackImage);
          const hasCustomBanner = Boolean(responsiveBanners[device.key]?.image);
          const isSplit = layoutStyle === "split" && showTextSection;
          const isOverlay = (layoutStyle === "overlay" || layoutStyle === "cover") && showTextSection;

          return (
            <Grid item xs={12} md={device.key === "desktop" ? 5 : device.key === "tablet" ? 4 : 3} key={device.key}>
              <Box
                onClick={() => onSelectDevice?.(device.key)}
                sx={{
                  height: "100%",
                  display: "flex",
                  flexDirection: "column",
                  p: 1.25,
                  borderRadius: 2,
                  bgcolor: cardBg,
                  border: `1px solid ${borderColor}`,
                  cursor: onSelectDevice ? "pointer" : "default",
                  transition: "border-color 0.2s ease, transform 0.15s ease",
                  "&:hover": onSelectDevice
                    ? {
                        borderColor: darkMode ? "rgba(255,255,255,0.45)" : "#1976D2",
                        transform: "translateY(-1px)",
                      }
                    : undefined,
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    gap: 1,
                    mb: 1,
                  }}
                >
                  <Box sx={{ display: "flex", alignItems: "center", gap: 0.75, minWidth: 0 }}>
                    <Icon sx={{ fontSize: 16, color: textPrimary, flexShrink: 0 }} />
                    <Box sx={{ minWidth: 0 }}>
                      <Typography
                        variant="caption"
                        sx={{ fontWeight: 700, color: textPrimary, display: "block", lineHeight: 1.2 }}
                      >
                        {device.label}
                      </Typography>
                      <Typography variant="caption" sx={{ color: textMuted, fontSize: "0.68rem" }}>
                        {device.viewport}
                      </Typography>
                    </Box>
                  </Box>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    {hasCustomBanner && (
                      <Chip
                        label="Custom"
                        size="small"
                        sx={{
                          height: 20,
                          fontSize: "0.65rem",
                          bgcolor: darkMode ? "rgba(56, 189, 248, 0.18)" : "rgba(25, 118, 210, 0.1)",
                          color: darkMode ? "#7DD3FC" : "#1565C0",
                        }}
                      />
                    )}
                    <Chip
                      label={`${heightPx}px`}
                      size="small"
                      sx={{
                        height: 20,
                        fontSize: "0.68rem",
                        fontWeight: 700,
                        bgcolor: darkMode ? "rgba(255,255,255,0.12)" : "rgba(15,23,42,0.08)",
                        color: textPrimary,
                      }}
                    />
                  </Stack>
                </Box>

                <Box
                  sx={{
                    flex: 1,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    p: 1.5,
                    borderRadius: 1.5,
                    bgcolor: frameBg,
                    overflow: "hidden",
                    minHeight: 140,
                  }}
                >
                  {(() => {
                    const vWidth = device.viewportWidth || VIEWPORT_WIDTHS[device.key] || 1200;
                    const aspectRatio = Number((vWidth / heightPx).toFixed(3));
                    const maxCardWidth = device.key === "mobile" ? 220 : device.key === "tablet" ? 340 : "100%";
                    const isStacked = isSplit && (device.key === "mobile" || device.key === "tablet");

                    return (
                      <Box
                        sx={{
                          width: "100%",
                          maxWidth: maxCardWidth,
                          position: "relative",
                          overflow: "hidden",
                          borderRadius: resolvedRadius,
                          border: `1.5px solid ${borderColor}`,
                          bgcolor: darkMode ? "#111111" : "#FFFFFF",
                          boxShadow: "0 4px 14px rgba(0, 0, 0, 0.08)",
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
                          minHeight: isStacked
                            ? device.key === "mobile"
                              ? 150
                              : 180
                            : undefined,
                          aspectRatio: isStacked ? undefined : `${aspectRatio}`,
                        }}
                      >
                        {isSplit && (
                          <Box
                            sx={{
                              flex: isStacked ? "0 0 auto" : "0 0 42%",
                              p: isStacked ? (device.key === "mobile" ? 0.75 : 1) : 1.25,
                              display: "flex",
                              flexDirection: "column",
                              justifyContent: "center",
                              alignItems: isStacked ? "center" : textPosition === "right" ? "flex-end" : "flex-start",
                              textAlign: isStacked ? "center" : textPosition === "right" ? "right" : "left",
                              bgcolor: darkMode ? "#0F0F0F" : "#FFFFFF",
                            }}
                          >
                            <Box
                              sx={{
                                width: isStacked ? 18 : 24,
                                height: 1.5,
                                bgcolor: darkMode ? "#C9A84C" : "#0EA5E9",
                                borderRadius: 1,
                                mb: 0.3,
                              }}
                            />
                            {title && (
                              <Typography
                                sx={{
                                  fontSize: isStacked ? (device.key === "mobile" ? "0.6rem" : "0.72rem") : "0.78rem",
                                  fontWeight: 700,
                                  color: textPrimary,
                                  lineHeight: 1.2,
                                  fontFamily: "'Cinzel', 'Playfair Display', Georgia, serif",
                                  mb: 0.25,
                                  display: "-webkit-box",
                                  WebkitLineClamp: isStacked ? 1 : 2,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                  width: "100%",
                                }}
                              >
                                {title}
                              </Typography>
                            )}
                            {subtitle && (
                              <Typography
                                sx={{
                                  fontSize: "0.52rem",
                                  color: textMuted,
                                  display: "-webkit-box",
                                  WebkitLineClamp: 1,
                                  WebkitBoxOrient: "vertical",
                                  overflow: "hidden",
                                  width: "100%",
                                }}
                              >
                                {subtitle}
                              </Typography>
                            )}
                          </Box>
                        )}

                        <Box
                          sx={{
                            position: "relative",
                            flex: 1,
                            width: "100%",
                            height: isStacked ? "auto" : "100%",
                            minHeight: isStacked ? (device.key === "mobile" ? 80 : 105) : 0,
                            bgcolor: darkMode ? "#181818" : "#CBD5E1",
                          }}
                        >
                          {imageUrl ? (
                            <Box
                              component="img"
                              src={imageUrl}
                              alt={`${device.label} banner preview`}
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = defaultPreviewBanner;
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
                            <Box
                              sx={{
                                width: "100%",
                                height: "100%",
                                display: "flex",
                                alignItems: "center",
                                justifyContent: "center",
                              }}
                            >
                              <Typography variant="caption" sx={{ color: textMuted, fontSize: "0.65rem" }}>
                                No banner
                              </Typography>
                            </Box>
                          )}

                          {isOverlay && (title || subtitle) && (
                            <Box
                              sx={{
                                position: "absolute",
                                inset: 0,
                                display: "flex",
                                flexDirection: "column",
                                justifyContent: "center",
                                p: 1,
                                background:
                                  "linear-gradient(90deg, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.25) 65%, rgba(0,0,0,0.08) 100%)",
                              }}
                            >
                              {title && (
                                <Typography
                                  sx={{
                                    fontSize: device.key === "mobile" ? "0.65rem" : "0.82rem",
                                    fontWeight: 700,
                                    color: "#FFFFFF",
                                    lineHeight: 1.15,
                                    mb: 0.25,
                                    display: "-webkit-box",
                                    WebkitLineClamp: 2,
                                    WebkitBoxOrient: "vertical",
                                    overflow: "hidden",
                                  }}
                                >
                                  {title}
                                </Typography>
                              )}
                              {subtitle && (
                                <Typography
                                  sx={{
                                    fontSize: "0.55rem",
                                    color: "rgba(255,255,255,0.85)",
                                    display: "-webkit-box",
                                    WebkitLineClamp: 1,
                                    WebkitBoxOrient: "vertical",
                                    overflow: "hidden",
                                  }}
                                >
                                  {subtitle}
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
    </Box>
  );
};

BannerAllSizesPreview.propTypes = {
  bannerData: PropTypes.object,
  responsiveHeight: PropTypes.object,
  fallbackImage: PropTypes.string,
  borderRadius: PropTypes.oneOfType([PropTypes.number, PropTypes.string]),
  darkMode: PropTypes.bool,
  layoutStyle: PropTypes.string,
  textPosition: PropTypes.string,
  showTextSection: PropTypes.bool,
  title: PropTypes.string,
  subtitle: PropTypes.string,
  defaultDesktopHeight: PropTypes.number,
  onSelectDevice: PropTypes.func,
};

export default BannerAllSizesPreview;

