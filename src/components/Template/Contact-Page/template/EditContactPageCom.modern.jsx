import {
  Box,
  Chip,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { EmailOutlined, LocationOnOutlined, PhoneOutlined, Send } from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import EditableText from "../../component/EditableText.jsx";
import EditableTextField from "../../component/EditableTextField.jsx";
import EditableButton from "../../component/EditableButton.jsx";
import ContactSection from "../component/ContactSection.jsx";
import EditableImage from "../component/EditableImage.jsx";
import { templateProps } from "../EditContactPageCom.type.js";

const EditContactPageComModern = ({
  selectedColorPalette,
  isEditMode,
  isLoading,
  tempComponentContent,
  contacts,
  handelValueChange,
  handleRestoreDefault,
  handleAddContact,
  handleContactChange,
  handleRemoveContact,
  handleDragEnd,
  renderContactManager,
}) => {
  if (isLoading) return null;

  const primaryColor = selectedColorPalette?.primary || "#0EA5E9";
  const secondaryColor = selectedColorPalette?.secondary || "#38BDF8";

  return (
    <Paper
      elevation={0}
      sx={{
        px: { xs: 2.5, md: 5 },
        py: { xs: 3, md: 5 },
        overflow: "hidden",
        borderRadius: "28px",
        border: `1.5px solid ${alpha(primaryColor, 0.25)}`,
        boxShadow: `0 30px 60px -15px ${alpha(primaryColor, 0.12)}, 0 0 0 1px rgba(255, 255, 255, 0.8) inset`,
        background: `radial-gradient(circle at 10% 20%, ${alpha(primaryColor, 0.05)} 0%, transparent 40%), radial-gradient(circle at 90% 80%, ${alpha(secondaryColor, 0.05)} 0%, transparent 40%), #FFFFFF`,
      }}
    >
      {/* Header Tag */}
      <Box sx={{ textAlign: "center", mb: 4 }}>
        <Chip
          label="Template 04 · Modern Contact Hub"
          size="small"
          sx={{
            background: alpha(primaryColor, 0.1),
            color: primaryColor,
            fontWeight: 800,
            fontSize: "0.72rem",
            borderRadius: "8px",
            mb: 1.5,
          }}
        />

        <EditableText
          field="pageTitle"
          value={tempComponentContent?.pageTitle}
          isEditMode={isEditMode}
          tempTextContent={tempComponentContent}
          handleTextChange={handelValueChange}
          handleRestoreDefault={handleRestoreDefault}
          variant="h3"
          sx={{
            textAlign: "center",
            fontWeight: 900,
            letterSpacing: "-0.03em",
            color: "#0F172A",
          }}
        />

        <EditableText
          field="pageSubTitle"
          value={tempComponentContent?.pageSubTitle}
          isEditMode={isEditMode}
          tempTextContent={tempComponentContent}
          handleTextChange={handelValueChange}
          handleRestoreDefault={handleRestoreDefault}
          sx={{
            textAlign: "center",
            mt: 1,
            color: "#64748B",
            fontSize: "1rem",
            maxWidth: 600,
            mx: "auto",
          }}
        />
      </Box>

      <Grid container spacing={4}>
        {/* Left Column: Contact Cards */}
        <Grid item xs={12} md={5}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, sm: 3.5 },
              borderRadius: "22px",
              height: "100%",
              background: "#F8FAFC",
              border: "1.5px solid #E2E8F0",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <EditableText
                field="contactCardTitle"
                value={tempComponentContent?.contactCardTitle}
                isEditMode={isEditMode}
                tempTextContent={tempComponentContent}
                handleTextChange={handelValueChange}
                handleRestoreDefault={handleRestoreDefault}
                variant="h5"
                sx={{
                  fontWeight: 800,
                  color: "#0F172A",
                  mb: 1,
                }}
              />

              <EditableText
                field="contactCardDescription"
                value={tempComponentContent?.contactCardDescription}
                isEditMode={isEditMode}
                tempTextContent={tempComponentContent}
                handleTextChange={handelValueChange}
                handleRestoreDefault={handleRestoreDefault}
                sx={{
                  color: "#64748B",
                  fontSize: "0.88rem",
                  lineHeight: 1.5,
                  mb: 3,
                }}
              />

              {/* Dynamic Contacts Section */}
              <Stack spacing={2} sx={{ my: 2 }}>
                {(contacts || []).map((contact) => (
                  <ContactSection
                    key={contact.id}
                    type={contact.type}
                    value={contact.value}
                    selectedColorPalette={{ primary: primaryColor, secondary: secondaryColor }}
                  />
                ))}
              </Stack>

              {isEditMode &&
                typeof renderContactManager === "function" &&
                renderContactManager({
                  contacts: contacts || [],
                  handleAddContact,
                  handleContactChange,
                  handleRemoveContact,
                  handleDragEnd,
                  selectedColorPalette,
                })}
            </Box>

            {/* Illustration / Image preview */}
            <Box sx={{ mt: 3, textAlign: "center" }}>
              <EditableImage
                value={tempComponentContent?.image}
                isEditMode={isEditMode}
                handleValueChange={handelValueChange}
                handleRestoreDefault={handleRestoreDefault}
              />
            </Box>
          </Paper>
        </Grid>

        {/* Right Column: Feedback / Message Form */}
        <Grid item xs={12} md={7}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, md: 4 },
              borderRadius: "22px",
              background: "#FFFFFF",
              border: "1.5px solid #E2E8F0",
              boxShadow: "0 10px 30px -10px rgba(0, 0, 0, 0.04)",
            }}
          >
            <EditableText
              field="mainTitle"
              value={tempComponentContent?.mainTitle}
              isEditMode={isEditMode}
              tempTextContent={tempComponentContent}
              handleTextChange={handelValueChange}
              handleRestoreDefault={handleRestoreDefault}
              variant="h5"
              sx={{ fontWeight: 800, color: "#0F172A", mb: 0.5 }}
            />
            <EditableText
              field="subTitle"
              value={tempComponentContent?.subTitle}
              isEditMode={isEditMode}
              tempTextContent={tempComponentContent}
              handleTextChange={handelValueChange}
              handleRestoreDefault={handleRestoreDefault}
              sx={{ color: "#64748B", fontSize: "0.9rem", mb: 3 }}
            />

            <Grid container spacing={2.5}>
              <Grid item xs={12} sm={6}>
                <EditableText
                  field="firstNameLabel"
                  value={tempComponentContent?.firstNameLabel}
                  isEditMode={isEditMode}
                  tempTextContent={tempComponentContent}
                  handleTextChange={handelValueChange}
                  handleRestoreDefault={handleRestoreDefault}
                  sx={{ mb: 0.5, fontWeight: 700, fontSize: "0.85rem", color: "#334155" }}
                />
                <EditableTextField
                  field="firstNamePlaceholder"
                  value={tempComponentContent?.firstNamePlaceholder}
                  isEditMode={isEditMode}
                  tempTextContent={tempComponentContent}
                  handleTextChange={handelValueChange}
                  handleRestoreDefault={handleRestoreDefault}
                  InputProps={{
                    sx: { bgcolor: "#F8FAFC", borderRadius: "12px" },
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <EditableText
                  field="lastNameLabel"
                  value={tempComponentContent?.lastNameLabel}
                  isEditMode={isEditMode}
                  tempTextContent={tempComponentContent}
                  handleTextChange={handelValueChange}
                  handleRestoreDefault={handleRestoreDefault}
                  sx={{ mb: 0.5, fontWeight: 700, fontSize: "0.85rem", color: "#334155" }}
                />
                <EditableTextField
                  field="lastNamePlaceholder"
                  value={tempComponentContent?.lastNamePlaceholder}
                  isEditMode={isEditMode}
                  tempTextContent={tempComponentContent}
                  handleTextChange={handelValueChange}
                  handleRestoreDefault={handleRestoreDefault}
                  InputProps={{
                    sx: { bgcolor: "#F8FAFC", borderRadius: "12px" },
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <EditableText
                  field="emailLabel"
                  value={tempComponentContent?.emailLabel}
                  isEditMode={isEditMode}
                  tempTextContent={tempComponentContent}
                  handleTextChange={handelValueChange}
                  handleRestoreDefault={handleRestoreDefault}
                  sx={{ mb: 0.5, fontWeight: 700, fontSize: "0.85rem", color: "#334155" }}
                />
                <EditableTextField
                  field="emailPlaceholder"
                  value={tempComponentContent?.emailPlaceholder}
                  isEditMode={isEditMode}
                  tempTextContent={tempComponentContent}
                  handleTextChange={handelValueChange}
                  handleRestoreDefault={handleRestoreDefault}
                  InputProps={{
                    sx: { bgcolor: "#F8FAFC", borderRadius: "12px" },
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <EditableText
                  field="contactLabel"
                  value={tempComponentContent?.contactLabel}
                  isEditMode={isEditMode}
                  tempTextContent={tempComponentContent}
                  handleTextChange={handelValueChange}
                  handleRestoreDefault={handleRestoreDefault}
                  sx={{ mb: 0.5, fontWeight: 700, fontSize: "0.85rem", color: "#334155" }}
                />
                <EditableTextField
                  field="contactPlaceholder"
                  value={tempComponentContent?.contactPlaceholder}
                  isEditMode={isEditMode}
                  tempTextContent={tempComponentContent}
                  handleTextChange={handelValueChange}
                  handleRestoreDefault={handleRestoreDefault}
                  InputProps={{
                    sx: { bgcolor: "#F8FAFC", borderRadius: "12px" },
                  }}
                />
              </Grid>

              <Grid item xs={12}>
                <EditableText
                  field="messageLabel"
                  value={tempComponentContent?.messageLabel}
                  isEditMode={isEditMode}
                  tempTextContent={tempComponentContent}
                  handleTextChange={handelValueChange}
                  handleRestoreDefault={handleRestoreDefault}
                  sx={{ mb: 0.5, fontWeight: 700, fontSize: "0.85rem", color: "#334155" }}
                />
                <EditableTextField
                  field="messagePlaceholder"
                  value={tempComponentContent?.messagePlaceholder}
                  isEditMode={isEditMode}
                  tempTextContent={tempComponentContent}
                  handleTextChange={handelValueChange}
                  handleRestoreDefault={handleRestoreDefault}
                  multiline
                  rows={4}
                  InputProps={{
                    sx: { bgcolor: "#F8FAFC", borderRadius: "12px" },
                  }}
                />
              </Grid>

              <Grid item xs={12} sx={{ pt: 1 }}>
                <EditableButton
                  value={tempComponentContent?.buttonText || "Send a Message"}
                  handelValueChange={(e) => handelValueChange("buttonText", e.target.value)}
                  handleRestoreDefault={() => handleRestoreDefault("buttonText")}
                  variant="contained"
                  isEdit={isEditMode}
                  selectedColorPalette={selectedColorPalette}
                  sx={{
                    py: 1.4,
                    px: 4,
                    borderRadius: "14px",
                    fontWeight: 800,
                    textTransform: "none",
                    fontSize: "0.95rem",
                    background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                    boxShadow: `0 10px 24px -6px ${alpha(primaryColor, 0.45)}`,
                    color: "#FFFFFF",
                    "&:hover": {
                      transform: "translateY(-1px)",
                    },
                  }}
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Paper>
  );
};

EditContactPageComModern.propTypes = templateProps;

export default EditContactPageComModern;
