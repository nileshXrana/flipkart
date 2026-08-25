import axios from 'axios';

axios.defaults.withCredentials = true;

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';

export const sendOtp = async (email: string) => {
  const response = await axios.post(`${API_URL}/auth/send-otp`, { email });
  return response.data;
};

export const login = async (data: any) => {
  const response = await axios.post(`${API_URL}/auth/login`, {
    email: data.email,
    password: data.password,
    otp: data.otp,
  });
  return response.data;
};

export const register = async (data: any) => {
  const response = await axios.post(`${API_URL}/auth/register`, data);
  return response.data;
};

export const logout = async () => {
  const response = await axios.post(`${API_URL}/auth/logout`);
  return response.data;
};

export const getUser = async () => {
  const response = await axios.get(`${API_URL}/auth/me`);
  return response.data;
};
