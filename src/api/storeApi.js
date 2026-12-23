import api from "./client";

export const storeApi = {
  create: (storeData) => api.post("/api/stores", storeData),
  getAll: (status) =>
    api.get("/api/stores", { params: status ? { status } : undefined }),
  getById: (id) => api.get(`/api/stores/${id}`),
  getByAdmin: () => api.get("/api/stores/admin"),
  getByEmployee: () => api.get("/api/stores/employee"),
  update: (id, storeData) => api.put(`/api/stores/${id}`, storeData),
  remove: (id) => api.delete(`/api/stores/${id}`),
  moderate: (id, status) =>
    api.put(`/api/stores/${id}/moderate`, null, { params: { status } }),
};
