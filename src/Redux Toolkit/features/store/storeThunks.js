import { createAsyncThunk } from "@reduxjs/toolkit";
import api from "@/utils/api";
import { getToken } from "@/utils/authStorage";
import { getErrorMessage } from "@/api/errors";

// Helper function to get JWT token
const getAuthToken = () => {
  const token = getToken();
  if (!token) {
    throw new Error('No JWT token found');
  }
  return token;
};

// Helper function to set auth headers
const getAuthHeaders = () => {
  const token = getAuthToken();
  return {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };
};

// 🔹 Create store
export const createStore = createAsyncThunk(
  "store/create",
  async (storeData, { rejectWithValue }) => {
    try {
      console.log('🔄 Creating store...', { storeData });
      
      const headers = getAuthHeaders();
      const res = await api.post("/api/stores", storeData, { headers });
      
      console.log('✅ Store created successfully:', {
        storeId: res.data.id,
        brand: res.data.brand,
        storeType: res.data.storeType,
        response: res.data
      });
      
      return res.data;
    } catch (err) {
      console.error('❌ Failed to create store:', {
        error: err.response?.data || err.message,
        status: err.response?.status,
        statusText: err.response?.statusText,
        requestData: storeData
      });
      
      return rejectWithValue(
        getErrorMessage(err, "Failed to create store")
      );
    }
  }
);

// 🔹 Get store by ID
export const getStoreById = createAsyncThunk(
  "store/getById",
  async (id, { rejectWithValue }) => {
    try {
      console.log('🔄 Fetching store by ID...', { storeId: id });
      
      const headers = getAuthHeaders();
      const res = await api.get(`/api/stores/${id}`, { headers });
      
      console.log('✅ Store fetched successfully:', {
        storeId: res.data.id,
        brand: res.data.brand,
        storeType: res.data.storeType,
        response: res.data
      });
      
      return res.data;
    } catch (err) {
      console.error('❌ Failed to fetch store by ID:', {
        storeId: id,
        error: err.response?.data || err.message,
        status: err.response?.status,
        statusText: err.response?.statusText
      });
      
      return rejectWithValue(
        getErrorMessage(err, "Store not found")
      );
    }
  }
);

// 🔹 Get all stores
export const getAllStores = createAsyncThunk(
  "store/getAll",
  async (status, { rejectWithValue }) => {
    try {
      console.log('🔄 Fetching all stores...');
      
      const headers = getAuthHeaders();
      const res = await api.get("/api/stores", { headers,
        params: status ? { status } : undefined,
       });
      
      console.log('✅ All stores fetched successfully:', {
        storeCount: res.data.length,
        response: res.data
      });
      
      return res.data;
    } catch (err) {
      console.error('❌ Failed to fetch all stores:', {
        error: err.response?.data || err.message,
        status: err.response?.status,
        statusText: err.response?.statusText
      });
      
      return rejectWithValue(
        getErrorMessage(err, "Failed to fetch stores")
      );
    }
  }
);

// 🔹 Update store
export const updateStore = createAsyncThunk(
  "store/update",
  async ({ id, storeData }, { rejectWithValue }) => {
    try {
      console.log('🔄 Updating store...', { storeId: id, storeData });
      
      const headers = getAuthHeaders();
      const res = await api.put(`/api/stores/${id}`, storeData, { headers });
      
      console.log('✅ Store updated successfully:', {
        storeId: res.data.id,
        brand: res.data.brand,
        storeType: res.data.storeType,
        response: res.data
      });
      
      return res.data;
    } catch (err) {
      console.error('❌ Failed to update store:', {
        storeId: id,
        error: err.response?.data || err.message,
        status: err.response?.status,
        statusText: err.response?.statusText,
        requestData: storeData
      });
      
      return rejectWithValue(
        getErrorMessage(err, "Failed to update store")
      );
    }
  }
);

// 🔹 Delete store
export const deleteStore = createAsyncThunk(
  "store/delete",
  async (id, { rejectWithValue }) => {
    try {
      const headers = getAuthHeaders();
      const res = await api.delete(`/api/stores/${id}`, { headers });
      return res.data;
    } catch (err) {
      return rejectWithValue(
        getErrorMessage(err, "Failed to delete store")
      );
    }
  }
);

// 🔹 Get store by admin
export const getStoreByAdmin = createAsyncThunk(
  "store/getByAdmin",
  async (_, { rejectWithValue }) => {
    try {
      console.log('🔄 Fetching store by admin...');
      
      const headers = getAuthHeaders();
      const res = await api.get("/api/stores/admin", { headers });
      
      console.log('✅ Store fetched by admin successfully:', {
        storeId: res.data.id,
        brand: res.data.brand,
        storeType: res.data.storeType,
        response: res.data
      });
      
      return res.data;
    } catch (err) {
      console.error('❌ Failed to fetch store by admin:', {
        error: err.response?.data || err.message,
        status: err.response?.status,
        statusText: err.response?.statusText
      });
      
      return rejectWithValue(
        getErrorMessage(err, "Not authorized")
      );
    }
  }
);

// 🔹 Get store by employee
export const getStoreByEmployee = createAsyncThunk(
  "store/getByEmployee",
  async (_, { rejectWithValue }) => {
    try {
      console.log('🔄 Fetching store by employee...');
      
      const headers = getAuthHeaders();
      const res = await api.get("/api/stores/employee", { headers });
      
      console.log('✅ Store fetched by employee successfully:', {
        storeId: res.data.id,
        brand: res.data.brand,
        storeType: res.data.storeType,
        response: res.data
      });
      
      return res.data;
    } catch (err) {
      console.error('❌ Failed to fetch store by employee:', {
        error: err.response?.data || err.message,
        status: err.response?.status,
        statusText: err.response?.statusText
      });
      
      return rejectWithValue(
        getErrorMessage(err, "Not authorized")
      );
    }
  }
);

// 🔹 Get employee list by store
export const getStoreEmployees = createAsyncThunk(
  "store/getEmployees",
  async (storeId, { rejectWithValue }) => {
    try {
      const headers = getAuthHeaders();
      const res = await api.get(`/api/employees/store/${storeId}`, { headers });
      return res.data;
    } catch (err) {
      return rejectWithValue(
        getErrorMessage(err, "Failed to get employees")
      );
    }
  }
);

// 🔹 Add employee
export const addEmployee = createAsyncThunk(
  "store/addEmployee",
  async ({ storeId, employeeData, ...rest }, { rejectWithValue }) => {
    try {
      const headers = getAuthHeaders();
      const payload = employeeData || rest;
      const targetStoreId = storeId || payload.storeId;
      const res = await api.post(`/api/employees/store/${targetStoreId}`, payload, { headers });
      return res.data;
    } catch (err) {
      return rejectWithValue(
        getErrorMessage(err, "Failed to add employee")
      );
    }
  }
);

// 🔹 Moderate store (approve/block/reject)
export const moderateStore = createAsyncThunk(
  "store/moderateStore",
  async ({ storeId, status, action, reason }, { rejectWithValue }) => {
    try {
      const headers = getAuthHeaders();
      const targetStatus = (status || action || "").toUpperCase();
      const params = { status: targetStatus };
      if (reason && reason.trim()) {
        params.reason = reason.trim();
      }
      const res = await api.put(`/api/stores/${storeId}/moderate`, null, {
        headers,
        params,
      });
      return res.data;
    } catch (err) {
      return rejectWithValue(
        getErrorMessage(err, 'Failed to moderate store')
      );
    }
  }
);
