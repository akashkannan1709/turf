import { useEffect } from "react";
import { useSelector } from "react-redux";
import axiosInstance from "../../hooks/useAxiosInstance";
import { getOneSignalPlayerId, initOneSignal, isMedianApp, isMedianOneSignalAvailable, isOneSignalAllowedHost } from "../../services/oneSignal";

const OneSignalRegistrar = () => {
  const { isAuthenticated, role } = useSelector((state) => state?.auth || {});

  useEffect(() => {
    if (!isAuthenticated || !["admin", "owner", "reception"].includes(role)) return;
    if (!isMedianApp() && !isOneSignalAllowedHost()) return;

    let isMounted = true;

    const savePlayerId = async (playerId) => {
      if (!playerId || !isMounted) return;
      await axiosInstance.post("/api/owner/notifications/player-id", { playerId });
    };

    const setupOneSignal = async () => {
      try {
        await initOneSignal();
        await savePlayerId(await getOneSignalPlayerId());

        if (!isMedianOneSignalAvailable()) {
          const { default: OneSignal } = await import("react-onesignal");
          OneSignal.User.PushSubscription.addEventListener("change", (event) => {
            savePlayerId(event.current?.id);
          });
        }
      } catch (error) {
        console.error("OneSignal setup failed:", error);
      }
    };

    setupOneSignal();

    return () => {
      isMounted = false;
    };
  }, [isAuthenticated, role]);

  return null;
};

export default OneSignalRegistrar;
