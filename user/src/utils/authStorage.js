const AUTH_STORAGE_KEY = "j4turf_user_auth";

export const getAuthState = () => {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(AUTH_STORAGE_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error("Failed to read auth state from storage:", error);
    return null;
  }
};

export const saveAuthState = ({ token, user }) => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify({ token, user }));
  } catch (error) {
    console.error("Failed to save auth state to storage:", error);
  }
};

export const clearAuthState = () => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(AUTH_STORAGE_KEY);
  } catch (error) {
    console.error("Failed to clear auth state from storage:", error);
  }
};
