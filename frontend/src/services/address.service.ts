import axios from 'axios';

axios.defaults.withCredentials = true;

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const getAddresses = async (userId: string) => {
  const response = await axios.get(`${API_URL}/addresses/user/${userId}`);
  return response.data;
};

export const createAddress = async (data: any) => {
  const response = await axios.post(`${API_URL}/addresses`, data);
  return response.data;
};

export const deleteAddress = async (id: string) => {
  const response = await axios.delete(`${API_URL}/addresses/${id}`);
  return response.data;
};
