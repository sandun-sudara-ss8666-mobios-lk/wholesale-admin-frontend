import axios from 'axios';

export const fetchUserData = async (userId) => {
  const baseURL = import.meta.env.VITE_BASE_URL;
  try {
    const response = await axios.post(`${baseURL}/vendor/view`, { id: userId });
    if (response.status === 201) {
      return response.data.data;
    } else {
      throw new Error('Failed to fetch user data');
    }
  } catch (error) {
    console.error('Error fetching user data:', error);
    throw error;
  }
};