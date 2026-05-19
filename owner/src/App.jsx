import { RouterProvider } from "react-router-dom";
import { useEffect } from "react";
import router from "./router"
import OneSignalRegistrar from "./components/common/OneSignalRegistrar";
import { initOneSignal } from "./services/oneSignal";
 
 export default function App() {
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
 
