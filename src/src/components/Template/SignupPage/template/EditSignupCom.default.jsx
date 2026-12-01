import LoadingButton from "@mui/lab/LoadingButton";
import {PhotoCamera, Restore} from "@mui/icons-material";
import {
  Box,
  darken,
  Grid,
  IconButton,
  Paper,
  TextField,
  ThemeProvider,
  Typography,
} from "@mui/material";
import {DragDropContext, Droppable} from "@hello-pangea/dnd";
import EditableText from "../../component/EditableText.jsx";
import {templateProps} from "../EditSignupCom.type.js";
import {getLogoRadiusStyle} from "../../../../utils/logoSettings.js";

const EditSignupComDefault = ({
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
  return (
    isLoading ? null : (
      <Paper
        elevation={10}
        sx={{
          position: "relative",
          overflow: "hidden",
          border: `2px solid ${selectedColorPalette?.primary}`,
        }}
      >
        <ThemeProvider theme={dynamicTheme}>
          <Grid
            container
            sx={{
              minHeight: "50vh",
              backgroundColor: theme.palette.background.default,
            }}
          >
            {/* Hero Image Section - Left Side */}
            <Grid
              item
              xs={12}
              md={6}
              sx={{
                p: 4,
                display: {xs: "none", md: "flex"},
                justifyContent: "center",
                alignItems: "center",
                backgroundImage: `url("${encodeURI(isEditMode ? tempHeroImage?.preview : heroImage?.preview)}")`,
                backgroundSize: "cover",
                backgroundPosition: "center",
                backgroundRepeat: "no-repeat",
                position: "relative",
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
                    id="hero-image-upload-signup"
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
                      backgroundColor: "rgba(255,255,255,0.8)",
                      padding: "4px 8px",
                      borderRadius: "4px",
                      cursor: "pointer",
                    }}
                    onClick={() =>
                      document.getElementById("hero-image-upload-signup").click()
                    }
                  >
                    <IconButton
                      size="small"
                      sx={{
                        backgroundColor:
                          selectedColorPalette?.primary || "#4EC25C",
                        color: "white",
                        "&:hover": {
                          backgroundColor:
                            selectedColorPalette?.primary || "#4EC25C",
                        },
                      }}
                    >
                      <PhotoCamera />
                    </IconButton>
                    <Typography variant="caption">
                      Change Hero Image
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      display: "flex",
                      alignItems: "center",
                      gap: 1,
                      backgroundColor: "rgba(255,255,255,0.8)",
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
                        "&:hover": {
                          backgroundColor: "#d32f2f",
                        },
                      }}
                    >
                      <Restore />
                    </IconButton>
                    <Typography variant="caption">
                      Restore Default Hero Image
                    </Typography>
                  </Box>
                </Box>
              )}
            </Grid>

            {/* Registration form - Right Side */}
            <Grid
              item
              xs={12}
              md={6}
              sx={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                minHeight: {xs: "60vh", md: "50vh"},
                p: {xs: 1, sm: 1.5, md: 2},
                position: "relative",
              }}
            >
              <Box
                sx={{
                  width: "100%",
                  maxWidth: {xs: "350px", sm: "450px"},
                  bgcolor: selectedColorPalette?.secondary
                    ? `${selectedColorPalette.secondary}50`
                    : "#D9D9D982",
                  borderRadius: "8px",
                  p: {xs: 1.5, sm: 2},
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  border: `1px solid ${selectedColorPalette?.primary}`,
                }}
              >
                {/* Logo Section */}
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    mb: 1,
                    position: "relative",
                  }}
                >
                  <Box
                    component="img"
                    src={
                      isEditMode ? tempLogoImage?.preview : logoImage?.preview
                    }
                    alt="Logo"
                    sx={{
                      width: `${(isEditMode ? tempLogoImageSize : (logoImageSize || tempLogoImageSize || 32))}px`,
                      height: `${(isEditMode ? tempLogoImageSize : (logoImageSize || tempLogoImageSize || 32))}px`,
                      mb: 0.8,
                      objectFit: "contain",
                      cursor: "default",
                      border: isEditMode
                        ? `2px dashed ${
                            selectedColorPalette?.primary || "#4EC25C"
                          }`
                        : "none",
                      borderRadius: getLogoRadiusStyle(isEditMode ? tempLogoImage : (logoImage || tempLogoImage)),
                      p: isEditMode ? 0.5 : 0,
                      transition: "all 0.3s ease",
                      "&:hover": isEditMode
                        ? {
                            opacity: 0.8,
                            transform: "scale(1.05)",
                          }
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
                        <Typography variant="caption" sx={{mr: 1}}>
                          Logo Size:
                        </Typography>
                        <TextField
                          type="number"
                          size="small"
                          value={tempLogoImageSize}
                          onChange={(e) =>
                            handleLogoImageSizeChange(e.target.value)
                          }
                          inputProps={{min: 16, max: 256}}
                          sx={{width: 70}}
                          disabled={!isEditMode}
                        />
                        <Typography variant="caption" sx={{ml: 1}}>
                          px
                        </Typography>
                      </Box>
                    </>
                  )}
                </Box>

                {/* Welcome Text */}
                <EditableText
                  field="welcomeTitle"
                  value={tempTextContent?.welcomeTitle}
                  variant="h5"
                  sx={{
                    fontWeight: "bold",
                    textAlign: "center",
                    fontSize: `${header1?.size || 20}px`,
                    fontFamily: header1?.font || "Arial",
                    color:
                      header1?.color ||
                      selectedColorPalette?.accent ||
                      theme.palette.text.primary,
                    mb: 0.2,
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
                    textAlign: "center",
                    mb: 1,
                    fontSize: `${header3?.size || 12}px`,
                    fontFamily: header3?.font || "Arial",
                    color:
                      header3?.color ||
                      selectedColorPalette?.accent ||
                      theme.palette.text.secondary,
                    lineHeight: 1.2,
                  }}
                  isEditMode={isEditMode}
                  tempTextContent={tempTextContent}
                  handleTextChange={handleTextChange}
                  handleRestoreDefault={handleRestoreDefault}
                />

                {/* Form Section */}
                <Box
                  component="form"
                  onSubmit={handleSubmit(onSubmit)}
                  sx={{width: "100%"}}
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
                            mb: 0.8,
                            minHeight: snapshot.isDraggingOver
                              ? "300px"
                              : "auto",
                            transition: "min-height 0.2s ease",
                            p: snapshot.isDraggingOver ? 1 : 0,
                            border: snapshot.isDraggingOver
                              ? `2px dashed ${
                                  selectedColorPalette?.primary || "#4EC25C"
                                }`
                              : "2px dashed transparent",
                            borderRadius: snapshot.isDraggingOver
                              ? "4px"
                              : "0",
                          }}
                        >
                          {fieldOrder.map((fieldInfo, index) =>
                            renderFormField(fieldInfo, index)
                          )}
                          {provided.placeholder}
                        </Box>
                      )}
                    </Droppable>
                  </DragDropContext>

                  {/* Terms and Conditions */}
                  {/* <Box
                    display="flex"
                    justifyContent="space-between"
                    alignItems="center"
                    mb={1}
                    sx={{
                      flexDirection: {xs: "column", sm: "row"},
                      gap: {xs: 0.3, sm: 0},
                      alignItems: {xs: "stretch", sm: "center"},
                    }}
                  > */}
                    <Box
                      display="flex"
                      alignItems="center"
                      sx={{
                        justifyContent: {xs: "center", sm: "flex-start"},
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={rememberMe}
                        onChange={() => setRememberMe(!rememberMe)}
                        style={{
                          marginRight: "4px",
                          accentColor:
                            selectedColorPalette?.primary || "#4EC25C",
                        }}
                      />
                      <EditableText
                        field="termsText"
                        fullWidth
                        value={tempTextContent?.termsText}
                        sx={{
                          fontSize: {xs: "8px", sm: "9px"},
                          color:
                            selectedColorPalette?.accent ||
                            theme.palette.text.primary,
                          lineHeight: 1.1,
                        }}
                        isEditMode={isEditMode}
                        tempTextContent={tempTextContent}
                        handleTextChange={handleTextChange}
                      />
                    </Box>
                  {/* </Box> */}

                  {/* Sign Up Button */}
                  <Box sx={{textAlign: "center", width: "100%"}}>
                    <LoadingButton
                      fullWidth
                      size="medium"
                      type="submit"
                      variant="contained"
                      loadingPosition="center"
                      sx={{
                        color: "#000000",
                        borderRadius: 2,
                        py: {xs: 0.7, sm: 1},
                        fontSize: {xs: "0.75rem", sm: "0.85rem"},
                        background: selectedColorPalette?.primary,
                          // ? `linear-gradient(135deg, ${selectedColorPalette.primary} 20%, ${selectedColorPalette.secondary} 50%, ${selectedColorPalette.primary} 100%)`
                          // : "linear-gradient(135deg, #4EC25C 20%, #B7E1BC 50%, #4EC25C 100%)",
                        "&:hover": {
                          background: darken(selectedColorPalette?.primary || "#4EC25C", 0.2),
                          transform: "translateY(-2px)",
                          boxShadow: `0 4px 15px ${
                            selectedColorPalette?.primary || "#4EC25C"
                          }40`,
                        },
                        "&:disabled": {
                          background: selectedColorPalette?.primary
                            ? `linear-gradient(135deg, ${selectedColorPalette.primary} 0%, ${selectedColorPalette.secondary} 50%, ${selectedColorPalette.primary} 100%)`
                            : "linear-gradient(135deg, #4EC25C 0%, #B7E1BC 50%, #4EC25C 100%)",
                          opacity: 0.6,
                        },
                        transition: "all 0.3s ease",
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
                              color: "#000000",
                              fontSize: {xs: "0.75rem", sm: "0.85rem"},
                              textAlign: "center",
                              padding: 0,
                            },
                          }}
                        />
                      ) : (
                        textContent?.signupButtonText || tempTextContent?.signupButtonText || "Sign up"
                      )}
                    </LoadingButton>

                    {/* Additional Typography Elements */}
                    <Box>
                      <EditableText
                        field="loginText"
                        value={tempTextContent?.loginText}
                        sx={{
                          textAlign: "center",
                          mt: 0.8,
                          fontSize: {xs: "9px", sm: "10px"},
                          color:
                            selectedColorPalette?.accent ||
                            theme.palette.text.secondary,
                          cursor: "pointer",
                          "&:hover": {
                            textDecoration: "underline",
                            color: selectedColorPalette?.primary || "#4EC25C",
                          },
                        }}
                        isEditMode={isEditMode}
                        tempTextContent={tempTextContent}
                        handleTextChange={handleTextChange}
                      />
                    </Box>

                    <Box>
                      <EditableText
                        field="backToHomeText"
                        value={tempTextContent?.backToHomeText}
                        sx={{
                          textAlign: "center",
                          mt: 0.3,
                          fontSize: {xs: "9px", sm: "10px"},
                          color:
                            selectedColorPalette?.accent ||
                            theme.palette.text.secondary,
                          cursor: "pointer",
                          "&:hover": {
                            textDecoration: "underline",
                            color: selectedColorPalette?.primary || "#4EC25C",
                          },
                        }}
                        isEditMode={isEditMode}
                        tempTextContent={tempTextContent}
                        handleTextChange={handleTextChange}
                      />
                    </Box>
                  </Box>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </ThemeProvider>
      </Paper>
    )
  );
};

EditSignupComDefault.propTypes = templateProps;

export default EditSignupComDefault;
