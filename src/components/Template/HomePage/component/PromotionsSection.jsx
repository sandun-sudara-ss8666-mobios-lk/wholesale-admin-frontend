import React, {useRef} from "react";
import {Box, Grid, IconButton, Typography} from "@mui/material";
import AddPhotoAlternateIcon from '@mui/icons-material/AddPhotoAlternate';
import DeleteIcon from '@mui/icons-material/Delete';

function PromotionsSection({isEditMode, images, setSections, section, index, setIsChanged}) {
    const fileInputs = [useRef(), useRef(), useRef()];

    // Handle image upload
    const handleImageUpload = (imgIdx, event) => {
        const file = event.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (e) => {
                setSections((prev) => {
                    const newSections = [...prev];
                    // Get current images array or initialize
                    const currentImages = newSections[index]?.props?.images || [null, null, null];
                    // Update the correct image slot
                    const updatedImages = [...currentImages];
                    updatedImages[imgIdx] = {
                        name: null,
                        file: file,
                        preview: e.target.result
                    };
                    // Update section props
                    newSections[index] = {
                        ...newSections[index],
                        props: {
                            ...newSections[index]?.props,
                            images: updatedImages
                        }
                    };
                    return newSections;
                });
            };
            reader.readAsDataURL(file);
        }
        setIsChanged(true)
    };

    // Handle image delete
    const handleDeleteImage = (imgIdx) => {
        setSections((prev) => {
            const newSections = [...prev];
            const currentImages = newSections[index]?.props?.images || [null, null, null];
            const updatedImages = [...currentImages];
            updatedImages[imgIdx] = null;
            newSections[index] = {
                ...newSections[index],
                props: {
                    ...newSections[index]?.props,
                    images: updatedImages
                }
            };
            return newSections;
        });
        setIsChanged(true)
    };

    // Render grid slots
    const renderGridItems = () => {
        return (images || [null, null, null]).map((img, idx) => (
            <Grid item xs={12} md={4} key={idx}>
                {img ? (
                    <Box
                        sx={{
                            position: 'relative',
                            height: 200,
                            borderRadius: 2,
                            overflow: "hidden",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: isEditMode ? "pointer" : "default",
                            transition: "transform 0.3s ease",
                        }}
                    >
                        <img
                            src={img.file ? img.preview : `${
                                import.meta.env.VITE_BASE_URL
                            }/media/${img}?type=promotion`}
                            alt={`Promotion ${idx + 1}`}
                            style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                                borderRadius: "8px",
                            }}
                        />
                        {isEditMode && (
                            <IconButton
                                size="small"
                                sx={{
                                    position: 'absolute',
                                    top: 8,
                                    right: 8,
                                    backgroundColor: 'rgba(255,255,255,0.8)',
                                    zIndex: 2,
                                }}
                                onClick={() => handleDeleteImage(idx)}
                            >
                                <DeleteIcon fontSize="small"/>
                            </IconButton>
                        )}
                    </Box>
                ) : (
                    <Box
                        sx={{
                            height: 200,
                            borderRadius: 2,
                            border: "2px dashed #aaa",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            flexDirection: "column",
                            cursor: isEditMode ? "pointer" : "default",
                            background: "#fafafa",
                        }}
                        onClick={() => {
                            if (isEditMode) fileInputs[idx].current.click();
                        }}
                    >
                        <input
                            type="file"
                            accept="image/*"
                            ref={fileInputs[idx]}
                            style={{display: "none"}}
                            onChange={(e) => handleImageUpload(idx, e)}
                        />
                        <IconButton color="primary" component="span">
                            <AddPhotoAlternateIcon fontSize="large"/>
                        </IconButton>
                        <Typography variant="body2" color="textSecondary">
                            Please add image
                        </Typography>
                    </Box>
                )}
            </Grid>
        ));
    };

    return (
        <>

            <Grid container spacing={2}>
                {renderGridItems()}
            </Grid>
        </>
    );
}

export default PromotionsSection;
