import { apiClient } from '@/lib/api-client';

export const signIn = (data: { email: string; password: string }) =>
  apiClient.post('/auth/sign-in', data);

export const signUp = (userData: Record<string, string>) =>
  apiClient.post('/auth/sign-up', userData);

export const signOut = () => apiClient.delete('/auth/sign-out');

export const getMe = () => apiClient.get('/auth/profile');

export const updateProfile = (data: Record<string, string>) =>
  apiClient.put('/auth/profile/settings', data);

export const uploadAvatar = (formData: FormData) =>
  apiClient.put('/auth/profile/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

export const forgotPassword = (data: { identifier: string }) =>
  apiClient.post('/auth/forgot-password', data);

export const verifyOtp = (data: { email: string; otp: string }) =>
  apiClient.post('/auth/verify-otp', data);

export const changePassword = (data: { oldPassword: string; newPassword: string }) =>
  apiClient.put('/auth/change-password', data);

export const resetPassword = (data: { resetToken: string; password: string }) =>
  apiClient.post('/auth/reset-password', data);

export const authService = {
  signIn,
  signUp,
  signOut,
  getMe,
  updateProfile,
  uploadAvatar,
  forgotPassword,
  verifyOtp,
  changePassword,
  resetPassword,
};
