import axios from 'axios';

axios.defaults.withCredentials = true;

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const getCart = async (userId: string) => {
  const response = await axios.get(`${API_URL}/cart/user/${userId}`);
  return response.data;
};

export const addToCart = async (data: { userId: string; productId: string; quantity: number; unitPrice: number; variantId?: string }) => {
  const response = await axios.post(`${API_URL}/cart/add`, data);
  return response.data;
};

export const updateCartItem = async (itemId: string, data: { userId: string; quantity: number }) => {
  const response = await axios.patch(`${API_URL}/cart/item/${itemId}`, data);
  return response.data;
};

export const removeCartItem = async (itemId: string, userId: string) => {
  const response = await axios.delete(`${API_URL}/cart/item/${itemId}/user/${userId}`);
  return response.data;
};

export const clearCart = async (userId: string) => {
  const response = await axios.delete(`${API_URL}/cart/clear/user/${userId}`);
  return response.data;
};
