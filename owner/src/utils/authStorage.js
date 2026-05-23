const OWNER_AUTH_KEY = "owner_auth";

export const getAuthState = () => {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(OWNER_AUTH_KEY);
    return raw ? JSON.parse(raw) : null;
  } catch (error) {
    console.error("Failed to read owner auth state from localStorage:", error);
    return null;
  }
};

export const saveAuthState = ({ token, role }) => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.setItem(OWNER_AUTH_KEY, JSON.stringify({ token, role }));
  } catch (error) {
    console.error("Failed to save owner auth state to localStorage:", error);
  }
};

export const clearAuthState = () => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(OWNER_AUTH_KEY);
  } catch (error) {
    console.error("Failed to clear owner auth state from localStorage:", error);
  }
};
