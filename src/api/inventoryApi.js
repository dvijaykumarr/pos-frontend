import api from "./client";

export const inventoryApi = {
  create: (dto) => api.post("/api/inventories", dto),
  getById: (id) => api.get(`/api/inventories/${id}`),
  update: (id, dto) => api.put(`/api/inventories/${id}`, dto),
  remove: (id) => api.delete(`/api/inventories/${id}`),
  getByBranch: (branchId) => api.get(`/api/inventories/branch/${branchId}`),
  getByProductAndBranch: (branchId, productId) =>
    api.get(`/api/inventories/branch/${branchId}/product/${productId}`),
};
