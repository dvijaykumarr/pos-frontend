import api from "./client";

export const dashboardApi = {
  getSummary: () => api.get("/api/super-admin/dashboard/summary"),
  getStoreRegistrations: () =>
    api.get("/api/super-admin/dashboard/store-registrations"),
  getStoreStatusDistribution: () =>
    api.get("/api/super-admin/dashboard/store-status-distribution"),
};
