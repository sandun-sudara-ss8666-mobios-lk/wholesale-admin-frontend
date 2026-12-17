import { useState, useEffect } from "react";
import {
  Box,
  Chip,
  Typography,
  Paper,
  Tooltip,
  CircularProgress,
  IconButton,
} from "@mui/material";
import PropTypes from "prop-types";
import { useForm } from "react-hook-form";
import Image from "../../../assets/images/image-.png";
import DeleteIcon from "@mui/icons-material/Delete";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import { apiPost } from "../../../api/apiManager";
import ImageService from "../../../service/ImageService";
import ImageCropper from "../../../utils/ImageCropper";
import { useFormContext } from "react-hook-form";
import { useMediaUserId } from "../../../hooks/useSpecialData";

function ProductThumbnail({ setValue, productDetails, id, masterLayout = false }) {
  const {
    formState: { errors },
    getValues,
  } = useFormContext();
  const { handleSubmit } = useForm();
  const [image, setImage] = useState(null);
  const [error, setError] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [openCrop, setOpenCrop] = useState(false);
  const [src, setSrc] = useState(null);
  const [originalFileType, setOriginalFileType] = useState(null);
  const [isLoadingUserId, setIsLoadingUserId] = useState(true);
  const userId = useMediaUserId();

  useEffect(() => {
    if (userId) {
      setIsLoadingUserId(false);
    }
  }, [userId]);

  useEffect(() => {
    if (id && productDetails && productDetails.thumbnail) {
      setImage(ImageService.getImage({ name: productDetails.thumbnail, type: "brand" }));
    }
  }, [productDetails, id]);

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // File validation checks
    if (file.size > 2 * 1024 * 1024) {
      setError("File is too large. Please upload a file under 2MB.");
      return;
    }
    if (!["image/jpeg", "image/png", "image/jpg"].includes(file.type)) {
      setError("Invalid file type. Only jpg, jpeg, and png are allowed.");
      return;
    }

    // Block specific file extensions
    const extension = file.name.split(".").pop().toLowerCase();
    const blockedExtensions = ["jfif", "pjp", "pjpec"];
    if (blockedExtensions.includes(extension)) {
      setError(
        "Invalid file type. JFIF, PJP, and PJPGEC files are not allowed."
      );
      return;
    }

    // If all validations pass
    setError(null);
    setOriginalFileType(file.type);
    const reader = new FileReader();
    reader.addEventListener("load", () => {
      setSrc(reader.result);
      setImage(reader.result);
      setOpenCrop(true);
    });
    reader.readAsDataURL(file);
  };

  const handleImageCropped = (imageUrl, file) => {
    setImage(imageUrl);
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", "brand");

    // Log the filename before upload
    //   console.log('Uploading file:', file.name);

    setIsUploading(true);
    apiPost({
      path: `/media/upload?vendor_id=${userId}`,
      requestBody: formData,
      headers: { "Content-Type": "multipart/form-data" },
    })
      .then((response) => {
        setValue("thumbnail", response.data.data, { shouldValidate: true });
        setValue("meta_image", response.data.data);
      })
      .catch(() => {
        setError("Upload failed");
      })
      .finally(() => {
        setIsUploading(false);
        setOpenCrop(false); // Close the crop dialog after upload
      });
  };

  const removeImage = () => {
    setImage(null);
    setValue("thumbnail", "");
    setValue("meta_image", "");
  };

  const onSubmit = () => {
    // intentionally empty - form submit handled elsewhere
  };

  // When cropper closes (e.g. user cancels), clear the selected preview and reset file input
  const handleCropperClose = () => {
    setOpenCrop(false);
    // Only clear if there is no saved thumbnail in the form and we are not currently uploading
    const currentThumbnail =
      typeof getValues === "function" ? getValues("thumbnail") : null;
    if ((!currentThumbnail || currentThumbnail === "") && !isUploading) {
      setImage(null);
      setSrc(null);
      setOriginalFileType(null);
      setError(null);
      const input = document.getElementById("product-thumbnail-upload");
      if (input) input.value = "";
    }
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
      <>
        <Box sx={{ width: "100%" }}>
          <Typography variant="caption" fontWeight={700} color="#334155" sx={{ display: "block", mb: 1 }}>
            Main Image <span style={{ color: "#DC2626" }}>*</span>
          </Typography>

          <Box
            sx={{
              position: "relative",
              width: "100%",
              height: 190,
              borderRadius: 2,
              border: errors.thumbnail ? "1.5px solid #DC2626" : "1.5px dashed #CBD5E1",
              bgcolor: "#F8FAFC",
              overflow: "hidden",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              transition: "border-color 0.15s, background-color 0.15s",
              "&:hover": { borderColor: "#0284C7", bgcolor: "#F0F9FF" },
            }}
          >
            <input
              type="file"
              accept="image/jpeg,image/png,image/jpg"
              onChange={handleImageChange}
              style={{ display: "none" }}
              id="product-thumbnail-upload"
              onDrop={(e) => {
                e.preventDefault();
                handleImageChange(e);
              }}
              onDragOver={(e) => e.preventDefault()}
            />

            {image ? (
              <>
                <Chip
                  label="Main Image"
                  size="small"
                  sx={{
                    position: "absolute",
                    top: 8,
                    left: 8,
                    zIndex: 2,
                    height: 22,
                    fontSize: "0.7rem",
                    fontWeight: 700,
                    bgcolor: "#0284C7",
                    color: "#FFFFFF",
                  }}
                />
                <Tooltip title="Remove main image">
                  <IconButton
                    size="small"
                    onClick={removeImage}
                    sx={{
                      position: "absolute",
                      top: 6,
                      right: 6,
                      zIndex: 2,
                      minWidth: { xs: 36, sm: "auto" },
                      minHeight: { xs: 36, sm: "auto" },
                      bgcolor: "rgba(255,255,255,0.92)",
                      color: "#DC2626",
                      border: "1px solid #E2E8F0",
                      "&:hover": { bgcolor: "#FEF2F2" },
                    }}
                  >
                    <DeleteIcon sx={{ fontSize: 16 }} />
                  </IconButton>
                </Tooltip>
                <label
                  htmlFor="product-thumbnail-upload"
                  style={{ width: "100%", height: "100%", cursor: "pointer", display: "block" }}
                >
                  <Box
                    component="img"
                    src={image}
                    alt="Main product preview"
                    sx={{ width: "100%", height: "100%", objectFit: "cover", display: "block" }}
                  />
                </label>
              </>
            ) : (
              <label
                htmlFor="product-thumbnail-upload"
                style={{
                  width: "100%",
                  height: "100%",
                  cursor: "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  padding: "16px",
                  textAlign: "center",
                }}
              >
                <AddPhotoAlternateOutlinedIcon sx={{ fontSize: 34, color: "#0284C7", mb: 0.75 }} />
                <Typography variant="body2" fontWeight={600} color="#0F172A">
                  Upload Main Image
                </Typography>
                <Typography variant="caption" color="#64748B" sx={{ mt: 0.4 }}>
                  JPG, PNG, JPEG · Max 2 MB
                </Typography>
              </label>
            )}

            {isUploading && (
              <Box
                sx={{
                  position: "absolute",
                  inset: 0,
                  bgcolor: "rgba(255,255,255,0.75)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  zIndex: 3,
                }}
              >
                <CircularProgress size={26} />
              </Box>
            )}
          </Box>

          {errors.thumbnail && (
            <Typography variant="caption" color="error" sx={{ display: "block", mt: 0.5 }}>
              {errors.thumbnail.message}
            </Typography>
          )}
          {error && (
            <Typography variant="caption" color="error" sx={{ display: "block", mt: 0.5 }}>
              {error}
            </Typography>
          )}
        </Box>

        <ImageCropper
          src={src}
          originalFileType={originalFileType}
          onImageCropped={handleImageCropped}
          onError={setError}
          onClose={handleCropperClose}
          openCrop={openCrop}
        />
      </>
    );
  }

  return (
    <>
      <Box
        sx={{
          backgroundColor: "white",
          boxShadow: 1,
          borderRadius: 2,
          padding: 2,
          width: "100%",
        }}
      >
        <Typography variant="h6" color="textPrimary" sx={{ marginBottom: 2 }}>
          Product Thumbnail <span style={{ color: "red" }}>*</span>
        </Typography>

        <form onSubmit={handleSubmit(onSubmit)}>
          <Box
            sx={{
              minHeight: "200px", // Set a minimum height for the container
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              gap: 2,
              position: "relative",
              width: "100%",
            }}
          >
            <Box
              sx={{
                position: "relative",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                width: "100%",
              }}
            >
              {image && (
                <IconButton
                  sx={{
                    position: "absolute",
                    top: -10,
                    right: -10,
                    zIndex: 1,
                    color: "red",
                    bgcolor: "white",
                    borderRadius: "50%",
                    "&:focus": {
                      outline: "none",
                    },
                  }}
                  onClick={removeImage}
                >
                  <DeleteIcon />
                </IconButton>
              )}

              <Tooltip title="Click to upload an image (Max size: 2MB)" arrow>
                <Paper
                  variant="outlined"
                  sx={{
                    width: "100%",
                    p: { xs: 2, sm: 3 },
                    borderStyle: "dashed",
                    borderRadius: 2,
                    cursor: "pointer",
                    display: "flex",
                    alignContent: "center",
                    alignItems: "center",
                    flexDirection: "column",
                    "&:hover": { bgcolor: "grey.100" },
                  }}
                >
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/jpg"
                    onChange={handleImageChange}
                    style={{ display: "none" }}
                    id="product-thumbnail-upload"
                    onDrop={(e) => {
                      e.preventDefault();
                      handleImageChange(e);
                    }}
                    onDragOver={(e) => e.preventDefault()}
                  />
                  <label htmlFor="product-thumbnail-upload">
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        cursor: "pointer",
                        gap: 1,
                        mb: 1,
                      }}
                    >
                      {image ? (
                        <Box
                          component="img"
                          src={image}
                          alt="Preview"
                          sx={{
                            objectFit: "cover",
                            borderRadius: 1,
                            border: "2px solid grey",
                            maxWidth: "100px",
                            maxHeight: "100px",
                          }}
                        />
                      ) : (
                        <>
                          <img
                            src={Image}
                            alt="Description"
                            style={{ width: "120px", height: "120px", maxWidth: "100%" }}
                          />
                          <Typography
                            variant="body2"
                            color="text.secondary"
                            align="center"
                          >
                            Upload Image
                          </Typography>
                        </>
                      )}
                    </Box>
                  </label>
                  {!image && !error && (
                    <Typography
                      variant="body3"
                      color="text.secondary"
                      align="center"
                      sx={{ textAlign: "center" }}
                    >
                      Image format: jpg, png, jpeg
                      <br />
                      Image size: Max 2 MB
                    </Typography>
                  )}
                </Paper>
              </Tooltip>
            </Box>

            {/* Display validation error from schema */}
            {errors.thumbnail && (
              <Typography variant="body2" color="error">
                {errors.thumbnail.message}
              </Typography>
            )}

            {error && (
              <Typography variant="body2" color="error">
                {error}
              </Typography>
            )}

            {isUploading && <CircularProgress size={24} sx={{ mt: 2 }} />}
          </Box>
        </form>
      </Box>

      {/* Image Cropper Component */}
      <ImageCropper
        src={src}
        originalFileType={originalFileType}
        onImageCropped={handleImageCropped}
        onError={setError}
        onClose={handleCropperClose}
        openCrop={openCrop}
      />
    </>
  );
}

ProductThumbnail.propTypes = {
  setValue: PropTypes.func.isRequired,
  productDetails: PropTypes.object,
  id: PropTypes.any,
  masterLayout: PropTypes.bool,
};

export default ProductThumbnail;
