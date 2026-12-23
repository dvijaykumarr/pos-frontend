import { createAsyncThunk } from '@reduxjs/toolkit';
import api from '@/utils/api';
import { userApi } from '@/api/userApi';
import { clearToken } from '@/utils/authStorage';
import { getErrorMessage } from '@/api/errors';

// 🔹 Get user profile from JWT
export const getUserProfile = createAsyncThunk('user/getProfile', async (token, { rejectWithValue }) => {
  try {
    const res = token
      ? await api.get('/api/users/profile', { headers: { Authorization: `Bearer ${token}` } })
      : await userApi.getProfile();
    return res.data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, 'Failed to fetch profile'));
  }
});

// 🔹 Get all customers (fallback via /api/customers)
export const getCustomers = createAsyncThunk('user/getCustomers', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/api/customers');
    return res.data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, 'Failed to fetch customers'));
  }
});

// 🔹 Get all cashiers
export const getCashiers = createAsyncThunk('user/getCashiers', async (branchId, { rejectWithValue }) => {
  try {
    if (!branchId) return [];
    const res = await api.get(`/api/employees/branch/${branchId}`, {
      params: { userRole: 'ROLE_BRANCH_CASHIER' },
    });
    return res.data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, 'Failed to fetch cashiers'));
  }
});

// 🔹 Get all users
export const getAllUsers = createAsyncThunk('user/getAll', async (_, { rejectWithValue }) => {
  try {
    const res = await api.get('/api/users/profile');
    return Array.isArray(res.data) ? res.data : [res.data];
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, 'Failed to fetch users'));
  }
});

// 🔹 Get user by ID
export const getUserById = createAsyncThunk('user/getById', async (userId, { rejectWithValue }) => {
  try {
    const res = await userApi.getById(userId);
    return res.data;
  } catch (err) {
    return rejectWithValue(getErrorMessage(err, 'User not found'));
  }
});

// 🔹 Logout user
export const logout = createAsyncThunk('user/logout', async (_, { rejectWithValue }) => {
  try {
    clearToken();
    return 'Logged out successfully';
  } catch (err) {
    return rejectWithValue(err.message || 'Failed to logout');
  }
});
