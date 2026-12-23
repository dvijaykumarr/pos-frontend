import api from "./client";

export const customerApi = {
  create: (customer) => api.post("/api/customers", customer),
  update: (id, customer) => api.put(`/api/customers/${id}`, customer),
  remove: (id) => api.delete(`/api/customers/${id}`),
  getById: (id) => api.get(`/api/customers/${id}`),
  getAll: () => api.get("/api/customers"),
  search: (q) => api.get("/api/customers/search", { params: { q } }),
};
