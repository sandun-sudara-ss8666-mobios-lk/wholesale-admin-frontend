import { useState, useRef } from 'react';
import PropTypes from 'prop-types';
import ReactCrop, { centerCrop, makeAspectCrop } from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import Compressor from 'compressorjs';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, CircularProgress, Typography } from '@mui/material';

function ImageCropper({ src, originalFileType, onImageCropped, onError, onClose, openCrop }) {
  const [crop, setCrop] = useState();
  const [completedCrop, setCompletedCrop] = useState(null);
  const imgRef = useRef(null);
  const aspect = 3.4;

  // Initialize crop centered on image load
  function onImageLoad(e) {
    const { width, height } = e.currentTarget;
    const initialCrop = centerCrop(
        makeAspectCrop({ unit: '%', width: 90 }, aspect, width, height),
        width,
        height
    );
    setCrop(initialCrop);
  }

  const handleSaveCrop = async () => {
    if (!completedCrop || !imgRef.current) return;

    try {
      const image = imgRef.current;
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');

      const scaleX = image.naturalWidth / image.width;
      const scaleY = image.naturalHeight / image.height;

      // Quality Fix: Use the natural (original) size of the crop area
      // instead of forcing 1360x400 immediately on the canvas
      canvas.width = completedCrop.width * scaleX;
      canvas.height = completedCrop.height * scaleY;

      // Ensure smooth scaling
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      ctx.drawImage(
          image,
          completedCrop.x * scaleX,
          completedCrop.y * scaleY,
          completedCrop.width * scaleX,
          completedCrop.height * scaleY,
          0,
          0,
          canvas.width,
          canvas.height
      );

      // Convert to Blob
      canvas.toBlob((blob) => {
        if (!blob) {
          onError('Canvas is empty');
          return;
        }

        // Compress the final result
        new Compressor(blob, {
          quality: 0.9, // Higher quality
          maxWidth: 2000, // Reasonable max width for banners
          success: (compressedBlob) => {
            if (compressedBlob.size > 2 * 1024 * 1024) {
              onError('File size exceeds 2MB. Try a smaller crop.');
              return;
            }

            const extension = compressedBlob.type === 'image/png' ? 'png' : 'jpg';
            const file = new File([compressedBlob], `banner-${Date.now()}.${extension}`, {
              type: compressedBlob.type,
            });

            const imageUrl = URL.createObjectURL(compressedBlob);
            onImageCropped(imageUrl, file);
          },
          error: (err) => onError(`Compression error: ${err.message}`),
        });
      }, originalFileType || 'image/jpeg', 1); // Extract at 100% quality before compressor

    } catch (e) {
      console.error(e);
      onError('Error creating cropped image');
    }
  };

  return (
      <Dialog open={openCrop} onClose={onClose} maxWidth="md" fullWidth>
        <DialogTitle>Crop Banner Image</DialogTitle>
        <DialogContent sx={{ textAlign: 'center', backgroundColor: '#f5f5f5' }}>
          <Typography variant="caption" display="block" sx={{ mb: 1 }}>
            Aspect Ratio Locked to 3.4:1
          </Typography>
          {src && (
              <ReactCrop
                  crop={crop}
                  onChange={(c) => setCrop(c)}
                  onComplete={(c) => setCompletedCrop(c)}
                  aspect={aspect}
              >
                <img
                    ref={imgRef}
                    src={src}
                    alt="Crop"
                    onLoad={onImageLoad}
                    style={{ maxHeight: '60vh', maxWidth: '100%' }}
                />
              </ReactCrop>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={onClose}>Cancel</Button>
          <Button
              onClick={handleSaveCrop}
              disabled={!completedCrop?.width}
              variant="contained"
          >
            Save Banner
          </Button>
        </DialogActions>
      </Dialog>
  );
}

export default ImageCropper;