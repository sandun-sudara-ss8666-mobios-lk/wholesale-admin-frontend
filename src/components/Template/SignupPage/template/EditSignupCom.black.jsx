import {useState} from "react";
import LoadingButton from "@mui/lab/LoadingButton";
import {PhotoCamera, Restore, Visibility, VisibilityOff} from "@mui/icons-material";
import {Box, Card, IconButton, Paper, TextField, ThemeProvider, Typography} from "@mui/material";
import {DragDropContext, Draggable, Droppable} from "@hello-pangea/dnd";
import EditableText from "../../component/EditableText.jsx";
import {templateProps} from "../EditSignupCom.type.js";
import {getLogoRadiusStyle} from "../../../../utils/logoSettings.js";
import Lcaptcha from "../../../Login/Lcaptcha.jsx";

const AuthCard = ({primaryColor, children}) => (
  <Card
    sx={{
      position: "relative",
      width: "100%",
      maxWidth: 560,
      p: { xs: 2, sm: 4 },
      backgroundColor: "rgba(30,30,30,0.8)",
      backdropFilter: "blur(10px)",
      border: `1px solid ${primaryColor}`,
      boxShadow: 6,
    }}
  >
    <Box
      sx={{
        position: "absolute",
        top: 0,
        left: 0,
        right: 0,
        height: "1px",
        background: `linear-gradient(to right, transparent, ${primaryColor}, transparent)`,
      }}
    />
    {children}
  </Card>
);

