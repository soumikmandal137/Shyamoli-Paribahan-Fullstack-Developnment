import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import { deleteCookie, setCookie } from "cookies-next";
import axiosInstance from "@/services/axios/axiosInstance";
import EndPoints from "@/services/endPoints/endPoints";

type LoginCredentials = {
  email: string;
  password: string;
};

type LoginUser = {
  _id?: string;
  id?: string;
  userId?: string;
  role?: string;
  [key: string]: unknown;
};

type LoginResponse = {
  accessToken?: string;
  refreshToken?: string;
  data?: LoginUser;
  user?: LoginUser;
};

type AuthState = {
  user: LoginUser | null;
  status: "idle" | "loading" | "succeeded" | "failed";
  error: string | null;
};

export const login = createAsyncThunk<
  LoginResponse,
  LoginCredentials,
  { rejectValue: string }
>("auth/login", async ({ email, password }, { rejectWithValue }) => {
  try {
    const { data } = await axiosInstance.post<LoginResponse>(EndPoints.auth.login, {
      email,
      password,
    });

    const user = data.data || data.user;
    const role = String(user?.role || "").trim().toLowerCase();
    if (role !== "customer" && role !== "driver" && role !== "staff") {
      deleteCookie("token", { path: "/" });
      deleteCookie("refresh-token", { path: "/" });
      return rejectWithValue("This account is not authorized to access this portal.");
    }

    const accessToken = data?.accessToken;
    if (!accessToken) return rejectWithValue("Access token not received");

    deleteCookie("refresh-token", { path: "/" });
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
      apiError.response?.data?.message || apiError.message || "Invalid email or password",
    );
  }
});

const initialState: AuthState = {
  user: null,
  status: "idle",
  error: null,
};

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
