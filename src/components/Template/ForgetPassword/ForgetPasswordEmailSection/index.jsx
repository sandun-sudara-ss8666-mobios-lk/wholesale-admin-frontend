import {lazy, Suspense} from "react";
import {Box} from "@mui/material";
import {useParams} from "react-router-dom";
import getTemplateName from "../../../../utils/getTemplateName.js";
import {indexProps} from "./ForgetPasswordEmailSection.type.js";

const components = {
  default: lazy(() => import("./template/ForgetPasswordEmailSection.default.jsx")),
  black: lazy(() => import("./template/ForgetPasswordEmailSection.black.jsx")),
};

const ForgetPasswordEmailSection = ({
  sectionData,
  isEditMode,
  selectedColorPalette,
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
        onTextChange={onTextChange}
        onRestoreDefault={onRestoreDefault}
      />
    </Suspense>
  );
};

ForgetPasswordEmailSection.propTypes = indexProps;

export default ForgetPasswordEmailSection;
