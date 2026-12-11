import { axiosClient } from './axiosClient';

export const patientApi = {
  getProfile: () => axiosClient.get('/patients/me').then((r) => r.data),
  updateProfile: (payload: Record<string, unknown>) =>
    axiosClient.put('/patients/me', payload).then((r) => r.data),
  getRecords: () => axiosClient.get('/patients/me/records').then((r) => r.data),
  getReports: () => axiosClient.get('/patients/me/reports').then((r) => r.data),
  uploadReport: (formData: FormData) =>
    axiosClient.post('/patients/me/reports', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then((r) => r.data),
};

export const hospitalApi = {
  register: (payload: Record<string, unknown>) =>
    axiosClient.post('/hospitals/register', payload).then((r) => r.data),
  getOverview: () => axiosClient.get('/hospitals/me/overview').then((r) => r.data),
  getBeds: () => axiosClient.get('/hospitals/me/beds').then((r) => r.data),
  updateBed: (bedId: string, payload: Record<string, unknown>) =>
    axiosClient.patch(`/hospitals/me/beds/${bedId}`, payload).then((r) => r.data),
  getStaff: () => axiosClient.get('/hospitals/me/staff').then((r) => r.data),
  getInventory: () => axiosClient.get('/hospitals/me/inventory').then((r) => r.data),
  getBills: () => axiosClient.get('/hospitals/me/bills').then((r) => r.data),
};

export const appointmentApi = {
  list: () => axiosClient.get('/appointments').then((r) => r.data),
  create: (payload: Record<string, unknown>) =>
    axiosClient.post('/appointments', payload).then((r) => r.data),
  updateStatus: (id: string, status: string) =>
    axiosClient.patch(`/appointments/${id}/status`, { status }).then((r) => r.data),
};

export const adminApi = {
  getStats: () => axiosClient.get('/admin/stats').then((r) => r.data),
  getHospitals: (status?: string) =>
    axiosClient.get('/admin/hospitals', { params: { status } }).then((r) => r.data),
  updateHospitalStatus: (id: string, status: 'approved' | 'rejected', reason?: string) =>
    axiosClient.patch(`/admin/hospitals/${id}/status`, { status, reason }).then((r) => r.data),
  getLogs: () => axiosClient.get('/admin/logs').then((r) => r.data),
};

export const qrApi = {
  getPublicProfile: (patientId: string) =>
    axiosClient.get(`/qr/${patientId}`).then((r) => r.data),
};
