import axios from 'axios';

axios.defaults.withCredentials = true;

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const getUsers = async (params?: any) => {
  const response = await axios.get(`${API_URL}/users`, { params });
  return response.data;
};

export const getUserById = async (id: string) => {
  const response = await axios.get(`${API_URL}/users/${id}`);
  return response.data;
};

export const updateCustomerProfile = async (id: string, data: any) => {
  const response = await axios.patch(`${API_URL}/users/customer/${id}`, data);
  return response.data;
};

export const updateSellerProfile = async (id: string, data: any) => {
  const response = await axios.patch(`${API_URL}/users/seller/${id}`, data);
  return response.data;
};

export const updateUserStatus = async (id: string, status: string) => {
  const response = await axios.patch(`${API_URL}/users/${id}/status`, { status });
  return response.data;
};
