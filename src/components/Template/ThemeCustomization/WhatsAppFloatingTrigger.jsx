/* eslint-disable react-refresh/only-export-components */
import { useMemo } from "react";
import PropTypes from "prop-types";
import { Box, Tooltip, keyframes } from "@mui/material";

// Filled green speech bubble and white handset matching the reference image.
export const WHATSAPP_GREEN = "#2CB742";
export const WHATSAPP_DARK_GREEN = "#128C7E";

export const WHATSAPP_SVG_ICON = `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(`
  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
    <path
      fill="${WHATSAPP_GREEN}"
      d="M32.5 1C15.65 1 2 14.65 2 31.5c0 5.64 1.53 10.93 4.2 15.47L1 63l16.78-4.42A30.35 30.35 0 0 0 32.5 62C49.35 62 63 48.35 63 31.5S49.35 1 32.5 1Z"
    />
    <path
      fill="#FFFFFF"
      d="M21.6 11.2c-1.1-.4-2.3-.1-3.1.8l-3.3 3.8c-2.1 2.4-2.6 5.8-1.4 9.1 3.2 9.1 12.1 18.3 21.2 23 3.4 1.8 6.6 2.8 9.5 1.8 1.9-.7 4.3-3.2 6.2-5.8 1.1-1.5.8-3.1-.5-4.2l-5.7-4.8c-1.3-1.1-2.9-.9-4 .4l-3 3.4c-.6.7-1.4.9-2.3.4-4.1-2.2-8.6-6.5-11.4-10.8-.5-.8-.4-1.7.3-2.3l3.4-3.1c1.2-1.1 1.4-2.6.4-3.9l-4.4-5.8c-.5-.7-1.2-1.4-1.9-1.6Z"
    />
  </svg>
`)}`;

// Keep the existing export available to other components.
export const WHATSAPP_ICON_SRC = WHATSAPP_SVG_ICON;

const pulseWhatsApp = keyframes`
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-4px);
  }
`;

/**
 * Builds standard WhatsApp click-to-chat URL with pre-filled message
 */
export const buildWhatsAppUrl = (phoneNumber, product = null) => {
  if (!phoneNumber) return "";
  const cleaned = String(phoneNumber).replace(/[^0-9]/g, "");
  if (!cleaned) return "";

  let message = "Hello! I am contacting you from your online store.";
  if (product && product.name) {
    const priceText = product.price ? ` (Price: ${product.price})` : "";
    const linkText = product.url ? ` Link: ${product.url}` : "";
    message = `Hi! I'm interested in "${product.name}"${priceText}. Could you please share more details?${linkText}`;
  }

  return `https://wa.me/${cleaned}?text=${encodeURIComponent(message)}`;
};

/**
 * WhatsAppFloatingTrigger / FloatingWhatsAppIcon Component
 *
 * Displays the floating WhatsApp chat button matching the storefront design.
 */
export const WhatsAppFloatingTrigger = ({
  phoneNumber = "",
  position = "bottom-left",
  product = null,
  isPreview = false,
  size = null,
  bottomOffset = 0,
  onClick,
  overrideSettings = null,
}) => {
  const activePosition =
    overrideSettings?.position || position || "bottom-left";
  const activePhoneNumber =
    overrideSettings?.phone_number || phoneNumber || "";

  const cleanedPhone = useMemo(() => {
    return String(activePhoneNumber || "").replace(/[^0-9]/g, "");
  }, [activePhoneNumber]);

  const isBottomLeft = activePosition === "bottom-left";
  const defaultSize = isPreview ? 46 : { xs: 54, md: 60 };
  const iconSize = size || defaultSize;

  const positionStyles = isPreview
    ? {
        position: "absolute",
        bottom: 16 + bottomOffset,
        ...(isBottomLeft ? { left: 16 } : { right: 16 }),
        zIndex: 10,
      }
    : {
        position: "fixed",
        bottom: { xs: 20, md: 24 },
        ...(isBottomLeft
          ? { left: { xs: 20, md: 24 } }
          : { right: { xs: 20, md: 24 } }),
        zIndex: 1350,
      };

  const tooltipTitle = product?.name
    ? `Ask about "${product.name}" on WhatsApp`
    : cleanedPhone
    ? `Chat with us on WhatsApp (${cleanedPhone})`
    : "Chat with us on WhatsApp";

  const handleClick = (e) => {
    if (onClick) {
      onClick(e);
      return;
    }
    if (isPreview) {
      e?.preventDefault?.();
      return;
    }

    if (cleanedPhone) {
      e?.preventDefault?.();
      e?.stopPropagation?.();
      const url = buildWhatsAppUrl(cleanedPhone, product);
      if (url && typeof window !== "undefined") {
        window.open(url, "_blank", "noopener,noreferrer");
      }
    }
  };

  return (
    <Box sx={positionStyles}>
      <Tooltip
        title={tooltipTitle}
        arrow
        placement={isBottomLeft ? "right" : "left"}
      >
        <Box
          component="button"
          type="button"
          onClick={handleClick}
          aria-label="Chat with us on WhatsApp"
          sx={{
            width: iconSize,
            height: iconSize,
            appearance: "none",
            backgroundColor: "transparent",
            border: "none",
            borderRadius: "50%",
            boxShadow: "none",
            lineHeight: 0,
            cursor: isPreview ? "default" : "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            animation: `${pulseWhatsApp} 3s infinite ease-in-out`,
            transition: "transform 0.2s ease, filter 0.2s ease",
            userSelect: "none",
            p: 0,
            "&:hover": {
              animation: "none",
              transform: isPreview ? "scale(1.05)" : "scale(1.08)",
              filter: "drop-shadow(0 4px 6px rgba(0, 0, 0, 0.18))",
            },
            "&:active": {
              animation: "none",
              transform: "scale(0.96)",
            },
            "&:focus-visible": {
              animation: "none",
              outline: `2px solid ${WHATSAPP_DARK_GREEN}`,
              outlineOffset: "4px",
            },
            "@media (prefers-reduced-motion: reduce)": {
              animation: "none",
              transition: "none",
              "&:hover, &:active": { transform: "none" },
            },
          }}
        >
          <Box
            component="img"
            src={WHATSAPP_ICON_SRC}
            alt="WhatsApp Floating Chat"
            aria-hidden="true"
            draggable={false}
            sx={{
              width: "100%",
              height: "100%",
              objectFit: "contain",
              display: "block",
              pointerEvents: "none",
              userSelect: "none",
            }}
          />
        </Box>
      </Tooltip>
    </Box>
  );
};

WhatsAppFloatingTrigger.propTypes = {
  phoneNumber: PropTypes.string,
  position: PropTypes.oneOf(["bottom-left", "bottom-right"]),
  product: PropTypes.shape({
    name: PropTypes.string,
    price: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    url: PropTypes.string,
  }),
  isPreview: PropTypes.bool,
  size: PropTypes.oneOfType([
    PropTypes.number,
    PropTypes.object,
    PropTypes.string,
  ]),
  bottomOffset: PropTypes.number,
  onClick: PropTypes.func,
  overrideSettings: PropTypes.shape({
    position: PropTypes.oneOf(["bottom-left", "bottom-right"]),
    is_active: PropTypes.oneOfType([
      PropTypes.bool,
      PropTypes.string,
      PropTypes.number,
    ]),
    phone_number: PropTypes.string,
    display_on_products: PropTypes.bool,
  }),
};

export const FloatingWhatsAppIcon = WhatsAppFloatingTrigger;

export default WhatsAppFloatingTrigger;
