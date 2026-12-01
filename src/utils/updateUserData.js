import axios from 'axios';

export const updateUserData = async (userId, formData) => {
  const baseURL = import.meta.env.VITE_BASE_URL;
  try {
    const response = await axios.post(`${baseURL}/vendor/update-basic-details`, {
      id: userId,
      f_name: formData.f_name,
      l_name: formData.l_name,
      email: formData.email_address,
      phone: formData.phone_number,
      image: formData.image,
    });
    if (response.status === 201) {
      return response.data;
    } else {
      throw new Error('Failed to update user data');
    }
  } catch (error) {
    console.error('Error updating user data:', error);
    throw error;
  }
};