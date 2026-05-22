import axios from "axios";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL || "https://turf-spot-be.vercel.app",
});

axiosInstance.interceptors.request.use((config) => {
  let token = null;
  try {
    const rawAuth = localStorage.getItem("owner_auth");
    if (rawAuth) {
      const parsedAuth = JSON.parse(rawAuth);
      token = parsedAuth.token;
    } else {
      const persistedUser = localStorage.getItem("persist:root");
      if (persistedUser) {
        const parsedUser = JSON.parse(persistedUser);
        if (parsedUser.auth) {
          const parsedAuth = JSON.parse(parsedUser.auth);
          token = parsedAuth.token;
        }
      }
    }
  } catch (error) {
    console.error("Error parsing persisted owner auth data:", error);
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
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
      (message === "Invalid or expired token" ||
        message === "Unauthorized: Invalid or expired token")
    ) {
      localStorage.removeItem("persist:root");
      localStorage.removeItem("owner_auth");
      delete axiosInstance.defaults.headers.common.Authorization;

      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;


 
