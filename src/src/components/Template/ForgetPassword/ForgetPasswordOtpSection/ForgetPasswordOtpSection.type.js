import PropTypes from "prop-types";

export const templateProps = {
  sectionData: PropTypes.object,
  isEditMode: PropTypes.bool,
  selectedColorPalette: PropTypes.object,
  otp: PropTypes.array,
  onOtpChange: PropTypes.func,
  onTextChange: PropTypes.func,
  onRestoreDefault: PropTypes.func,
};

export const indexProps = {
  sectionData: PropTypes.object,
  isEditMode: PropTypes.bool,
  selectedColorPalette: PropTypes.object,
  otp: PropTypes.array,
  onOtpChange: PropTypes.func,
  onTextChange: PropTypes.func,
  onRestoreDefault: PropTypes.func,
};
