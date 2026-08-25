import axios from 'axios';

axios.defaults.withCredentials = true;

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const uploadFeaturedBanner = async (images: string[], redirectUrl: string) => {
  const response = await axios.post(`${API_URL}/featured-banners`, { images, redirectUrl });
  return response.data;
};

export const getLatestBanners = async () => {
  const response = await axios.get(`${API_URL}/featured-banners`);
  return response.data;
};