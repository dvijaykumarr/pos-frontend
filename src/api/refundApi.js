import api from "./client";

export const refundApi = {
  create: (dto) => api.post("/api/refunds", dto),
  getAll: () => api.get("/api/refunds"),
  getByCashier: (cashierId) => api.get(`/api/refunds/cashier/${cashierId}`),
  getByBranch: (branchId) => api.get(`/api/refunds/branch/${branchId}`),
  getByShift: (shiftId) => api.get(`/api/refunds/shift/${shiftId}`),
  getByCashierAndRange: (cashierId, startDate, endDate) =>
    api.get(`/api/refunds/cashier/${cashierId}/range`, {
      params: { startDate, endDate },
    }),
  getById: (id) => api.get(`/api/refunds/${id}`),
  remove: (id) => api.delete(`/api/refunds/${id}`),
};
