import api from "./client";

export const categoryApi = {
  create: (dto) => api.post("/api/categories", dto),
  getByStore: (storeId) => api.get(`/api/categories/store/${storeId}`),
  update: (id, dto) => api.put(`/api/categories/${id}`, dto),
  remove: (id) => api.delete(`/api/categories/${id}`),
};
