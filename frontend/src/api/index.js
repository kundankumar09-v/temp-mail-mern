import axios from 'axios';

const API = axios.create({
  baseURL: '/api',
});

// Add a request interceptor to add the auth token if it exists
API.interceptors.request.use((req) => {
  const user = JSON.parse(localStorage.getItem('profile'));
  if (user?.token) {
    req.headers.Authorization = `Bearer ${user.token}`;
  }
  return req;
});

export const login = (formData) => API.post('/auth/login', formData);
export const signup = (formData) => API.post('/auth/signup', formData);

export const createInbox = (data) => API.post('/inbox/create-inbox', data);
export const getMails = (inboxId) => API.get(`/inbox/get-mails/${inboxId}`);
export const deleteInbox = (data) => API.post('/inbox/delete', data);
export const sendTestEmail = (data) => API.post('/inbox/test-email', data);
