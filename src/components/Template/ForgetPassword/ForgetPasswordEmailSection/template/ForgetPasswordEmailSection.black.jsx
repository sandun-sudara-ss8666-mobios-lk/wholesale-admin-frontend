import {Box, Card, CardContent, IconButton, TextField} from "@mui/material";
import {Restore} from "@mui/icons-material";
import {useTheme} from "@mui/material/styles";
import ReduxLogo from "../../../component/ReduxLogo.jsx";
import EditableText from "../../../component/EditableText.jsx";
import EditableButton from "../../../component/EditableButton.jsx";
import {templateProps} from "../ForgetPasswordEmailSection.type.js";

const ForgetPasswordEmailSectionBlack = ({
  sectionData,
  isEditMode,
  selectedColorPalette,
  onTextChange,
  onRestoreDefault,
}) => {
  const theme = useTheme();

  return (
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
        <TextField
          fullWidth
          margin="normal"
          placeholder={sectionData?.emailTexFiledPlaceholder}
          variant="outlined"
          sx={{
            "& .MuiOutlinedInput-root": {
              "& input": {color: "#fff"},
              "& fieldset": {borderColor: "#555"},
            },
          }}
        />
        {isEditMode && (
          <Box sx={{display: "flex", flexDirection: "row"}}>
            <TextField
              value={sectionData?.emailTexFiledPlaceholder}
              onChange={(e) => onTextChange("emailTexFiledPlaceholder", e.target.value)}
              fullWidth
              variant="standard"
              placeholder="Edit Placeholder"
              sx={{
                mt: 1, mb: 1,
                "& .MuiInputBase-input": {
                  fontSize: "0.75rem",
                  color: "#ccc",
                  WebkitTextFillColor: "#ccc",
                },
              }}
            />
            <IconButton sx={{ml: 1.5}} onClick={() => onRestoreDefault("emailTexFiledPlaceholder")}>
              <Restore />
            </IconButton>
          </Box>
        )}
        <EditableButton
          value={sectionData?.btnText}
          variant="contained"
          handleRestoreDefault={() => onRestoreDefault("btnText")}
          selectedColorPalette={selectedColorPalette}
          isEdit={isEditMode}
          handelValueChange={(e) => onTextChange("btnText", e.target.value)}
          sx={{color: "white", backgroundColor: selectedColorPalette?.primary, fontWeight: 700, mt: 2}}
        />
        <EditableButton
          value={sectionData?.goBackText}
          variant="text"
          handleRestoreDefault={() => onRestoreDefault("goBackText")}
          selectedColorPalette={selectedColorPalette}
          isEdit={isEditMode}
          handelValueChange={(e) => onTextChange("goBackText", e.target.value)}
          sx={{color: "#ccc", fontWeight: 700, mt: 2}}
        />
      </CardContent>
    </Card>
  );
};

ForgetPasswordEmailSectionBlack.propTypes = templateProps;

export default ForgetPasswordEmailSectionBlack;
