/* eslint-disable no-unused-vars */
import { useState } from "react";
import LoadingButton from "@mui/lab/LoadingButton";
import {
  PhotoCamera,
  Restore,
  PersonOutline,
  EmailOutlined,
  PhoneOutlined,
  LockOutlined,
  Visibility,
  VisibilityOff,
} from "@mui/icons-material";
import {
  alpha,
  Box,
  Grid,
  IconButton,
  Paper,
  TextField,
  ThemeProvider,
  Typography,
} from "@mui/material";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import EditableText from "../../component/EditableText.jsx";
import { templateProps } from "../EditSignupCom.type.js";
import Lcaptcha from "../../../Login/Lcaptcha.jsx";

const normalizeCssSize = (value, fallback) => {
  if (value === undefined || value === null || value === "") return fallback;
  if (typeof value === "number") return `${value}px`;
  const stringValue = String(value).trim();
  if (/^-?\d+(\.\d+)?$/.test(stringValue)) return `${stringValue}px`;
  return stringValue;
};

const normalizeFontWeight = (style, fallback = 400) => {
  if (!style) return fallback;
  const val = String(style).trim().toLowerCase();
  if (val.includes("black") || val.includes("heavy")) return 900;
  if (val.includes("extra") && val.includes("bold")) return 800;
  if (val.includes("semi") && val.includes("bold")) return 600;
  if (val.includes("bold")) return 700;
  if (val.includes("medium")) return 500;
  if (val.includes("light")) return 300;
  if (val.includes("thin")) return 200;
  if (val.includes("regular") || val.includes("normal")) return 400;
  const num = Number(val);
  return Number.isFinite(num) && num > 0 ? num : fallback;
};

const resolveHeaderSx = (setting, fallback = {}) => {
  if (!setting && !fallback) return {};
  const font = setting?.font || setting?.fontFamily || fallback.font || fallback.fontFamily;
  const size = setting?.size || setting?.fontSize || fallback.size || fallback.fontSize;
  const style = setting?.style || setting?.fontStyle || fallback.style;
  const color = setting?.color || fallback.color;
  const weight = setting?.fontWeight || fallback.fontWeight;

  const sx = {};
  if (font) {
    sx.fontFamily = String(font).includes(",") ? font : `"${font}", sans-serif`;
  }
  if (size) {
    sx.fontSize = normalizeCssSize(size, fallback.fontSize || "inherit");
  }
  if (color) {
    sx.color = color;
  }
  if (style) {
    const s = String(style).toLowerCase();
    sx.fontStyle = s.includes("italic") ? "italic" : "normal";
    sx.fontWeight = normalizeFontWeight(style, weight || 700);
  } else if (weight) {
    sx.fontWeight = weight;
  }
  return sx;
};

