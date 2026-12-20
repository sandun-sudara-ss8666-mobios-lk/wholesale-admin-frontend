import {
  Box,
  Grid,
  Typography,
  Paper,
  Tooltip,
  CircularProgress,
  IconButton,
} from "@mui/material";
import PropTypes from "prop-types";
import { useState, useEffect } from "react";
import Image from "../../../assets/images/image-.png";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import { apiPost } from "../../../api/apiManager";
import ImageService from "../../../service/ImageService";
import { useMediaUserId } from "../../../hooks/useSpecialData";

function UploadAdditionalImage({ setValue, productDetails, id, masterLayout = false }) {
  const [images, setImages] = useState([]);
  const [error, setError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadStatus, setUploadStatus] = useState([]);
  const [isLoadingUserId, setIsLoadingUserId] = useState(true);
  const userId = useMediaUserId();

  useEffect(() => {
    if (userId) {
      setIsLoadingUserId(false);
    }
  }, [userId]);

  useEffect(() => {
    if (id && productDetails && productDetails.image) {
      const initialImages = productDetails.image.map((img) => ({
        src: ImageService.getImage({ name: img.name, type: "brand" }),
        name: img.name,
        isExisting: true,
      }));
      setImages(initialImages);
      setUploadStatus(initialImages.map((img) => img.name));
    }
  }, [productDetails, id]);

  const handleImageChange = async (event) => {
    // Get files from input or drag & drop event
    const files = event.target.files
      ? Array.from(event.target.files)
      : Array.from(event.dataTransfer.files);

    const newImages = [];
    const newUploadStatus = [];

    // Reset uploading state and error
    setIsUploading(true);
    setError(null);

    // Process each file one by one
    for (const file of files) {
      // Validate file size
      if (file.size > 2 * 1024 * 1024) {
        setError("File is too large. Please upload a file under 2MB.");
        setIsUploading(false);
        return; // exit early if file size invalid
      }
      // Validate file type via MIME type
      if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
        setError("Invalid file type. Only jpg, jpeg, and png are allowed.");
        setIsUploading(false);
        return; // exit early if file type is invalid
      }

      // Validate file extension to block specific formats
      const extension = file.name.split(".").pop().toLowerCase();
      const blockedExtensions = ["jfif", "pjp", "pjpec"];
      if (blockedExtensions.includes(extension)) {
        setError(
          "Invalid file type. JFIF, PJP, and PJPGEC files are not allowed."
        );
        setIsUploading(false);
        return; // exit early if extension is blocked
      }

      // Create a FileReader to preview the image
      const reader = new FileReader();

      // Wrap FileReader processing in a promise for better flow control
      const readFile = () =>
        new Promise((resolve) => {
          reader.onloadend = () => {
            newImages.push({
              src: reader.result,
              name: file.name,
              isExisting: false,
            });

            // Prepare form data for the upload API call
            const formData = new FormData();
            formData.append("file", file);
            formData.append("type", "brand");

            // Upload the image
            apiPost({
              path: `/media/upload?vendor_id=${userId}`,
              requestBody: formData,
              headers: { "Content-Type": "multipart/form-data" },
            })
              .then((response) => {
                newUploadStatus.push(response.data.data);
                resolve();
              })
              .catch((error) => {
                console.error("Error uploading image:", error);
                newUploadStatus.push("error");
                resolve(); // resolve even on error to continue processing all files
              });
          };
          reader.onerror = () => {
            newUploadStatus.push("error");
            resolve(); // resolve on error so that the loop can continue
          };
          reader.readAsDataURL(file);
        });

      // Wait for this file's processing to complete before continuing
      await readFile();
    }

    // Once all files are processed, update state and form values
    setImages((prevImages) => [...prevImages, ...newImages]);
    setUploadStatus((prevStatus) => [...prevStatus, ...newUploadStatus]);

    // Filter out any failed uploads ('error') when setting the form value
    const successfulUploads = [...uploadStatus, ...newUploadStatus].filter(
      (status) => status !== "error"
    );
    setValue("productImages", successfulUploads, { shouldValidate: true });

    // Clear any error message and update uploading state
    setError(null);
    setIsUploading(false);
  };

  const removeImage = (index) => {
    setImages((prevImages) => prevImages.filter((_, i) => i !== index));
    setUploadStatus((prevStatus) => prevStatus.filter((_, i) => i !== index));
    setValue(
      "productImages",
      uploadStatus.filter((_, i) => i !== index)
    );
  };

  if (isLoadingUserId) {
    return (
      <Box
        sx={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          height: masterLayout ? 180 : "100vh",
        }}
      >
        <CircularProgress size={masterLayout ? 24 : 40} />
      </Box>
    );
  }

  if (masterLayout) {
    return (
      <Box sx={{ width: "100%" }}>
        <Typography variant="caption" fontWeight={700} color="#334155" sx={{ display: "block", mb: 1 }}>
          Gallery Images ({images.length})
        </Typography>

        <input
          type="file"
          accept="image/jpeg,image/png,image/jpg"
          onChange={handleImageChange}
          style={{ display: "none" }}
          id="additional-image-upload"
          multiple
          onDrop={(e) => {
            e.preventDefault();
            handleImageChange(e);
          }}
          onDragOver={(e) => e.preventDefault()}
        />

        <Grid container spacing={1.25}>
          {images.map((image, index) => (
            <Grid item xs={6} key={index}>
              <Box
                sx={{
                  position: "relative",
                  width: "100%",
                  aspectRatio: "1 / 1",
                  borderRadius: 2,
                  overflow: "hidden",
                  border: "1px solid #E2E8F0",
                  bgcolor: "#F8FAFC",
                }}
              >
                <Tooltip title="Remove image">
                  <IconButton
                    size="small"
                    onClick={() => removeImage(index)}
                    sx={{
                      position: "absolute",
                      top: 4,
                      right: 4,
                      zIndex: 2,
                      minWidth: { xs: 36, sm: "auto" },
                      minHeight: { xs: 36, sm: "auto" },
                      bgcolor: "rgba(255,255,255,0.92)",
                      color: "#DC2626",
                      border: "1px solid #E2E8F0",
                      "&:hover": { bgcolor: "#FEF2F2" },
                    }}
                  >
                    <DeleteIcon sx={{ fontSize: 15 }} />
                  </IconButton>
                </Tooltip>
                <Box
                  component="img"
                  src={image.src}
                  alt={`Gallery ${index + 1}`}
                  sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                />
              </Box>
            </Grid>
          ))}

          <Grid item xs={images.length === 0 ? 12 : 6}>
            <Box
              component="label"
              htmlFor="additional-image-upload"
              sx={{
                width: "100%",
                aspectRatio: images.length === 0 ? "auto" : "1 / 1",
                height: images.length === 0 ? 190 : "auto",
                minHeight: images.length === 0 ? 190 : 90,
                borderRadius: 2,
                border: "1.5px dashed #CBD5E1",
                bgcolor: "#F8FAFC",
                cursor: "pointer",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                p: 1.5,
                textAlign: "center",
                transition: "border-color 0.15s, background-color 0.15s",
                "&:hover": { borderColor: "#0284C7", bgcolor: "#F0F9FF" },
              }}
            >
              {isUploading ? (
                <CircularProgress size={22} />
              ) : (
                <>
                  <AddIcon sx={{ fontSize: 24, color: "#475569", mb: 0.4 }} />
                  <Typography variant="caption" fontWeight={700} color="#334155">
                    Add Images
                  </Typography>
                  <Typography variant="caption" color="#64748B" sx={{ fontSize: "0.68rem" }}>
                    Max 2 MB each
                  </Typography>
                </>
              )}
            </Box>
          </Grid>
        </Grid>

        {error && (
          <Typography variant="caption" color="error" sx={{ display: "block", mt: 0.75 }}>
            {error}
          </Typography>
        )}
      </Box>
    );
  }

  return (
    <Box
      sx={{
        backgroundColor: "white",
        boxShadow: 1,
        borderRadius: 2,
        padding: 2,
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        width: "100%",
      }}
    >
      <Typography variant="h6" color="textPrimary" sx={{ marginBottom: 2 }}>
        Upload Additional Images
      </Typography>

      <Box sx={{ width: "100%", display: "flex", justifyContent: "center" }}>
        <Box
          component="form"
          sx={{
            width: "100%",
            display: "flex",
            flexDirection: { xs: "column", sm: "row" },
            alignItems: { xs: "stretch", sm: "flex-start" },
            gap: { xs: 2, sm: "2px" },
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
              width: "100%",
            }}
          >
            <Tooltip title="Click to upload images (Max size: 2MB each)" arrow>
              <Paper
                variant="outlined"
                sx={{
                  p: { xs: 2, sm: 3 },
                  mr: { xs: 0, sm: 1 },
                  borderStyle: "dashed",
                  borderRadius: 2,
                  cursor: "pointer",
                  "&:hover": { bgcolor: "grey.100" },
                  width: "100%",
                }}
              >
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/jpg"
                  onChange={handleImageChange}
                  style={{ display: "none" }}
                  id="additional-image-upload"
                  multiple
                  onDrop={(e) => {
                    e.preventDefault();
                    handleImageChange(e);
                  }}
                  onDragOver={(e) => e.preventDefault()}
                />
                <label htmlFor="additional-image-upload">
                  <Box
                    sx={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      cursor: "pointer",
                      gap: 1,
                    }}
                  >
                    <img
                      src={Image}
                      alt="Description"
                      style={{ width: "120px", height: "120px" }}
                    />

                    <Typography
                      variant="body2"
                      color="text.secondary"
                      align="center"
                    >
                      Upload Images
                    </Typography>
                    {images.length === 0 && !error && (
                      <Typography
                        variant="body3"
                        color="text.secondary"
                        align="center"
                      >
                        Image format: jpg, png, jpeg
                        <br />
                        Image size: Max 2 MB each
                      </Typography>
                    )}
                  </Box>
                </label>
              </Paper>
            </Tooltip>

            {error && (
              <Typography
                variant="body2"
                color="error"
                align="center"
                sx={{ mt: 2 }}
              >
                {error}
              </Typography>
            )}

            {isUploading && <CircularProgress size={24} sx={{ mt: 2 }} />}
          </Box>

          {images.length > 0 && (
            <Box
              sx={{
                display: "flex",
                flexWrap: "wrap",
                gap: 2,
                flexDirection: "row",
              }}
            >
              {images.map((image, index) => (
                <Box
                  key={index}
                  sx={{
                    position: "relative",
                    "&:hover": { cursor: "pointer" },
                  }}
                >
                  <IconButton
                    sx={{
                      position: "absolute",
                      top: 0,
                      right: 0,
                      zIndex: 1,
                      color: "red",
                      "&:focus": {
                        outline: "none",
                      },
                    }}
                    onClick={() => removeImage(index)}
                  >
                    <DeleteIcon />
                  </IconButton>

                  <Box
                    component="img"
                    src={image.src}
                    alt={`Preview ${index + 1}`}
                    sx={{
                      objectFit: "cover",
                      borderRadius: 1,
                      maxWidth: { xs: "120px", sm: "150px" },
                      maxHeight: { xs: "120px", sm: "150px" },
                    }}
                  />
                </Box>
              ))}
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
}

UploadAdditionalImage.propTypes = {
  setValue: PropTypes.func.isRequired,
  productDetails: PropTypes.object,
  id: PropTypes.any,
  masterLayout: PropTypes.bool,
};

export default UploadAdditionalImage;
