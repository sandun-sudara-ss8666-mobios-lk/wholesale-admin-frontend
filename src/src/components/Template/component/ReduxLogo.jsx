import PropTypes from "prop-types";
import {useSelector} from "react-redux";
import {getLogoImageSrc} from "../../../utils/logoSettings.js";

const ReduxLogo = ({fallback = "/Logo2.png", alt = "logo", ...props}) => {
  const logoSettings = useSelector((state) => state.basic.logoSettings);
  const logoSrc = getLogoImageSrc(logoSettings, fallback);

  return <img src={logoSrc} alt={alt} {...props} />;
};

ReduxLogo.propTypes = {
  fallback: PropTypes.string,
  alt: PropTypes.string,
};

export default ReduxLogo;
