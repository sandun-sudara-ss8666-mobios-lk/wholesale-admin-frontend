import {
  Box,
  Chip,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { EmailOutlined, LocationOnOutlined, PhoneOutlined, Send, SpaOutlined } from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import EditableText from "../../component/EditableText.jsx";
import EditableTextField from "../../component/EditableTextField.jsx";
import EditableButton from "../../component/EditableButton.jsx";
import ContactSection from "../component/ContactSection.jsx";
import EditableImage from "../component/EditableImage.jsx";
import { templateProps } from "../EditContactPageCom.type.js";

const EditContactPageComMinimalist = ({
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

  const primaryColor = selectedColorPalette?.primary || "#C48464";
  const accentColor = selectedColorPalette?.accent || "#2A211B";

  return (
    <Paper
      elevation={0}
      sx={{
        px: { xs: 2.5, md: 5 },
        py: { xs: 4, md: 6 },
        overflow: "hidden",
        borderRadius: "32px",
        border: "1px solid rgba(226, 218, 208, 0.5)",
        boxShadow: "0 25px 60px -15px rgba(42, 33, 27, 0.08)",
        bgcolor: "#FAF7F2",
      }}
    >
      {/* Editorial Header */}
      <Box sx={{ textAlign: "center", mb: 5 }}>
        <Chip
          icon={<SpaOutlined sx={{ "&&": { color: primaryColor, fontSize: 14 } }} />}
          label="LUMIÈRE CONCIERGE"
          size="small"
          sx={{
            bgcolor: alpha(primaryColor, 0.12),
            color: primaryColor,
            fontWeight: 700,
            fontSize: "0.72rem",
            letterSpacing: "0.08em",
            mb: 2,
          }}
        />

        <EditableText
          field="pageTitle"
          value={tempComponentContent?.pageTitle || "Inquiries & Consultations"}
          variant="h3"
          sx={{
            fontFamily: "'Playfair Display', serif",
            fontWeight: 600,
            fontSize: { xs: "1.9rem", sm: "2.5rem" },
            color: "#1F1B18",
            mb: 1.5,
          }}
          isEditMode={isEditMode}
          tempComponentContent={tempComponentContent}
          handelValueChange={handelValueChange}
          handleRestoreDefault={handleRestoreDefault}
        />

        <EditableText
          field="pageSubTitle"
          value={
            tempComponentContent?.pageSubTitle ||
            "Our botanical advisors are dedicated to guiding your personalized skincare ritual."
          }
          variant="body1"
          sx={{
            color: "#7A6C62",
            maxWidth: 580,
            mx: "auto",
            fontSize: "0.95rem",
            lineHeight: 1.6,
          }}
          isEditMode={isEditMode}
          tempComponentContent={tempComponentContent}
          handelValueChange={handelValueChange}
          handleRestoreDefault={handleRestoreDefault}
        />
      </Box>

      <Grid container spacing={{ xs: 4, md: 6 }}>
        {/* Contact Form Section */}
        <Grid item xs={12} md={7}>
          <Box
            sx={{
              p: { xs: 3, sm: 4 },
              borderRadius: "24px",
              bgcolor: "#FFFFFF",
              border: "1px solid rgba(226, 218, 208, 0.6)",
            }}
          >
            <Grid container spacing={2.5}>
              <Grid item xs={12} sm={6}>
                <EditableTextField
                  field="firstNameLabel"
                  value={tempComponentContent?.firstNameLabel}
                  placeholder={tempComponentContent?.firstNamePlaceholder || "First Name"}
                  isEditMode={isEditMode}
                  tempComponentContent={tempComponentContent}
                  handelValueChange={handelValueChange}
                  handleRestoreDefault={handleRestoreDefault}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <EditableTextField
                  field="lastNameLabel"
                  value={tempComponentContent?.lastNameLabel}
                  placeholder={tempComponentContent?.lastNamePlaceholder || "Last Name"}
                  isEditMode={isEditMode}
                  tempComponentContent={tempComponentContent}
                  handelValueChange={handelValueChange}
                  handleRestoreDefault={handleRestoreDefault}
                />
              </Grid>
              <Grid item xs={12}>
                <EditableTextField
                  field="emailLabel"
                  value={tempComponentContent?.emailLabel}
                  placeholder={tempComponentContent?.emailPlaceholder || "E-mail Address"}
                  isEditMode={isEditMode}
                  tempComponentContent={tempComponentContent}
                  handelValueChange={handelValueChange}
                  handleRestoreDefault={handleRestoreDefault}
                />
              </Grid>
              <Grid item xs={12}>
                <EditableTextField
                  field="messageLabel"
                  value={tempComponentContent?.messageLabel}
                  placeholder={tempComponentContent?.messagePlaceholder || "Share your ritual inquiry..."}
                  multiline
                  rows={4}
                  isEditMode={isEditMode}
                  tempComponentContent={tempComponentContent}
                  handelValueChange={handelValueChange}
                  handleRestoreDefault={handleRestoreDefault}
                />
              </Grid>
              <Grid item xs={12}>
                <EditableButton
                  field="buttonText"
                  value={tempComponentContent?.buttonText || "Send Message"}
                  isEditMode={isEditMode}
                  tempComponentContent={tempComponentContent}
                  handelValueChange={handelValueChange}
                  handleRestoreDefault={handleRestoreDefault}
                  sx={{
                    bgcolor: "#1A1512",
                    color: "#FFFFFF",
                    borderRadius: "28px",
                    py: 1.4,
                    px: 4,
                    fontWeight: 600,
                    textTransform: "none",
                    "&:hover": {
                      bgcolor: primaryColor,
                    },
                  }}
                />
              </Grid>
            </Grid>
          </Box>
        </Grid>

        {/* Contact Info & Details Side */}
        <Grid item xs={12} md={5}>
          <Box
            sx={{
              p: { xs: 3, sm: 4 },
              borderRadius: "24px",
              bgcolor: "#FFFFFF",
              border: "1px solid rgba(226, 218, 208, 0.6)",
              height: "100%",
              display: "flex",
              flexDirection: "column",
              justifyContent: "space-between",
            }}
          >
            <Box>
              <Typography
                variant="h6"
                sx={{
                  fontFamily: "'Playfair Display', serif",
                  fontWeight: 600,
                  color: "#1F1B18",
                  mb: 1,
                }}
              >
                {tempComponentContent?.contactCardTitle || "Atelier & Consultation"}
              </Typography>
              <Typography variant="body2" sx={{ color: "#7A6C62", mb: 3 }}>
                Reach our team directly for orders, customized skincare recommendations, and partnership inquiries.
              </Typography>

              <ContactSection contacts={contacts} selectedColorPalette={selectedColorPalette} />
            </Box>

            {isEditMode && renderContactManager && (
              <Box sx={{ mt: 3, pt: 2, borderTop: "1px solid rgba(226, 218, 208, 0.5)" }}>
                {renderContactManager()}
              </Box>
            )}
          </Box>
        </Grid>
      </Grid>
    </Paper>
  );
};

EditContactPageComMinimalist.displayName = "EditContactPageComMinimalist";
EditContactPageComMinimalist.propTypes = templateProps;

export default EditContactPageComMinimalist;
