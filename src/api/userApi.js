import api from "./client";

export const userApi = {
  getProfile: () => api.get("/api/users/profile"),
  getById: (id) => api.get(`/api/users/${id}`),
};
