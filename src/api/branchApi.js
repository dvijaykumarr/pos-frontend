import api from "./client";

export const branchApi = {
  create: (dto) => api.post("/api/branches", dto),
  getById: (id) => api.get(`/api/branches/${id}`),
  getByStore: (storeId) => api.get(`/api/branches/store/${storeId}`),
  update: (id, dto) => api.put(`/api/branches/${id}`, dto),
  remove: (id) => api.delete(`/api/branches/${id}`),
};
