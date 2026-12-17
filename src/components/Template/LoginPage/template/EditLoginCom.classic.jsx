import LoadingButton from "@mui/lab/LoadingButton";
import {
  PhotoCamera,
  Restore,
  FormatAlignLeft,
  FormatAlignRight,
} from "@mui/icons-material";
import {
  Box,
  Button,
  ButtonGroup,
  Divider,
  Grid,
  IconButton,
  Paper,
  TextField,
  ThemeProvider,
  Tooltip,
  Typography,
} from "@mui/material";
import { darken } from "@mui/material/styles";
import { DragDropContext, Droppable } from "@hello-pangea/dnd";
import EditableText from "../../component/EditableText.jsx";
import { templateProps } from "../EditLoginCom.type.js";
import { getLogoRadiusStyle } from "../../../../utils/logoSettings.js";
import loginHero from "../../../../assets/images/heroAvatar.png";

// Radiant sunburst brand icon matching the reference design
const SunburstIcon = ({ color = "#FF7A00", size = 36 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 40 40"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    style={{ display: "block" }}
  >
    <circle cx="20" cy="20" r="4.2" fill={color} />
    {[0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5, 180, 202.5, 225, 247.5, 270, 292.5, 315, 337.5].map(
      (angle, i) => (
        <rect
          key={i}
          x="18.5"
          y="2.5"
          width="3"
          height="8.5"
          rx="1.5"
          fill={color}
          transform={`rotate(${angle} 20 20)`}
        />
      )
    )}
  </svg>
);

const EditLoginComClassic = ({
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
  renderFormField,
  fieldOrder,
  handleDragEnd,
  handleDragStart,
  handleDragUpdate,
  control,
  errors,
  register,
  setValue,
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
  if (isLoading) return null;

  const primaryColor = selectedColorPalette?.primary || "#FF7A00";

  const resolveHeroSrc = (img) => {
    if (!img) return null;
    if (typeof img === "string" && img.trim()) return img;
    if (typeof img?.preview === "string" && img.preview.trim()) return img.preview;
    if (typeof img?.file === "string" && img.file.trim()) return img.file;
    return null;
  };

  // Poster image resolution with fallback to default hero
  const heroImgSrc =
    resolveHeroSrc(isEditMode ? tempHeroImage : heroImage) ||
    resolveHeroSrc(heroImage) ||
    resolveHeroSrc(tempHeroImage) ||
    loginHero;

  // Logo resolution & sizing
  const logoImgSrc = isEditMode
    ? tempLogoImage?.preview || tempLogoImage
    : logoImage?.preview || logoImage;

  const currentLogoSize = isEditMode
    ? (tempLogoImageSize || logoImageSize || 50)
    : (logoImageSize || tempLogoImageSize || 50);

  // Image position: user can move poster to "left" or "right"
  const imagePosition = tempTextContent?.imagePosition || textContent?.imagePosition || "left";
  const isRight = imagePosition === "right";

  const handlePositionToggle = (pos) => {
    if (handleTextChange) {
      handleTextChange("imagePosition", pos);
    }
  };

  return (
    <ThemeProvider theme={dynamicTheme || theme}>
      <Box
        sx={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          p: { xs: 1.5, sm: 3, md: 5 },
          bgcolor: "#241915", // Rich chocolate background framing the white container
        }}
      >
        <Paper
          elevation={0}
          sx={{
            width: "100%",
            maxWidth: 960,
            borderRadius: { xs: "16px", sm: "28px" },
            overflow: "hidden",
            bgcolor: "#FFFFFF",
            boxShadow: "0 25px 60px -15px rgba(0,0,0,0.35)",
            p: { xs: 2, sm: 3.5, md: 4 },
          }}
        >
          {/* Admin Layout & Move Image Position Bar (in edit mode) */}
          {isEditMode && (
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: 1.5,
                mb: 3,
                pb: 2,
                borderBottom: "1px dashed #E2E8F0",
              }}
            >
              <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
                <Typography
                  variant="caption"
                  sx={{ fontWeight: 800, color: "#475569", textTransform: "uppercase" }}
                >
                  Poster Position:
                </Typography>
                <ButtonGroup size="small">
                  <Button
                    variant={!isRight ? "contained" : "outlined"}
                    onClick={() => handlePositionToggle("left")}
                    startIcon={<FormatAlignLeft sx={{ fontSize: 14 }} />}
                    sx={{
                      textTransform: "none",
                      fontSize: "0.74rem",
                      fontWeight: 700,
                      py: 0.3,
                      px: 1.2,
                      bgcolor: !isRight ? primaryColor : "transparent",
                      color: !isRight ? "#FFFFFF" : primaryColor,
                      borderColor: primaryColor,
                      "&:hover": {
                        bgcolor: !isRight ? primaryColor : `${primaryColor}15`,
                        borderColor: primaryColor,
                      },
                    }}
                  >
                    Image on Left
                  </Button>
                  <Button
                    variant={isRight ? "contained" : "outlined"}
                    onClick={() => handlePositionToggle("right")}
                    startIcon={<FormatAlignRight sx={{ fontSize: 14 }} />}
                    sx={{
                      textTransform: "none",
                      fontSize: "0.74rem",
                      fontWeight: 700,
                      py: 0.3,
                      px: 1.2,
                      bgcolor: isRight ? primaryColor : "transparent",
                      color: isRight ? "#FFFFFF" : primaryColor,
                      borderColor: primaryColor,
                      "&:hover": {
                        bgcolor: isRight ? primaryColor : `${primaryColor}15`,
                        borderColor: primaryColor,
                      },
                    }}
                  >
                    Image on Right
                  </Button>
                </ButtonGroup>
              </Box>

              {/* Upload Poster controls */}
              <Box sx={{ display: "flex", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
                <input
                  id="hero-image-upload-login"
                  type="file"
                  accept="image/*"
                  style={{ display: "none" }}
                  onChange={handleHeroImageUpload}
                />
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<PhotoCamera sx={{ fontSize: 15 }} />}
                  onClick={() => document.getElementById("hero-image-upload-login").click()}
                  sx={{
                    textTransform: "none",
                    fontSize: "0.74rem",
                    fontWeight: 700,
                    py: 0.3,
                    borderColor: "#CBD5E1",
                    color: "#475569",
                  }}
                >
                  Change Poster
                </Button>
                {handleRestoreHero && (
                  <Tooltip title="Restore Default Poster">
                    <IconButton size="small" onClick={handleRestoreHero} sx={{ color: "#94A3B8" }}>
                      <Restore sx={{ fontSize: 18 }} />
                    </IconButton>
                  </Tooltip>
                )}
              </Box>
            </Box>
          )}

          <Grid
            container
            spacing={{ xs: 3, md: 4 }}
            sx={{
              flexDirection: { xs: "column", md: isRight ? "row-reverse" : "row" },
              alignItems: "stretch",
            }}
          >
            {/* Poster Card Section */}
            <Grid item xs={12} md={5.5} sx={{ display: "flex" }}>
              <Box
                sx={{
                  width: "100%",
                  minHeight: { xs: 340, md: 520 },
                  borderRadius: "20px",
                  overflow: "hidden",
                  position: "relative",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                  p: { xs: 3.5, sm: 4.5, md: 5 },
                  bgcolor: "#0B0B0E",
                  boxShadow: "0 12px 32px rgba(0,0,0,0.12)",
                }}
              >
                {/* Poster Image */}
                {heroImgSrc ? (
                  <Box
                    component="img"
                    src={heroImgSrc}
                    alt="Poster"
                    onError={(e) => {
                      if (e.target.src !== loginHero) {
                        e.target.src = loginHero;
                      }
                    }}
                    sx={{
                      position: "absolute",
                      inset: 0,
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      zIndex: 0,
                    }}
                  />
                ) : (
                  <>
                    <Box
                      sx={{
                        position: "absolute",
                        bottom: 0,
                        left: "10%",
                        width: "18%",
                        height: "48%",
                        background: `linear-gradient(to top, ${primaryColor}E6 0%, ${primaryColor}66 50%, transparent 100%)`,
                        filter: "blur(14px)",
                        opacity: 0.85,
                        pointerEvents: "none",
                      }}
                    />
                    <Box
                      sx={{
                        position: "absolute",
                        bottom: 0,
                        left: "26%",
                        width: "20%",
                        height: "64%",
                        background: `linear-gradient(to top, #FF7A00 0%, ${primaryColor}99 60%, transparent 100%)`,
                        filter: "blur(18px)",
                        opacity: 0.9,
                        pointerEvents: "none",
                      }}
                    />
                    <Box
                      sx={{
                        position: "absolute",
                        bottom: 0,
                        left: "44%",
                        width: "16%",
                        height: "42%",
                        background: `linear-gradient(to top, ${primaryColor}CC 0%, ${primaryColor}4D 50%, transparent 100%)`,
                        filter: "blur(16px)",
                        opacity: 0.75,
                        pointerEvents: "none",
                      }}
                    />
                    <Box
                      sx={{
                        position: "absolute",
                        bottom: 0,
                        left: 0,
                        right: 0,
                        height: "40%",
                        background: `radial-gradient(ellipse at bottom left, ${primaryColor}55 0%, transparent 70%)`,
                        pointerEvents: "none",
                      }}
                    />
                  </>
                )}
              </Box>
            </Grid>

            {/* Form Section */}
            <Grid
              item
              xs={12}
              md={6.5}
              sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                px: { xs: 1, sm: 2, md: 3 },
                py: { xs: 1, md: 2 },
              }}
            >
              {/* Brand Logo / Sunburst Icon */}
              <Box sx={{ mb: 2, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: "center", }}>
                {logoImgSrc ? (
                  <Box
                    component="img"
                    src={logoImgSrc}
                    alt="Logo"
                    sx={{
                      width: `${currentLogoSize}px`,
                      height: `${currentLogoSize}px`,
                      objectFit: "contain",
                      mb: 1.5,
                      border: isEditMode
                        ? `2px dashed ${selectedColorPalette?.primary || "#4EC25C"}`
                        : "none",
                      borderRadius: getLogoRadiusStyle(isEditMode ? tempLogoImage : (logoImage || tempLogoImage)),
                      p: isEditMode ? 0.5 : 0,
                    }}
                  />
                ) : (
                  <Box sx={{ mb: 1.5 }}>
                    <SunburstIcon color={primaryColor} size={38} />
                  </Box>
                )}

                {isEditMode && handleLogoImageSizeChange && (
                  <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1.5 }}>
                    <Typography variant="caption" sx={{ color: "#64748B", fontWeight: 600 }}>
                      Logo Size:
                    </Typography>
                    <TextField
                      type="number"
                      size="small"
                      value={tempLogoImageSize ?? currentLogoSize ?? ""}
                      onChange={(e) => handleLogoImageSizeChange(e.target.value)}
                      inputProps={{ min: 16, max: 256 }}
                      sx={{ width: 70 }}
                    />
                    <Typography variant="caption" sx={{ color: "#64748B" }}>
                      px
                    </Typography>
                  </Box>
                )}

                <EditableText
                  field="welcomeTitle"
                  value={tempTextContent?.welcomeTitle || textContent?.welcomeTitle || "Get Started"}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                  handleRestoreDefault={handleRestoreDefault}
                  variant="h4"
                  sx={{
                    fontWeight: 800,
                    letterSpacing: "-0.02em",
                    fontSize: `${header1?.size || 22}px`,
                    fontFamily: header1?.font || "inherit",
                    color:
                      header1?.color ||
                      selectedColorPalette?.accent ||
                      theme.palette?.text?.primary ||
                      "#0F172A",
                    mb: 0.5,
                  }}
                />

                <EditableText
                  field="welcomeDescription"
                  value={
                    tempTextContent?.welcomeDescription ||
                    textContent?.welcomeDescription ||
                    "Welcome to HexaStudio — Let's get started"
                  }
                  multiline={true}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                  handleRestoreDefault={handleRestoreDefault}
                  sx={{
                    fontSize: `${header3?.size || 13}px`,
                    fontFamily: header3?.font || "inherit",
                    color:
                      header3?.color ||
                      selectedColorPalette?.accent ||
                      theme.palette?.text?.secondary ||
                      "#64748B",
                    lineHeight: 1.3,
                    mt: 0.5,
                  }}
                />

                <Divider sx={{ borderColor: "#F1F5F9" }} />
              </Box>

              {/* Form & Draggable Inputs via default renderFormField */}
              <Box
                component="form"
                ref={formRef}
                onSubmit={
                  !isEditMode && handleSubmit ? handleSubmit(onSubmit) : (e) => e.preventDefault()
                }
                sx={{ width: "100%" }}
              >
                <DragDropContext
                  onDragEnd={handleDragEnd}
                  onDragStart={handleDragStart}
                  onDragUpdate={handleDragUpdate}
                >
                  <Droppable droppableId="form-fields" isDropDisabled={!isEditMode}>
                    {(provided, snapshot) => (
                      <Box
                        {...provided.droppableProps}
                        ref={provided.innerRef}
                        sx={{
                          display: "flex",
                          flexDirection: "column",
                          fontSize: "12px",
                          fontFamily: header3?.font || "Arial",
                          mb: 1.5,
                          minHeight: snapshot.isDraggingOver ? "200px" : "auto",
                          transition: "min-height 0.2s ease",
                          p: snapshot.isDraggingOver ? 1 : 0,
                          border: snapshot.isDraggingOver
                            ? `2px dashed ${primaryColor}`
                            : "2px dashed transparent",
                          borderRadius: snapshot.isDraggingOver ? "4px" : "0",
                        }}
                      >
                        {(fieldOrder || []).map((fieldInfo, index) =>
                          renderFormField ? renderFormField(fieldInfo, index) : null
                        )}
                        {provided.placeholder}
                      </Box>
                    )}
                  </Droppable>
                </DragDropContext>

                {/* Remember Me & Forgot Password Row */}
                <Box
                  sx={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "space-between",
                    flexWrap: "wrap",
                    gap: 1,
                    mb: 2,
                    mt: 1,
                  }}
                >
                  <Box display="flex" alignItems="center">
                    <input
                      type="checkbox"
                      checked={rememberMe}
                      onChange={() => setRememberMe && setRememberMe(!rememberMe)}
                      style={{
                        marginRight: "6px",
                        accentColor: primaryColor,
                        cursor: "pointer",
                      }}
                    />
                    <EditableText
                      field="rememberMeText"
                      value={tempTextContent?.rememberMeText || textContent?.rememberMeText || "Remember me"}
                      isEditMode={isEditMode}
                      tempTextContent={tempTextContent}
                      handleTextChange={handleTextChange}
                      handleRestoreDefault={handleRestoreDefault}
                      sx={{
                        fontSize: { xs: "9px", sm: "11px" },
                        color: selectedColorPalette?.accent || theme.palette?.text?.primary || "#64748B",
                        fontFamily: header3?.font || "inherit",
                      }}
                    />
                  </Box>

                  <Box>
                    <EditableText
                      field="forgotPasswordText"
                      value={
                        tempTextContent?.forgotPasswordText ||
                        textContent?.forgotPasswordText ||
                        "Forgot password?"
                      }
                      isEditMode={isEditMode}
                      tempTextContent={tempTextContent}
                      handleTextChange={handleTextChange}
                      handleRestoreDefault={handleRestoreDefault}
                      sx={{
                        cursor: "pointer",
                        color: primaryColor,
                        fontSize: { xs: "9px", sm: "11px" },
                        fontWeight: 600,
                        fontFamily: header3?.font || "inherit",
                        "&:hover": { textDecoration: "underline" },
                      }}
                    />
                  </Box>
                </Box>

                {/* Submit Action Button */}
                <Box sx={{ textAlign: "center", width: "100%" }}>
                  <LoadingButton
                    fullWidth
                    size="medium"
                    type="submit"
                    variant="contained"
                    loading={isLoading}
                    disabled={isEditMode}
                    sx={{
                      py: 1.3,
                      borderRadius: "8px",
                      bgcolor: primaryColor,
                      color: "#FFFFFF",
                      fontWeight: 700,
                      fontSize: { xs: "0.85rem", sm: "0.95rem" },
                      textTransform: "none",
                      boxShadow: "none",
                      fontFamily: header2?.font || "inherit",
                      transition: "all 0.25s ease",
                      "&:hover": {
                        bgcolor: darken(primaryColor, 0.15),
                        boxShadow: `0 4px 14px ${primaryColor}40`,
                        transform: "translateY(-1px)",
                      },
                      "&:disabled": {
                        bgcolor: primaryColor,
                        opacity: 0.6,
                        color: "#FFFFFF",
                      },
                    }}
                  >
                    {isEditMode ? (
                      <TextField
                        value={tempTextContent?.loginButtonText || textContent?.loginButtonText || "Create new account"}
                        onChange={(e) => handleTextChange("loginButtonText", e.target.value)}
                        variant="standard"
                        size="small"
                        sx={{
                          "& .MuiInput-underline:before": { display: "none" },
                          "& .MuiInput-underline:after": { display: "none" },
                          "& .MuiInputBase-input": {
                            color: "#FFFFFF",
                            fontSize: { xs: "0.85rem", sm: "0.95rem" },
                            fontWeight: 700,
                            textAlign: "center",
                            padding: 0,
                          },
                        }}
                      />
                    ) : (
                      textContent?.loginButtonText || "Create new account"
                    )}
                  </LoadingButton>

                  {/* Register & Back to Home Links */}
                  <Box sx={{ mt: 2.5 }}>
                    <EditableText
                      field="registerText"
                      value={tempTextContent?.registerText || textContent?.registerText || "Already have account? Login"}
                      isEditMode={isEditMode}
                      tempTextContent={tempTextContent}
                      handleTextChange={handleTextChange}
                      handleRestoreDefault={handleRestoreDefault}
                      sx={{
                        textAlign: "center",
                        fontSize: { xs: "9px", sm: "11px" },
                        color: selectedColorPalette?.accent || theme.palette?.text?.secondary || "#64748B",
                        cursor: "pointer",
                        fontFamily: header3?.font || "inherit",
                        "&:hover": {
                          textDecoration: "underline",
                          color: primaryColor,
                        },
                      }}
                    />
                  </Box>

                  <Box sx={{ mt: 1 }}>
                    <EditableText
                      field="backToHomeText"
                      value={tempTextContent?.backToHomeText || textContent?.backToHomeText || "← Back to Store"}
                      isEditMode={isEditMode}
                      tempTextContent={tempTextContent}
                      handleTextChange={handleTextChange}
                      handleRestoreDefault={handleRestoreDefault}
                      sx={{
                        textAlign: "center",
                        fontSize: { xs: "9px", sm: "10px" },
                        color: selectedColorPalette?.accent || theme.palette?.text?.secondary || "#94A3B8",
                        cursor: "pointer",
                        fontFamily: header3?.font || "inherit",
                        "&:hover": {
                          textDecoration: "underline",
                          color: primaryColor,
                        },
                      }}
                    />
                  </Box>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Paper>
      </Box>
    </ThemeProvider>
  );
};

EditLoginComClassic.propTypes = templateProps;

export default EditLoginComClassic;
