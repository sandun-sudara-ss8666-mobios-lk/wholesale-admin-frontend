export const BANNER_DEVICES = [
  { key: "desktop", label: "Desktop", viewportLabel: "1200px+", viewportWidth: 1200 },
  { key: "tablet", label: "Tablet", viewportLabel: "768px", viewportWidth: 768 },
  { key: "mobile", label: "Mobile", viewportLabel: "375px", viewportWidth: 375 },
];

export const MIN_BANNER_HEIGHT = 120;
export const MAX_BANNER_HEIGHT = 1000;

export const getTemplateDefaultBannerHeight = (templateName) => {
  if (templateName === "black") return 480;
  if (templateName === "minimalist") return 680;
  return 340;
};

export const clampBannerHeight = (value, fallback = 340) => {
  const num = Number(value);
  if (!Number.isFinite(num) || num <= 0) return fallback;
  return Math.max(MIN_BANNER_HEIGHT, Math.min(MAX_BANNER_HEIGHT, Math.round(num)));
};

export const getDefaultResponsiveHeights = (desktopFallback = 340) => {
  const desktop = clampBannerHeight(desktopFallback, 340);
  const tablet = Math.max(180, Math.round(desktop * 0.78));
  const mobile = Math.max(150, Math.round(desktop * 0.58));
  return { desktop, tablet, mobile };
};

export const normalizeResponsiveHeight = (source = {}, desktopFallback = 340) => {
  const legacyDesktop = clampBannerHeight(source?.height, desktopFallback);
  const defaults = getDefaultResponsiveHeights(legacyDesktop);
  const raw = source?.responsiveHeight || {};

  return {
    desktop: clampBannerHeight(raw.desktop, defaults.desktop),
    tablet: clampBannerHeight(raw.tablet, defaults.tablet),
    mobile: clampBannerHeight(raw.mobile, defaults.mobile),
  };
};

export const extractBannerUrl = (entry) => {
  if (!entry) return "";
  if (typeof entry === "string") return entry.trim();
  const raw = entry.image ?? entry.url ?? entry.src ?? entry.banner_image ?? "";
  return typeof raw === "string" ? raw.trim() : "";
};

export const normalizeDeviceBannerEntry = (entry) => {
  const image = extractBannerUrl(entry);
  if (!image) return null;
  if (typeof entry === "object" && entry !== null) {
    return {
      ...(entry.id != null ? { id: entry.id } : {}),
      image,
      ...(entry.title ? { title: entry.title } : {}),
      ...(entry.subtitle ? { subtitle: entry.subtitle } : {}),
    };
  }
  return { image };
};

export const normalizeResponsiveBanners = (source = {}) => {
  const raw = source?.responsiveBanners || {};
  return {
    desktop: normalizeDeviceBannerEntry(raw.desktop),
    tablet: normalizeDeviceBannerEntry(raw.tablet),
    mobile: normalizeDeviceBannerEntry(raw.mobile),
  };
};

export const resolveBannerImageForDevice = (bannerData, device, fallbackImage = "") => {
  const responsive = normalizeResponsiveBanners(bannerData);
  const deviceUrl = extractBannerUrl(responsive?.[device]);
  if (deviceUrl) return deviceUrl;

  return (
    extractBannerUrl(bannerData?.bannerImage) ||
    extractBannerUrl(bannerData?.image) ||
    extractBannerUrl(bannerData?.banners?.[0]) ||
    extractBannerUrl(responsive?.desktop) ||
    fallbackImage ||
    ""
  );
};

