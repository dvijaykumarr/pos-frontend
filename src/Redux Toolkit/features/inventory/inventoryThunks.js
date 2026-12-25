import { createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';
import { getToken } from '@/utils/authStorage';
import { getErrorMessage } from '@/api/errors';

const getAuthHeaders = () => {
  const token = getToken();
  if (!token) {
    throw new Error('No JWT token found');
  }
  return {
    Authorization: `Bearer ${token}`,
  };
};

// Create inventory
export const createInventory = createAsyncThunk(
  'inventory/create',
  async (dto, { rejectWithValue }) => {
    try {
      const res = await api.post('/api/inventories', dto, { headers: getAuthHeaders() });
      return res.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err, 'Failed to create inventory'));
    }
  }
);

// Update inventory
export const updateInventory = createAsyncThunk(
  'inventory/update',
  async ({ id, dto }, { rejectWithValue }) => {
    try {
      const res = await api.put(`/api/inventories/${id}`, dto, { headers: getAuthHeaders() });
      return res.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err, 'Failed to update inventory'));
    }
  }
);

// Delete inventory
export const deleteInventory = createAsyncThunk(
  'inventory/delete',
  async (id, { rejectWithValue }) => {
    try {
      await api.delete(`/api/inventories/${id}`, { headers: getAuthHeaders() });
      return id;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err, 'Failed to delete inventory'));
    }
  }
);

// Get inventory by ID
export const getInventoryById = createAsyncThunk(
  'inventory/getById',
  async (id, { rejectWithValue }) => {
    try {
      const res = await api.get(`/api/inventories/${id}`, { headers: getAuthHeaders() });
      return res.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err, 'Inventory not found'));
    }
  }
);

// Get inventory by branch ID
export const getInventoryByBranch = createAsyncThunk(
  'inventory/getByBranch',
  async (branchId, { rejectWithValue }) => {
    try {
      const res = await api.get(`/api/inventories/branch/${branchId}`, { headers: getAuthHeaders() });
      return res.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err, 'Failed to fetch branch inventory'));
    }
  }
);

// Get inventory by product ID (and branch ID)
export const getInventoryByProduct = createAsyncThunk(
  'inventory/getByProduct',
  async (arg, { rejectWithValue }) => {
    try {
      const branchId = typeof arg === 'object' ? arg.branchId : undefined;
      const productId = typeof arg === 'object' ? arg.productId : arg;
      const url = branchId
        ? `/api/inventories/branch/${branchId}/product/${productId}`
        : `/api/inventories/${productId}`;
      const res = await api.get(url, { headers: getAuthHeaders() });
      return res.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err, 'Failed to fetch product inventory'));
    }
  }
);

// Import inventory via CSV items
export const importInventoryCsv = createAsyncThunk(
  'inventory/importCsv',
  async ({ branchId, items }, { rejectWithValue }) => {
    try {
      const res = await api.post(`/api/inventories/branch/${branchId}/import`, items, {
        headers: getAuthHeaders(),
      });
      return res.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err, 'Failed to import inventory CSV'));
    }
  }
);
