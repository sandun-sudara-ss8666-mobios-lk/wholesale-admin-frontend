import PropTypes from "prop-types";

export const templateProps = {
  sections: PropTypes.array,
  isEditMode: PropTypes.bool,
  setSections: PropTypes.func,
  setIsChanged: PropTypes.func,
};

export const indexProps = {
  isEditMode: PropTypes.bool,
  sections: PropTypes.array,
  setSections: PropTypes.func,
  setIsChanged: PropTypes.func,
};
