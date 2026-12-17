import React, {useRef, useState} from "react";
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from "@mui/material";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import EditIcon from "@mui/icons-material/Edit";
import DeleteIcon from "@mui/icons-material/Delete";
import AddIcon from "@mui/icons-material/Add";
import YouTubeIcon from "@mui/icons-material/YouTube";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import CloseIcon from "@mui/icons-material/Close";
import PropTypes from "prop-types";

export const getYouTubeVideoId = (url) => {
  if (!url || typeof url !== "string") return "";
  let videoId = "";
  if (url.includes("youtube.com/watch?v=")) {
    videoId = url.split("v=")[1]?.split("&")[0];
  } else if (url.includes("youtu.be/")) {
    videoId = url.split("youtu.be/")[1]?.split("?")[0];
  } else if (url.includes("youtube.com/embed/")) {
    videoId = url.split("embed/")[1]?.split("?")[0];
  } else if (url.includes("youtube.com/shorts/")) {
    videoId = url.split("shorts/")[1]?.split("?")[0];
  }
  return videoId || "";
};

export const getYouTubeEmbedUrl = (url) => {
  const id = getYouTubeVideoId(url);
  return id ? `https://www.youtube.com/embed/${id}` : "";
};

export const getYouTubeThumbnail = (url) => {
  const id = getYouTubeVideoId(url);
  return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : "";
};

const getThumbnailSrc = (video) => {
  if (video?.customImage?.preview) {
    return video.customImage.preview;
  }
  if (typeof video?.customImage === "string" && video.customImage) {
    if (video.customImage.startsWith("http") || video.customImage.startsWith("/")) {
      return video.customImage;
    }
    return `${import.meta.env.VITE_BASE_URL}/media/${video.customImage}?type=promotion`;
  }
  if (video?.url) {
    const ytThumb = getYouTubeThumbnail(video.url);
    if (ytThumb) return ytThumb;
  }
  return null;
};

