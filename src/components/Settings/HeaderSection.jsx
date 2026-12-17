import {useEffect, useState} from "react";
import PropTypes from 'prop-types';
import {Avatar, Box, CircularProgress, IconButton, Typography} from "@mui/material";
import EditIcon from '@mui/icons-material/Edit';
import axios from 'axios';
import {useMediaUserId} from "../../hooks/useSpecialData";
import {showAlterToast} from "../../utils/swalHelper.js";

const BASE_URL = import.meta.env.VITE_BASE_URL;

function HeaderSection({ userImage, onImageUpdate }) {
  const [avatarImage, setAvatarImage] = useState(''); // Default avatar image URL
  const [isLoadingUserId, setIsLoadingUserId] = useState(true); 
  const userId = useMediaUserId();

  useEffect(() => {
    if (userId) {
      setIsLoadingUserId(false); 
    }
  }, [userId]);

  useEffect(() => {
    if (userImage) {
        if (userImage instanceof File) {
            // Handle local file preview
            const reader = new FileReader();
            reader.onloadend = () => setAvatarImage(reader.result);
            reader.readAsDataURL(userImage);
        } else {
            // Handle server image URL
            setAvatarImage(`${BASE_URL}/media/${userImage}?type=profile`);
        }
    }
}, [userImage]);




  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    if (!['image/jpeg', 'image/jpg', 'image/png'].includes(file.type)) {
        showAlterToast({icon: 'error', title: 'Only JPG/JPEG/PNG files allowed'});
        return;
    }

    try {
        // Immediate local preview
        const reader = new FileReader();
        reader.onloadend = () => setAvatarImage(reader.result);
        reader.readAsDataURL(file);

        // Upload to server
        const imageName = await uploadImage(file, 'profile');
        onImageUpdate(imageName);

    } catch (error) {
        showAlterToast({
            icon: 'error',
            title: 'Error uploading image',
            text: error.message,
        });
    }
};

  const uploadImage = async (file, type) => {
    const data = new FormData();
    data.append('file', file);
    data.append('type', type);

    try {
      const response = await axios.post(`${BASE_URL}/media/upload?vendor_id=${userId}`, data, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.status === 201) {
        return response.data.data; // Image file name
      } else {
        throw new Error(response.data.message || 'Image upload failed');
      }
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Error uploading image');
    }
  };

    if (isLoadingUserId) {
      return (
        <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: 'calc(100vh - 64px)' }}>
          <CircularProgress />
        </Box>
      );
    }

  return (
    <Box>
      {/* Avatar and Edit Text */}
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 1,
          borderRadius: "50%", // Optional: Add border radius for rounded corners
          p: 1, // Optional: Add padding for spacing
        }}
      >
        <Avatar
          sx={{
            width: 150,
            height: 150,
          }}
          src={avatarImage}
          alt="User Avatar"
        />
        <label htmlFor="avatar-upload">
          <IconButton component="span" sx={{ color: "primary.main" }}>
            <EditIcon />
            <Typography variant="body2">Edit</Typography>
          </IconButton>
        </label>
        <input
          accept=".jpg, .jpeg, .png"
          id="avatar-upload"
          type="file"
          style={{ display: 'none' }}
          onChange={handleFileChange}
        />
      </Box>
    </Box>
  );
}

HeaderSection.propTypes = {
  userImage: PropTypes.oneOfType([PropTypes.string, PropTypes.instanceOf(File)]),
  onImageUpdate: PropTypes.func.isRequired,
};

export default HeaderSection;