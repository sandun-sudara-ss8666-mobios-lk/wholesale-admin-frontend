import {Box, IconButton, Paper, Typography} from "@mui/material";
import {PhotoCamera, Restore} from "@mui/icons-material";
import {templateProps} from "../EditNotFoundCom.type.js";

const EditNotFoundComDefault = ({
    selectedColorPalette,
    isEditMode,
    tempContent,
    imageInputId,
    renderEditableText,
    handleImageUpload,
    handleImageInputClick,
    handleRestoreDefaultImage,
    getImagePreview,
}) => (
    <Paper
        sx={{
            px: {xs: 2, sm: 4},
            py: {xs: 2, sm: 3},
            overflow: "hidden",
            minHeight: "400px",
            border: `2px solid ${selectedColorPalette?.primary}`,
        }}
    >
        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                gap: 2,
            }}
        />
        {renderEditableText({
            field: "title_1",
            value: tempContent.title_1,
            sx: {
                fontSize: "1.5rem",
                fontWeight: "bold",
                textAlign: "center",
            },
        })}
        {renderEditableText({
            field: "title_2",
            value: tempContent.title_2,
            sx: {
                fontSize: {xs: "2.5rem", sm: "3.5rem"},
                fontWeight: "bold",
                textAlign: "center",
                color: selectedColorPalette?.primary,
            },
        })}
        {renderEditableText({
            field: "title_3",
            value: tempContent.title_3,
            sx: {
                fontSize: "1.2rem",
                fontWeight: "bold",
                textAlign: "center",
            },
        })}

        <Box
            sx={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                mt: 3,
                position: "relative",
            }}
        >
            <Box
                component="img"
                src={getImagePreview(tempContent.image)}
                alt={tempContent.image.name || "404"}
                sx={{
                    maxWidth: {xs: "85%", sm: "50%"},
                    borderRadius: "8px",
                    objectFit: "contain",
                }}
            />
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
                            backgroundColor: "rgba(213,213,213,0.15)",
                            padding: "4px 8px",
                            borderRadius: "4px",
                            cursor: "pointer",
                        }}
                        onClick={handleImageInputClick}
                    >
                        <IconButton
                            size="small"
                            sx={{
                                backgroundColor: selectedColorPalette?.primary || "#4EC25C",
                                color: "white",
                                "&:hover": {
                                    backgroundColor: selectedColorPalette?.primary || "#4EC25C",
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
                            backgroundColor: "rgba(213,213,213,0.15)",
                            padding: "4px 8px",
                            borderRadius: "4px",
                            cursor: "pointer",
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
    </Paper>
);

EditNotFoundComDefault.propTypes = templateProps;

export default EditNotFoundComDefault;
