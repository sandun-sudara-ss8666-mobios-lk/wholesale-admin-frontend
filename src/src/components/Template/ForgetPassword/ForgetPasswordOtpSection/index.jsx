import {lazy, Suspense} from "react";
import {Box} from "@mui/material";
import {useParams} from "react-router-dom";
import getTemplateName from "../../../../utils/getTemplateName.js";
import {indexProps} from "./ForgetPasswordOtpSection.type.js";

const components = {
  default: lazy(() => import("./template/ForgetPasswordOtpSection.default.jsx")),
  black: lazy(() => import("./template/ForgetPasswordOtpSection.black.jsx")),
};

const ForgetPasswordOtpSection = ({
  sectionData,
  isEditMode,
  selectedColorPalette,
  otp,
  onOtpChange,
  onTextChange,
  onRestoreDefault,
}) => {
  const {templateId} = useParams();
  const templateName = getTemplateName(templateId);
  const SelectedComponent = components[templateName] || components.default;

  return (
    <Suspense fallback={<Box sx={{minHeight: 100}} />}>
      <SelectedComponent
        sectionData={sectionData}
        isEditMode={isEditMode}
        selectedColorPalette={selectedColorPalette}
        otp={otp}
        onOtpChange={onOtpChange}
        onTextChange={onTextChange}
        onRestoreDefault={onRestoreDefault}
      />
    </Suspense>
  );
};

ForgetPasswordOtpSection.propTypes = indexProps;

export default ForgetPasswordOtpSection;
