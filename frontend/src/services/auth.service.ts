import axios from 'axios';
import { loginFormData, signupFormData } from '@/features/users/user.type';

axios.defaults.withCredentials = true;

const API_URL = process.env.API_URL || 'http://localhost:8000';

export const login = async (user: loginFormData) => {
    try {
        const response = await axios.post(`${API_URL}/auth/login`, {
            email: user.email,
        });
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const register = async (user: signupFormData) => {
    try {
        const response = await axios.post(`${API_URL}/auth/register`, {
            email: user.email,
        });
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const logout = async () => {
    try {
        const response = await axios.post(`${API_URL}/auth/logout`);
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const getUser = async () => {
    try {
        const response = await axios.get(`${API_URL}/auth/user`);
        return response.data;
    } catch (error) {
        throw error;
    }
};


export const requestOtp = async (email: string) => {
    try {
        const response = await axios.post(`${API_URL}/auth/request-otp`, {
            email: email,
        });
        return response.data;
    } catch (error) {
        throw error;
    }
};

export const verifyOtp = async (email: string, otp: string) => {
    try {
        const response = await axios.post(`${API_URL}/auth/verify-otp`, {
            email: email,
            otp: otp,
        });
        return response.data;
    } catch (error) {
        throw error;
    }
};



