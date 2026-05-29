import { Navigate, Outlet, useLocation } from "react-router-dom";
import AuthNavbar from "../components/auth/AuthNavbar";
import Footer from "../components/layout/Footer";
import {useSelector} from "react-redux"
import { useEffect, useState } from "react";

 

export default function ProtectedLayout() {
  const {isLoggedIn} = useSelector(state=> state.auth)
  const location = useLocation();
  const [isDesktop, setIsDesktop] = useState(() => {
    // Initialize with actual window width check
    if (typeof window !== 'undefined') {
      return window.innerWidth >= 1024;
    }
    return false;
  });
  
  useEffect(() => {
    const checkDesktop = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };
    
    checkDesktop();
    window.addEventListener('resize', checkDesktop);
    return () => window.removeEventListener('resize', checkDesktop);
  }, []);
  
  if(!isLoggedIn){
    return <Navigate to= "/login" replace />
   }

  const isCustomDesktopPage = ["/auth", "/auth/", "/auth/about"].includes(location.pathname);
  const hideNavbar = isCustomDesktopPage && isDesktop;

  return (
    <div className="flex flex-col min-h-screen ">
      {/* Hide navbar for desktop pages that have their own navbar */}
      {!hideNavbar && <AuthNavbar />}
      <main className={`flex-grow ${!hideNavbar ? 'pt-[4.5rem]' : 'pt-0'} pb-24 md:pb-0`}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
