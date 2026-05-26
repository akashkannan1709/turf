// src/redux/slices/authSlice.js
import { createSlice } from "@reduxjs/toolkit";
import { getAuthState } from "../../utils/authStorage";

const savedAuth = getAuthState();

const authSlice = createSlice({
  name: "auth",
  initialState: {
    role: savedAuth?.role || null,
    token: savedAuth?.token || null,
    isAuthenticated: Boolean(savedAuth?.token),

  },
  reducers: {
    login: (state, action) => {
      state.token = action.payload.token;
      state.role = action.payload.role;
      state.isAuthenticated = true;
    },
    logout: (state) => {
      state.token = null;
      state.role = null;
      state.isAuthenticated = false;
    },
  
  },
});

export const { login, logout } = authSlice.actions;
export default authSlice.reducer;
