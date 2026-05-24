import axios from "axios";

const rawBackendUrl = import.meta.env.VITE_BACKEND_URL?.trim();
const defaultBackendUrl = "https://turf-spot-be.vercel.app";
const isLocalBackend = rawBackendUrl?.startsWith("http://localhost") || rawBackendUrl?.startsWith("http://127.0.0.1");
const baseURL = import.meta.env.PROD
  ? rawBackendUrl && !isLocalBackend
    ? rawBackendUrl
    : defaultBackendUrl
  : rawBackendUrl || defaultBackendUrl;

const axiosInstance = axios.create({
  baseURL,
});

axiosInstance.interceptors.request.use((config) => {
  let token = null;
  try {
    const persistedUser = localStorage.getItem("persist:user");
    if (persistedUser) {
      const parsedUser = JSON.parse(persistedUser);
      if (parsedUser.auth) {
        const parsedAuth = JSON.parse(parsedUser.auth);
        token = parsedAuth.token;
      }
    }
  } catch (error) {
    console.error("Error parsing persisted user data:", error);
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  } else {
    delete config.headers.Authorization;
  }

  return config;
});

axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const message = error.response?.data?.message;

    if (
      status === 401 &&
      (message === "Unauthorized: Invalid or expired token" ||
        message === "Invalid or expired token")
    ) {
      localStorage.removeItem("persist:user");
      localStorage.removeItem("j4turf_user_auth");
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
