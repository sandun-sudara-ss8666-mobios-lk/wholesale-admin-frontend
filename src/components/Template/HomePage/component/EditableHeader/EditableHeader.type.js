import PropTypes from "prop-types";

export const templateProps = {
  tempData: PropTypes.object,
  selectedColorPalette: PropTypes.object,
};

export const indexProps = {
  isEditMode: PropTypes.bool,
  onToggleEditMode: PropTypes.func,
  headerData: PropTypes.object,
  setHeaderData: PropTypes.func,
  onRequestCreatePage: PropTypes.func,
  selectedColorPalette: PropTypes.object,
  templateName: PropTypes.string,
};
