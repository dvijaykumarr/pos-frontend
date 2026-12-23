import api from "./client";

export const orderApi = {
  create: (dto) => api.post("/api/orders", dto),
  getById: (id) => api.get(`/api/orders/${id}`),
  getByBranch: (branchId, filters = {}) =>
    api.get(`/api/orders/branch/${branchId}`, {
      params: {
        customerId: filters.customerId || undefined,
        cashierId: filters.cashierId || undefined,
        paymentType: filters.paymentType || undefined,
        orderStatus: filters.orderStatus || filters.status || undefined,
      },
    }),
  getByCashier: (cashierId) => api.get(`/api/orders/cashier/${cashierId}`),
  getTodayByBranch: (branchId) => api.get(`/api/orders/today/branch/${branchId}`),
  getByCustomer: (customerId) => api.get(`/api/orders/customer/${customerId}`),
  getRecentByBranch: (branchId) => api.get(`/api/orders/recent/${branchId}`),
  remove: (id) => api.delete(`/api/orders/${id}`),
};
