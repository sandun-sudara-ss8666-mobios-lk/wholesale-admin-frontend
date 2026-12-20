import { useState, useEffect, useMemo } from "react";
import { useFormContext, useWatch } from "react-hook-form";
import {
  Alert,
  Box,
  Button,
  CircularProgress,
  Divider,
  IconButton,
  InputAdornment,
  Paper,
  Stack,
  Tooltip,
  Typography,
  alpha,
} from "@mui/material";
import {
  Add as AddIcon,
  AddPhotoAlternateOutlined as AddPhotoIcon,
  BrokenImageOutlined as BrokenImageIcon,
  Clear as ClearIcon,
  DeleteOutline as DeleteIcon,
  EditOutlined as EditIcon,
  ImageOutlined as ImageIcon,
  PlayArrow as PlayArrowIcon,
  YouTube as YouTubeIcon,
} from "@mui/icons-material";
import ImageService from "../../../service/ImageService";
import ImageCropper from "../../../utils/ImageCropper";
import { useMediaUserId } from "../../../hooks/useSpecialData";
import MTextField from "../../MarketTextField/MTextField";

const ALLOWED_MIME_TYPES = ["image/jpeg", "image/png", "image/jpg", "image/webp"];
const BLOCKED_EXTENSIONS = ["jfif", "pjp", "pjpec"];
const MAX_FILE_BYTES = 2 * 1024 * 1024;

export function getYouTubeVideoId(url) {
  if (!url || typeof url !== "string") return "";
  const trimmed = url.trim();
  const match = trimmed.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/
  );
  if (match && match[1]) return match[1];

  if (trimmed.includes("youtube.com/watch?v=")) {
    return trimmed.split("v=")[1]?.split("&")[0] || "";
  }
  if (trimmed.includes("youtu.be/")) {
    return trimmed.split("youtu.be/")[1]?.split("?")[0] || "";
  }
  if (trimmed.includes("youtube.com/embed/")) {
    return trimmed.split("embed/")[1]?.split("?")[0] || "";
  }
  if (trimmed.includes("youtube.com/shorts/")) {
    return trimmed.split("shorts/")[1]?.split("?")[0] || "";
  }
  return "";
}

function validateImageFile(file) {
  if (!file) return "No file selected.";
  if (file.size > MAX_FILE_BYTES) {
    return `"${file.name}" is too large. Please upload a file under 2MB.`;
  }
  const extension = file.name?.split(".").pop()?.toLowerCase() || "";
  if (BLOCKED_EXTENSIONS.includes(extension)) {
    return "Invalid file type. JFIF, PJP, and PJPEC files are not allowed.";
  }
  if (file.type && !ALLOWED_MIME_TYPES.includes(file.type.toLowerCase())) {
    return "Invalid file type. Only JPG, JPEG, PNG, and WEBP are allowed.";
  }
  return null;
}

