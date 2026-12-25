import { createAsyncThunk } from "@reduxjs/toolkit";
import { authApi } from "@/api/authApi";
import apiClient from "@/api/client";
import { setToken } from "@/utils/authStorage";
import { getErrorMessage } from "@/api/errors";

// Signup
export const signup = createAsyncThunk(
  "auth/signup",
  async (userData, { rejectWithValue }) => {
    try {
      const res = await authApi.signup(userData);
      const data = res.data?.data || res.data;
      if (data?.jwt) {
        setToken(data.jwt, true);
      }
      return data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err, "Signup failed"));
    }
  }
);

// Login
export const login = createAsyncThunk(
  "auth/login",
  async ({ remember = true, ...credentials }, { rejectWithValue }) => {
    try {
      const res = await authApi.login(credentials);
      const data = res.data?.data || res.data;
      if (data?.jwt) {
        setToken(data.jwt, remember);
      }
      return data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err, "Login failed"));
    }
  }
);

// Forgot Password
export const forgotPassword = createAsyncThunk(
  "auth/forgotPassword",
  async (email, { rejectWithValue }) => {
    try {
      const res = await apiClient.post("/auth/forgot-password", { email });
      return res.data;
    } catch (err) {
      return rejectWithValue(
        getErrorMessage(err, "Failed to send reset email")
      );
    }
  }
);

// Reset Password
export const resetPassword = createAsyncThunk(
  "auth/resetPassword",
  async ({ token, password }, { rejectWithValue }) => {
    try {
      const res = await apiClient.post("/auth/reset-password", {
        token,
        password,
      });
      return res.data;
    } catch (err) {
      return rejectWithValue(getErrorMessage(err, "Failed to reset password"));
    }
  }
);
