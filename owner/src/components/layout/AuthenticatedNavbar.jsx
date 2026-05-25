import { Link, useNavigate } from "react-router-dom";
import { Bell, Menu } from "lucide-react";
import ThemeSwitcher from "../common/ThemeSwitcher.jsx";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "@redux/slices/authSlice.js";
import { useState } from "react";
import toast from "react-hot-toast";
import axiosInstance from "../../hooks/useAxiosInstance.js";
import { getOneSignalStatus } from "../../services/oneSignal.js";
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
      const notificationStatus = await getOneSignalStatus({ retries: 16, delay: 750 });
      const { playerId, playerIdType, mode, optedOut, hasBridge } = notificationStatus;

      if (!playerId) {
        if (mode === "median") {
          toast.error(
            hasBridge
              ? "Native notification subscription was not found. Allow notifications for this app and reopen it."
              : "Median OneSignal is not available in this app build. Enable OneSignal in Median and rebuild the app."
          );
          return;
        }

        toast.error(
          optedOut
            ? "Browser notifications are blocked. Allow notifications for this site and try again."
            : "Notification subscription was not created. Check OneSignal Web Push setup."
        );
        return;
      }

      const response = await axiosInstance.post("/api/owner/notifications/player-id", {
        playerId,
        playerIdType,
      });

      if (response.data?.notificationConfigured === false) {
        toast.error("Bell saved, but backend OneSignal keys are missing");
        return;
      }

      if (response.data?.testNotificationSent === false) {
        toast.success("Notifications enabled.");
        toast.error("Test notification failed. New booking alerts will still be attempted.");
        return;
      }

      toast.success("Notifications enabled. Test notification sent.");
    } catch (error) {
      console.error("Unable to enable notifications:", error);
      toast.error(error?.response?.data?.message || error?.message || "Unable to enable notifications");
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
        {["admin", "owner", "reception"].includes(role) && (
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
