import axios from "axios";
import { clearToken, getToken } from "@/utils/authStorage";
import { getErrorMessage } from "./errors";

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000",
  headers: {
    "Content-Type": "application/json",
  },
});

api.interceptors.request.use((config) => {
  const token = getToken();
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error?.response?.status;
    const url = error?.config?.url || "";

    if (status === 401 && !url.includes("/auth/login") && !url.includes("/auth/signup")) {
      clearToken();
      if (!window.location.pathname.startsWith("/auth/")) {
        window.location.assign("/auth/login");
      }
    }

    error.uiMessage = getErrorMessage(error);
    return Promise.reject(error);
  }
);

export default api;
