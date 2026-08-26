import axios from 'axios';

axios.defaults.withCredentials = true;

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const getProducts = async (params?: any) => {
  const response = await axios.get(`${API_URL}/products`, { params });
  return response.data;
};

export const getProductById = async (id: string) => {
  const response = await axios.get(`${API_URL}/products/${id}`);
  return response.data;
};

export const createProduct = async (data: any) => {
  const response = await axios.post(`${API_URL}/products`, data);
  return response.data;
};

export const updateProduct = async (id: string, data: any) => {
  const response = await axios.patch(`${API_URL}/products/${id}`, data);
  return response.data;
};

export const deleteProduct = async (id: string) => {
  const response = await axios.delete(`${API_URL}/products/${id}`);
  return response.data;
};

export const getWishlist = async (userId: string) => {
  const response = await axios.get(`${API_URL}/products/wishlist/user/${userId}`);
  return response.data;
};

export const addToWishlist = async (userId: string, productId: string) => {
  const response = await axios.post(`${API_URL}/products/wishlist`, { userId, productId });
  return response.data;
};

export const removeFromWishlist = async (userId: string, productId: string) => {
  const response = await axios.delete(`${API_URL}/products/wishlist/${userId}/${productId}`);
  return response.data;
};

export const createProductReview = async (productId: string, data: { rating: number; comment?: string; orderId?: string }) => {
  const response = await axios.post(`${API_URL}/products/${productId}/reviews`, data);
  return response.data;
};

export const getProductReviews = async (productId: string) => {
  const response = await axios.get(`${API_URL}/products/${productId}/reviews`);
  return response.data;
};
