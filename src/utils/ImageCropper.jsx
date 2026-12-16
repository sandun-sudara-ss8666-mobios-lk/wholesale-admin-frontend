import { useState, useRef, useEffect } from 'react';
import PropTypes from 'prop-types';
import ReactCrop from 'react-image-crop';
import 'react-image-crop/dist/ReactCrop.css';
import Compressor from 'compressorjs';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography } from '@mui/material';

function ImageCropper({ src, originalFileType, onImageCropped, onError, onClose, openCrop }) {
  const initialCrop = {
    unit: '%',
    width: 80,
    height: 80,
    aspect: 1,
  };

  const [crop, setCrop] = useState(initialCrop);
  const [completedCrop, setCompletedCrop] = useState(null);
  const imgRef = useRef(null);

  // When a new source is provided, initialize the completedCrop so the Save button
  // is enabled for the default crop area (prevents showing a spinner until user interacts)
  useEffect(() => {
    if (src) {
      setCompletedCrop(initialCrop);
    } else {
      setCompletedCrop(null);
    }
  }, [src]);

  const createCroppedBlob = async () => {
    const canvas = document.createElement('canvas');
    const image = imgRef.current;
    const scaleX = image.naturalWidth / image.width;
    const scaleY = image.naturalHeight / image.height;
    const toImagePixels = (value, renderedSize) =>
      completedCrop.unit === '%' ? (value / 100) * renderedSize : value;
    const cropX = toImagePixels(completedCrop.x || 0, image.width) * scaleX;
    const cropY = toImagePixels(completedCrop.y || 0, image.height) * scaleY;
    const cropWidth = toImagePixels(completedCrop.width, image.width) * scaleX;
    const cropHeight = toImagePixels(completedCrop.height, image.height) * scaleY;

    // Set canvas to exact target dimensions
    canvas.width = 400;
    canvas.height = 400;

    const ctx = canvas.getContext('2d');
    ctx.drawImage(
      image,
      cropX,
      cropY,
      cropWidth,
      cropHeight,
      0,
      0,
      400,  // Ensure output width is exactly 400px
      400    // Ensure output height is exactly 400px
    );

    return new Promise((resolve) => {
      canvas.toBlob(
        (blob) => resolve(blob),
        originalFileType === 'image/png' ? 'image/png' : 'image/jpeg',
        0.9
      );
    });
  };

  const handleSaveCrop = async () => {
    try {
      const blob = await createCroppedBlob();

      new Compressor(blob, {
        quality: 0.8,
        mimeType: originalFileType === 'image/png' ? 'image/png' : 'image/jpeg',
        // Inside the Compressor success callback
        success: (compressedBlob) => {
          if (compressedBlob.size > 2 * 1024 * 1024) {
            onError('File size after compression exceeds 2MB');
            return;
          }

          // Determine file extension based on MIME type
          const extension = compressedBlob.type === 'image/png' ? 'png' : 'jpg';
          const fileName = `banner-${Date.now()}.${extension}`;

          const file = new File([compressedBlob], fileName, {
            type: compressedBlob.type,
          });
          const imageUrl = URL.createObjectURL(compressedBlob);
          onImageCropped(imageUrl, file);
        },
        error: () => onError('Compression failed'),
      });
    } catch {
      onError('Error creating cropped image');
    }
  };

  return (
    <Dialog open={openCrop} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>Crop Image</DialogTitle>
      <DialogContent>
        <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
          Drag and resize the crop area to select the portion of the image.
        </Typography>
        {src && (
          <ReactCrop
            crop={crop}
            onChange={(c) => setCrop(c)}
            onComplete={(c) => setCompletedCrop(c)}
            aspect={1}  // Set aspect ratio of 1:1
            locked={false}  // Lock the aspect ratio
          >
            <img ref={imgRef} src={src} alt="Crop preview" />
          </ReactCrop>
        )}
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleSaveCrop}
          disabled={!completedCrop || !completedCrop.width || !completedCrop.height}
          variant="contained"
          color="primary"
        >
          Save
        </Button>
      </DialogActions>
    </Dialog>
  );
}

ImageCropper.propTypes = {
  src: PropTypes.string.isRequired,
  originalFileType: PropTypes.string.isRequired,
  onImageCropped: PropTypes.func.isRequired,
  onError: PropTypes.func.isRequired,
  onClose: PropTypes.func.isRequired,
  openCrop: PropTypes.bool.isRequired,
};

export default ImageCropper;

