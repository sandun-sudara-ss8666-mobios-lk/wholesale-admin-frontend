import {lazy, Suspense} from "react";
import {Box} from "@mui/material";
import {useParams} from "react-router-dom";
import getTemplateName from "../../../../utils/getTemplateName.js";
import {indexProps} from "./ForgetPasswordNewPasswordSection.type.js";

const components = {
  default: lazy(() => import("./template/ForgetPasswordNewPasswordSection.default.jsx")),
  black: lazy(() => import("./template/ForgetPasswordNewPasswordSection.black.jsx")),
};

const ForgetPasswordNewPasswordSection = ({
  sectionData,
  isEditMode,
  selectedColorPalette,
  showPassword,
  showConfirmPassword,
  onTogglePassword,
  onToggleConfirmPassword,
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
        showPassword={showPassword}
        showConfirmPassword={showConfirmPassword}
        onTogglePassword={onTogglePassword}
        onToggleConfirmPassword={onToggleConfirmPassword}
        onTextChange={onTextChange}
        onRestoreDefault={onRestoreDefault}
      />
    </Suspense>
  );
};

ForgetPasswordNewPasswordSection.propTypes = indexProps;

export default ForgetPasswordNewPasswordSection;
