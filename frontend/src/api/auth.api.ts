import { axiosClient } from './axiosClient';

export const authApi = {
  register: (payload: Record<string, unknown>) =>
    axiosClient.post('/auth/register', payload).then((r) => r.data),

  login: (payload: { email: string; password: string }) =>
    axiosClient.post('/auth/login', payload).then((r) => r.data),

  logout: () => axiosClient.post('/auth/logout').then((r) => r.data),

  me: () => axiosClient.get('/auth/me').then((r) => r.data),

  sendOtp: (phone: string) =>
    axiosClient.post('/auth/otp/send', { phone }).then((r) => r.data),

  verifyOtp: (phone: string, code: string) =>
    axiosClient.post('/auth/otp/verify', { phone, code }).then((r) => r.data),
};
