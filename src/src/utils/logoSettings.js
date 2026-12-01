import ImageService from "../service/ImageService.js";

export const DEFAULT_SHOP_NAME = "BizzBuddy";

export const normalizeLogoSettings = (logoSettings = {}) => {
  const rawLogo = logoSettings?.logo;
  const logo =
    rawLogo && typeof rawLogo === "object"
      ? {
        file: rawLogo.file || null,
        url: rawLogo.url || rawLogo.name || null,
      }
      : {
        file: null,
        url: rawLogo || null,
      };

  const logoRadius =
    logoSettings?.logoRadius !== undefined
      ? Number(logoSettings.logoRadius)
      : logoSettings?.radius !== undefined
        ? Number(logoSettings.radius)
        : 8;

  return {
    ...logoSettings,
    shopName: logoSettings?.shopName || DEFAULT_SHOP_NAME,
    logo,
    logoRadius,
    radius: logoRadius,
  };
};

export const isDirectLogoSrc = (src) =>
  typeof src === "string" &&
  (/^(data|blob|https?):/.test(src) || src.startsWith("/"));

export const getLogoRadius = (logoSettings, fallback = 8) => {
  if (!logoSettings || typeof logoSettings !== "object") {
    return fallback;
  }
  const rawRadius =
    logoSettings?.logoRadius !== undefined
      ? logoSettings.logoRadius
      : logoSettings?.radius !== undefined
        ? logoSettings.radius
        : undefined;

  if (rawRadius !== undefined && rawRadius !== null && rawRadius !== "") {
    const num = Number(rawRadius);
    return !Number.isNaN(num) ? num : fallback;
  }

  return fallback;
};

export const getLogoRadiusStyle = (logoSettings, fallback = "8px") => {
  const numFallback = typeof fallback === "number" ? fallback : 8;
  const radius = getLogoRadius(logoSettings, numFallback);
  return `${radius}px`;
};

export const getLogoImageName = (logoSettings) =>
  normalizeLogoSettings(logoSettings).logo.url || null;

export const getLogoImageSrc = (logoSettings, fallback = null) => {
  const logoName = getLogoImageName(logoSettings);

  if (!logoName) {
    return fallback;
  }

  if (isDirectLogoSrc(logoName)) {
    return logoName;
  }

  return ImageService.getImage({ name: logoName, type: "logo" });
};

export const buildCentralLogoImage = (logoSettings, fallback = null) => {
  const name = getLogoImageName(logoSettings);
  const radius = getLogoRadius(logoSettings);

  return {
    name,
    file: null,
    preview: getLogoImageSrc(logoSettings, fallback),
    radius,
    logoRadius: radius,
  };
};
