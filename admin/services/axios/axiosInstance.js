import axios from "axios";
import { deleteCookie, getCookie, setCookie } from "cookies-next";

// The Express API runs separately from Next.js. Override this for deployed environments.
export const BaseURL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

const axiosInstance = axios.create({
  baseURL: BaseURL,
  timeout: 50000,
  withCredentials: true,
});

axiosInstance.interceptors.request.use((config) => {
  const token = getCookie("token");

  if (token) {
    config.headers = config.headers || {};
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;

    if (
      !originalRequest ||
      (status !== 401 && status !== 403) ||
      originalRequest._retry ||
      originalRequest.url?.includes("/auth/login") ||
      originalRequest.url?.includes("/refresh-token")
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    const refreshToken = getCookie("refresh-token");

    if (!refreshToken) return Promise.reject(error);

    try {
      const response = await axios.post(
        `${BaseURL}/api/v1/auth/refresh-token`,
        { refreshToken },
        { withCredentials: true }
      );
      const accessToken =
        response.data?.accessToken ||
        response.data?.token ||
        response.data?.data?.accessToken;

      if (!accessToken) return Promise.reject(error);

      setCookie("token", accessToken, {
        maxAge: 60 * 15,
        path: "/",
      });

      originalRequest.headers = originalRequest.headers || {};
      originalRequest.headers.Authorization = `Bearer ${accessToken}`;

      return axiosInstance(originalRequest);
    } catch (refreshError) {
      deleteCookie("token");
      return Promise.reject(refreshError);
    }
  }
);

export default axiosInstance;
