import PropTypes from "prop-types";

export const templateProps = {
  selectedColorPalette: PropTypes.object,
  isEditMode: PropTypes.bool.isRequired,
  headerData: PropTypes.object,
  setHeaderData: PropTypes.func.isRequired,
  bannerData: PropTypes.object,
  setBannerData: PropTypes.func.isRequired,
  featuresData: PropTypes.oneOfType([PropTypes.array, PropTypes.object]),
  setFeaturesData: PropTypes.func.isRequired,
  footerData: PropTypes.object,
  setFooterData: PropTypes.func.isRequired,
  sections: PropTypes.array,
  setSections: PropTypes.func.isRequired,
  setIsChanged: PropTypes.func.isRequired,
  headerRef: PropTypes.object.isRequired,
  bannerRef: PropTypes.object.isRequired,
  featuresRef: PropTypes.object.isRequired,
  footerRef: PropTypes.object.isRequired,
  onRequestCreatePage: PropTypes.func.isRequired,
};

export const indexProps = {
  selectedColorPalette: PropTypes.object,
  isEditMode: PropTypes.bool,
  setIsEditMode: PropTypes.func,
};
