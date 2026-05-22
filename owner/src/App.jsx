import { RouterProvider } from "react-router-dom";
import { useEffect } from "react";
import router from "./router";
import OneSignalRegistrar from "./components/common/OneSignalRegistrar";
import { initOneSignal } from "./services/oneSignal";
import { useAuthValidation } from "./hooks/useAuthValidation";
 
 export default function App() {
  useAuthValidation();

  useEffect(() => {
    initOneSignal();
  }, []);

  return (
    <>
      <OneSignalRegistrar />
      <RouterProvider router={router} />
    </>
  );
 }
 
