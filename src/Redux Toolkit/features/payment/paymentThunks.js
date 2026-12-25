import { createAsyncThunk } from "@reduxjs/toolkit";
import api from "../../../utils/api";
import { getToken } from "@/utils/authStorage";
import { getErrorMessage } from "@/api/errors";

export const createPaymentLinkThunk = createAsyncThunk(
  "payment/createPaymentLink",
  async ({ planId, paymentMethod }, { rejectWithValue }) => {
    try {
      const token = getToken();
      const response = await api.post(
        `/api/payments/create?planId=${planId}&paymentMethod=${paymentMethod}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      window.open(response.data.payment_link_url, "_blank");
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to create payment link"));
    }
  }
);

export const proceedPaymentThunk = createAsyncThunk(
  "payment/proceedPayment",
  async ({ paymentId, paymentLinkId }, { rejectWithValue }) => {
    try {
      const response = await api.patch(
        `/api/payments/proceed?paymentId=${paymentId}&paymentLinkId=${paymentLinkId}`
      );
      return response.data;
    } catch (error) {
      return rejectWithValue(getErrorMessage(error, "Failed to proceed payment"));
    }
  }
);
