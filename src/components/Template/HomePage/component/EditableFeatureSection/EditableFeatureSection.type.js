import PropTypes from "prop-types";
import {LocalShipping, Security, Support, Payment, Star} from "@mui/icons-material";

export const iconMap = { LocalShipping, Security, Support, Payment, Star };

export const templateProps = {
  features: PropTypes.array,
};

export const indexProps = {
  isEditMode: PropTypes.bool,
  features: PropTypes.oneOfType([PropTypes.array, PropTypes.object]),
  setFeatures: PropTypes.func,
  featuresData: PropTypes.oneOfType([PropTypes.array, PropTypes.object]),
  setFeaturesData: PropTypes.func,
  templateName: PropTypes.string,
  selectedColorPalette: PropTypes.object,
};
