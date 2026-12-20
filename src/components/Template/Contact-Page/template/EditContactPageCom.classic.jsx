import React from "react";
import {
  Box,
  Button,
  Chip,
  Grid,
  Paper,
  Stack,
  Typography,
} from "@mui/material";
import { EmailOutlined, LocationOnOutlined, PhoneOutlined, Send, SupportAgent } from "@mui/icons-material";
import EditableText from "../../component/EditableText.jsx";
import EditableTextField from "../../component/EditableTextField.jsx";
import EditableButton from "../../component/EditableButton.jsx";
import ContactSection from "../component/ContactSection.jsx";
import EditableImage from "../component/EditableImage.jsx";
import { templateProps } from "../EditContactPageCom.type.js";

const EditContactPageComClassic = ({
  selectedColorPalette,
  isEditMode,
  isLoading,
  tempComponentContent,
  contacts = [],
  handelValueChange,
  handleRestoreDefault,
  handleAddContact,
  handleContactChange,
  handleRemoveContact,
  handleDragEnd,
  renderContactManager,
  formData,
  onInputChange,
  onSendMessage,
}) => {
  if (isLoading) return null;

  const primaryColor = selectedColorPalette?.primary || "#FF7A00";
  const secondaryColor = selectedColorPalette?.secondary || "#FFF7ED";

  return (
    <Box sx={{ width: "100%", bgcolor: "#FFFFFF", p: { xs: 2.5, md: 5 }, borderRadius: "12px", border: "1px solid #E2E8F0" }}>
      {/* Top Classic Header */}
      <Box sx={{ textAlign: "center", mb: 4, pb: 2, borderBottom: "1px solid #E2E8F0" }}>
        <Chip
          icon={<SupportAgent sx={{ fontSize: 16, color: `${primaryColor} !important` }} />}
          label="24/7 CUSTOMER SUPPORT"
          size="small"
          sx={{
            bgcolor: `${primaryColor}15`,
            color: primaryColor,
            fontWeight: 800,
            fontSize: "0.72rem",
            borderRadius: "4px",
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
            letterSpacing: "-0.02em",
            color: "#0F172A",
            fontSize: { xs: "1.8rem", md: "2.4rem" },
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
            fontSize: "0.95rem",
            maxWidth: 620,
            mx: "auto",
          }}
        />
      </Box>

      <Grid container spacing={4}>
        {/* Left Column: Contact Methods & Hours */}
        <Grid item xs={12} md={5}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2, sm: 3.5 },
              borderRadius: "10px",
              bgcolor: "#F8FAFC",
              border: "1px solid #E2E8F0",
              height: "100%",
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
                variant="h6"
                sx={{ fontWeight: 800, color: "#0F172A", mb: 1 }}
              />

              <Typography variant="body2" sx={{ color: "#64748B", fontSize: "0.86rem", mb: 3 }}>
                Our customer experience specialists are available Monday to Friday from 8:00 AM to 8:00 PM EST.
              </Typography>

              {/* Dynamic Contacts */}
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

              {/* Edit Mode Contact Manager Controls */}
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

            {/* Illustration / Image */}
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

        {/* Right Column: Classic Customer Inquiry Form */}
        <Grid item xs={12} md={7}>
          <Paper
            elevation={0}
            sx={{
              p: { xs: 2.5, md: 4 },
              borderRadius: "10px",
              bgcolor: "#FFFFFF",
              border: "1px solid #E2E8F0",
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
              sx={{ color: "#64748B", fontSize: "0.88rem", mb: 3 }}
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
                  InputProps={{ sx: { bgcolor: "#F8FAFC", borderRadius: "6px" } }}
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
                  InputProps={{ sx: { bgcolor: "#F8FAFC", borderRadius: "6px" } }}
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
                  InputProps={{ sx: { bgcolor: "#F8FAFC", borderRadius: "6px" } }}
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
                  InputProps={{ sx: { bgcolor: "#F8FAFC", borderRadius: "6px" } }}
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
                  InputProps={{ sx: { bgcolor: "#F8FAFC", borderRadius: "6px" } }}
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
                    py: 1.2,
                    px: 4,
                    borderRadius: "6px",
                    fontWeight: 800,
                    textTransform: "none",
                    fontSize: "0.95rem",
                    bgcolor: primaryColor,
                    color: "#FFFFFF",
                    boxShadow: "none",
                    "&:hover": { bgcolor: primaryColor, opacity: 0.95, boxShadow: "none" },
                  }}
                />
              </Grid>
            </Grid>
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
};

EditContactPageComClassic.propTypes = templateProps;

export default EditContactPageComClassic;
