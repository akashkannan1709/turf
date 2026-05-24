import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { login, logout } from "@redux/slices/authSlice";
import axiosInstance from "./useAxiosInstance";
import { getAuthState, getNativeAuthState, clearAuthState, saveAuthState } from "@utils/authStorage";

const decodeJwtPayload = (token) => {
  try {
    const payload = token.split(".")[1];
    const decoded = atob(payload.replace(/-/g, "+").replace(/_/g, "/"));
    return JSON.parse(
      decodeURIComponent(
        decoded
          .split("")
          .map((c) => `%${("00" + c.charCodeAt(0).toString(16)).slice(-2)}`)
          .join("")
      )
    );
  } catch (error) {
    return null;
  }
};

export const useAuthValidation = () => {
  const dispatch = useDispatch();
  const { token, role, isAuthenticated } = useSelector((state) => state.auth);

  useEffect(() => {
    let isMounted = true;

    const restoreNativeAuth = async () => {
      if (isAuthenticated) return;
      if (getAuthState()?.token) return;

      const nativeAuth = await getNativeAuthState();
      if (!isMounted || !nativeAuth?.token) return;

      const decoded = decodeJwtPayload(nativeAuth.token);
      const currentTime = Date.now() / 1000;

      if (!decoded || (decoded.exp && decoded.exp < currentTime)) {
        clearAuthState();
        dispatch(logout());
        return;
      }

      saveAuthState({ token: nativeAuth.token, role: nativeAuth.role });
      dispatch(login({ token: nativeAuth.token, role: nativeAuth.role }));
      axiosInstance.defaults.headers.common.Authorization = `Bearer ${nativeAuth.token}`;
    };

    restoreNativeAuth();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, dispatch]);

  useEffect(() => {
    const persistedAuth = getAuthState();

    if (!isAuthenticated && persistedAuth?.token) {
      try {
        const decoded = decodeJwtPayload(persistedAuth.token);
        const currentTime = Date.now() / 1000;

        if (!decoded || (decoded.exp && decoded.exp < currentTime)) {
          clearAuthState();
          dispatch(logout());
          return;
        }

        dispatch(login({ token: persistedAuth.token, role: persistedAuth.role }));
        axiosInstance.defaults.headers.common.Authorization = `Bearer ${persistedAuth.token}`;
      } catch (error) {
        clearAuthState();
        dispatch(logout());
      }
    }

    if (isAuthenticated && token) {
      saveAuthState({ token, role });
      axiosInstance.defaults.headers.common.Authorization = `Bearer ${token}`;
    }

    if (!isAuthenticated && !persistedAuth?.token) {
      delete axiosInstance.defaults.headers.common.Authorization;
    }
  }, [token, role, isAuthenticated, dispatch]);
};
