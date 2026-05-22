import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { login, logout } from '../redux/slices/authSlice';
import { jwtDecode } from 'jwt-decode';
import axiosInstance from './useAxiosInstance';
import { getAuthState, clearAuthState } from '../utils/authStorage';

export const useAuthValidation = () => {
  const dispatch = useDispatch();
  const { token, isLoggedIn } = useSelector((state) => state.auth);

  useEffect(() => {
    const persistedAuth = getAuthState();

    if (!isLoggedIn && persistedAuth?.token) {
      try {
        const decoded = jwtDecode(persistedAuth.token);
        const currentTime = Date.now() / 1000;

        if (decoded.exp && decoded.exp < currentTime) {
          clearAuthState();
          dispatch(logout());
          return;
        }

        dispatch(login({ token: persistedAuth.token, user: persistedAuth.user }));
        axiosInstance.defaults.headers.common.Authorization = `Bearer ${persistedAuth.token}`;
      } catch (error) {
        clearAuthState();
        dispatch(logout());
      }
    }

    if (isLoggedIn && token) {
      try {
        const decoded = jwtDecode(token);
        const currentTime = Date.now() / 1000;
        if (decoded.exp && decoded.exp < currentTime) {
          clearAuthState();
          dispatch(logout());
        }
      } catch (error) {
        clearAuthState();
        dispatch(logout());
      }
    }
  }, [token, isLoggedIn, dispatch]);
};