import { configureStore } from "@reduxjs/toolkit";
import { persistStore, persistReducer } from "redux-persist";
import storage from "redux-persist/lib/storage";
import rootReducer from "./rootReducers";

const removePersistedAuth = () => {
  if (typeof localStorage === "undefined") return;

  try {
    const persistedRoot = localStorage.getItem("persist:root");
    if (!persistedRoot) return;

    const parsedRoot = JSON.parse(persistedRoot);
    if (!Object.prototype.hasOwnProperty.call(parsedRoot, "auth")) return;

    delete parsedRoot.auth;
    localStorage.setItem("persist:root", JSON.stringify(parsedRoot));
  } catch (error) {
    console.error("Failed to remove persisted owner auth:", error);
  }
};

removePersistedAuth();

const persistConfig = {
  key: "root",
  storage,
  blacklist: ["auth"],
  migrate: (state) => {
    if (!state) return Promise.resolve(state);

    const stateWithoutAuth = { ...state };
    delete stateWithoutAuth.auth;
    return Promise.resolve(stateWithoutAuth);
  },
};

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
  reducer: persistedReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: {
        ignoredActions: ["persist/PERSIST"],
      },
    }),
});

export const persistor = persistStore(store);
