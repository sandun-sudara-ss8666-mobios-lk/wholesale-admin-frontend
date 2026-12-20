import PropTypes from "prop-types";
import { Box, Tooltip, keyframes } from "@mui/material";
import { DEFAULT_FLOATING_ICON_SVG } from "./promotionPopupDefaults.js";

// Floating / pulsing animation
const pulseGlow = keyframes`
  0% {
    box-shadow: 0 0 0 0 rgba(233, 30, 99, 0.6);
    transform: scale(1);
  }
  50% {
    box-shadow: 0 0 20px 8px rgba(233, 30, 99, 0.25);
    transform: scale(1.05);
  }
  100% {
    box-shadow: 0 0 0 0 rgba(233, 30, 99, 0);
    transform: scale(1);
  }
`;

const gentleBounce = keyframes`
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-6px);
  }
`;

export const PromotionFloatingTrigger = ({
    config,
    onClick,
    selectedColorPalette,
    isPreview = false,
    bottomOffset = 0,
}) => {
    const iconSrc =
        config?.floatingIcon?.preview ||
        config?.floatingIcon?.url ||
        DEFAULT_FLOATING_ICON_SVG;

    const position = config?.floatingIcon?.position || "bottom-right";
    const primaryColor = selectedColorPalette?.primary || "#E91E63";

    const positionStyles = isPreview
        ? {
              position: "absolute",
              bottom: 20 + bottomOffset,
              ...(position === "bottom-left" ? { left: 20 } : { right: 20 }),
              zIndex: 10,
          }
        : {
              position: "fixed",
              bottom: { xs: 20, md: 32 },
              ...(position === "bottom-left"
                  ? { left: { xs: 20, md: 32 } }
                  : { right: { xs: 20, md: 32 } }),
              zIndex: 9999,
          };

    return (
        <Tooltip title="Exclusive Promotion & Offers! Click to open" arrow placement="top">
            <Box
                onClick={onClick}
                sx={{
                    ...positionStyles,
                    width: { xs: 58, md: 68 },
                    height: { xs: 58, md: 68 },
                    borderRadius: "50%",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    transition: "all 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275)",
                    animation: `${pulseGlow} 2.8s infinite ease-in-out, ${gentleBounce} 3.2s infinite ease-in-out`,
                    backgroundColor: "transparent",
                    "&:hover": {
                        transform: "scale(1.12) rotate(4deg)",
                        boxShadow: `0 8px 25px ${primaryColor}66`,
                    },
                    "&:active": {
                        transform: "scale(0.95)",
                    },
                }}
            >
                <Box
                    component="img"
                    src={iconSrc}
                    alt="Promo Discount Trigger"
                    sx={{
                        width: "100%",
                        height: "100%",
                        borderRadius: "50%",
                        objectFit: "contain",
                        userSelect: "none",
                        pointerEvents: "none",
                    }}
                />
            </Box>
        </Tooltip>
    );
};

PromotionFloatingTrigger.propTypes = {
    config: PropTypes.object,
    onClick: PropTypes.func,
    selectedColorPalette: PropTypes.object,
    isPreview: PropTypes.bool,
    bottomOffset: PropTypes.number,
};

export default PromotionFloatingTrigger;
