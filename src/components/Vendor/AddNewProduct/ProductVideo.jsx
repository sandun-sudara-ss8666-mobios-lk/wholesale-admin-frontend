import {
  Box,
  Typography,
  Grid,
  useTheme,
  Button,
  Alert,
  Paper,
} from '@mui/material';
import {
  YouTube as YouTubeIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';
import MTextField from '../../MarketTextField/MTextField';
import PropTypes from 'prop-types';
import { useState, useEffect } from 'react';

const isYouTubeUrl = (url) => {
  if (!url || typeof url !== 'string') return false;
  return url.includes('youtube.com') || url.includes('youtu.be');
};

const getYouTubeVideoId = (url) => {
  if (!url || typeof url !== 'string') return '';
  const trimmed = url.trim();
  const match = trimmed.match(
    /(?:youtu\.be\/|youtube\.com\/(?:embed\/|v\/|watch\?v=|watch\?.+&v=|shorts\/))([\w-]{11})/
  );
  if (match && match[1]) return match[1];

  if (trimmed.includes('youtube.com/watch?v=')) {
    return trimmed.split('v=')[1]?.split('&')[0] || '';
  } else if (trimmed.includes('youtu.be/')) {
    return trimmed.split('youtu.be/')[1]?.split('?')[0] || '';
  } else if (trimmed.includes('youtube.com/embed/')) {
    return trimmed.split('embed/')[1]?.split('?')[0] || '';
  } else if (trimmed.includes('youtube.com/shorts/')) {
    return trimmed.split('shorts/')[1]?.split('?')[0] || '';
  }
  return '';
};

const getYouTubeEmbedUrl = (url) => {
  const videoId = getYouTubeVideoId(url);
  return videoId ? `https://www.youtube.com/embed/${videoId}` : '';
};

function ProductVideo({ control, setValue, id, productDetails }) {
  const [youtubeUrl, setYoutubeUrl] = useState('');
  const theme = useTheme();

  useEffect(() => {
    if (id && productDetails) {
      const existingUrl =
        productDetails.youtube_link || productDetails.video_url || '';
      setYoutubeUrl(existingUrl);
      setValue('videoProvider', 'YOUTUBE');
      setValue('link', existingUrl, { shouldValidate: true });
      setValue('youtubeLink', existingUrl);
    }
  }, [id, productDetails, setValue]);

  const handleYouTubeChange = (event) => {
    const value = event.target.value;
    setYoutubeUrl(value);
    setValue('videoProvider', 'YOUTUBE');
    setValue('link', value, { shouldValidate: true });
    setValue('youtubeLink', value);
  };

  const handleClearYouTube = () => {
    setYoutubeUrl('');
    setValue('videoProvider', 'YOUTUBE');
    setValue('link', '', { shouldValidate: true });
    setValue('youtubeLink', '');
  };

  const embedUrl = getYouTubeEmbedUrl(youtubeUrl);

  return (
    <Box
      sx={{
        backgroundColor: 'white',
        border: `1px solid ${theme.palette.primary.main}`,
        boxShadow: 1,
        borderRadius: 2,
        padding: 2.5,
      }}
    >
      <Box sx={{ mb: 2 }}>
        <Typography variant="h6" color="textPrimary" sx={{ fontWeight: 600 }}>
          Product Video
        </Typography>
        <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5 }}>
          Add a YouTube video link to showcase your product.
        </Typography>
      </Box>

      <Grid container spacing={2.5}>
        <Grid item xs={12}>
          <Paper
            variant="outlined"
            sx={{
              p: 2,
              borderRadius: 2,
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: '#fafbfc',
              borderColor: '#e2e8f0',
            }}
          >
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                mb: 1.5,
              }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <YouTubeIcon sx={{ color: '#FF0000', fontSize: 24 }} />
                <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                  YouTube Video Link
                </Typography>
              </Box>
              {youtubeUrl && (
                <Button
                  size="small"
                  color="error"
                  onClick={handleClearYouTube}
                  startIcon={<ClearIcon fontSize="small" />}
                  sx={{ textTransform: 'none', fontSize: '0.75rem', p: 0.5 }}
                >
                  Clear
                </Button>
              )}
            </Box>

            <MTextField
              control={control}
              name="link"
              label=""
              placeholder="Enter YouTube link (e.g. https://www.youtube.com/watch?v=...)"
              value={youtubeUrl}
              onChange={handleYouTubeChange}
            />

            <Typography variant="caption" color="textSecondary" sx={{ mt: 1, display: 'block' }}>
              Paste any YouTube video or embed link (Optional).
            </Typography>

            {embedUrl ? (
              <Box sx={{ mt: 2 }}>
                <Typography
                  variant="caption"
                  sx={{
                    fontWeight: 600,
                    color: 'text.secondary',
                    textTransform: 'uppercase',
                    letterSpacing: 0.5,
                    display: 'block',
                    mb: 1,
                  }}
                >
                  Video Preview
                </Typography>
                <Box
                  sx={{
                    width: '100%',
                    maxWidth: { xs: '100%', sm: 360, md: 380 },
                    aspectRatio: '16 / 9',
                    borderRadius: 2,
                    overflow: 'hidden',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                    backgroundColor: '#000',
                  }}
                >
                  <Box
                    component="iframe"
                    src={embedUrl}
                    title="YouTube video preview"
                    sx={{
                      width: '100%',
                      height: '100%',
                      border: 'none',
                      display: 'block',
                    }}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </Box>
              </Box>
            ) : youtubeUrl && !embedUrl ? (
              <Alert severity="warning" sx={{ mt: 1.5, fontSize: '0.8rem' }}>
                Please enter a valid YouTube video URL to preview.
              </Alert>
            ) : null}
          </Paper>
        </Grid>
      </Grid>
    </Box>
  );
}

ProductVideo.propTypes = {
  control: PropTypes.object.isRequired,
  setValue: PropTypes.func.isRequired,
  id: PropTypes.any,
  productDetails: PropTypes.shape({
    video_provider: PropTypes.string,
    video_url: PropTypes.string,
    youtube_link: PropTypes.string,
  }),
};

ProductVideo.defaultProps = {
  id: null,
  productDetails: {
    video_url: '',
  },
};

export default ProductVideo;
