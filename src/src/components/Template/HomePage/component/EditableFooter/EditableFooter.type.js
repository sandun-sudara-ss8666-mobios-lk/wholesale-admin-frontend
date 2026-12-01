import PropTypes from "prop-types";

export const templateProps = {
  local: PropTypes.object,
};

export const indexProps = {
  isEditMode: PropTypes.bool,
  footerData: PropTypes.object,
  setFooterData: PropTypes.func,
  templateName: PropTypes.string,
  selectedColorPalette: PropTypes.object,
};
