const OWNER_AUTH_KEY = "owner_auth";
const OWNER_AUTH_COOKIE = "owner_auth_backup";
const OWNER_AUTH_NATIVE_KEY = "owner_auth_native";
const AUTH_MAX_AGE_SECONDS = 60 * 60 * 24 * 30;
const NATIVE_STORAGE_RETRY_COUNT = 20;
const NATIVE_STORAGE_RETRY_DELAY_MS = 250;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getNativeStorage = () => {
  if (typeof window === "undefined") return null;

  return window.median?.storage?.app || window.gonative?.storage?.app || null;
};

const waitForNativeStorage = async () => {
  for (let attempt = 0; attempt <= NATIVE_STORAGE_RETRY_COUNT; attempt += 1) {
    const storage = getNativeStorage();
    if (storage) return storage;
    await wait(NATIVE_STORAGE_RETRY_DELAY_MS);
  }

  return null;
};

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

export const getNativeAuthState = async () => {
  const storage = await waitForNativeStorage();
  if (!storage) return null;

  try {
    const result = await storage.get({ key: OWNER_AUTH_NATIVE_KEY });
    const value = result?.data || result?.value;

    if (!value) return null;
    return typeof value === "string" ? JSON.parse(value) : value;
  } catch (error) {
    console.error("Failed to read owner auth state from native storage:", error);
    return null;
  }
};

const saveNativeAuthState = async ({ token, role }) => {
  const storage = await waitForNativeStorage();
  if (!storage) return;

  try {
    await storage.set({
      key: OWNER_AUTH_NATIVE_KEY,
      value: JSON.stringify({ token, role }),
    });
  } catch (error) {
    console.error("Failed to save owner auth state to native storage:", error);
  }
};

export const clearNativeAuthState = () => {
  const storage = getNativeStorage();
  if (!storage) return;

  try {
    storage.delete({ key: OWNER_AUTH_NATIVE_KEY });
  } catch (error) {
    console.error("Failed to clear owner auth state from native storage:", error);
  }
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
    saveNativeAuthState(authState);
  } catch (error) {
    console.error("Failed to save owner auth state:", error);
  }
};

export const saveAuthStateAsync = async ({ token, role }) => {
  if (typeof window === "undefined") return;

  try {
    const authState = { token, role };
    window.localStorage.setItem(OWNER_AUTH_KEY, JSON.stringify(authState));
    saveAuthCookie(authState);
    await saveNativeAuthState(authState);
  } catch (error) {
    console.error("Failed to save owner auth state:", error);
  }
};

export const clearAuthState = () => {
  if (typeof window === "undefined") return;

  try {
    window.localStorage.removeItem(OWNER_AUTH_KEY);
    clearAuthCookie();
    clearNativeAuthState();
  } catch (error) {
    console.error("Failed to clear owner auth state:", error);
  }
};