function VideoSection({
  isEditMode,
  videos = [],
  setSections,
  section,
  index,
  setIsChanged,
}) {
  // ONLY use actual videos that have a valid URL uploaded by the user - NO dummies!
  const userVideos = (Array.isArray(videos) ? videos : []).filter(
    (v) => Boolean(v?.url && typeof v.url === "string" && v.url.trim())
  );

  const [activeVideoToPlay, setActiveVideoToPlay] = useState(null);
  const [editingVideoIndex, setEditingVideoIndex] = useState(null);
  const [isAddingNew, setIsAddingNew] = useState(false);
  const [urlError, setUrlError] = useState("");
  const [editForm, setEditForm] = useState({
    title: "",
    url: "",
    customImage: null,
  });

  const fileInputRef = useRef(null);

  const updateVideos = (newVideosList) => {
    // Sanitize: ensure only videos with valid URLs are kept
    const sanitized = newVideosList.filter(
      (v) => Boolean(v?.url && typeof v.url === "string" && v.url.trim())
    );
    setSections((prev) => {
      const next = Array.isArray(prev) ? [...prev] : [];
      if (next[index]) {
        next[index] = {
          ...next[index],
          props: {
            ...next[index].props,
            videos: sanitized,
          },
        };
      }
      return next;
    });
    setIsChanged(true);
  };

  const handleOpenEdit = (vIdx) => {
    const target = userVideos[vIdx] || { title: "", url: "", customImage: null };
    setEditForm({
      title: target.title || "",
      url: target.url || "",
      customImage: target.customImage || null,
    });
    setUrlError("");
    setIsAddingNew(false);
    setEditingVideoIndex(vIdx);
  };

  const handleOpenAddNew = () => {
    setEditForm({
      title: `Video ${userVideos.length + 1}`,
      url: "",
      customImage: null,
    });
    setUrlError("");
    setIsAddingNew(true);
    setEditingVideoIndex(-1);
  };

  const handleCloseEdit = () => {
    setEditingVideoIndex(null);
    setIsAddingNew(false);
    setUrlError("");
    setEditForm({ title: "", url: "", customImage: null });
  };

  const handleSaveEdit = () => {
    const cleanUrl = editForm.url ? editForm.url.trim() : "";
    if (!cleanUrl) {
      setUrlError("YouTube URL is required to add or save a video.");
      return;
    }

    const videoId = getYouTubeVideoId(cleanUrl);
    if (!videoId) {
      setUrlError("Please enter a valid YouTube video or short URL.");
      return;
    }

    const ytThumbnail = getYouTubeThumbnail(cleanUrl);

    if (isAddingNew) {
      const newVideo = {
        id: Date.now(),
        title: editForm.title.trim() || `Video ${userVideos.length + 1}`,
        url: cleanUrl,
        thumbnail: ytThumbnail,
        customImage: editForm.customImage,
      };
      updateVideos([...userVideos, newVideo]);
    } else if (editingVideoIndex !== null && editingVideoIndex >= 0) {
      const currentVideos = [...userVideos];
      const target = currentVideos[editingVideoIndex] || {};

      currentVideos[editingVideoIndex] = {
        ...target,
        title: editForm.title.trim() || target.title || "Video",
        url: cleanUrl,
        thumbnail: ytThumbnail,
        customImage: editForm.customImage,
      };

      updateVideos(currentVideos);
    }

    handleCloseEdit();
  };

  const handleDeleteVideo = (vIdx, e) => {
    if (e) e.stopPropagation();
    const updated = userVideos.filter((_, i) => i !== vIdx);
    updateVideos(updated);
  };

  const handleCustomImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        setEditForm((prev) => ({
          ...prev,
          customImage: {
            name: file.name,
            file: file,
            preview: loadEvent.target.result,
          },
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveCustomImage = () => {
    setEditForm((prev) => ({
      ...prev,
      customImage: null,
    }));
  };

  const handleCardClick = (video, vIdx) => {
    if (isEditMode) {
      handleOpenEdit(vIdx);
    } else if (video?.url) {
      const embedUrl = getYouTubeEmbedUrl(video.url);
      if (embedUrl) {
        setActiveVideoToPlay({ ...video, embedUrl });
      }
    }
  };

  // If not in edit mode and there are no valid user-uploaded videos, do NOT render anything (no dummies)!
  if (!isEditMode && userVideos.length === 0) {
    return null;
  }

  return (
    <Box sx={{ width: "100%" }}>
      <Grid container spacing={2} justifyContent="flex-start">
        {userVideos.map((video, vIdx) => {
          const thumbnailSrc = getThumbnailSrc(video);
          const embedUrl = getYouTubeEmbedUrl(video.url);

          return (
            <Grid item xs={12} sm={6} md={3} key={video.id || vIdx}>
              <Card
                sx={{
                  position: "relative",
                  borderRadius: 2,
                  overflow: "hidden",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.08)",
                  transition: "all 0.3s ease-in-out",
                  cursor: isEditMode || embedUrl ? "pointer" : "default",
                  "&:hover": {
                    boxShadow: "0 8px 25px rgba(0,0,0,0.15)",
                    transform: "translateY(-3px)",
                    "& .play-btn": {
                      transform: "scale(1.1)",
                      backgroundColor: "rgba(255, 0, 0, 0.9)",
                    },
                  },
                }}
                onClick={() => handleCardClick(video, vIdx)}
              >
                {/* YouTube Badge */}
                <Chip
                  icon={<YouTubeIcon sx={{ color: "#fff !important", fontSize: 16 }} />}
                  label="YouTube"
                  size="small"
                  sx={{
                    position: "absolute",
                    top: 8,
                    left: 8,
                    zIndex: 2,
                    fontSize: "0.7rem",
                    fontWeight: 600,
                    backgroundColor: "rgba(255, 0, 0, 0.85)",
                    color: "#fff",
                  }}
                />

                {/* Edit Controls */}
                {isEditMode && (
                  <Box
                    sx={{
                      position: "absolute",
                      top: 8,
                      right: 8,
                      zIndex: 3,
                      display: "flex",
                      gap: 0.5,
                    }}
                  >
                    <Tooltip title="Edit Video">
                      <IconButton
                        size="small"
                        sx={{
                          backgroundColor: "rgba(255,255,255,0.9)",
                          color: "#1976d2",
                          boxShadow: 1,
                          "&:hover": { backgroundColor: "#fff" },
                        }}
                        onClick={(e) => {
                          e.stopPropagation();
                          handleOpenEdit(vIdx);
                        }}
                      >
                        <EditIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete Video">
                      <IconButton
                        size="small"
                        sx={{
                          backgroundColor: "rgba(255,255,255,0.9)",
                          color: "#d32f2f",
                          boxShadow: 1,
                          "&:hover": { backgroundColor: "#fff" },
                        }}
                        onClick={(e) => handleDeleteVideo(vIdx, e)}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </Box>
                )}

                {/* Thumbnail / Media Container */}
                <Box
                  sx={{
                    position: "relative",
                    width: "100%",
                    pt: "56.25%", // 16:9 Aspect Ratio
                    backgroundColor: "#1e1e1e",
                    overflow: "hidden",
                  }}
                >
                  {thumbnailSrc ? (
                    <CardMedia
                      component="img"
                      image={thumbnailSrc}
                      alt={video.title || `Video ${vIdx + 1}`}
                      sx={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                      }}
                    />
                  ) : (
                    <Box
                      sx={{
                        position: "absolute",
                        top: 0,
                        left: 0,
                        width: "100%",
                        height: "100%",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        backgroundColor: "#111",
                      }}
                    >
                      <YouTubeIcon sx={{ fontSize: 44, color: "#e53935" }} />
                    </Box>
                  )}

                  {/* Play Button Overlay */}
                  <Box
                    className="play-btn"
                    sx={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                      width: 46,
                      height: 46,
                      borderRadius: "50%",
                      backgroundColor: "rgba(0, 0, 0, 0.65)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "#fff",
                      transition: "all 0.25s ease-in-out",
                      backdropFilter: "blur(4px)",
                    }}
                  >
                    <PlayArrowIcon sx={{ fontSize: 30, ml: 0.3 }} />
                  </Box>
                </Box>

                {/* Video Info Content */}
                <CardContent sx={{ p: 2, "&:last-child": { pb: 2 } }}>
                  <Typography
                    variant="subtitle1"
                    fontWeight={600}
                    noWrap
                    title={video.title || `Video ${vIdx + 1}`}
                    sx={{ color: "text.primary" }}
                  >
                    {video.title || `Video ${vIdx + 1}`}
                  </Typography>
                  <Typography
                    variant="caption"
                    color="text.secondary"
                    noWrap
                    sx={{ display: "block", mt: 0.5 }}
                  >
                    YouTube Video
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          );
        })}

        {/* Add Video Button / Empty State in Edit Mode */}
        {isEditMode && userVideos.length < 8 && (
          <Grid item xs={12} sm={6} md={3}>
            <Box
              sx={{
                height: "100%",
                minHeight: userVideos.length > 0 ? 220 : 180,
                borderRadius: 2,
                border: "2px dashed #90caf9",
                backgroundColor: "#f0f7ff",
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                cursor: "pointer",
                transition: "all 0.2s ease-in-out",
                p: 2.5,
                textAlign: "center",
                "&:hover": {
                  backgroundColor: "#e3f2fd",
                  borderColor: "#1976d2",
                  transform: "translateY(-2px)",
                },
              }}
              onClick={handleOpenAddNew}
            >
              <IconButton color="primary" component="span" sx={{ mb: 1, backgroundColor: "#fff", boxShadow: 1 }}>
                <AddIcon fontSize="medium" />
              </IconButton>
              <Typography variant="subtitle2" color="primary.main" fontWeight={600}>
                {userVideos.length === 0 ? "Add YouTube Video" : "Add Another Video"}
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5 }}>
                {userVideos.length === 0
                  ? "Paste YouTube URL to display video"
                  : `Up to 8 videos (${userVideos.length}/8)`}
              </Typography>
            </Box>
          </Grid>
        )}
      </Grid>

      {/* Edit / Add Video Dialog */}
      <Dialog
        open={editingVideoIndex !== null}
        onClose={handleCloseEdit}
        maxWidth="sm"
        fullWidth
      >
        <DialogTitle sx={{ m: 0, p: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
            <YouTubeIcon sx={{ color: "#FF0000" }} />
            <Typography variant="h6" fontWeight={600}>
              {isAddingNew ? "Add YouTube Video" : "Edit YouTube Video"}
            </Typography>
          </Box>
          <IconButton onClick={handleCloseEdit} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>

        <DialogContent dividers sx={{ p: 2.5 }}>
          <Stack spacing={2.5}>
            {urlError && (
              <Alert severity="error" onClose={() => setUrlError("")}>
                {urlError}
              </Alert>
            )}

            <TextField
              label="YouTube Video Link *"
              fullWidth
              size="small"
              value={editForm.url}
              onChange={(e) => {
                setEditForm({ ...editForm, url: e.target.value });
                if (urlError) setUrlError("");
              }}
              placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
              helperText="Paste YouTube video, short, or share link"
              error={Boolean(urlError)}
              autoFocus={isAddingNew}
            />

            <TextField
              label="Video Title"
              fullWidth
              size="small"
              value={editForm.title}
              onChange={(e) => setEditForm({ ...editForm, title: e.target.value })}
              placeholder="e.g. Product Overview & Demonstration"
            />

            {/* Custom Image Upload Option */}
            <Box
              sx={{
                p: 2,
                borderRadius: 2,
                border: "1px solid #e0e0e0",
                backgroundColor: "#fafafa",
              }}
            >
              <Typography variant="subtitle2" fontWeight={600} gutterBottom>
                Video Image / Thumbnail
              </Typography>
              <Typography variant="caption" color="text.secondary" sx={{ display: "block", mb: 1.5 }}>
                The YouTube video thumbnail is loaded automatically from the URL. You can also upload a custom image.
              </Typography>

              {/* Preview Current Thumbnail */}
              {(() => {
                const currentPreview = editForm.customImage?.preview
                  ? editForm.customImage.preview
                  : typeof editForm.customImage === "string" && editForm.customImage
                  ? (editForm.customImage.startsWith("http")
                      ? editForm.customImage
                      : `${import.meta.env.VITE_BASE_URL}/media/${editForm.customImage}?type=promotion`)
                  : getYouTubeThumbnail(editForm.url);

                return currentPreview ? (
                  <Box sx={{ mb: 2 }}>
                    <Box
                      sx={{
                        position: "relative",
                        width: "100%",
                        pt: "56.25%",
                        borderRadius: 1.5,
                        overflow: "hidden",
                        backgroundColor: "#000",
                        boxShadow: 1,
                      }}
                    >
                      <img
                        src={currentPreview}
                        alt="Thumbnail Preview"
                        style={{
                          position: "absolute",
                          top: 0,
                          left: 0,
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    </Box>
                    {editForm.customImage && (
                      <Button
                        size="small"
                        color="error"
                        onClick={handleRemoveCustomImage}
                        sx={{ mt: 1, textTransform: "none" }}
                      >
                        Reset to YouTube Default Thumbnail
                      </Button>
                    )}
                  </Box>
                ) : null;
              })()}

              <input
                type="file"
                accept="image/*"
                ref={fileInputRef}
                style={{ display: "none" }}
                onChange={handleCustomImageChange}
              />

              <Button
                variant="outlined"
                size="small"
                startIcon={<CloudUploadIcon />}
                onClick={() => fileInputRef.current?.click()}
                sx={{ textTransform: "none" }}
              >
                {editForm.customImage ? "Change Custom Image" : "Upload Custom Image"}
              </Button>
            </Box>
          </Stack>
        </DialogContent>

        <DialogActions sx={{ p: 2 }}>
          <Button onClick={handleCloseEdit} color="inherit">
            Cancel
          </Button>
          <Button onClick={handleSaveEdit} variant="contained">
            {isAddingNew ? "Add Video" : "Save Changes"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* YouTube Video Player Dialog */}
      <Dialog
        open={Boolean(activeVideoToPlay)}
        onClose={() => setActiveVideoToPlay(null)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle sx={{ m: 0, p: 2, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <Typography variant="subtitle1" fontWeight={600} noWrap sx={{ minWidth: 0, mr: 1 }}>
            {activeVideoToPlay?.title || "Video Player"}
          </Typography>
          <IconButton onClick={() => setActiveVideoToPlay(null)} size="small">
            <CloseIcon fontSize="small" />
          </IconButton>
        </DialogTitle>
        <DialogContent sx={{ p: 0, backgroundColor: "#000" }}>
          {activeVideoToPlay?.embedUrl && (
            <Box sx={{ position: "relative", pt: "56.25%", width: "100%" }}>
              <iframe
                title={activeVideoToPlay.title || "YouTube video player"}
                src={`${activeVideoToPlay.embedUrl}?autoplay=1`}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: "100%",
                  border: 0,
                }}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </Box>
          )}
        </DialogContent>
      </Dialog>
    </Box>
  );
}

VideoSection.propTypes = {
  isEditMode: PropTypes.bool,
  videos: PropTypes.array,
  setSections: PropTypes.func.isRequired,
  section: PropTypes.object,
  index: PropTypes.number.isRequired,
  setIsChanged: PropTypes.func.isRequired,
};

export default VideoSection;
