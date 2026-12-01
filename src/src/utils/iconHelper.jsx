// utils/iconHelper.js
import React from "react";
import { Icon } from "@iconify/react";

/**
 * Creates an Iconify icon component with customizable color and size
 * @param {string} iconName - The Iconify icon name (e.g., "mdi:cart")
 * @param {object} options - Configuration options
 * @param {string} options.color - Icon color (optional, defaults to current color)
 * @param {number|string} options.fontSize - Icon size (optional, defaults to 24)
 * @param {object} options.style - Additional styles (optional)
 * @param {object} options.props - Additional props for the Icon component (optional)
 * @returns {Function} React component function
 */
export const createIcon = (iconName, options = {}) => {
  const { color, fontSize = 24, style = {}, ...otherProps } = options;

  return () => (
    <Icon
      icon={iconName}
      width={fontSize}
      height={fontSize}
      color={color}
      style={{
        fontSize: typeof fontSize === "number" ? `${fontSize}px` : fontSize,
        ...style,
      }}
      {...otherProps}
    />
  );
};

/**
 * Creates an Iconify icon component with custom size
 * @param {string} iconName - The Iconify icon name
 * @param {number} size - Icon size in pixels
 * @param {object} options - Additional props
 * @returns {Function} React component function
 */
export const createIconWithSize = (iconName, size = 24, options = {}) => {
  return () => <Icon icon={iconName} width={size} height={size} {...options} />;
};

/**
 * Creates an Iconify icon component with custom color
 * @param {string} iconName - The Iconify icon name
 * @param {string} color - Icon color
 * @param {object} options - Additional props
 * @returns {Function} React component function
 */
export const createIconWithColor = (iconName, color, options = {}) => {
  return () => <Icon icon={iconName} color={color} {...options} />;
};

/**
 * Quick icon creation with just color and fontSize parameters
 * @param {string} iconName - The Iconify icon name
 * @param {string} color - Icon color (optional)
 * @param {number|string} fontSize - Icon size (optional, defaults to 24)
 * @returns {Function} React component function
 */
export const quickIcon = (iconName, color, fontSize = 24) => {
  return createIcon(iconName, { color, fontSize });
};

/**
 * Predefined common icons with default styling that can be overridden
 * Usage: commonIcons.cart() or commonIcons.cart({ color: 'red', fontSize: 32 })
 */
export const commonIcons = {
  // Business & Commerce
  cart: (options = {}) => createIcon("mdi:cart", options)(),
  package: (options = {}) => createIcon("mdi:package-variant", options)(),
  users: (options = {}) => createIcon("mdi:account-group", options)(),
  store: (options = {}) => createIcon("mdi:store", options)(),

  // Status Icons
  clock: (options = {}) => createIcon("mdi:clock-outline", options)(),
  checkCircle: (options = {}) => createIcon("mdi:check-circle", options)(),
  xCircle: (options = {}) => createIcon("mdi:close-circle", options)(),
  alertCircle: (options = {}) => createIcon("mdi:alert-circle", options)(),

  // Delivery & Shipping
  truck: (options = {}) => createIcon("mdi:truck", options)(),
  packageCheck: (options = {}) => createIcon("mdi:package-check", options)(),
  packageOpen: (options = {}) =>
    createIcon("mdi:package-variant-open", options)(),
  packageRemove: (options = {}) => createIcon("mdi:package-remove", options)(),

  // Charts & Analytics
  chart: (options = {}) => createIcon("mdi:chart-line", options)(),
  chartBar: (options = {}) => createIcon("mdi:chart-bar", options)(),
  analytics: (options = {}) => createIcon("mdi:google-analytics", options)(),

  // Navigation & UI
  home: (options = {}) => createIcon("mdi:home", options)(),
  settings: (options = {}) => createIcon("mdi:cog", options)(),
  menu: (options = {}) => createIcon("mdi:menu", options)(),
  search: (options = {}) => createIcon("mdi:magnify", options)(),

  // Actions
  edit: (options = {}) => createIcon("mdi:pencil", options)(),
  delete: (options = {}) => createIcon("mdi:delete", options)(),
  add: (options = {}) => createIcon("mdi:plus", options)(),
  save: (options = {}) => createIcon("mdi:content-save", options)(),
};

/**
 * Get an icon by name with fallback
 * @param {string} iconName - Icon name from commonIcons
 * @param {Function} fallback - Fallback icon component
 * @returns {Function} React component function
 */
export const getIcon = (iconName, fallback = null) => {
  return (
    commonIcons[iconName] || fallback || (() => <Icon icon="mdi:help-circle" />)
  );
};

//how use this iconHelper

// import { createIcon, quickIcon, commonIcons } from "../../../utils/iconHelper";

// // Method 1: Using createIcon with options object
// <StatCard
//   icon={createIcon("mdi:cart", {
//     color: "red",
//     fontSize: 32
//   })}
// />

// // Method 2: Using quickIcon (simpler syntax)

//  <StatCard
//   icon={quickIcon("mdi:cart", "blue", 28)}
// />

// // Method 3: Using default values (fontSize: 24, color: inherit)
// <StatCard
//   icon={createIcon("mdi:cart")}
// />

// // Method 4: Only setting color (fontSize defaults to 24)
// <StatCard
//   icon={createIcon("mdi:cart", { color: "green" })}
// />

// // Method 5: Only setting fontSize (color defaults to inherit)
// <StatCard
//   icon={createIcon("mdi:cart", { fontSize: 30 })}
// />

// // Method 6: Using commonIcons with custom styling
// <StatCard
//   icon={() => commonIcons.cart({ color: "purple", fontSize: 26 })}
// />

// // Method 7: Using commonIcons with defaults
// <StatCard
//   icon={() => commonIcons.cart()}
// />
