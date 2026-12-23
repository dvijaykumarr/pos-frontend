import api from "./client";

export const productApi = {
  create: (dto) => api.post("/api/products", dto),
  getById: (id) => api.get(`/api/products/${id}`),
  getByStore: (storeId) => api.get(`/api/products/store/${storeId}`),
  search: (storeId, keyword) =>
    api.get(`/api/products/store/${storeId}/search`, { params: { keyword } }),
  update: (id, dto) => api.patch(`/api/products/${id}`, dto),
  remove: (id) => api.delete(`/api/products/${id}`),
};
