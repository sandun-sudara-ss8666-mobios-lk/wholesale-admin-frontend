import {Box, Card, CardContent, IconButton, InputAdornment, TextField} from "@mui/material";
import {Visibility, VisibilityOff} from "@mui/icons-material";
import ReduxLogo from "../../../component/ReduxLogo.jsx";
import EditableText from "../../../component/EditableText.jsx";
import EditableButton from "../../../component/EditableButton.jsx";
import EditablePlaceHolder from "../../../component/EditablePlaceHolder.jsx";
import {templateProps} from "../ForgetPasswordNewPasswordSection.type.js";

const ForgetPasswordNewPasswordSectionDefault = ({
  sectionData,
  isEditMode,
  selectedColorPalette,
  showPassword,
  showConfirmPassword,
  onTogglePassword,
  onToggleConfirmPassword,
  onTextChange,
  onRestoreDefault,
}) => (
  <Card sx={{width: "100%", maxWidth: 400, borderRadius: 3, boxShadow: 3, margin: "auto", my: 2}}>
    <CardContent sx={{textAlign: "center"}}>
      <ReduxLogo alt="logo" width={60} />

      <EditableText
        field="title"
        value={sectionData?.title}
        isEditMode={isEditMode}
        tempTextContent={sectionData}
        handleTextChange={onTextChange}
        handleRestoreDefault={onRestoreDefault}
        sx={{fontWeight: "bold", mt: 2}} variant={"h6"}
      />
      <EditableText
        field="subTitle"
        value={sectionData?.subTitle}
        isEditMode={isEditMode}
        tempTextContent={sectionData}
        handleTextChange={onTextChange}
        handleRestoreDefault={onRestoreDefault}
        sx={{mt: 2, color: "text.secondary"}}
      />

      <TextField
        fullWidth
        margin="normal"
        placeholder={sectionData?.newPasswordPlaceholder}
        type={showPassword ? "text" : "password"}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={onTogglePassword}>
                {showPassword ? <Visibility /> : <VisibilityOff />}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
      <EditablePlaceHolder
        value={sectionData?.newPasswordPlaceholder}
        handleRestoreDefault={() => onRestoreDefault("newPasswordPlaceholder")}
        handelChangeText={onTextChange}
        isEditMode={isEditMode}
        filed="newPasswordPlaceholder"
      />
      <TextField
        fullWidth
        margin="normal"
        placeholder={sectionData?.confirmPasswordPlaceholder}
        type={showConfirmPassword ? "text" : "password"}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton onClick={onToggleConfirmPassword}>
                {showConfirmPassword ? <Visibility /> : <VisibilityOff />}
              </IconButton>
            </InputAdornment>
          ),
        }}
      />
      <EditablePlaceHolder
        value={sectionData?.confirmPasswordPlaceholder}
        handleRestoreDefault={() => onRestoreDefault("confirmPasswordPlaceholder")}
        handelChangeText={onTextChange}
        isEditMode={isEditMode}
        filed="confirmPasswordPlaceholder"
      />
      <EditableButton
        value={sectionData?.saveBtnText}
        variant="contained"
        handleRestoreDefault={() => onRestoreDefault("saveBtnText")}
        handelValueChange={(e) => onTextChange("saveBtnText", e.target.value)}
        isEdit={isEditMode}
        selectedColorPalette={selectedColorPalette}
        sx={{backgroundColor: selectedColorPalette.primary, mt: 2}}
      />
    </CardContent>
  </Card>
);

ForgetPasswordNewPasswordSectionDefault.propTypes = templateProps;

export default ForgetPasswordNewPasswordSectionDefault;
