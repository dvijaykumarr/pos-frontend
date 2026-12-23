import api from "./client";

export const shiftReportApi = {
  start: () => api.post("/api/shift-reports/start"),
  end: () => api.patch("/api/shift-reports/end"),
  getCurrent: () => api.get("/api/shift-reports/current"),
  getByDate: (cashierId, date) =>
    api.get(`/api/shift-reports/cashier/${cashierId}/by-date`, {
      params: { date },
    }),
  getByCashier: (cashierId) => api.get(`/api/shift-reports/cashier/${cashierId}`),
  getByBranch: (branchId) => api.get(`/api/shift-reports/branch/${branchId}`),
  getAll: () => api.get("/api/shift-reports"),
  getById: (id) => api.get(`/api/shift-reports/${id}`),
};
