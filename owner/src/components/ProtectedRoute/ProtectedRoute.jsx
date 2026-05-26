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
  const [storedAuth, setStoredAuth] = useState(() => getAuthState());
  const [checkingAuth, setCheckingAuth] = useState(!isAuthenticated && !storedAuth?.token);
  const effectiveIsAuthenticated = isAuthenticated || Boolean(storedAuth?.token);
  const effectiveRole = role || storedAuth?.role;

  useEffect(() => {
    let isMounted = true;

    const restoreAuth = async () => {
      if (isAuthenticated) {
        setCheckingAuth(false);
        return;
      }

      const restoredAuth = storedAuth || getAuthState() || (await getNativeAuthState());

      if (!isMounted) return;

      if (restoredAuth?.token) {
        saveAuthState({ token: restoredAuth.token, role: restoredAuth.role });
        axiosInstance.defaults.headers.common.Authorization = `Bearer ${restoredAuth.token}`;
        setStoredAuth(restoredAuth);
        dispatch(login({ token: restoredAuth.token, role: restoredAuth.role }));
      }

      setCheckingAuth(false);
    };

    restoreAuth();

    return () => {
      isMounted = false;
    };
  }, [dispatch, isAuthenticated, storedAuth]);

  if (checkingAuth) {
    return null;
  }

  if (!effectiveIsAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (requiredRole && ![].concat(requiredRole).includes(effectiveRole)) {
    return <Navigate to="/" replace />;
  }

  return children;
}
