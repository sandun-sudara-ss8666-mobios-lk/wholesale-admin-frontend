/**
 * Utility functions for handling color palettes
 */

// Default color palette (Green theme)
export const DEFAULT_COLOR_PALETTE = {
  id: 2,
  name: "Green",
  primary: "#4EC25C",
  secondary: "#B7E1BC",
  accent: "#000000",
  background: "#FFFFFF",
  colors: ["#4EC25C", "#B7E1BC", "#000000", "#FFFFFF"],
};

/**
 * Get a color palette with fallback to default values
 * @param {Object} selectedColorPalette - The selected color palette
 * @returns {Object} Color palette with guaranteed values
 */
export const getColorPaletteWithDefaults = (selectedColorPalette) => {
  if (!selectedColorPalette) {
    return DEFAULT_COLOR_PALETTE;
  }

  return {
    id: selectedColorPalette.id || DEFAULT_COLOR_PALETTE.id,
    name: selectedColorPalette.name || DEFAULT_COLOR_PALETTE.name,
    primary: selectedColorPalette.primary || DEFAULT_COLOR_PALETTE.primary,
    secondary:
      selectedColorPalette.secondary || DEFAULT_COLOR_PALETTE.secondary,
    accent: selectedColorPalette.accent || DEFAULT_COLOR_PALETTE.accent,
    background:
      selectedColorPalette.background || DEFAULT_COLOR_PALETTE.background,
    colors: selectedColorPalette.colors || DEFAULT_COLOR_PALETTE.colors,
  };
};

/**
 * Create a safe theme configuration with fallback values
 * @param {Object} selectedColorPalette - The selected color palette
 * @returns {Object} Theme configuration object
 */
export const createSafeThemeConfig = (selectedColorPalette) => {
  const safeColorPalette = getColorPaletteWithDefaults(selectedColorPalette);

  return {
    palette: {
      primary: {
        light: safeColorPalette.secondary,
        main: safeColorPalette.primary,
        dark: safeColorPalette.primary,
        contrastText: "#FFFFFF",
      },
      secondary: {
        main: safeColorPalette.secondary,
      },
      accent: {
        main: safeColorPalette.accent,
      },
    },
  };
};
