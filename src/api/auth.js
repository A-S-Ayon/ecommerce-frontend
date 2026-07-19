import client from './client';

export const signup = (data) => client.post('/auth/signup', data);
export const verifyEmail = (data) => client.post('/auth/verify-email', data);
export const resendCode = (data) => client.post('/auth/resend-code', data);
export const login = (data) => client.post('/auth/login', data);
export const getMe = () => client.get('/auth/me');
export const forgotPassword = (data) => client.post('/auth/forgot-password', data);
export const resetPassword = (data) => client.post('/auth/reset-password', data);
