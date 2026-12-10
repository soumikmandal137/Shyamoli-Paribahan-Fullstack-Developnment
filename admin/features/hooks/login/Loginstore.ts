import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { setCookie } from "cookies-next";
import axiosInstance from "@/services/axios/axiosInstance";
import EndPoints from "@/services/endPoints/endPoints";

type LoginCredentials = { email: string; password: string };
type AdminUser = {
  _id?: string;
  id?: string;
  userId?: string;
  email?: string;
  role?: string;
  [key: string]: unknown;
};
type LoginResponse = {
  accessToken?: string;
  refreshToken?: string;
  data?: AdminUser;
  user?: AdminUser;
};
type AuthState = {
  user: AdminUser | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
};

const getConfiguredAdminEmail = () =>
  process.env.NEXT_PUBLIC_ADMIN_EMAIL?.trim().toLowerCase() || "";

export const login = createAsyncThunk<
  LoginResponse,
  LoginCredentials,
  { rejectValue: string }
>("auth/login", async ({ email, password }, { rejectWithValue }) => {
  const configuredAdminEmail = getConfiguredAdminEmail();
  if (!configuredAdminEmail) {
    return rejectWithValue(
      "Admin access is not configured. Set NEXT_PUBLIC_ADMIN_EMAIL to the registered admin email.",
    );
  }
  if (email.trim().toLowerCase() !== configuredAdminEmail) {
    return rejectWithValue("This email is not authorized to access the admin portal.");
  }

  try {
    const { data } = await axiosInstance.post<LoginResponse>(EndPoints.auth.login, {
      email: email.trim(),
      password,
    });

    const user = data.data || data.user;
    if (
      String(user?.role || "").toLowerCase() !== "admin" ||
      String(user?.email || "").trim().toLowerCase() !== configuredAdminEmail
    ) {
      return rejectWithValue("This account is not authorized to access the admin portal.");
    }

    const accessToken = data.accessToken;
    if (!accessToken) return rejectWithValue("Access token not received");

    setCookie("token", accessToken, { maxAge: 60 * 15, path: "/" });
    if (data.refreshToken) {
      setCookie("refresh-token", data.refreshToken, {
        maxAge: 7 * 24 * 60 * 60,
        path: "/",
      });
    }

    const userId = user?._id || user?.id || user?.userId;
    if (userId) {
      localStorage.setItem("userId", String(userId));
      localStorage.setItem("user_id", String(userId));
    }

    return data;
  } catch (error) {
    const apiError = error as {
      response?: { data?: { message?: string } };
      message?: string;
    };
    return rejectWithValue(
      apiError.response?.data?.message || apiError.message || "Login failed. Please try again.",
    );
  }
});

const initialState: AuthState = { user: null, status: "idle", error: null };

const loginSlice = createSlice({
  name: "auth",
  initialState,
  reducers: {
    clearLoginError(state) {
      state.error = null;
    },
  },
  extraReducers(builder) {
    builder
      .addCase(login.pending, (state) => {
        state.status = "loading";
        state.error = null;
      })
      .addCase(login.fulfilled, (state, action) => {
        state.status = "succeeded";
        state.user = action.payload.data || action.payload.user || null;
      })
      .addCase(login.rejected, (state, action) => {
        state.status = "failed";
        state.error = action.payload || action.error.message || "Login failed";
      });
  },
});

export const { clearLoginError } = loginSlice.actions;
export default loginSlice.reducer;
