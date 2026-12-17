import {Box, Card, CardContent, TextField} from "@mui/material";
import ReduxLogo from "../../../component/ReduxLogo.jsx";
import EditableText from "../../../component/EditableText.jsx";
import EditableButton from "../../../component/EditableButton.jsx";
import {templateProps} from "../ForgetPasswordOtpSection.type.js";

const ForgetPasswordOtpSectionBlack = ({
  sectionData,
  isEditMode,
  selectedColorPalette,
  otp,
  onOtpChange,
  onTextChange,
  onRestoreDefault,
}) => (
  <Card sx={{width: "100%", maxWidth: 400, borderRadius: 3, boxShadow: 3, margin: "auto", my: 2, backgroundColor: "#1e1e1e", color: "#fff"}}>
    <CardContent sx={{textAlign: "center"}}>
      <ReduxLogo alt="logo" width={60} />
      <EditableText
        field="title"
        value={sectionData?.title}
        isEditMode={isEditMode}
        tempTextContent={sectionData}
        handleTextChange={onTextChange}
        handleRestoreDefault={onRestoreDefault}
        sx={{fontWeight: "bold", mt: 2, color: "#fff"}} variant={"h6"}
      />
      <EditableText
        field="subTitle"
        value={sectionData?.subTitle}
        isEditMode={isEditMode}
        tempTextContent={sectionData}
        handleTextChange={onTextChange}
        handleRestoreDefault={onRestoreDefault}
        sx={{mt: 2, color: "#aaa"}}
      />

      <Box display="flex" justifyContent="center" gap={{xs: 0.75, sm: 1}} mt={3}>
        {otp.map((digit, index) => (
          <TextField
            key={index}
            value={digit}
            onChange={(e) => onOtpChange(e.target.value, index)}
            inputProps={{maxLength: 1, style: {textAlign: "center", color: "#fff"}}}
            sx={{
              width: {xs: 38, sm: 50},
              "& .MuiOutlinedInput-root": {
                "& fieldset": {borderColor: "#555"},
              },
            }}
          />
        ))}
      </Box>
      <EditableText
        field="resendText"
        value={isEditMode ? sectionData?.resendText : `${sectionData?.resendText} in 46s`}
        isEditMode={isEditMode}
        tempTextContent={sectionData}
        handleTextChange={onTextChange}
        handleRestoreDefault={onRestoreDefault}
        sx={{mt: 2, color: "#ccc"}}
      />
      <EditableButton
        value={sectionData?.verifyBtnText}
        isEdit={isEditMode}
        handelValueChange={(e) => onTextChange("verifyBtnText", e.target.value)}
        handleRestoreDefault={() => onRestoreDefault("verifyBtnText")}
        variant="contained"
        sx={{backgroundColor: selectedColorPalette.primary, mt: 2}}
      />
      <EditableButton
        value={sectionData?.resendBtnText}
        isEdit={isEditMode}
        handelValueChange={(e) => onTextChange("resendBtnText", e.target.value)}
        handleRestoreDefault={() => onRestoreDefault("resendBtnText")}
        variant="text"
        sx={{color: selectedColorPalette.primary, mt: 2}}
      />
      <EditableButton
        value={sectionData?.goBackText}
        isEdit={isEditMode}
        handelValueChange={(e) => onTextChange("goBackText", e.target.value)}
        handleRestoreDefault={() => onRestoreDefault("goBackText")}
        variant="text"
        sx={{color: "#ccc", fontWeight: 700, mt: 2}}
      />
    </CardContent>
  </Card>
);

ForgetPasswordOtpSectionBlack.propTypes = templateProps;

export default ForgetPasswordOtpSectionBlack;
