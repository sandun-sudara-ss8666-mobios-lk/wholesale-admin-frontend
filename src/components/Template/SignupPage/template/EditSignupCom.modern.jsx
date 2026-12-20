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
  RocketLaunchOutlined,
  CreditCardOutlined,
  BarChartOutlined,
  CheckCircle,
} from "@mui/icons-material";
import {
  Box,
  Chip,
  Grid,
  IconButton,
  Paper,
  TextField,
  ThemeProvider,
  Typography,
} from "@mui/material";
import { alpha, darken } from "@mui/material/styles";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import EditableText from "../../component/EditableText.jsx";
import { templateProps } from "../EditSignupCom.type.js";
import { getLogoRadiusStyle } from "../../../../utils/logoSettings.js";
import Lcaptcha from "../../../Login/Lcaptcha.jsx";

const EditSignupComModern = ({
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
}) => {
  const primaryColor = selectedColorPalette?.primary || "#0EA5E9";
  const secondaryColor = selectedColorPalette?.secondary || "#38BDF8";
  const accentColor = selectedColorPalette?.accent || "#0F172A";

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Custom modern form fields
  const renderModernSignupField = (fieldInfo) => {
    const { id, component } = fieldInfo;

    let fieldContent;
    switch (component) {
      case "nameFields":
        fieldContent = (
          <Box sx={{ mb: 1.5 }}>
            <Grid container spacing={1.5}>
              {/* First Name */}
              <Grid item xs={12} sm={6}>
                <EditableText
                  field="firstNameLabel"
                  value={tempTextContent?.firstNameLabel}
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.72rem",
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    color: "#334155",
                    mb: 0.6,
                    display: "block",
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
                    background: "#F8FAFC",
                    borderRadius: "12px",
                    border: `1.5px solid ${errors?.firstName ? "#EF4444" : "#E2E8F0"}`,
                    px: 1.5,
                    py: 0.4,
                    transition: "all 0.2s ease",
                    "&:focus-within": {
                      borderColor: primaryColor,
                      background: "#FFFFFF",
                      boxShadow: `0 0 0 3px ${alpha(primaryColor, 0.12)}`,
                    },
                  }}
                >
                  <PersonOutline sx={{ color: "#94A3B8", mr: 1, fontSize: 18 }} />
                  <input
                    placeholder={
                      isEditMode
                        ? tempTextContent?.firstNamePlaceholder
                        : textContent?.firstNamePlaceholder || "First name"
                    }
                    type="text"
                    {...register("firstName")}
                    style={{
                      width: "100%",
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      fontSize: "0.88rem",
                      color: "#0F172A",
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
                    fontWeight: 700,
                    fontSize: "0.72rem",
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    color: "#334155",
                    mb: 0.6,
                    display: "block",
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
                    background: "#F8FAFC",
                    borderRadius: "12px",
                    border: `1.5px solid ${errors?.lastName ? "#EF4444" : "#E2E8F0"}`,
                    px: 1.5,
                    py: 0.4,
                    transition: "all 0.2s ease",
                    "&:focus-within": {
                      borderColor: primaryColor,
                      background: "#FFFFFF",
                      boxShadow: `0 0 0 3px ${alpha(primaryColor, 0.12)}`,
                    },
                  }}
                >
                  <PersonOutline sx={{ color: "#94A3B8", mr: 1, fontSize: 18 }} />
                  <input
                    placeholder={
                      isEditMode
                        ? tempTextContent?.lastNamePlaceholder
                        : textContent?.lastNamePlaceholder || "Last name"
                    }
                    type="text"
                    {...register("lastName")}
                    style={{
                      width: "100%",
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      fontSize: "0.88rem",
                      color: "#0F172A",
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
          <Box sx={{ mb: 1.5 }}>
            <Grid container spacing={1.5}>
              {/* Email */}
              <Grid item xs={12} sm={6}>
                <EditableText
                  field="emailLabel"
                  value={tempTextContent?.emailLabel}
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.72rem",
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    color: "#334155",
                    mb: 0.6,
                    display: "block",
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
                    background: "#F8FAFC",
                    borderRadius: "12px",
                    border: `1.5px solid ${errors?.email ? "#EF4444" : "#E2E8F0"}`,
                    px: 1.5,
                    py: 0.4,
                    transition: "all 0.2s ease",
                    "&:focus-within": {
                      borderColor: primaryColor,
                      background: "#FFFFFF",
                      boxShadow: `0 0 0 3px ${alpha(primaryColor, 0.12)}`,
                    },
                  }}
                >
                  <EmailOutlined sx={{ color: "#94A3B8", mr: 1, fontSize: 18 }} />
                  <input
                    placeholder={
                      isEditMode
                        ? tempTextContent?.emailPlaceholder
                        : textContent?.emailPlaceholder || "you@company.com"
                    }
                    type="email"
                    {...register("email")}
                    style={{
                      width: "100%",
                      border: "none",
                      outline: "none",
                      background: "transparent",
                      fontSize: "0.88rem",
                      color: "#0F172A",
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
                    fontWeight: 700,
                    fontSize: "0.72rem",
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    color: "#334155",
                    mb: 0.6,
                    display: "block",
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
                    background: "#F8FAFC",
                    borderRadius: "12px",
                    border: `1.5px solid ${errors?.phoneNumber ? "#EF4444" : "#E2E8F0"}`,
                    px: 1.5,
                    py: 0.4,
                    transition: "all 0.2s ease",
                    "&:focus-within": {
                      borderColor: primaryColor,
                      background: "#FFFFFF",
                      boxShadow: `0 0 0 3px ${alpha(primaryColor, 0.12)}`,
                    },
                  }}
                >
                  <PhoneOutlined sx={{ color: "#94A3B8", mr: 1, fontSize: 18 }} />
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
                      color: "#0F172A",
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
          <Box sx={{ mb: 1.5 }}>
            <Grid container spacing={1.5}>
              {/* Password */}
              <Grid item xs={12} sm={6}>
                <EditableText
                  field="passwordLabel"
                  value={tempTextContent?.passwordLabel}
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.72rem",
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    color: "#334155",
                    mb: 0.6,
                    display: "block",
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
                    background: "#F8FAFC",
                    borderRadius: "12px",
                    border: `1.5px solid ${errors?.password ? "#EF4444" : "#E2E8F0"}`,
                    px: 1.5,
                    py: 0.4,
                    transition: "all 0.2s ease",
                    "&:focus-within": {
                      borderColor: primaryColor,
                      background: "#FFFFFF",
                      boxShadow: `0 0 0 3px ${alpha(primaryColor, 0.12)}`,
                    },
                  }}
                >
                  <LockOutlined sx={{ color: "#94A3B8", mr: 1, fontSize: 18 }} />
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
                      color: "#0F172A",
                      padding: "6px 0",
                      fontFamily: "inherit",
                    }}
                  />
                  <IconButton size="small" onClick={() => setShowPassword((p) => !p)} sx={{ color: "#94A3B8" }}>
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
                    fontWeight: 700,
                    fontSize: "0.72rem",
                    letterSpacing: "0.04em",
                    textTransform: "uppercase",
                    color: "#334155",
                    mb: 0.6,
                    display: "block",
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
                    background: "#F8FAFC",
                    borderRadius: "12px",
                    border: `1.5px solid ${errors?.confirmPassword ? "#EF4444" : "#E2E8F0"}`,
                    px: 1.5,
                    py: 0.4,
                    transition: "all 0.2s ease",
                    "&:focus-within": {
                      borderColor: primaryColor,
                      background: "#FFFFFF",
                      boxShadow: `0 0 0 3px ${alpha(primaryColor, 0.12)}`,
                    },
                  }}
                >
                  <LockOutlined sx={{ color: "#94A3B8", mr: 1, fontSize: 18 }} />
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
                      color: "#0F172A",
                      padding: "6px 0",
                      fontFamily: "inherit",
                    }}
                  />
                  <IconButton size="small" onClick={() => setShowConfirmPassword((p) => !p)} sx={{ color: "#94A3B8" }}>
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
              borderRadius: "14px",
              background: "#F8FAFC",
              border: "1px dashed #CBD5E1",
            }}
          >
            <Lcaptcha
              formRef={formRef}
              setValue={(val) => { }}
              error={errors?.captcha}
              sx={{
                width: "100%",
                "& .MuiInputBase-root": { width: "100%", borderRadius: "10px", background: "#FFFFFF" },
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
                borderRadius: "14px",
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
        borderRadius: "28px",
        border: `1.5px solid ${alpha(primaryColor, 0.25)}`,
        boxShadow: `0 30px 60px -15px ${alpha(primaryColor, 0.15)}, 0 0 0 1px rgba(255, 255, 255, 0.8) inset`,
        background: `radial-gradient(circle at 10% 20%, ${alpha(primaryColor, 0.04)} 0%, transparent 40%), radial-gradient(circle at 90% 80%, ${alpha(secondaryColor, 0.05)} 0%, transparent 40%), #FFFFFF`,
      }}
    >
      <ThemeProvider theme={dynamicTheme}>
        <Grid container sx={{ minHeight: "62vh" }}>
          {/* Hero Section - Left Side */}
          <Grid
            item
            xs={12}
            md={5}
            sx={{
              display: { xs: "none", md: "flex" },
              flexDirection: "column",
              justifyContent: "space-between",
              p: 4.5,
              position: "relative",
              overflow: "hidden",
              backgroundImage: `linear-gradient(145deg, rgba(15, 23, 42, 0.65) 0%, rgba(15, 23, 42, 0.92) 100%), url("${encodeURI(
                isEditMode ? tempHeroImage?.preview : heroImage?.preview
              )}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              borderRadius: { md: "26px 0 0 26px" },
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
                  zIndex: 10,
                  display: "flex",
                  flexDirection: "column",
                  gap: 1,
                }}
              >
                <input
                  id="hero-image-upload-signup-modern"
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handleHeroUpload}
                />
                <Box
                  onClick={() => document.getElementById("hero-image-upload-signup-modern").click()}
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    gap: 1,
                    backgroundColor: "rgba(255, 255, 255, 0.95)",
                    backdropFilter: "blur(8px)",
                    padding: "6px 12px",
                    borderRadius: "10px",
                    cursor: "pointer",
                    boxShadow: "0 8px 20px rgba(0, 0, 0, 0.2)",
                  }}
                >
                  <PhotoCamera fontSize="small" sx={{ color: primaryColor }} />
                  <Typography variant="caption" sx={{ fontWeight: 700, color: "#0F172A" }}>
                    Change Hero
                  </Typography>
                </Box>
                {tempHeroImage?.file && (
                  <Box
                    onClick={handleRestoreHero}
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      backgroundColor: "rgba(255, 255, 255, 0.95)",
                      backdropFilter: "blur(8px)",
                      padding: "6px 12px",
                      borderRadius: "10px",
                      cursor: "pointer",
                    }}
                  >
                    <Restore fontSize="small" sx={{ color: "#EF4444" }} />
                    <Typography variant="caption" sx={{ fontWeight: 700, color: "#EF4444" }}>
                      Reset
                    </Typography>
                  </Box>
                )}
              </Box>
            )}
          </Grid>

          {/* Form Section - Right Side */}
          <Grid
            item
            xs={12}
            md={7}
            sx={{
              p: { xs: 2.5, sm: 4 },
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              background: "#FFFFFF",
            }}
          >
            {/* Header: Logo and Store Name */}
            <Box sx={{ mb: 2, display: "flex", alignItems: "center", gap: 1.5, flexWrap: "wrap" }}>
              <Box
                component="img"
                src={isEditMode ? tempLogoImage?.preview : logoImage?.preview}
                alt="Logo"
                sx={{
                  height: `${isEditMode ? tempLogoImageSize : (logoImageSize || tempLogoImageSize || 32)}px`,
                  maxHeight: 55,
                  width: "auto",
                  objectFit: "contain",
                  borderRadius: getLogoRadiusStyle(isEditMode ? tempLogoImage : (logoImage || tempLogoImage)),
                }}
              />
              {isEditMode && (
                <TextField
                  type="number"
                  label="Logo Size (px)"
                  size="small"
                  value={tempLogoImageSize}
                  onChange={(e) => handleLogoImageSizeChange(e.target.value)}
                  sx={{ width: 120 }}
                  inputProps={{ min: 20, max: 100 }}
                />
              )}
            </Box>

            {/* Title & Description */}
            <Box sx={{ mb: 2 }}>
              <EditableText
                field="welcomeTitle"
                value={tempTextContent?.welcomeTitle}
                variant="h4"
                sx={{
                  fontWeight: 900,
                  letterSpacing: "-0.03em",
                  color: "#0F172A",
                  mb: 0.3,
                  ...header1,
                }}
                isEditMode={isEditMode}
                tempTextContent={tempTextContent}
                handleTextChange={handleTextChange}
                handleRestoreDefault={handleRestoreDefault}
              />
              <EditableText
                field="welcomeDescription"
                value={tempTextContent?.welcomeDescription}
                variant="body2"
                sx={{
                  color: "#64748B",
                  fontSize: "0.85rem",
                  lineHeight: 1.4,
                  ...header2,
                }}
                isEditMode={isEditMode}
                tempTextContent={tempTextContent}
                handleTextChange={handleTextChange}
                handleRestoreDefault={handleRestoreDefault}
              />
            </Box>

            {/* Form */}
            <form onSubmit={handleSubmit(onSubmit)} ref={formRef}>
              <DragDropContext
                onDragEnd={handleDragEnd}
                onDragStart={handleDragStart}
                onDragUpdate={handleDragUpdate}
              >
                <Droppable droppableId="signup-fields-modern">
                  {(provided) => (
                    <Box ref={provided.innerRef} {...provided.droppableProps}>
                      {fieldOrder.map((field) => renderModernSignupField(field))}
                      {provided.placeholder}
                    </Box>
                  )}
                </Droppable>
              </DragDropContext>

              {/* Terms and Conditions note */}
              <Box sx={{ my: 1.5, p: 1.2, borderRadius: "10px", background: "#F8FAFC", border: "1px solid #F1F5F9" }}>
                <EditableText
                  field="termsText"
                  value={tempTextContent?.termsText}
                  variant="caption"
                  sx={{
                    fontSize: "0.74rem",
                    color: "#64748B",
                    lineHeight: 1.4,
                    display: "block",
                  }}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                />
              </Box>

              {/* Submit CTA */}
              <LoadingButton
                fullWidth
                variant="contained"
                type={isEditMode ? "button" : "submit"}
                sx={{
                  py: 1.2,
                  borderRadius: "14px",
                  fontWeight: 800,
                  fontSize: "0.95rem",
                  letterSpacing: "0.01em",
                  textTransform: "none",
                  background: `linear-gradient(135deg, ${primaryColor} 0%, ${secondaryColor} 100%)`,
                  boxShadow: `0 10px 24px -6px ${alpha(primaryColor, 0.45)}`,
                  transition: "all 0.25s ease",
                  "&:hover": {
                    background: `linear-gradient(135deg, ${darken(primaryColor, 0.1)} 0%, ${darken(secondaryColor, 0.1)} 100%)`,
                    boxShadow: `0 14px 28px -4px ${alpha(primaryColor, 0.55)}`,
                    transform: "translateY(-1px)",
                  },
                }}
              >
                {isEditMode ? (
                  <TextField
                    value={tempTextContent?.signupButtonText}
                    onChange={(e) => handleTextChange("signupButtonText", e.target.value)}
                    variant="standard"
                    InputProps={{ disableUnderline: true }}
                    sx={{
                      input: {
                        textAlign: "center",
                        color: "#FFFFFF",
                        fontWeight: 800,
                      },
                    }}
                  />
                ) : (
                  textContent?.signupButtonText || "Create Vendor Account"
                )}
              </LoadingButton>

              {/* Bottom links */}
              <Box sx={{ mt: 2, textAlign: "center", display: "flex", flexDirection: "column", gap: 0.4 }}>
                <EditableText
                  field="loginText"
                  value={tempTextContent?.loginText}
                  variant="body2"
                  sx={{
                    fontSize: "0.82rem",
                    color: primaryColor,
                    cursor: "pointer",
                    fontWeight: 600,
                    "&:hover": { textDecoration: "underline" },
                  }}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                />
                <EditableText
                  field="backToHomeText"
                  value={tempTextContent?.backToHomeText}
                  variant="caption"
                  sx={{
                    fontSize: "0.75rem",
                    color: "#94A3B8",
                    cursor: "pointer",
                    "&:hover": { color: primaryColor, textDecoration: "underline" },
                  }}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                />
              </Box>
            </form>
          </Grid>
        </Grid>
      </ThemeProvider>
    </Paper>
  );
};

EditSignupComModern.propTypes = templateProps;

export default EditSignupComModern;