const EditSignupComMinimalist = ({
  selectedColorPalette,
  isEditMode,
  textContent,
  tempTextContent,
  logoImage,
  tempLogoImage,
  heroImage,
  tempHeroImage,
  logoImageSize,
  tempLogoImageSize,
  handleHeroUpload,
  handleRestoreHero,
  handleLogoImageSizeChange,
  handleTextChange,
  handleRestoreDefault,
  handleSubmit,
  onSubmit,
  fieldOrder,
  handleDragEnd,
  handleDragStart,
  handleDragUpdate,
  errors,
  register,
  formRef,
  dynamicTheme,
  header1,
  header2,
  header3,
  theme,
  isLoading,
  buttonSettings,
}) => {
  const primaryColor = selectedColorPalette?.primary || "#C48464";
  const secondaryColor = selectedColorPalette?.secondary || "#F6EFE9";
  const accentColor = selectedColorPalette?.accent || "#2A211B";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const resolvedHeader1 = resolveHeaderSx(header1, {
    fontFamily: "'Playfair Display', serif",
    fontSize: "2.1rem",
    fontWeight: 600,
    color: "#1F1B18",
  });

  const resolvedHeader2 = resolveHeaderSx(header2, {
    fontFamily: "'Inter', sans-serif",
    fontSize: "0.78rem",
    fontWeight: 600,
    color: "#3A2E27",
  });

  const resolvedButtonRadius = normalizeCssSize(
    buttonSettings?.cornerRadius,
    "28px"
  );
  const primaryFont = resolvedHeader2?.fontFamily || "'Inter', sans-serif";

  const resolvedHeader3 = resolveHeaderSx(header3, {
    fontFamily: "'Inter', sans-serif",
    fontSize: "0.92rem",
    fontWeight: 400,
    color: "#7A6C62",
  });

  // Custom minimalist form fields
  const renderMinimalistSignupField = (fieldInfo) => {
    const { id, component } = fieldInfo;

    let fieldContent;
    switch (component) {
      case "nameFields":
        fieldContent = (
          <Box sx={{ mb: 1.8 }}>
            <Grid container spacing={1.5}>
              {/* First Name */}
              <Grid item xs={12} sm={6}>
                <EditableText
                  field="firstNameLabel"
                  value={tempTextContent?.firstNameLabel}
                  variant="caption"
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.78rem",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: "#3A2E27",
                    mb: 0.6,
                    display: "block",
                    ...resolvedHeader2,
                  }}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                  handleRestoreDefault={handleRestoreDefault}
                />
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    background: "#FFFFFF",
                    borderRadius: "14px",
                    border: `1.5px solid ${errors?.firstName ? "#EF4444" : "rgba(226, 218, 208, 0.7)"}`,
                    px: 1.8,
                    py: 0.5,
                    transition: "all 0.2s ease",
                    "&:focus-within": {
                      borderColor: primaryColor,
                      boxShadow: `0 0 0 3px ${alpha(primaryColor, 0.12)}`,
                    },
                  }}
                >
                  <PersonOutline sx={{ color: "#9E8E84", mr: 1, fontSize: 18 }} />
                  <input
                    placeholder={
                      isEditMode
                        ? tempTextContent?.firstNamePlaceholder
                        : textContent?.firstNamePlaceholder || "First Name"
                    }
                    type="text"
                    {...register("firstName")}
                    style={{
                      width: "100%",
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      fontSize: "0.88rem",
                      color: "#2A211B",
                      padding: "6px 0",
                      fontFamily: "inherit",
                    }}
                  />
                </Box>
                {errors?.firstName && (
                  <Typography variant="caption" sx={{ color: "#EF4444", fontSize: "0.72rem" }}>
                    {errors.firstName.message}
                  </Typography>
                )}
                {isEditMode && (
                  <TextField
                    value={tempTextContent?.firstNamePlaceholder}
                    onChange={(e) => handleTextChange("firstNamePlaceholder", e.target.value)}
                    variant="standard"
                    size="small"
                    placeholder="Edit Placeholder"
                    sx={{ mt: 0.5, width: "100%", "& .MuiInputBase-input": { fontSize: "0.72rem" } }}
                  />
                )}
              </Grid>

              {/* Last Name */}
              <Grid item xs={12} sm={6}>
                <EditableText
                  field="lastNameLabel"
                  value={tempTextContent?.lastNameLabel}
                  variant="caption"
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.78rem",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: "#3A2E27",
                    mb: 0.6,
                    display: "block",
                    ...resolvedHeader2,
                  }}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                  handleRestoreDefault={handleRestoreDefault}
                />
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    background: "#FFFFFF",
                    borderRadius: "14px",
                    border: `1.5px solid ${errors?.lastName ? "#EF4444" : "rgba(226, 218, 208, 0.7)"}`,
                    px: 1.8,
                    py: 0.5,
                    transition: "all 0.2s ease",
                    "&:focus-within": {
                      borderColor: primaryColor,
                      boxShadow: `0 0 0 3px ${alpha(primaryColor, 0.12)}`,
                    },
                  }}
                >
                  <PersonOutline sx={{ color: "#9E8E84", mr: 1, fontSize: 18 }} />
                  <input
                    placeholder={
                      isEditMode
                        ? tempTextContent?.lastNamePlaceholder
                        : textContent?.lastNamePlaceholder || "Last Name"
                    }
                    type="text"
                    {...register("lastName")}
                    style={{
                      width: "100%",
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      fontSize: "0.88rem",
                      color: "#2A211B",
                      padding: "6px 0",
                      fontFamily: "inherit",
                    }}
                  />
                </Box>
                {errors?.lastName && (
                  <Typography variant="caption" sx={{ color: "#EF4444", fontSize: "0.72rem" }}>
                    {errors.lastName.message}
                  </Typography>
                )}
                {isEditMode && (
                  <TextField
                    value={tempTextContent?.lastNamePlaceholder}
                    onChange={(e) => handleTextChange("lastNamePlaceholder", e.target.value)}
                    variant="standard"
                    size="small"
                    placeholder="Edit Placeholder"
                    sx={{ mt: 0.5, width: "100%", "& .MuiInputBase-input": { fontSize: "0.72rem" } }}
                  />
                )}
              </Grid>
            </Grid>
          </Box>
        );
        break;

      case "contactFields":
        fieldContent = (
          <Box sx={{ mb: 1.8 }}>
            <Grid container spacing={1.5}>
              {/* Email */}
              <Grid item xs={12} sm={6}>
                <EditableText
                  field="emailLabel"
                  value={tempTextContent?.emailLabel}
                  variant="caption"
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.78rem",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: "#3A2E27",
                    mb: 0.6,
                    display: "block",
                    ...resolvedHeader2,
                  }}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                  handleRestoreDefault={handleRestoreDefault}
                />
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    background: "#FFFFFF",
                    borderRadius: "14px",
                    border: `1.5px solid ${errors?.email ? "#EF4444" : "rgba(226, 218, 208, 0.7)"}`,
                    px: 1.8,
                    py: 0.5,
                    transition: "all 0.2s ease",
                    "&:focus-within": {
                      borderColor: primaryColor,
                      boxShadow: `0 0 0 3px ${alpha(primaryColor, 0.12)}`,
                    },
                  }}
                >
                  <EmailOutlined sx={{ color: "#9E8E84", mr: 1, fontSize: 18 }} />
                  <input
                    placeholder={
                      isEditMode
                        ? tempTextContent?.emailPlaceholder
                        : textContent?.emailPlaceholder || "your.email@domain.com"
                    }
                    type="email"
                    {...register("email")}
                    style={{
                      width: "100%",
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      fontSize: "0.88rem",
                      color: "#2A211B",
                      padding: "6px 0",
                      fontFamily: "inherit",
                    }}
                  />
                </Box>
                {errors?.email && (
                  <Typography variant="caption" sx={{ color: "#EF4444", fontSize: "0.72rem" }}>
                    {errors.email.message}
                  </Typography>
                )}
                {isEditMode && (
                  <TextField
                    value={tempTextContent?.emailPlaceholder}
                    onChange={(e) => handleTextChange("emailPlaceholder", e.target.value)}
                    variant="standard"
                    size="small"
                    placeholder="Edit Placeholder"
                    sx={{ mt: 0.5, width: "100%", "& .MuiInputBase-input": { fontSize: "0.72rem" } }}
                  />
                )}
              </Grid>

              {/* Phone */}
              <Grid item xs={12} sm={6}>
                <EditableText
                  field="phoneLabel"
                  value={tempTextContent?.phoneLabel}
                  variant="caption"
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.78rem",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: "#3A2E27",
                    mb: 0.6,
                    display: "block",
                    ...resolvedHeader2,
                  }}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                  handleRestoreDefault={handleRestoreDefault}
                />
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    background: "#FFFFFF",
                    borderRadius: "14px",
                    border: `1.5px solid ${errors?.phoneNumber ? "#EF4444" : "rgba(226, 218, 208, 0.7)"}`,
                    px: 1.8,
                    py: 0.5,
                    transition: "all 0.2s ease",
                    "&:focus-within": {
                      borderColor: primaryColor,
                      boxShadow: `0 0 0 3px ${alpha(primaryColor, 0.12)}`,
                    },
                  }}
                >
                  <PhoneOutlined sx={{ color: "#9E8E84", mr: 1, fontSize: 18 }} />
                  <input
                    placeholder={
                      isEditMode
                        ? tempTextContent?.phonePlaceholder
                        : textContent?.phonePlaceholder || "+1 (555) 000-0000"
                    }
                    type="tel"
                    {...register("phoneNumber")}
                    style={{
                      width: "100%",
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      fontSize: "0.88rem",
                      color: "#2A211B",
                      padding: "6px 0",
                      fontFamily: "inherit",
                    }}
                  />
                </Box>
                {errors?.phoneNumber && (
                  <Typography variant="caption" sx={{ color: "#EF4444", fontSize: "0.72rem" }}>
                    {errors.phoneNumber.message}
                  </Typography>
                )}
                {isEditMode && (
                  <TextField
                    value={tempTextContent?.phonePlaceholder}
                    onChange={(e) => handleTextChange("phonePlaceholder", e.target.value)}
                    variant="standard"
                    size="small"
                    placeholder="Edit Placeholder"
                    sx={{ mt: 0.5, width: "100%", "& .MuiInputBase-input": { fontSize: "0.72rem" } }}
                  />
                )}
              </Grid>
            </Grid>
          </Box>
        );
        break;

      case "passwordFields":
        fieldContent = (
          <Box sx={{ mb: 1.8 }}>
            <Grid container spacing={1.5}>
              {/* Password */}
              <Grid item xs={12} sm={6}>
                <EditableText
                  field="passwordLabel"
                  value={tempTextContent?.passwordLabel}
                  variant="caption"
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.78rem",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: "#3A2E27",
                    mb: 0.6,
                    display: "block",
                    ...resolvedHeader2,
                  }}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                  handleRestoreDefault={handleRestoreDefault}
                />
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    background: "#FFFFFF",
                    borderRadius: "14px",
                    border: `1.5px solid ${errors?.password ? "#EF4444" : "rgba(226, 218, 208, 0.7)"}`,
                    px: 1.8,
                    py: 0.5,
                    transition: "all 0.2s ease",
                    "&:focus-within": {
                      borderColor: primaryColor,
                      boxShadow: `0 0 0 3px ${alpha(primaryColor, 0.12)}`,
                    },
                  }}
                >
                  <LockOutlined sx={{ color: "#9E8E84", mr: 1, fontSize: 18 }} />
                  <input
                    placeholder={
                      isEditMode
                        ? tempTextContent?.passwordPlaceholder
                        : textContent?.passwordPlaceholder || "Min 8 characters"
                    }
                    type={showPassword ? "text" : "password"}
                    {...register("password")}
                    style={{
                      width: "100%",
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      fontSize: "0.88rem",
                      color: "#2A211B",
                      padding: "6px 0",
                      fontFamily: "inherit",
                    }}
                  />
                  <IconButton size="small" onClick={() => setShowPassword((p) => !p)} sx={{ color: "#9E8E84" }}>
                    {showPassword ? <VisibilityOff sx={{ fontSize: 18 }} /> : <Visibility sx={{ fontSize: 18 }} />}
                  </IconButton>
                </Box>
                {errors?.password && (
                  <Typography variant="caption" sx={{ color: "#EF4444", fontSize: "0.72rem" }}>
                    {errors.password.message}
                  </Typography>
                )}
                {isEditMode && (
                  <TextField
                    value={tempTextContent?.passwordPlaceholder}
                    onChange={(e) => handleTextChange("passwordPlaceholder", e.target.value)}
                    variant="standard"
                    size="small"
                    placeholder="Edit Placeholder"
                    sx={{ mt: 0.5, width: "100%", "& .MuiInputBase-input": { fontSize: "0.72rem" } }}
                  />
                )}
              </Grid>

              {/* Confirm Password */}
              <Grid item xs={12} sm={6}>
                <EditableText
                  field="confirmPasswordLabel"
                  value={tempTextContent?.confirmPasswordLabel}
                  variant="caption"
                  sx={{
                    fontWeight: 600,
                    fontSize: "0.78rem",
                    letterSpacing: "0.06em",
                    textTransform: "uppercase",
                    color: "#3A2E27",
                    mb: 0.6,
                    display: "block",
                    ...resolvedHeader2,
                  }}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                  handleRestoreDefault={handleRestoreDefault}
                />
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    background: "#FFFFFF",
                    borderRadius: "14px",
                    border: `1.5px solid ${errors?.confirmPassword ? "#EF4444" : "rgba(226, 218, 208, 0.7)"}`,
                    px: 1.8,
                    py: 0.5,
                    transition: "all 0.2s ease",
                    "&:focus-within": {
                      borderColor: primaryColor,
                      boxShadow: `0 0 0 3px ${alpha(primaryColor, 0.12)}`,
                    },
                  }}
                >
                  <LockOutlined sx={{ color: "#9E8E84", mr: 1, fontSize: 18 }} />
                  <input
                    placeholder={
                      isEditMode
                        ? tempTextContent?.confirmPasswordPlaceholder
                        : textContent?.confirmPasswordPlaceholder || "Repeat password"
                    }
                    type={showConfirmPassword ? "text" : "password"}
                    {...register("confirmPassword")}
                    style={{
                      width: "100%",
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      fontSize: "0.88rem",
                      color: "#2A211B",
                      padding: "6px 0",
                      fontFamily: "inherit",
                    }}
                  />
                  <IconButton size="small" onClick={() => setShowConfirmPassword((p) => !p)} sx={{ color: "#9E8E84" }}>
                    {showConfirmPassword ? <VisibilityOff sx={{ fontSize: 18 }} /> : <Visibility sx={{ fontSize: 18 }} />}
                  </IconButton>
                </Box>
                {errors?.confirmPassword && (
                  <Typography variant="caption" sx={{ color: "#EF4444", fontSize: "0.72rem" }}>
                    {errors.confirmPassword.message}
                  </Typography>
                )}
                {isEditMode && (
                  <TextField
                    value={tempTextContent?.confirmPasswordPlaceholder}
                    onChange={(e) => handleTextChange("confirmPasswordPlaceholder", e.target.value)}
                    variant="standard"
                    size="small"
                    placeholder="Edit Placeholder"
                    sx={{ mt: 0.5, width: "100%", "& .MuiInputBase-input": { fontSize: "0.72rem" } }}
                  />
                )}
              </Grid>
            </Grid>
          </Box>
        );
        break;

      case "captcha":
        fieldContent = (
          <Box
            sx={{
              mt: 1,
              p: 1.5,
              borderRadius: "16px",
              background: "#FFFFFF",
              border: "1px dashed rgba(226, 218, 208, 0.9)",
            }}
          >
            <Lcaptcha
              formRef={formRef}
              setValue={(val) => { }}
              error={errors?.captcha}
              sx={{
                width: "100%",
                "& .MuiInputBase-root": { width: "100%", borderRadius: "10px", background: "#FAF7F2" },
                "& .MuiFormControl-root": { width: "100%" },
                "& .captcha-input": { width: "100%" },
              }}
            />
          </Box>
        );
        break;

      default:
        fieldContent = null;
    }

    return (
      <Draggable key={id} draggableId={id} index={fieldOrder.findIndex((f) => f.id === id)} isDragDisabled={!isEditMode}>
        {(provided, snapshot) => (
          <Box
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            sx={{
              mb: 0.5,
              ...(snapshot.isDragging && {
                opacity: 0.9,
                transform: "scale(1.02)",
                boxShadow: `0 14px 28px ${alpha(primaryColor, 0.2)}`,
                borderRadius: "16px",
                background: "#FFFFFF",
              }),
            }}
          >
            {fieldContent}
          </Box>
        )}
      </Draggable>
    );
  };

  return isLoading ? null : (
    <Paper
      elevation={0}
      sx={{
        position: "relative",
        overflow: "hidden",
        borderRadius: "32px",
        border: "1px solid rgba(226, 218, 208, 0.55)",
        boxShadow: "0 25px 60px -15px rgba(42, 33, 27, 0.12)",
        bgcolor: "#FAF7F2",
      }}
    >
      <ThemeProvider theme={dynamicTheme}>
        <Grid container sx={{ minHeight: "72vh" }}>
          {/* Hero Editorial Showcase - Left Side */}
          <Grid
            item
            xs={12}
            md={5}
            sx={{
              display: { xs: "none", md: "flex" },
              flexDirection: "column",
              justifyContent: "space-between",
              p: 5,
              position: "relative",
              overflow: "hidden",
              backgroundImage: `linear-gradient(180deg, rgba(26, 21, 18, 0.3) 0%, rgba(26, 21, 18, 0.75) 100%), url("${encodeURI(
                isEditMode ? tempHeroImage?.preview : heroImage?.preview
              )}")`,
              backgroundSize: "cover",
              backgroundPosition: "center 25%",
              borderRadius: { md: "30px 0 0 30px" },
              color: "#FFFFFF",
            }}
          >

            {/* In Edit Mode: Upload controls */}
            {isEditMode && (
              <Box
                sx={{
                  position: "absolute",
                  top: 70,
                  left: 24,
                  display: "flex",
                  gap: 1,
                  zIndex: 10,
                }}
              >
                <input
                  accept="image/*"
                  style={{ display: "none" }}
                  id="hero-signup-upload-minimalist"
                  type="file"
                  onChange={handleHeroUpload}
                />
                <label htmlFor="hero-signup-upload-minimalist">
                  <IconButton
                    component="span"
                    size="small"
                    sx={{
                      bgcolor: "rgba(255, 255, 255, 0.85)",
                      color: "#1F1B18",
                      "&:hover": { bgcolor: "#FFFFFF" },
                    }}
                  >
                    <PhotoCamera fontSize="small" />
                  </IconButton>
                </label>
                <IconButton
                  size="small"
                  onClick={handleRestoreHero}
                  sx={{
                    bgcolor: "rgba(255, 255, 255, 0.85)",
                    color: "#1F1B18",
                    "&:hover": { bgcolor: "#FFFFFF" },
                  }}
                >
                  <Restore fontSize="small" />
                </IconButton>
              </Box>
            )}
          </Grid>

          {/* Form Content - Right Side */}
          <Grid
            item
            xs={12}
            md={7}
            sx={{
              p: { xs: 3.5, sm: 5, md: 6 },
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              bgcolor: "#FAF7F2",
            }}
          >
            <Box sx={{ maxWidth: 520, mx: "auto", width: "100%" }}>
              {/* Header Titles */}
              <Box sx={{ mb: 3, textAlign: "left" }}>
                <EditableText
                  field="welcomeTitle"
                  value={tempTextContent?.welcomeTitle || "Create Your Account"}
                  variant="h4"
                  sx={{
                    fontFamily: "'Playfair Display', serif",
                    fontWeight: 600,
                    fontSize: { xs: "1.75rem", sm: "2.1rem" },
                    color: "#1F1B18",
                    letterSpacing: "-0.01em",
                    mb: 0.8,
                    ...resolvedHeader1,
                  }}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                  handleRestoreDefault={handleRestoreDefault}
                />

                <EditableText
                  field="welcomeDescription"
                  value={
                    tempTextContent?.welcomeDescription ||
                    "Enter your information below to register your store on the platform."
                  }
                  variant="body2"
                  sx={{
                    color: "#7A6C62",
                    fontSize: "0.92rem",
                    lineHeight: 1.5,
                    ...resolvedHeader3,
                  }}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                  handleRestoreDefault={handleRestoreDefault}
                />
              </Box>

              {/* Form and Draggable Fields */}
              <form ref={formRef} onSubmit={handleSubmit(onSubmit)}>
                <DragDropContext
                  onDragEnd={handleDragEnd}
                  onDragStart={handleDragStart}
                  onDragUpdate={handleDragUpdate}
                >
                  <Droppable droppableId="signupFields">
                    {(provided) => (
                      <Box {...provided.droppableProps} ref={provided.innerRef}>
                        {fieldOrder.map((field) => renderMinimalistSignupField(field))}
                        {provided.placeholder}
                      </Box>
                    )}
                  </Droppable>
                </DragDropContext>

                {/* Terms Agreement */}
                <Box sx={{ my: 2 }}>
                  <EditableText
                    field="termsText"
                    value={
                      tempTextContent?.termsText ||
                      "By creating an account, I confirm that I agree to the Terms of Service & Privacy Policy."
                    }
                    variant="caption"
                    sx={{
                      color: "#8C7E74",
                      fontSize: "0.78rem",
                      lineHeight: 1.4,
                      display: "block",
                    }}
                    isEditMode={isEditMode}
                    tempTextContent={tempTextContent}
                    handleTextChange={handleTextChange}
                    handleRestoreDefault={handleRestoreDefault}
                  />
                </Box>

                {/* Submit Pill Button */}
                <Box sx={{ mb: 2.5, width: "100%", textAlign: "center" }}>
                  <LoadingButton
                    fullWidth
                    size="medium"
                    type="submit"
                    variant="contained"
                    loadingPosition="center"
                    sx={{
                      bgcolor: primaryColor,
                      color: "#FFFFFF",
                      py: 1.4,
                      borderRadius: resolvedButtonRadius,
                      fontWeight: 600,
                      fontSize: "0.95rem",
                      letterSpacing: "0.04em",
                      textTransform: "none",
                      boxShadow: "none",
                      fontFamily: primaryFont,
                      transition: "all 0.3s ease",
                      "&:hover": {
                        bgcolor: primaryColor,
                        boxShadow: `0 8px 24px ${alpha(primaryColor, 0.4)}`,
                        transform: "translateY(-1px)",
                      },
                      "&:disabled": {
                        bgcolor: "rgba(0, 0, 0, 0.12)",
                        color: "rgba(0, 0, 0, 0.3)",
                      },
                    }}
                  >
                    {isEditMode ? (
                      <TextField
                        value={tempTextContent?.signupButtonText}
                        onChange={(e) =>
                          handleTextChange(
                            "signupButtonText",
                            e.target.value
                          )
                        }
                        variant="standard"
                        size="small"
                        sx={{
                          "& .MuiInput-underline:before": {
                            display: "none",
                          },
                          "& .MuiInput-underline:after": {
                            display: "none",
                          },
                          "& .MuiInputBase-input": {
                            color: "#FFFFFF",
                            fontSize: "0.95rem",
                            fontWeight: 600,
                            letterSpacing: "0.04em",
                            textAlign: "center",
                            padding: 0,
                            fontFamily: "inherit",
                          },
                        }}
                      />
                    ) : (
                      textContent?.signupButtonText || tempTextContent?.signupButtonText || "Create Account"
                    )}
                  </LoadingButton>
                </Box>

                {/* Already have an account link */}
                <Box sx={{ textAlign: "center", mb: 1, mt: 2.5 }}>
                  <EditableText
                    field="loginText"
                    value={tempTextContent?.loginText || "Already have an account? Login"}
                    variant="body2"
                    sx={{
                      textAlign: "center",
                      color: "#7A6C62",
                      fontSize: "0.88rem",
                      cursor: "pointer",
                      fontFamily: primaryFont,
                      ...resolvedHeader3,
                      "&:hover": { color: primaryColor },
                    }}
                    isEditMode={isEditMode}
                    tempTextContent={tempTextContent}
                    handleTextChange={handleTextChange}
                    handleRestoreDefault={handleRestoreDefault}
                  />
                </Box>

                {/* Back to Home Link */}
                <Box sx={{ textAlign: "center", mt: 1 }}>
                  <EditableText
                    field="backToHomeText"
                    value={tempTextContent?.backToHomeText || "Back to Home"}
                    variant="caption"
                    sx={{
                      textAlign: "center",
                      color: "#9E8E84",
                      fontSize: "0.8rem",
                      cursor: "pointer",
                      fontFamily: primaryFont,
                      ...resolvedHeader3,
                      "&:hover": { color: accentColor },
                    }}
                    isEditMode={isEditMode}
                    tempTextContent={tempTextContent}
                    handleTextChange={handleTextChange}
                    handleRestoreDefault={handleRestoreDefault}
                  />
                </Box>
              </form>
            </Box>
          </Grid>
        </Grid>
      </ThemeProvider>
    </Paper>
  );
};

EditSignupComMinimalist.displayName = "EditSignupComMinimalist";
EditSignupComMinimalist.propTypes = templateProps;

export default EditSignupComMinimalist;
