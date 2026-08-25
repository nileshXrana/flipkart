import axios from 'axios';

axios.defaults.withCredentials = true;

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const getCategories = async () => {
  const response = await axios.get(`${API_URL}/categories`);
  return response.data;
};
