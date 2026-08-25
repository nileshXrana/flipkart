import axios from 'axios';

axios.defaults.withCredentials = true;

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const createOrder = async (data: any) => {
  const response = await axios.post(`${API_URL}/orders`, data);
  return response.data;
};

export const getCustomerOrders = async (customerId: string) => {
  const response = await axios.get(`${API_URL}/orders/customer/${customerId}`);
  return response.data;
};

export const getSellerOrders = async (sellerId: string) => {
  const response = await axios.get(`${API_URL}/orders/seller/${sellerId}`);
  return response.data;
};

export const getSellerHistory = async (sellerId: string) => {
  const response = await axios.get(`${API_URL}/orders/seller/${sellerId}/history`);
  return response.data;
};

export const updateOrderStatus = async (orderId: string, data: { status: string; role?: string }) => {
  const response = await axios.patch(`${API_URL}/orders/${orderId}/status`, data);
  return response.data;
};

export const cancelOrder = async (orderId: string, role: string) => {
  const response = await axios.post(`${API_URL}/orders/${orderId}/cancel`, { role });
  return response.data;
};
