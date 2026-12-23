import api from "./client";

export const storeAnalyticsApi = {
  getOverview: (storeAdminId) =>
    api.get(`/api/store/analytics/${storeAdminId}/overview`),
  getSalesTrends: (storeAdminId, period) =>
    api.get(`/api/store/analytics/${storeAdminId}/sales-trends`, {
      params: { period },
    }),
  getMonthlySales: (storeAdminId) =>
    api.get(`/api/store/analytics/${storeAdminId}/sales/monthly`),
  getDailySales: (storeAdminId) =>
    api.get(`/api/store/analytics/${storeAdminId}/sales/daily`),
  getSalesByCategory: (storeAdminId) =>
    api.get(`/api/store/analytics/${storeAdminId}/sales/category`),
  getSalesByPaymentMethod: (storeAdminId) =>
    api.get(`/api/store/analytics/${storeAdminId}/sales/payment-method`),
  getSalesByBranch: (storeAdminId) =>
    api.get(`/api/store/analytics/${storeAdminId}/sales/branch`),
  getPaymentBreakdown: (storeAdminId) =>
    api.get(`/api/store/analytics/${storeAdminId}/payments`),
  getBranchPerformance: (storeAdminId) =>
    api.get(`/api/store/analytics/${storeAdminId}/branch-performance`),
  getAlerts: (storeAdminId) =>
    api.get(`/api/store/analytics/${storeAdminId}/alerts`),
};

export const branchAnalyticsApi = {
  getDailySales: (branchId, days = 7) =>
    api.get("/api/branch-analytics/daily-sales", { params: { branchId, days } }),
  getTopProducts: (branchId) =>
    api.get("/api/branch-analytics/top-products", { params: { branchId } }),
  getTopCashiers: (branchId) =>
    api.get("/api/branch-analytics/top-cashiers", { params: { branchId } }),
  getCategorySales: (branchId, date) =>
    api.get("/api/branch-analytics/category-sales", { params: { branchId, date } }),
  getTodayOverview: (branchId) =>
    api.get("/api/branch-analytics/today-overview", { params: { branchId } }),
  getPaymentBreakdown: (branchId, date) =>
    api.get("/api/branch-analytics/payment-breakdown", {
      params: { branchId, date },
    }),
};
