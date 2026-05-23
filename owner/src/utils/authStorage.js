const OWNER_AUTH_KEY = "owner_auth";
const OWNER_AUTH_COOKIE = "owner_auth_backup";
const AUTH_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;

const getCookieValue = (name) => {
  if (typeof document === "undefined") return null;

  return document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith(`${name}=`))
    ?.split("=")
    .slice(1)
    .join("=") || null;
};

const saveAuthCookie = (authState) => {
  if (typeof document === "undefined") return;

  document.cookie = `${OWNER_AUTH_COOKIE}=${encodeURIComponent(JSON.stringify(authState))}; max-age=${AUTH_MAX_AGE_SECONDS}; path=/; SameSite=Lax`;
};

const clearAuthCookie = () => {
  if (typeof document === "undefined") return;

  document.cookie = `${OWNER_AUTH_COOKIE}=; max-age=0; path=/; SameSite=Lax`;
};

export const getAuthState = () => {
  if (typeof window === "undefined") return null;

  try {
    const raw = window.localStorage.getItem(OWNER_AUTH_KEY);
    if (raw) return JSON.parse(raw);

    const cookieAuth = getCookieValue(OWNER_AUTH_COOKIE);
    return cookieAuth ? JSON.parse(decodeURIComponent(cookieAuth)) : null;
  } catch (error) {
    console.error("Failed to read owner auth state:", error);
    return null;
  }
};

export const saveAuthState = ({ token, role }) => {
  if (typeof window === "undefined") return;

  try {
    const authState = { token, role };
    window.localStorage.setItem(OWNER_AUTH_KEY, JSON.stringify(authState));
    saveAuthCookie(authState);
  } catch (error) {
    console.error("Failed to save owner auth state:", error);
  }
};

export const clearAuthState = () => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(OWNER_AUTH_KEY);
    clearAuthCookie();
  } catch (error) {
    console.error("Failed to clear owner auth state:", error);
  }
};
