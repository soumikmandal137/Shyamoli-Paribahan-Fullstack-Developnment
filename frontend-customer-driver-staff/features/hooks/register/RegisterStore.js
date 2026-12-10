import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "@/services/axios/axiosInstance";
import EndPoints from "@/services/endPoints/endPoints";

const initialBus = {
  first_name: "",
  last_name: "",
  email: "",
  address: "",
  password: "",
  confirm_password: "",
};

export const registerUser = createAsyncThunk(
  "register/submit",
  async (_, { getState }) => {
    const bus = getState().register.bus;

    try {
      if (bus.password.length < 8) {
        throw new Error("Password must be at least 8 characters.");
      }
      if (bus.password !== bus.confirm_password) {
        throw new Error("Passwords do not match.");
      }

      const response = await axiosInstance.post(EndPoints.auth.register, bus);
      const userId =
        response.data?.user_id ??
        response.data?.userId ??
        response.data?.id ??
        response.data?.data?.user_id ??
        response.data?.data?.userId ??
        response.data?.data?.id;

      if (!userId) {
        throw new Error("Registration successful, but User ID was not returned by the server.");
      }

      return { success: true, userId };
    } catch (error) {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Registration failed. Please try again.";
      return { success: false, error: message };
    }
  },
);

const registerSlice = createSlice({
  name: "register",
  initialState: {
    bus: initialBus,
    loading: false,
    error: "",
  },
  reducers: {
    setBus(state, action) {
      const { name, value } = action.payload;
      if (Object.prototype.hasOwnProperty.call(state.bus, name)) state.bus[name] = value;
    },
    resetBus(state) {
      state.bus = initialBus;
      state.error = "";
    },
  },
  extraReducers(builder) {
    builder
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = "";
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.error = action.payload.success ? "" : action.payload.error;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.error.message || "Registration failed. Please try again.";
      });
  },
});

export const { setBus, resetBus } = registerSlice.actions;
export default registerSlice.reducer;
