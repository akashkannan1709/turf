import { Outlet, useLocation } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";
import useDeviceType from "../hooks/useDeviceType";

const Root = () => {
  const location = useLocation();
  const deviceType = useDeviceType();
  const isCustomDesktopPage = ["/", "/about"].includes(location.pathname);
  const hideNavbar = isCustomDesktopPage && deviceType === "desktop";

  return (
    <div className="flex flex-col min-h-screen ">
      {!hideNavbar && <Navbar />}
      <main className={`flex-grow ${!hideNavbar ? 'pt-[4.5rem]' : 'pt-0'} pb-24 md:pb-0`}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
};

export default Root;
