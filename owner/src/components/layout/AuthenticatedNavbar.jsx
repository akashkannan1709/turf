import { Link, useNavigate } from "react-router-dom";
import { Bell, Menu } from "lucide-react";
import ThemeSwitcher from "../common/ThemeSwitcher.jsx";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "@redux/slices/authSlice.js";
import { useState } from "react";
import toast from "react-hot-toast";
import axiosInstance from "../../hooks/useAxiosInstance.js";
import { getOneSignalPlayerId } from "../../services/oneSignal.js";
import { clearAuthState } from "@utils/authStorage";

const AuthenticatedNavbar = ({ toggleSidebar }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const role = useSelector((state) => state?.auth?.role);
  const [savingNotification, setSavingNotification] = useState(false);
 const path = role === "admin" ? "/admin" : "/owner";
  const handleLogout = () => {
    clearAuthState();
    dispatch(logout());
    delete axiosInstance.defaults.headers.common.Authorization;
    navigate("/", { replace: true });
  };

  const handleEnableNotifications = async () => {
    try {
      setSavingNotification(true);
      const playerId = await getOneSignalPlayerId({ retries: 16, delay: 750 });

      if (!playerId) {
        toast.error("Notification subscription was not created. Check browser permission and OneSignal Web Push setup.");
        return;
      }

      await axiosInstance.post("/api/owner/notifications/player-id", { playerId });
      toast.success("Notifications enabled");
    } catch (error) {
      console.error("Unable to enable notifications:", error);
      toast.error(error?.message || "Unable to enable notifications");
    } finally {
      setSavingNotification(false);
    }
  };

  return (
    <div className="navbar bg-base-100 fixed top-0 z-50 shadow-md">
      <div className="navbar-start">
        <button className="btn btn-ghost lg:hidden" onClick={toggleSidebar}>
          <Menu size={24} />
        </button>
        <Link to={path} className="btn btn-ghost normal-case text-xl max-sm:p-0">
          <img
            src="/logo.png?v=2"
            alt="Arena"
            className="h-[3.25rem] w-[3.25rem] object-contain"
          />
          Arena
        </Link>
      </div>
      <div className="navbar-end">
        {["admin", "owner"].includes(role) && (
          <button
            className="btn btn-ghost btn-circle"
            onClick={handleEnableNotifications}
            disabled={savingNotification}
            title="Enable notifications"
          >
            {savingNotification ? <span className="loading loading-spinner loading-sm" /> : <Bell size={20} />}
          </button>
        )}
        <ThemeSwitcher />
        <button className="btn btn-primary btn-outline" onClick={handleLogout}>
          Logout
        </button>
      </div>
    </div>
  );
};

export default AuthenticatedNavbar;
