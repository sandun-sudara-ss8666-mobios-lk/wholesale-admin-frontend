import {Box, IconButton, Typography} from "@mui/material";
import {PhotoCamera, Restore} from "@mui/icons-material";
import {templateProps} from "../EditNotFoundCom.type.js";

const EditNotFoundComBlack = ({
    selectedColorPalette,
    isEditMode,
    tempContent,
    imageInputId,
    renderEditableText,
    handleImageUpload,
    handleImageInputClick,
    handleRestoreDefaultImage,
    getImagePreview,
}) => {
    const accent = selectedColorPalette?.primary || "#d0af4f";
    const backgroundImage = getImagePreview(tempContent.image);

    return (
        <Box
            sx={{
                minHeight: "50vh",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                background: backgroundImage
                    ? `linear-gradient(to bottom, rgba(15,15,15,0.9), rgba(26,26,26,0.95)), url(${backgroundImage})`
                    : "linear-gradient(to bottom, #0f0f0f, #1a1a1a)",
                backgroundSize: "cover",
                backgroundPosition: "center",
                position: "relative",
                py: 4,
                px: {xs: 2, sm: 3},
                color: "#f5efe2",
                overflow: "hidden",
            }}
        >
            <Box
                sx={{
                    width: "min(100%, 720px)",
                    mx: "auto",
                    textAlign: "center",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 2.5,
                    "& .MuiInputBase-root": {
                        color: "#f5efe2",
                        backgroundColor: "rgba(255,255,255,0.06)",
                    },
                    "& .MuiOutlinedInput-notchedOutline": {
                        borderColor: `${accent}88`,
                    },
                    "& .MuiSvgIcon-root": {
                        color: accent,
                    },
                }}
            >
                {renderEditableText({
                    field: "title_2",
                    value: tempContent.title_2,
                    sx: {
                        fontFamily: "Georgia, serif",
                        fontSize: {xs: "4rem", md: "5.5rem"},
                        fontWeight: 700,
                        lineHeight: 1,
                        color: "#f5efe2",
                        textAlign: "center",
                        width: "100%",
                    },
                })}
                {renderEditableText({
                    field: "title_1",
                    value: tempContent.title_1,
                    sx: {
                        fontSize: {xs: "1.75rem", md: "2.4rem"},
                        fontWeight: 500,
                        color: "rgba(245,239,226,0.72)",
                        textAlign: "center",
                        width: "100%",
                    },
                })}
                {renderEditableText({
                    field: "title_3",
                    value: tempContent.title_3,
                    sx: {
                        fontSize: {xs: "1rem", md: "1.15rem"},
                        fontWeight: 400,
                        color: "rgba(245,239,226,0.58)",
                        textAlign: "center",
                        maxWidth: 620,
                        width: "100%",
                    },
                })}
                <Typography
                    component="span"
                    sx={{
                        color: accent,
                        textDecoration: "underline",
                        textUnderlineOffset: "4px",
                        fontSize: {xs: "1rem", md: "1.15rem"},
                        mt: 1,
                    }}
                >
                    Return to Home
                </Typography>
            </Box>

            {isEditMode && (
                <Box
                    sx={{
                        position: {xs: "static", sm: "absolute"},
                        top: {sm: 16},
                        left: {sm: 16},
                        mt: {xs: 2, sm: 0},
                        zIndex: 10,
                        display: "flex",
                        flexDirection: "column",
                        gap: 1,
                    }}
                >
                    <input
                        id={imageInputId}
                        type="file"
                        accept="image/*"
                        style={{display: "none"}}
                        onChange={handleImageUpload}
                    />
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            backgroundColor: "rgba(0,0,0,0.46)",
                            color: "#f5efe2",
                            padding: "4px 8px",
                            borderRadius: "4px",
                            cursor: "pointer",
                            border: "1px solid rgba(255,255,255,0.14)",
                        }}
                        onClick={handleImageInputClick}
                    >
                        <IconButton
                            size="small"
                            sx={{
                                backgroundColor: accent,
                                color: "#11100d",
                                "&:hover": {
                                    backgroundColor: accent,
                                },
                            }}
                        >
                            <PhotoCamera/>
                        </IconButton>
                        <Typography variant="caption">Change Image</Typography>
                    </Box>
                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1,
                            backgroundColor: "rgba(0,0,0,0.46)",
                            color: "#f5efe2",
                            padding: "4px 8px",
                            borderRadius: "4px",
                            cursor: "pointer",
                            border: "1px solid rgba(255,255,255,0.14)",
                        }}
                        onClick={handleRestoreDefaultImage}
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
                            <Restore/>
                        </IconButton>
                        <Typography variant="caption">Restore Default Image</Typography>
                    </Box>
                </Box>
            )}
        </Box>
    );
};

EditNotFoundComBlack.propTypes = templateProps;

export default EditNotFoundComBlack;