export default function CatalogProductMedia() {
  const {
    control,
    setValue,
    formState: { errors },
  } = useFormContext();

  const userId = useMediaUserId();
  const thumbnail = useWatch({ control, name: "thumbnail" }) || "";
  const rawProductImages = useWatch({ control, name: "productImages" });
  const productImages = useMemo(
    () => (Array.isArray(rawProductImages) ? rawProductImages : []),
    [rawProductImages]
  );
  const videoUrl = useWatch({ control, name: "videoUrl" }) || "";
  const youtubeVideoId = getYouTubeVideoId(videoUrl);
  const youtubeEmbedUrl = youtubeVideoId
    ? `https://www.youtube.com/embed/${youtubeVideoId}`
    : "";

  const [uploadError, setUploadError] = useState("");
  const [uploadingMain, setUploadingMain] = useState(false);
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [brokenImages, setBrokenImages] = useState({});

  // Cropper state for Main Image
  const [openCrop, setOpenCrop] = useState(false);
  const [cropSrc, setCropSrc] = useState(null);
  const [cropFileType, setCropFileType] = useState(null);

  useEffect(() => {
    setBrokenImages({});
  }, [thumbnail, productImages]);

  const resolvedMainSrc = thumbnail
    ? ImageService.getImage({ name: thumbnail, type: "brand" })
    : "";

  const handleMainFileSelected = (event) => {
    const file = event.target.files?.[0] || event.dataTransfer?.files?.[0];
    if (event.target) event.target.value = "";
    if (!file) return;

    const validationErr = validateImageFile(file);
    if (validationErr) {
      setUploadError(validationErr);
      return;
    }

    setUploadError("");
    setCropFileType(file.type);
    const reader = new FileReader();
    reader.onload = () => {
      setCropSrc(reader.result);
      setOpenCrop(true);
    };
    reader.readAsDataURL(file);
  };

  const handleMainImageCropped = async (_previewUrl, file) => {
    setOpenCrop(false);
    setUploadingMain(true);
    setUploadError("");
    try {
      const { name } = await ImageService.uploadProductImage({
        file,
        type: "brand",
        vendorId: userId || undefined,
      });
      setValue("thumbnail", name, { shouldDirty: true, shouldValidate: true });
    } catch (err) {
      setUploadError(err?.message || "Failed to upload main image.");
    } finally {
      setUploadingMain(false);
      setCropSrc(null);
      setCropFileType(null);
    }
  };

  const handleRemoveMain = () => {
    setUploadError("");
    setValue("thumbnail", "", { shouldDirty: true, shouldValidate: true });
  };

  const handleAdditionalFilesSelected = async (event) => {
    const files = event.target.files
      ? Array.from(event.target.files)
      : event.dataTransfer?.files
      ? Array.from(event.dataTransfer.files)
      : [];
    if (event.target) event.target.value = "";
    if (files.length === 0) return;

    for (const file of files) {
      const validationErr = validateImageFile(file);
      if (validationErr) {
        setUploadError(validationErr);
        return;
      }
    }

    setUploadError("");
    setUploadingGallery(true);
    const uploadedNames = [];
    try {
      for (const file of files) {
        const { name } = await ImageService.uploadProductImage({
          file,
          type: "brand",
          vendorId: userId || undefined,
        });
        if (name) uploadedNames.push(name);
      }
      if (uploadedNames.length > 0) {
        const merged = Array.from(
          new Set([...(Array.isArray(productImages) ? productImages : []), ...uploadedNames])
        );
        setValue("productImages", merged, {
          shouldDirty: true,
          shouldValidate: true,
        });
      }
    } catch (err) {
      setUploadError(err?.message || "Failed to upload additional images.");
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleRemoveAdditional = (indexToRemove) => {
    setUploadError("");
    const next = productImages.filter((_, idx) => idx !== indexToRemove);
    setValue("productImages", next, {
      shouldDirty: true,
      shouldValidate: true,
    });
  };

  return (
    <>
      <Paper
        variant="outlined"
        sx={{
          borderRadius: 2,
          borderColor: errors.thumbnail ? "#DC2626" : "#CBD5E1",
          overflow: "hidden",
          bgcolor: "#FFFFFF",
        }}
      >
        {/* Header Bar */}
        <Box
          sx={{
            px: 2,
            py: 1.25,
            bgcolor: "#EFF6FF",
            borderBottom: "1px solid #DBEAFE",
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: 1,
          }}
        >
          <Stack direction="row" spacing={1} alignItems="center">
            <ImageIcon sx={{ fontSize: 19, color: "#1E3A8A" }} />
            <Typography
              variant="subtitle2"
              sx={{ fontWeight: 700, color: "#1E3A8A" }}
            >
              Product Media
            </Typography>
          </Stack>
          <Typography variant="caption" sx={{ color: "#475569" }}>
            Manage product thumbnail, additional images, and YouTube video.
          </Typography>
        </Box>

        {/* Media Grid */}
        <Box sx={{ p: 2 }}>
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: { xs: "1fr", sm: "1fr 1.15fr" },
              gap: 1.75,
              alignItems: "start",
            }}
          >
            {/* Left: Main Image (Product Thumbnail) */}
            <Box
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleMainFileSelected(e);
              }}
              sx={{
                position: "relative",
                minHeight: { xs: 200, sm: 232 },
                height: "100%",
                borderRadius: 2,
                border: thumbnail
                  ? "1px solid #E2E8F0"
                  : "1.5px dashed #CBD5E1",
                bgcolor: "#F8FAFC",
                overflow: "hidden",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {/* Main Image Badge */}
              <Box
                sx={{
                  position: "absolute",
                  top: 10,
                  left: 10,
                  zIndex: 2,
                  px: 1,
                  py: 0.3,
                  borderRadius: 1,
                  bgcolor: "#1D4ED8",
                  color: "#FFFFFF",
                  fontSize: "0.7rem",
                  fontWeight: 700,
                  lineHeight: 1.3,
                }}
              >
                Main Image *
              </Box>

              {uploadingMain ? (
                <Stack alignItems="center" spacing={1}>
                  <CircularProgress size={26} sx={{ color: "#0284C7" }} />
                  <Typography variant="caption" color="#64748B">
                    Uploading main image...
                  </Typography>
                </Stack>
              ) : thumbnail ? (
                <>
                  {/* Action Buttons (Replace / Remove) */}
                  <Stack
                    direction="row"
                    spacing={0.5}
                    sx={{
                      position: "absolute",
                      top: 8,
                      right: 8,
                      zIndex: 2,
                    }}
                  >
                    <Tooltip title="Replace main image">
                      <IconButton
                        component="label"
                        size="small"
                        sx={{
                          minWidth: { xs: 36, sm: 0 },
                          minHeight: { xs: 36, sm: 0 },
                          bgcolor: "rgba(255,255,255,0.94)",
                          border: "1px solid #E2E8F0",
                          color: "#334155",
                          "&:hover": { color: "#0284C7", bgcolor: "#FFFFFF" },
                        }}
                      >
                        <EditIcon sx={{ fontSize: 16 }} />
                        <input
                          type="file"
                          hidden
                          accept="image/jpeg,image/png,image/jpg,image/webp"
                          onChange={handleMainFileSelected}
                        />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Remove main image">
                      <IconButton
                        size="small"
                        onClick={handleRemoveMain}
                        sx={{
                          minWidth: { xs: 36, sm: 0 },
                          minHeight: { xs: 36, sm: 0 },
                          bgcolor: "rgba(255,255,255,0.94)",
                          border: "1px solid #E2E8F0",
                          color: "#475569",
                          "&:hover": { color: "#DC2626", bgcolor: "#FFFFFF" },
                        }}
                      >
                        <DeleteIcon sx={{ fontSize: 16 }} />
                      </IconButton>
                    </Tooltip>
                  </Stack>

                  {brokenImages[thumbnail] || !resolvedMainSrc ? (
                    <Stack
                      alignItems="center"
                      spacing={0.75}
                      sx={{ p: 2, textAlign: "center" }}
                    >
                      <BrokenImageIcon sx={{ fontSize: 34, color: "#94A3B8" }} />
                      <Typography variant="caption" color="#64748B" fontWeight={600}>
                        Preview unavailable
                      </Typography>
                      <Typography
                        variant="caption"
                        color="#94A3B8"
                        sx={{
                          maxWidth: 180,
                          overflow: "hidden",
                          textOverflow: "ellipsis",
                          whiteSpace: "nowrap",
                        }}
                      >
                        {thumbnail}
                      </Typography>
                    </Stack>
                  ) : (
                    <Box
                      component="img"
                      src={resolvedMainSrc}
                      alt="Main product thumbnail"
                      onError={() =>
                        setBrokenImages((prev) => ({
                          ...prev,
                          [thumbnail]: true,
                        }))
                      }
                      sx={{
                        width: "100%",
                        height: { xs: 200, sm: 232 },
                        objectFit: "contain",
                        p: 1.5,
                        display: "block",
                      }}
                    />
                  )}
                </>
              ) : (
                <Box
                  component="label"
                  sx={{
                    width: "100%",
                    height: "100%",
                    minHeight: { xs: 200, sm: 232 },
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    cursor: "pointer",
                    p: 2,
                    textAlign: "center",
                    "&:hover": { bgcolor: alpha("#0284C7", 0.04) },
                  }}
                >
                  <input
                    type="file"
                    hidden
                    accept="image/jpeg,image/png,image/jpg,image/webp"
                    onChange={handleMainFileSelected}
                  />
                  <AddPhotoIcon sx={{ fontSize: 34, color: "#64748B", mb: 1 }} />
                  <Typography
                    variant="body2"
                    sx={{ fontWeight: 600, color: "#334155" }}
                  >
                    Upload Main Image
                  </Typography>
                  <Typography variant="caption" color="#64748B" sx={{ mt: 0.25 }}>
                    Click or drop image here
                  </Typography>
                </Box>
              )}
            </Box>

            {/* Right: Additional Images Grid + Add Tile */}
            <Box
              sx={{
                display: "grid",
                gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
                gap: 1.25,
                alignContent: "start",
              }}
            >
              {productImages.map((imgName, idx) => {
                const imgSrc = ImageService.getImage({
                  name: imgName,
                  type: "brand",
                });
                const isBroken = brokenImages[imgName] || !imgSrc;

                return (
                  <Box
                    key={`${imgName}-${idx}`}
                    sx={{
                      position: "relative",
                      aspectRatio: "1 / 1",
                      minHeight: 108,
                      borderRadius: 2,
                      border: "1px solid #E2E8F0",
                      bgcolor: "#F8FAFC",
                      overflow: "hidden",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Tooltip title="Remove image">
                      <IconButton
                        size="small"
                        onClick={() => handleRemoveAdditional(idx)}
                        sx={{
                          position: "absolute",
                          top: 6,
                          right: 6,
                          zIndex: 2,
                          minWidth: { xs: 36, sm: 0 },
                          minHeight: { xs: 36, sm: 0 },
                          p: { xs: 0.75, sm: 0.35 },
                          bgcolor: "rgba(255,255,255,0.94)",
                          border: "1px solid #E2E8F0",
                          color: "#475569",
                          "&:hover": { color: "#DC2626", bgcolor: "#FFFFFF" },
                        }}
                      >
                        <DeleteIcon sx={{ fontSize: 15 }} />
                      </IconButton>
                    </Tooltip>

                    {isBroken ? (
                      <Stack
                        alignItems="center"
                        spacing={0.4}
                        sx={{ p: 1, textAlign: "center" }}
                      >
                        <BrokenImageIcon sx={{ fontSize: 24, color: "#94A3B8" }} />
                        <Typography
                          variant="caption"
                          color="#94A3B8"
                          sx={{ fontSize: "0.68rem" }}
                        >
                          Image {idx + 1}
                        </Typography>
                      </Stack>
                    ) : (
                      <Box
                        component="img"
                        src={imgSrc}
                        alt={`Additional image ${idx + 1}`}
                        onError={() =>
                          setBrokenImages((prev) => ({
                            ...prev,
                            [imgName]: true,
                          }))
                        }
                        sx={{
                          width: "100%",
                          height: "100%",
                          objectFit: "contain",
                          p: 0.75,
                          display: "block",
                        }}
                      />
                    )}
                  </Box>
                );
              })}

              {/* YouTube Video Thumbnail Tile (if valid YouTube URL) */}
              {youtubeVideoId && (
                <Box
                  sx={{
                    position: "relative",
                    aspectRatio: "1 / 1",
                    minHeight: 108,
                    borderRadius: 2,
                    border: "1px solid #E2E8F0",
                    bgcolor: "#0F172A",
                    overflow: "hidden",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Box
                    component="img"
                    src={`https://img.youtube.com/vi/${youtubeVideoId}/hqdefault.jpg`}
                    alt="YouTube video thumbnail"
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                      opacity: 0.85,
                      display: "block",
                    }}
                  />
                  <Box
                    sx={{
                      position: "absolute",
                      width: 36,
                      height: 36,
                      borderRadius: "50%",
                      bgcolor: "rgba(15, 23, 42, 0.78)",
                      border: "2px solid #FFFFFF",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#FFFFFF",
                    }}
                  >
                    <PlayArrowIcon sx={{ fontSize: 20 }} />
                  </Box>
                  <Box
                    sx={{
                      position: "absolute",
                      bottom: 6,
                      right: 6,
                      px: 0.75,
                      py: 0.2,
                      borderRadius: 1,
                      bgcolor: "rgba(15, 23, 42, 0.85)",
                      color: "#FFFFFF",
                      fontSize: "0.65rem",
                      fontWeight: 700,
                    }}
                  >
                    YouTube
                  </Box>
                  <Tooltip title="Remove video">
                    <IconButton
                      size="small"
                      onClick={() =>
                        setValue("videoUrl", "", {
                          shouldDirty: true,
                          shouldValidate: true,
                        })
                      }
                      sx={{
                        position: "absolute",
                        top: 6,
                        right: 6,
                        zIndex: 2,
                        minWidth: { xs: 36, sm: 0 },
                        minHeight: { xs: 36, sm: 0 },
                        p: { xs: 0.75, sm: 0.35 },
                        bgcolor: "rgba(255,255,255,0.94)",
                        border: "1px solid #E2E8F0",
                        color: "#475569",
                        "&:hover": { color: "#DC2626", bgcolor: "#FFFFFF" },
                      }}
                    >
                      <DeleteIcon sx={{ fontSize: 15 }} />
                    </IconButton>
                  </Tooltip>
                </Box>
              )}

              {/* Add Additional Images Tile */}
              <Box
                component="label"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleAdditionalFilesSelected(e);
                }}
                sx={{
                  aspectRatio: "1 / 1",
                  minHeight: 108,
                  borderRadius: 2,
                  border: "1.5px dashed #CBD5E1",
                  bgcolor: "#FFFFFF",
                  cursor: uploadingGallery ? "wait" : "pointer",
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  textAlign: "center",
                  p: 1.5,
                  transition: "border-color 0.15s, background-color 0.15s",
                  "&:hover": {
                    borderColor: "#0284C7",
                    bgcolor: alpha("#0284C7", 0.04),
                  },
                }}
              >
                <input
                  type="file"
                  hidden
                  multiple
                  disabled={uploadingGallery}
                  accept="image/jpeg,image/png,image/jpg,image/webp"
                  onChange={handleAdditionalFilesSelected}
                />
                {uploadingGallery ? (
                  <Stack alignItems="center" spacing={0.75}>
                    <CircularProgress size={22} sx={{ color: "#0284C7" }} />
                    <Typography variant="caption" color="#64748B">
                      Uploading...
                    </Typography>
                  </Stack>
                ) : (
                  <>
                    <AddIcon sx={{ fontSize: 24, color: "#334155", mb: 0.4 }} />
                    <Typography
                      variant="caption"
                      sx={{ fontWeight: 700, color: "#334155", lineHeight: 1.25 }}
                    >
                      Add Images
                    </Typography>
                    <Typography
                      variant="caption"
                      sx={{ fontSize: "0.68rem", color: "#64748B", mt: 0.25 }}
                    >
                      Additional
                    </Typography>
                  </>
                )}
              </Box>
            </Box>
          </Box>

          {(uploadError || errors.thumbnail) && (
            <Alert severity="error" sx={{ mt: 1.5 }}>
              {uploadError || errors.thumbnail?.message}
            </Alert>
          )}

          {/* YouTube Video Link */}
          <Divider sx={{ my: 2 }} />
          <Box>
            <Stack
              direction="row"
              alignItems="center"
              justifyContent="space-between"
              flexWrap="wrap"
              useFlexGap
              spacing={1}
              sx={{ mb: 0.75 }}
            >
              <Stack direction="row" spacing={0.75} alignItems="center">
                <YouTubeIcon sx={{ color: "#FF0000", fontSize: 20 }} />
                <Typography
                  variant="subtitle2"
                  sx={{ fontWeight: 600, color: "#0F172A", fontSize: "0.875rem" }}
                >
                  YouTube Video Link
                </Typography>
                <Typography variant="caption" color="#64748B">
                  (Optional)
                </Typography>
              </Stack>
              {videoUrl && (
                <Button
                  size="small"
                  color="error"
                  onClick={() =>
                    setValue("videoUrl", "", {
                      shouldDirty: true,
                      shouldValidate: true,
                    })
                  }
                  startIcon={<ClearIcon fontSize="small" />}
                  sx={{ textTransform: "none", fontSize: "0.75rem", py: 0.2 }}
                >
                  Clear
                </Button>
              )}
            </Stack>

            <MTextField
              control={control}
              name="videoUrl"
              placeholder="Enter YouTube link (e.g. https://www.youtube.com/watch?v=...)"
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <YouTubeIcon sx={{ color: "#94A3B8", fontSize: 18 }} />
                  </InputAdornment>
                ),
              }}
            />

            {youtubeEmbedUrl ? (
              <Box
                sx={{
                  mt: 1.5,
                  width: "100%",
                  maxWidth: 320,
                  aspectRatio: "16 / 9",
                  borderRadius: 2,
                  overflow: "hidden",
                  border: "1px solid #E2E8F0",
                  bgcolor: "#000",
                }}
              >
                <Box
                  component="iframe"
                  src={youtubeEmbedUrl}
                  title="YouTube video preview"
                  sx={{
                    width: "100%",
                    height: "100%",
                    border: "none",
                    display: "block",
                  }}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              </Box>
            ) : String(videoUrl).trim() ? (
              <Alert severity="warning" sx={{ mt: 1, fontSize: "0.78rem" }}>
                Please enter a valid YouTube video URL to preview.
              </Alert>
            ) : null}
          </Box>
        </Box>

        {/* Footer Info Strip */}
        <Box
          sx={{
            px: 2,
            py: 1,
            bgcolor: "#F8FAFC",
            borderTop: "1px solid #E2E8F0",
          }}
        >
          <Typography
            variant="caption"
            sx={{ color: "#475569", display: "block" }}
          >
            Supported image formats: <strong>JPG, JPEG, PNG, WEBP</strong> &nbsp;|&nbsp; Max size:{" "}
            <strong>2 MB per image</strong> &nbsp;|&nbsp; Video: <strong>YouTube link</strong>
          </Typography>
        </Box>
      </Paper>

      <ImageCropper
        src={cropSrc}
        originalFileType={cropFileType}
        onImageCropped={handleMainImageCropped}
        onError={(msg) => {
          setUploadError(msg || "Image crop failed.");
          setOpenCrop(false);
        }}
        onClose={() => {
          setOpenCrop(false);
          setCropSrc(null);
          setCropFileType(null);
        }}
        openCrop={openCrop}
      />
    </>
  );
}
