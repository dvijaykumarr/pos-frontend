import { createAsyncThunk } from "@reduxjs/toolkit";
import api from "@/utils/api";
import { getToken } from "@/utils/authStorage";
import { getErrorMessage } from "@/api/errors";

const getAuthToken = () => {
  const token = getToken();
  if (!token) {
    throw new Error("No JWT token found");
  }
  return token;
};

const getAuthHeaders = (tokenOverride) => {
  const token = tokenOverride || getAuthToken();
  return {
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  };
};

// Create Store Employee
export const createStoreEmployee = createAsyncThunk(
  "employee/createStoreEmployee",
  async ({ employee, storeId, token }, { rejectWithValue }) => {
    try {
      const res = await api.post(`/api/employees/store/${storeId}`, employee, {
        headers: getAuthHeaders(token),
      });
      return res.data;
    } catch (err) {
      return rejectWithValue(
        getErrorMessage(err, "Failed to create store employee")
      );
    }
  }
);

// Create Branch Employee
export const createBranchEmployee = createAsyncThunk(
  "employee/createBranchEmployee",
  async ({ employee, branchId, token }, { rejectWithValue }) => {
    try {
      const res = await api.post(`/api/employees/branch/${branchId}`, employee, {
        headers: getAuthHeaders(token),
      });
      return res.data;
    } catch (err) {
      return rejectWithValue(
        getErrorMessage(err, "Failed to create branch employee")
      );
    }
  }
);

// Update Employee
export const updateEmployee = createAsyncThunk(
  "employee/updateEmployee",
  async ({ employeeId, employeeDetails, token }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/api/employees/${employeeId}`, employeeDetails, {
        headers: getAuthHeaders(token),
      });
      return res.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err, "Failed to update employee"));
    }
  }
);

// Delete Employee
export const deleteEmployee = createAsyncThunk(
  "employee/deleteEmployee",
  async ({ employeeId, token }, { rejectWithValue }) => {
    try {
      await api.delete(`/api/employees/${employeeId}`, {
        headers: getAuthHeaders(token),
      });
      return employeeId;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err, "Failed to delete employee"));
    }
  }
);

// Find Employee by ID
export const findEmployeeById = createAsyncThunk(
  "employee/findEmployeeById",
  async ({ employeeId, token }, { rejectWithValue }) => {
    try {
      const res = await api.get(`/api/employees/${employeeId}`, {
        headers: getAuthHeaders(token),
      });
      return res.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err, "Employee not found"));
    }
  }
);

// Find Store Employees
export const findStoreEmployees = createAsyncThunk(
  "employee/findStoreEmployees",
  async ({ storeId, userRole, token }, { rejectWithValue }) => {
    try {
      const res = await api.get(`/api/employees/store/${storeId}`, {
        headers: getAuthHeaders(token),
        params: userRole ? { userRole } : undefined,
      });
      return res.data;
    } catch (err) {
      return rejectWithValue(
        getErrorMessage(err, "Failed to fetch store employees")
      );
    }
  }
);

// Find Branch Employees
export const findBranchEmployees = createAsyncThunk(
  "employee/findBranchEmployees",
  async ({ branchId, role, userRole, token }, { rejectWithValue }) => {
    try {
      const effectiveRole = userRole || role;
      const res = await api.get(`/api/employees/branch/${branchId}`, {
        headers: getAuthHeaders(token),
        params: effectiveRole ? { userRole: effectiveRole } : undefined,
      });
      return res.data;
    } catch (err) {
      return rejectWithValue(
        getErrorMessage(err, "Failed to fetch branch employees")
      );
    }
  }
);
