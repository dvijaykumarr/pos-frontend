import api from "./client";

export const employeeApi = {
  createStoreEmployee: (storeId, employee) =>
    api.post(`/api/employees/store/${storeId}`, employee),
  createBranchEmployee: (branchId, employee) =>
    api.post(`/api/employees/branch/${branchId}`, employee),
  update: (id, employee) => api.put(`/api/employees/${id}`, employee),
  remove: (id) => api.delete(`/api/employees/${id}`),
  getStoreEmployees: (storeId, userRole) =>
    api.get(`/api/employees/store/${storeId}`, {
      params: userRole ? { userRole } : undefined,
    }),
  getBranchEmployees: (branchId, userRole) =>
    api.get(`/api/employees/branch/${branchId}`, {
      params: userRole ? { userRole } : undefined,
    }),
};
