import {Box, Button, Stack, Typography} from "@mui/material";
import {PhotoCamera} from "@mui/icons-material";

const EditableImage = ({value, isEditMode, handleValueChange, handleRestoreDefault}) => {
    const MAX_FILE_SIZE = 1048576;

    const isImageObject = value && typeof value === "object" && value.preview;
    const imageUrl = isImageObject ? value.preview : value;

    const handleImageUpload = (e) => {
        const file = e.target.files?.[0];

        if (file) {
            if (file.size > MAX_FILE_SIZE) {
                alert("Image size exceeds the limit. Please select an image smaller than 1MB.");
                e.target.value = null;
                return;
            }
            const reader = new FileReader();
            reader.onload = () => {
                handleValueChange("image", {file: file, preview: reader.result});
            };
            reader.readAsDataURL(file);
        }
    };

    const handleImageRemove = () => {
        handleValueChange("image", null);
    };

    if (isEditMode) {
        return (
            <Box sx={{position: 'relative', width: "100%",}}>
                <input
                    id="contact-image-upload"
                    type="file"
                    accept="image/*"
                    style={{display: "none"}}
                    onChange={handleImageUpload}
                    onClick={(event) => event.target.value = null} // Allows uploading the same file again
                />

                {imageUrl ? (
                    <Box
                        component="img"
                        src={isImageObject ? imageUrl :  encodeURI(`${import.meta.env.VITE_BASE_URL}/media/${imageUrl}?type=banner`)}
                        alt="Contact Illustration"
                        sx={{
                            width: "100%",
                            height: 100,
                            borderRadius: "18px",
                            objectFit: "cover",
                            border: "2px solid #ccc",
                            cursor: "pointer",
                        }}
                        onClick={() => document.getElementById("contact-image-upload").click()}
                    />
                ) : (
                    // Upload Box when image is null
                    <Box
                        onClick={() => document.getElementById("contact-image-upload").click()}
                        sx={{
                            width: "100%",
                            height: 100,
                            borderRadius: "18px",
                            border: "2px dashed #999",
                            bgcolor: "#f5f5f5",
                            cursor: "pointer",
                            display: "flex",
                            justifyContent: "center",
                            alignItems: "center",
                            flexDirection: "column",
                            color: "#777",
                        }}
                    >
                        <PhotoCamera sx={{fontSize: 40, mb: 1}}/>
                        <Typography>Click to Upload Image</Typography>
                        <Typography variant="caption" color="textSecondary">Maximum size: 1MB</Typography>
                    </Box>
                )}

                {/* Controls for Restore/Remove */}
                {imageUrl && (
                    <Stack direction="row" spacing={1} sx={{mt: 1, justifyContent: 'center'}}>
                        <Button
                            size="small"
                            onClick={handleImageRemove}
                            variant="outlined"
                            color="error"
                        >
                            Remove
                        </Button>

                        <Button
                            size="small"
                            onClick={() => handleRestoreDefault("image")}
                            variant="outlined"
                        >
                            Restore Default
                        </Button>

                    </Stack>
                )}
            </Box>
        );
    } else {
        // Display Mode: Show Image if it exists
        return imageUrl ? (
            <Box
                component="img"
                src={isImageObject ? imageUrl :  encodeURI(`${import.meta.env.VITE_BASE_URL}/media/${imageUrl}?type=banner`)}
                alt="Contact Illustration"
                sx={{
                    width: "100%",
                    height: 150,
                    borderRadius: "18px",
                    objectFit: "cover",
                }}
            />
        ) : null;
    }
};

export default EditableImage;