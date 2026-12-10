import axios from "axios";
import { deleteCookie, getCookie, setCookie } from "cookies-next";

let refreshPromise = null;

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
      status !== 401 ||
      originalRequest._retry ||
      originalRequest.url?.includes("/auth/login") ||
      originalRequest.url?.includes("/refresh-token")
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    let accessToken;
    try {
      if (!refreshPromise) {
        const refreshToken = getCookie("refresh-token");
        if (!refreshToken) return Promise.reject(error);

        refreshPromise = axios
          .post(
            `${BaseURL}/api/v1/auth/refresh-token`,
            { refreshToken },
            { withCredentials: true }
          )
          .then((response) => {
            const newAccessToken =
              response.data?.accessToken ||
              response.data?.token ||
              response.data?.data?.accessToken;
            const newRefreshToken =
              response.data?.refreshToken || response.data?.data?.refreshToken;

            if (!newAccessToken) throw new Error("Access token not received during refresh.");

            setCookie("token", newAccessToken, {
              maxAge: 60 * 15,
              path: "/",
            });
            if (newRefreshToken) {
              setCookie("refresh-token", newRefreshToken, {
                maxAge: 7 * 24 * 60 * 60,
                path: "/",
              });
            }

            return newAccessToken;
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      accessToken = await refreshPromise;
    } catch (refreshError) {
      deleteCookie("token", { path: "/" });
      deleteCookie("refresh-token", { path: "/" });
      return Promise.reject(refreshError);
    }

    originalRequest.headers = originalRequest.headers || {};
    originalRequest.headers.Authorization = `Bearer ${accessToken}`;
    return axiosInstance(originalRequest);
  }
);

export default axiosInstance;