const EditSignupComBlack = ({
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
  buttonSettings,
}) => {
  const primaryColor = selectedColorPalette?.primary || "#4EC25C";
  const [showPassword, setShowPassword] = useState(false);

  const titleFontFamily = header1?.font || "serif";
  const titleFontSize = header1?.size ? `${header1.size}px` : "2rem";
  const titleFontWeight = header1?.style?.toLowerCase()?.includes("bold") ? 700 : (header1?.style?.toLowerCase()?.includes("regular") ? 400 : 700);
  const titleFontStyle = header1?.style?.toLowerCase()?.includes("italic") ? "italic" : "normal";
  const titleColor = header1?.color || primaryColor;

  const subtitleFontFamily = header3?.font || "inherit";
  const subtitleFontSize = header3?.size ? `${header3.size}px` : "0.875rem";
  const subtitleFontWeight = header3?.style?.toLowerCase()?.includes("bold") ? 700 : (header3?.style?.toLowerCase()?.includes("regular") ? 400 : 400);
  const subtitleFontStyle = header3?.style?.toLowerCase()?.includes("italic") ? "italic" : "normal";
  const subtitleColor = header3?.color || "#cccccc";

  const labelFontFamily = header2?.font || "inherit";
  const labelFontSize = header2?.size ? `${header2.size}px` : "13px";
  const labelFontWeight = header2?.style?.toLowerCase()?.includes("bold") ? 700 : (header2?.style?.toLowerCase()?.includes("regular") ? 400 : 500);
  const labelFontStyle = header2?.style?.toLowerCase()?.includes("italic") ? "italic" : "normal";
  const labelColor = header2?.color || "#cccccc";
  const labelSx = {
    fontFamily: labelFontFamily,
    fontSize: labelFontSize,
    fontWeight: labelFontWeight,
    fontStyle: labelFontStyle,
    color: labelColor,
  };
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const inputStyle = {
    width: "100%",
    padding: 12,
    borderRadius: 8,
    border: "1px solid #333",
    backgroundColor: "#000000",
    color: "#fff",
    outline: "none",
    boxSizing: "border-box",
  };

  const renderBlackFormField = (fieldInfo, index) => {
    const {id, component} = fieldInfo;

    let fieldContent;
    switch (component) {
      case "nameFields":
        fieldContent = (
          <Box sx={{display: "flex", flexDirection: {xs: "column", sm: "row"}, gap: 1.5, mb: 2}}>
            <Box sx={{flex: 1, minWidth: 0}}>
              <Box sx={{mb: 0.5}}>
                <EditableText
                  field="firstNameLabel"
                  value={tempTextContent?.firstNameLabel}
                  sx={labelSx}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                  handleRestoreDefault={handleRestoreDefault}
                />
              </Box>
              <input
                placeholder={isEditMode ? tempTextContent?.firstNamePlaceholder : (textContent?.firstNamePlaceholder || tempTextContent?.firstNamePlaceholder)}
                type="text"
                {...register("firstName")}
                style={inputStyle}
              />
              {isEditMode && (
                <TextField
                  value={tempTextContent?.firstNamePlaceholder}
                  onChange={(e) => handleTextChange("firstNamePlaceholder", e.target.value)}
                  variant="standard"
                  size="small"
                  placeholder="Edit Placeholder"
                  sx={{
                    mt: 1,
                    width: "100%",
                    "& .MuiInputBase-input": {fontSize: "0.75rem", color: "#fff", WebkitTextFillColor: "#fff !important"},
                  }}
                />
              )}
            </Box>
            <Box sx={{flex: 1, minWidth: 0}}>
              <Box sx={{mb: 0.5}}>
                <EditableText
                  field="lastNameLabel"
                  value={tempTextContent?.lastNameLabel}
                  sx={labelSx}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                  handleRestoreDefault={handleRestoreDefault}
                />
              </Box>
              <input
                placeholder={isEditMode ? tempTextContent?.lastNamePlaceholder : (textContent?.lastNamePlaceholder || tempTextContent?.lastNamePlaceholder)}
                type="text"
                {...register("lastName")}
                style={inputStyle}
              />
              {isEditMode && (
                <TextField
                  value={tempTextContent?.lastNamePlaceholder}
                  onChange={(e) => handleTextChange("lastNamePlaceholder", e.target.value)}
                  variant="standard"
                  size="small"
                  placeholder="Edit Placeholder"
                  sx={{
                    mt: 1,
                    width: "100%",
                    "& .MuiInputBase-input": {fontSize: "0.75rem", color: "#fff", WebkitTextFillColor: "#fff !important"},
                  }}
                />
              )}
            </Box>
          </Box>
        );
        break;

      case "contactFields":
        fieldContent = (
          <Box sx={{display: "flex", flexDirection: {xs: "column", sm: "row"}, gap: 1.5, mb: 2}}>
            <Box sx={{flex: 1, minWidth: 0}}>
              <EditableText
                field="emailLabel"
                value={tempTextContent?.emailLabel}
                sx={{...labelSx, mb: 0.5}}
                isEditMode={isEditMode}
                tempTextContent={tempTextContent}
                handleTextChange={handleTextChange}
                handleRestoreDefault={handleRestoreDefault}
              />
              <input
                placeholder={isEditMode ? tempTextContent?.emailPlaceholder : (textContent?.emailPlaceholder || tempTextContent?.emailPlaceholder)}
                type="text"
                {...register("email")}
                style={inputStyle}
              />
              {isEditMode && (
                <TextField
                  value={tempTextContent?.emailPlaceholder}
                  onChange={(e) => handleTextChange("emailPlaceholder", e.target.value)}
                  variant="standard"
                  size="small"
                  placeholder="Edit Placeholder"
                  sx={{
                    mt: 1,
                    width: "100%",
                    "& .MuiInputBase-input": {fontSize: "0.75rem", color: "#fff", WebkitTextFillColor: "#fff !important"},
                  }}
                />
              )}
            </Box>
            <Box sx={{flex: 1, minWidth: 0}}>
              <EditableText
                field="phoneLabel"
                value={tempTextContent?.phoneLabel}
                sx={{...labelSx, mb: 0.5}}
                isEditMode={isEditMode}
                tempTextContent={tempTextContent}
                handleTextChange={handleTextChange}
                handleRestoreDefault={handleRestoreDefault}
              />
              <input
                placeholder={isEditMode ? tempTextContent?.phonePlaceholder : (textContent?.phonePlaceholder || tempTextContent?.phonePlaceholder)}
                type="text"
                {...register("phoneNumber")}
                style={inputStyle}
              />
              {isEditMode && (
                <TextField
                  value={tempTextContent?.phonePlaceholder}
                  onChange={(e) => handleTextChange("phonePlaceholder", e.target.value)}
                  variant="standard"
                  size="small"
                  placeholder="Edit Placeholder"
                  sx={{
                    mt: 1,
                    width: "100%",
                    "& .MuiInputBase-input": {fontSize: "0.75rem", color: "#fff", WebkitTextFillColor: "#fff !important"},
                  }}
                />
              )}
            </Box>
          </Box>
        );
        break;

      case "passwordFields":
        fieldContent = (
          <Box sx={{display: "flex", flexDirection: {xs: "column", sm: "row"}, gap: 1.5, mb: 2}}>
            <Box sx={{flex: 1, minWidth: 0}}>
              <EditableText
                field="passwordLabel"
                value={tempTextContent?.passwordLabel}
                sx={{...labelSx, mb: 0.5}}
                isEditMode={isEditMode}
                tempTextContent={tempTextContent}
                handleTextChange={handleTextChange}
                handleRestoreDefault={handleRestoreDefault}
              />
              <Box sx={{position: "relative"}}>
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder={isEditMode ? tempTextContent?.passwordPlaceholder : (textContent?.passwordPlaceholder || tempTextContent?.passwordPlaceholder)}
                  {...register("password")}
                  style={{...inputStyle, paddingRight: 40}}
                />
                <IconButton
                  onClick={() => setShowPassword(!showPassword)}
                  sx={{position: "absolute", right: 5, top: 5, color: primaryColor}}
                  size="small"
                >
                  {showPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </Box>
              {isEditMode && (
                <TextField
                  value={tempTextContent?.passwordPlaceholder}
                  onChange={(e) => handleTextChange("passwordPlaceholder", e.target.value)}
                  variant="standard"
                  size="small"
                  placeholder="Edit Placeholder"
                  sx={{
                    mt: 1,
                    width: "100%",
                    "& .MuiInputBase-input": {fontSize: "0.75rem", color: "#fff", WebkitTextFillColor: "#fff !important"},
                  }}
                />
              )}
            </Box>
            <Box sx={{flex: 1, minWidth: 0}}>
              <EditableText
                field="confirmPasswordLabel"
                value={tempTextContent?.confirmPasswordLabel}
                sx={{...labelSx, mb: 0.5}}
                isEditMode={isEditMode}
                tempTextContent={tempTextContent}
                handleTextChange={handleTextChange}
                handleRestoreDefault={handleRestoreDefault}
              />
              <Box sx={{position: "relative"}}>
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  placeholder={isEditMode ? tempTextContent?.confirmPasswordPlaceholder : (textContent?.confirmPasswordPlaceholder || tempTextContent?.confirmPasswordPlaceholder)}
                  {...register("confirmPassword")}
                  style={{...inputStyle, paddingRight: 40}}
                />
                <IconButton
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  sx={{position: "absolute", right: 5, top: 5, color: primaryColor}}
                  size="small"
                >
                  {showConfirmPassword ? <VisibilityOff /> : <Visibility />}
                </IconButton>
              </Box>
              {isEditMode && (
                <TextField
                  value={tempTextContent?.confirmPasswordPlaceholder}
                  onChange={(e) => handleTextChange("confirmPasswordPlaceholder", e.target.value)}
                  variant="standard"
                  size="small"
                  placeholder="Edit Placeholder"
                  sx={{
                    mt: 1,
                    width: "100%",
                    "& .MuiInputBase-input": {fontSize: "0.75rem", color: "#fff", WebkitTextFillColor: "#fff !important"},
                  }}
                />
              )}
            </Box>
          </Box>
        );
        break;

      case "captcha":
        fieldContent = (
          <Box sx={{mb: 2, mt: isEditMode ? 2 : 0}}>
            <Lcaptcha
              formRef={formRef}
              register={register}
              setValue={setValue}
              error={errors?.captcha}
              sx={{
                "& .MuiInputBase-root": {width: "100%"},
                "& .MuiFormControl-root": {width: "100%"},
                "& input": {
                  background: "#111 !important",
                  color: "#fff !important",
                  border: "1px solid #333 !important",
                  borderRadius: "8px !important",
                  padding: "12px !important",
                },
              }}
            />
          </Box>
        );
        break;

      default:
        return null;
    }

    return (
      <Draggable draggableId={id} index={index} key={id}>
        {(provided, snapshot) => (
          <Box
            ref={provided.innerRef}
            {...provided.draggableProps}
            {...provided.dragHandleProps}
            sx={{
              mb: snapshot.isDragging ? 2 : 0,
              transform: snapshot.isDragging ? "rotate(1deg)" : "none",
              transition: snapshot.isDragging ? "none" : "transform 0.2s ease",
              boxShadow: snapshot.isDragging ? `0 8px 25px rgba(0,0,0,0.5)` : "none",
              cursor: snapshot.isDragging ? "grabbing" : "grab",
              zIndex: snapshot.isDragging ? 1000 : 1,
              backgroundColor: snapshot.isDragging ? "rgba(30,30,30,0.95)" : "transparent",
              borderRadius: snapshot.isDragging ? "8px" : "0",
              padding: snapshot.isDragging ? "8px" : "0",
            }}
          >
            {fieldContent}
          </Box>
        )}
      </Draggable>
    );
  };

  return (
    <Paper
      elevation={10}
      sx={{
        position: "relative",
        overflow: "hidden",
        border: `2px solid ${primaryColor}`,
      }}
    >
      <Box
        sx={{
          minHeight: "50vh",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          alignItems: "center",
          background: heroImage?.preview && !isEditMode
            ? `linear-gradient(to bottom, rgba(15,15,15,0.9), rgba(26,26,26,0.95)), url("${encodeURI(heroImage.preview)}")`
            : isEditMode && tempHeroImage?.preview
              ? `linear-gradient(to bottom, rgba(15,15,15,0.9), rgba(26,26,26,0.95)), url("${encodeURI(tempHeroImage.preview)}")`
              : "linear-gradient(to bottom, #0f0f0f, #1a1a1a)",
          backgroundSize: "cover",
          backgroundPosition: "center",
          position: "relative",
          py: 4,
          pt: isEditMode ? {xs: 12, sm: 4} : 4,
          px: {xs: 1.5, sm: 2},
        }}
      >
        {isEditMode && (
          <Box
            sx={{
              position: "absolute",
              top: 16,
              left: 16,
              zIndex: 10,
              display: "flex",
              flexDirection: "column",
              gap: 1,
            }}
          >
            <input
              id="hero-image-upload-signup-black"
              type="file"
              accept="image/*"
              style={{display: "none"}}
              onChange={handleHeroUpload}
            />
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                backgroundColor: "rgba(30,30,30,0.9)",
                padding: "4px 8px",
                borderRadius: "4px",
                cursor: "pointer",
              }}
              onClick={() =>
                document.getElementById("hero-image-upload-signup-black").click()
              }
            >
              <IconButton
                size="small"
                sx={{
                  backgroundColor: primaryColor,
                  color: "white",
                  "&:hover": {backgroundColor: primaryColor},
                }}
              >
                <PhotoCamera />
              </IconButton>
              <Typography variant="caption" sx={{color: "#ccc"}}>
                Change Background
              </Typography>
            </Box>
            <Box
              sx={{
                display: "flex",
                alignItems: "center",
                gap: 1,
                backgroundColor: "rgba(30,30,30,0.9)",
                padding: "4px 8px",
                borderRadius: "4px",
                cursor: "pointer",
              }}
              onClick={handleRestoreHero}
            >
              <IconButton
                size="small"
                sx={{
                  backgroundColor: "#f44336",
                  color: "white",
                  "&:hover": {backgroundColor: "#d32f2f"},
                }}
              >
                <Restore />
              </IconButton>
              <Typography variant="caption" sx={{color: "#ccc"}}>
                Restore Default
              </Typography>
            </Box>
          </Box>
        )}

        <AuthCard primaryColor={primaryColor}>
          {/* Logo Section */}
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              mb: 2,
              position: "relative",
            }}
          >
            <Box
              component="img"
              src={isEditMode ? tempLogoImage?.preview : logoImage?.preview}
              alt="Logo"
              sx={{
                width: `${isEditMode ? tempLogoImageSize : (logoImageSize || tempLogoImageSize || 32)}px`,
                height: `${isEditMode ? tempLogoImageSize : (logoImageSize || tempLogoImageSize || 32)}px`,
                maxWidth: "100%",
                objectFit: "contain",
                cursor: "default",
                border: isEditMode
                  ? `2px dashed ${primaryColor}`
                  : "none",
                borderRadius: getLogoRadiusStyle(isEditMode ? tempLogoImage : (logoImage || tempLogoImage)),
                p: isEditMode ? 0.5 : 0,
                transition: "all 0.3s ease",
                "&:hover": isEditMode
                  ? {opacity: 0.8, transform: "scale(1.05)"}
                  : {},
              }}
            />
            {isEditMode && (
              <>
                <Box
                  sx={{
                    display: "flex",
                    width: "100%",
                    alignItems: "center",
                    justifyContent: "left",
                    mt: 1,
                  }}
                >
                  <Typography variant="caption" sx={{mr: 1, color: "#aaa"}}>
                    Logo Size:
                  </Typography>
                  <TextField
                    type="number"
                    size="small"
                    value={tempLogoImageSize}
                    onChange={(e) => handleLogoImageSizeChange(e.target.value)}
                    inputProps={{min: 16, max: 256}}
                    sx={{
                      width: 70,
                      "& .MuiInputBase-input": {color: "#fff"},
                      "& .MuiOutlinedInput-notchedOutline": {borderColor: "#555"},
                    }}
                    disabled={!isEditMode}
                  />
                  <Typography variant="caption" sx={{ml: 1, color: "#aaa"}}>
                    px
                  </Typography>
                </Box>
              </>
            )}
          </Box>

          {/* Welcome Title */}
          <Box sx={{textAlign: "center", mb: 1}}>
            <EditableText
              field="welcomeTitle"
              value={tempTextContent?.welcomeTitle}
              sx={{
                fontFamily: titleFontFamily,
                fontSize: titleFontSize,
                fontWeight: titleFontWeight,
                fontStyle: titleFontStyle,
                color: titleColor,
                mb: 1,
              }}
              isEditMode={isEditMode}
              tempTextContent={tempTextContent}
              handleTextChange={handleTextChange}
              handleRestoreDefault={handleRestoreDefault}
            />

            <EditableText
              field="welcomeDescription"
              value={tempTextContent?.welcomeDescription}
              multiline={true}
              sx={{
                fontFamily: subtitleFontFamily,
                fontSize: subtitleFontSize,
                fontWeight: subtitleFontWeight,
                fontStyle: subtitleFontStyle,
                color: subtitleColor,
                lineHeight: 1.4,
              }}
              isEditMode={isEditMode}
              tempTextContent={tempTextContent}
              handleTextChange={handleTextChange}
              handleRestoreDefault={handleRestoreDefault}
            />
          </Box>

          {/* Form */}
          <Box
            component="form"
            onSubmit={handleSubmit(onSubmit)}
            sx={{display: "flex", flexDirection: "column", gap: 0.5}}
          >
            <DragDropContext
              onDragEnd={handleDragEnd}
              onDragStart={handleDragStart}
              onDragUpdate={handleDragUpdate}
            >
              <Droppable droppableId="form-fields">
                {(provided, snapshot) => (
                  <Box
                    {...provided.droppableProps}
                    ref={provided.innerRef}
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      minHeight: snapshot.isDraggingOver ? "200px" : "auto",
                      transition: "min-height 0.2s ease",
                      p: snapshot.isDraggingOver ? 1 : 0,
                      border: snapshot.isDraggingOver
                        ? `2px dashed ${primaryColor}`
                        : "2px dashed transparent",
                      borderRadius: snapshot.isDraggingOver ? "8px" : "0",
                    }}
                  >
                    {fieldOrder.map((fieldInfo, index) =>
                      renderBlackFormField(fieldInfo, index)
                    )}
                    {provided.placeholder}
                  </Box>
                )}
              </Droppable>
            </DragDropContext>

            {/* Terms and Conditions */}
            <Box
              display="flex"
              alignItems="center"
              sx={{mt: 1, mb: 1}}
            >
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={() => setRememberMe(!rememberMe)}
                style={{
                  marginRight: "6px",
                  accentColor: primaryColor,
                }}
              />
              <EditableText
                field="termsText"
                value={tempTextContent?.termsText}
                sx={{
                  fontSize: "11px",
                  color: "#cccccc",
                  lineHeight: 1.2,
                }}
                isEditMode={isEditMode}
                tempTextContent={tempTextContent}
                handleTextChange={handleTextChange}
              />
            </Box>

            {/* Sign Up Button */}
            <Box sx={{textAlign: "center", width: "100%", mt: 1}}>
              <LoadingButton
                fullWidth
                size="medium"
                type="submit"
                variant="contained"
                loadingPosition="center"
                sx={{
                  color: "#000",
                  fontWeight: buttonSettings?.primary?.fontWeight || 600,
                  borderRadius: buttonSettings?.primary?.borderRadius ? (String(buttonSettings.primary.borderRadius).endsWith("px") ? buttonSettings.primary.borderRadius : `${buttonSettings.primary.borderRadius}px`) : 2,
                  py: 1.2,
                  fontSize: "0.9rem",
                  background: primaryColor,
                  "&:hover": {
                    background: primaryColor,
                    opacity: 0.9,
                  },
                  textTransform: buttonSettings?.primary?.textTransform || "none",
                }}
              >
                {isEditMode ? (
                  <TextField
                    value={tempTextContent?.signupButtonText}
                    onChange={(e) =>
                      handleTextChange("signupButtonText", e.target.value)
                    }
                    variant="standard"
                    size="small"
                    sx={{
                      "& .MuiInput-underline:before": {display: "none"},
                      "& .MuiInput-underline:after": {display: "none"},
                      "& .MuiInputBase-input": {
                        color: "#000",
                        fontSize: "0.9rem",
                        textAlign: "center",
                        padding: 0,
                        fontWeight: 600,
                      },
                    }}
                  />
                ) : (
                  textContent?.signupButtonText || tempTextContent?.signupButtonText || "Sign up"
                )}
              </LoadingButton>
            </Box>
          </Box>

          {/* Footer Links */}
          <Box sx={{textAlign: "center", mt: 2}}>
            <EditableText
              field="loginText"
              value={tempTextContent?.loginText}
              sx={{
                fontSize: "13px",
                color: "#cccccc",
                cursor: "default",
              }}
              isEditMode={isEditMode}
              tempTextContent={tempTextContent}
              handleTextChange={handleTextChange}
            />
            <Box sx={{mt: 0.5}}>
              <EditableText
                field="backToHomeText"
                value={tempTextContent?.backToHomeText}
                sx={{
                  fontSize: "12px",
                  letterSpacing: "0.1em",
                  color: "#aaaaaa",
                  cursor: "default",
                }}
                isEditMode={isEditMode}
                tempTextContent={tempTextContent}
                handleTextChange={handleTextChange}
              />
            </Box>
          </Box>
        </AuthCard>
      </Box>
    </Paper>
  );
};

EditSignupComBlack.propTypes = templateProps;

export default EditSignupComBlack;
