import { useState } from "react";
import LoadingButton from "@mui/lab/LoadingButton";
import {
  PhotoCamera,
  Restore,
  LockOutlined,
  EmailOutlined,
  Visibility,
  VisibilityOff,
  CheckCircleOutline,
  ShieldOutlined,
  StarOutline,
  VerifiedUserOutlined,
} from "@mui/icons-material";
import {
  Box,
  Checkbox,
  Chip,
  FormControlLabel,
  Grid,
  IconButton,
  InputAdornment,
  Paper,
  TextField,
  ThemeProvider,
  Typography,
} from "@mui/material";
import { alpha, darken } from "@mui/material/styles";
import { DragDropContext, Draggable, Droppable } from "@hello-pangea/dnd";
import EditableText from "../../component/EditableText.jsx";
import { templateProps } from "../EditLoginCom.type.js";
import { getLogoRadiusStyle } from "../../../../utils/logoSettings.js";
import Lcaptcha from "../../../Login/Lcaptcha.jsx";

const EditLoginComModern = ({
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
  handleHeroImageUpload,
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
  rememberMe,
  setRememberMe,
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
  const togglePasswordVisibility = () => setShowPassword((prev) => !prev);

  // Modern styled custom form fields
  const renderModernFormField = (fieldInfo) => {
    const { id, component } = fieldInfo;

    let fieldContent;
    switch (component) {
      case "email":
        fieldContent = (
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.8 }}>
              <EditableText
                field="emailLabel"
                value={tempTextContent?.emailLabel || "Email Address"}
                variant="caption"
                sx={{
                  fontWeight: 700,
                  fontSize: "0.75rem",
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                  color: "#334155",
                  ...header2,
                }}
                isEditMode={isEditMode}
                tempTextContent={tempTextContent || {}}
                handleTextChange={handleTextChange || (() => {})}
                handleRestoreDefault={handleRestoreDefault || (() => {})}
              />
            </Box>

            <Box
              sx={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                background: "#F8FAFC",
                borderRadius: "14px",
                border: `1.5px solid ${errors?.email ? "#EF4444" : "#E2E8F0"}`,
                transition: "all 0.2s ease",
                px: 1.5,
                py: 0.5,
                "&:focus-within": {
                  borderColor: primaryColor,
                  background: "#FFFFFF",
                  boxShadow: `0 0 0 4px ${alpha(primaryColor, 0.12)}`,
                },
              }}
            >
              <EmailOutlined sx={{ color: "#94A3B8", mr: 1, fontSize: 20 }} />
              <input
                placeholder={
                  isEditMode
                    ? tempTextContent?.emailPlaceholder
                    : textContent?.emailPlaceholder || "name@company.com"
                }
                type="text"
                {...register("email")}
                style={{
                  width: "100%",
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontSize: "0.92rem",
                  color: "#0F172A",
                  padding: "8px 0",
                  fontFamily: "inherit",
                }}
              />
            </Box>

            {errors?.email && (
              <Typography variant="caption" sx={{ color: "#EF4444", mt: 0.5, display: "block", fontWeight: 500 }}>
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
                sx={{
                  mt: 0.8,
                  width: "100%",
                  "& .MuiInputBase-input": {
                    fontSize: "0.75rem",
                    color: "#64748B",
                  },
                }}
              />
            )}
          </Box>
        );
        break;

      case "password":
        fieldContent = (
          <Box sx={{ mb: 2 }}>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 0.8 }}>
              <EditableText
                field="passwordLabel"
                value={tempTextContent?.passwordLabel || "Password"}
                variant="caption"
                sx={{
                  fontWeight: 700,
                  fontSize: "0.75rem",
                  letterSpacing: "0.04em",
                  textTransform: "uppercase",
                  color: "#334155",
                  ...header2,
                }}
                isEditMode={isEditMode}
                tempTextContent={tempTextContent || {}}
                handleTextChange={handleTextChange || (() => {})}
                handleRestoreDefault={handleRestoreDefault || (() => {})}
              />
            </Box>

            <Box
              sx={{
                position: "relative",
                display: "flex",
                alignItems: "center",
                background: "#F8FAFC",
                borderRadius: "14px",
                border: `1.5px solid ${errors?.password ? "#EF4444" : "#E2E8F0"}`,
                transition: "all 0.2s ease",
                px: 1.5,
                py: 0.5,
                "&:focus-within": {
                  borderColor: primaryColor,
                  background: "#FFFFFF",
                  boxShadow: `0 0 0 4px ${alpha(primaryColor, 0.12)}`,
                },
              }}
            >
              <LockOutlined sx={{ color: "#94A3B8", mr: 1, fontSize: 20 }} />
              <input
                placeholder={
                  isEditMode
                    ? tempTextContent?.passwordPlaceholder
                    : textContent?.passwordPlaceholder || "••••••••"
                }
                type={showPassword ? "text" : "password"}
                {...register("password")}
                style={{
                  width: "100%",
                  border: "none",
                  outline: "none",
                  background: "transparent",
                  fontSize: "0.92rem",
                  color: "#0F172A",
                  padding: "8px 0",
                  fontFamily: "inherit",
                }}
              />
              <IconButton size="small" onClick={togglePasswordVisibility} sx={{ color: "#94A3B8" }}>
                {showPassword ? <VisibilityOff fontSize="small" /> : <Visibility fontSize="small" />}
              </IconButton>
            </Box>

            {errors?.password && (
              <Typography variant="caption" sx={{ color: "#EF4444", mt: 0.5, display: "block", fontWeight: 500 }}>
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
                sx={{
                  mt: 0.8,
                  width: "100%",
                  "& .MuiInputBase-input": {
                    fontSize: "0.75rem",
                    color: "#64748B",
                  },
                }}
              />
            )}
          </Box>
        );
        break;

      case "captcha":
        fieldContent = (
          <Box
            sx={{
              mt: 1.5,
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
              mb: 1,
              transition: "transform 0.2s ease",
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
        borderRadius: { xs: "16px", sm: "28px" },
        border: `1.5px solid ${alpha(primaryColor, 0.25)}`,
        boxShadow: `0 30px 60px -15px ${alpha(primaryColor, 0.15)}, 0 0 0 1px rgba(255, 255, 255, 0.8) inset`,
        background: `radial-gradient(circle at 10% 20%, ${alpha(primaryColor, 0.04)} 0%, transparent 40%), radial-gradient(circle at 90% 80%, ${alpha(secondaryColor, 0.05)} 0%, transparent 40%), #FFFFFF`,
      }}
    >
      <ThemeProvider theme={dynamicTheme}>
        <Grid container sx={{ minHeight: "58vh" }}>
          {/* Hero Section - Left Side */}
          <Grid
            item
            xs={12}
            md={6}
            sx={{
              display: { xs: "none", md: "flex" },
              flexDirection: "column",
              justifyContent: "space-between",
              p: 4.5,
              position: "relative",
              overflow: "hidden",
              backgroundImage: `linear-gradient(145deg, rgba(15, 23, 42, 0.6) 0%, rgba(15, 23, 42, 0.9) 100%), url("${encodeURI(
                isEditMode ? tempHeroImage?.preview : heroImage?.preview
              )}")`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              borderRadius: { md: "26px 0 0 26px" },
              color: "#FFFFFF",
            }}
          >
            {/* Ambient Aurora Glow */}
            <Box
              sx={{
                position: "absolute",
                top: -60,
                left: -60,
                width: 200,
                height: 200,
                borderRadius: "50%",
                background: `radial-gradient(circle, ${primaryColor} 0%, transparent 70%)`,
                filter: "blur(50px)",
                opacity: 0.6,
                pointerEvents: "none",
              }}
            />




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
                  id="hero-image-upload-modern"
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handleHeroImageUpload}
                />
                <Box
                  onClick={() => document.getElementById("hero-image-upload-modern").click()}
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
                    transition: "transform 0.2s ease",
                    "&:hover": { transform: "translateY(-1px)", backgroundColor: "#FFFFFF" },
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
            md={6}
            sx={{
              p: { xs: 2, sm: 4.5 },
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              background: "#FFFFFF",
            }}
          >
            {/* Header: Logo and Store Name */}
            <Box sx={{ mb: 2.5, display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1.5 }}>
              <Box
                component="img"
                src={isEditMode ? tempLogoImage?.preview : logoImage?.preview}
                alt="Logo"
                sx={{
                  height: `${isEditMode ? tempLogoImageSize : (logoImageSize || tempLogoImageSize || 50)}px`,
                  maxHeight: 65,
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

            {/* Welcome Title & Description */}
            <Box sx={{ mb: 3 }}>
              <EditableText
                field="welcomeTitle"
                value={tempTextContent?.welcomeTitle || "Welcome Back"}
                variant="h4"
                sx={{
                  fontWeight: 900,
                  letterSpacing: "-0.03em",
                  color: "#0F172A",
                  mb: 0.5,
                  ...header1,
                }}
                isEditMode={isEditMode}
                tempTextContent={tempTextContent || {}}
                handleTextChange={handleTextChange || (() => {})}
                handleRestoreDefault={handleRestoreDefault || (() => {})}
              />
              <EditableText
                field="welcomeDescription"
                value={tempTextContent?.welcomeDescription || "Please enter your details to access your account."}
                variant="body2"
                sx={{
                  color: "#64748B",
                  fontSize: "0.9rem",
                  lineHeight: 1.5,
                  ...header2,
                }}
                isEditMode={isEditMode}
                tempTextContent={tempTextContent || {}}
                handleTextChange={handleTextChange || (() => {})}
                handleRestoreDefault={handleRestoreDefault || (() => {})}
              />
            </Box>

            {/* Draggable Form Fields */}
            <form onSubmit={handleSubmit(onSubmit)} ref={formRef}>
              <DragDropContext
                onDragEnd={handleDragEnd}
                onDragStart={handleDragStart}
                onDragUpdate={handleDragUpdate}
              >
                <Droppable droppableId="login-fields-modern">
                  {(provided) => (
                    <Box ref={provided.innerRef} {...provided.droppableProps}>
                      {fieldOrder.map((field) => renderModernFormField(field))}
                      {provided.placeholder}
                    </Box>
                  )}
                </Droppable>
              </DragDropContext>

              {/* Actions row: Remember Me & Forgot Password */}
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  flexWrap: "wrap",
                  gap: 1,
                  my: 1.5,
                }}
              >
                <FormControlLabel
                  control={
                    <Checkbox
                      checked={rememberMe}
                      onChange={(e) => setRememberMe(e.target.checked)}
                      size="small"
                      sx={{
                        color: "#CBD5E1",
                        "&.Mui-checked": { color: primaryColor },
                      }}
                    />
                  }
                  label={
                    <Typography variant="body2" sx={{ fontSize: "0.82rem", color: "#475569", fontWeight: 500 }}>
                      Remember me
                    </Typography>
                  }
                />

                <EditableText
                  field="forgotPasswordText"
                  value={tempTextContent?.forgotPasswordText || "Forgot Password?"}
                  variant="caption"
                  sx={{
                    fontWeight: 700,
                    fontSize: "0.8rem",
                    color: primaryColor,
                    cursor: "pointer",
                    "&:hover": { textDecoration: "underline" },
                  }}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent || {}}
                  handleTextChange={handleTextChange || (() => {})}
                  handleRestoreDefault={handleRestoreDefault || (() => {})}
                />
              </Box>

              {/* Sign In CTA Button */}
              <LoadingButton
                fullWidth
                variant="contained"
                type={isEditMode ? "button" : "submit"}
                sx={{
                  mt: 1.5,
                  py: 1.3,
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
                    value={tempTextContent?.loginButtonText}
                    onChange={(e) => handleTextChange("loginButtonText", e.target.value)}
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
                  textContent?.loginButtonText || "Sign in to Store"
                )}
              </LoadingButton>

              {/* Bottom links */}
              <Box sx={{ mt: 2.5, textAlign: "center", display: "flex", flexDirection: "column", gap: 0.5 }}>
                <EditableText
                  field="registerText"
                  value={tempTextContent?.registerText || "Don't have an account? Sign up"}
                  variant="body2"
                  sx={{
                    fontSize: "0.85rem",
                    color: "#64748B",
                    cursor: "pointer",
                    fontWeight: 500,
                    "&:hover": { color: primaryColor, textDecoration: "underline" },
                  }}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent || {}}
                  handleTextChange={handleTextChange || (() => {})}
                  handleRestoreDefault={handleRestoreDefault || (() => {})}
                />
                <EditableText
                  field="backToHomeText"
                  value={tempTextContent?.backToHomeText || "Back to Homepage"}
                  variant="caption"
                  sx={{
                    fontSize: "0.78rem",
                    color: "#94A3B8",
                    cursor: "pointer",
                    "&:hover": { color: primaryColor, textDecoration: "underline" },
                  }}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent || {}}
                  handleTextChange={handleTextChange || (() => {})}
                  handleRestoreDefault={handleRestoreDefault || (() => {})}
                />
              </Box>
            </form>
          </Grid>
        </Grid>
      </ThemeProvider>
    </Paper>
  );
};

EditLoginComModern.propTypes = templateProps;

export default EditLoginComModern;
