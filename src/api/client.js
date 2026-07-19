import axios from 'axios';

// Central axios instance — every API call goes through here.
// The interceptor auto-attaches the JWT so you never have to manually add headers.
const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: { 'Content-Type': 'application/json' },
});

// Request interceptor: attach token from localStorage
client.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor: if we get a 401, the token is expired/invalid — clear it
client.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      // Optionally redirect to login — but we let AuthContext handle that
    }
    return Promise.reject(error);
  }
);

export default client;
