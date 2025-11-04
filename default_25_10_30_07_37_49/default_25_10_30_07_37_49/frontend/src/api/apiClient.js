import axios from "axios";

const apiClient = axios.create({
  baseURL: process.env.REACT_APP_API_BASE_URL || "http://localhost:5000/api",
  timeout: 10000
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("ml_training_jwt");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
}, (error) => Promise.reject(error));

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem("ml_training_jwt");
      localStorage.removeItem("ml_training_user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default apiClient;
