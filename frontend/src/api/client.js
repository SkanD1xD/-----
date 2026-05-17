import axios from "axios";

const API_URL = "http://localhost:8000/api";

const api = axios.create({
  baseURL: API_URL,
});

// Интерсептор для добавления токена
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// API функции
export const authAPI = {
  register: (data) => api.post("/auth/register", data),
  login: (data) => api.post("/auth/login", data),
};

export const classesAPI = {
  getAll: () => api.get("/classes"),
  create: (data) => api.post("/classes", data),
  book: (classId) => api.post(`/bookings/${classId}`),
  cancel: (bookingId) => api.delete(`/bookings/${bookingId}`),
  myBookings: () => api.get("/my-bookings"),
};

export const adminAPI = {
  getUsers: () => api.get("/users"),
  getStats: () => api.get("/stats"),
};

export default api;
