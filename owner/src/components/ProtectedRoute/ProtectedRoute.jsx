import { useSelector } from "react-redux";
import { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { Navigate, useLocation } from "react-router-dom";
import { login } from "@redux/slices/authSlice";
import axiosInstance from "../../hooks/useAxiosInstance";
import { getAuthState, getNativeAuthState, saveAuthState } from "@utils/authStorage";

export default function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, role } = useSelector((state) => state?.auth);
  const location = useLocation();
  const dispatch = useDispatch();
  const [checkingNativeAuth, setCheckingNativeAuth] = useState(!isAuthenticated);

  useEffect(() => {
    let isMounted = true;

    const restoreAuth = async () => {
      if (isAuthenticated) {
        setCheckingNativeAuth(false);
        return;
      }

      const storedAuth = getAuthState() || (await getNativeAuthState());

      if (!isMounted) return;

      if (storedAuth?.token) {
        saveAuthState({ token: storedAuth.token, role: storedAuth.role });
        axiosInstance.defaults.headers.common.Authorization = `Bearer ${storedAuth.token}`;
        dispatch(login({ token: storedAuth.token, role: storedAuth.role }));
      }

      setCheckingNativeAuth(false);
    };

    restoreAuth();

    return () => {
      isMounted = false;
    };
  }, [dispatch, isAuthenticated]);

  if (checkingNativeAuth) {
    return null;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && ![].concat(requiredRole).includes(role)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
