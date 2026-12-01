import imageCompression from 'browser-image-compression';

/**
 * Compresses an image file while maintaining quality, reducing its size by ~80%, and returns the compressed file.
 * @param {File} file - The image file to compress.
 * @returns {Promise<File>} - The compressed image file with the original name.
 */

export const compressImage = async (file) => {
    const options = {
      maxSizeMB: file.size / 1024 / 1024 * 0.25, // Target 25% of original size (75% reduction)
      initialQuality: 0.75, // 75% quality (0.75)
      useWebWorker: true,
      fileType: file.type,
    };
  
    try {
      const compressedBlob = await imageCompression(file, options);
      
      const compressedFile = new File([compressedBlob], file.name, {
        type: file.type,
        lastModified: Date.now(),
      });
  
      return compressedFile;
    } catch (error) {
      console.error('Error compressing image:', error);
      throw error;
    }
  };

export const compressBanner = async (file) => {
    const options = {
      maxSizeMB: file.size / 1024 / 1024 * 0.4, // Target 40% of original size (60% reduction)
      initialQuality: 0.6, // Start with 60% quality (0.6)
      useWebWorker: true,
      fileType: file.type,
      // Remove maxWidthOrHeight to preserve original dimensions
    };
  
    try {
      const compressedBlob = await imageCompression(file, options);
      
      const compressedFile = new File([compressedBlob], file.name, {
        type: file.type,
        lastModified: Date.now(),
      });
  
      return compressedFile;
    } catch (error) {
      console.error('Error compressing image:', error);
      throw error;
    }
  };