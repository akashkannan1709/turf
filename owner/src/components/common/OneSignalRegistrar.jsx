import { useEffect } from "react";
import OneSignal from "react-onesignal";
import { useSelector } from "react-redux";
import axiosInstance from "../../hooks/useAxiosInstance";
import { getOneSignalPlayerId, initOneSignal } from "../../services/oneSignal";

const OneSignalRegistrar = () => {
  const { isAuthenticated, role } = useSelector((state) => state?.auth || {});

  useEffect(() => {
    if (!isAuthenticated || !["admin", "owner"].includes(role)) return;

    let isMounted = true;

    const savePlayerId = async (playerId) => {
      if (!playerId || !isMounted) return;
      await axiosInstance.post("/api/owner/notifications/player-id", { playerId });
    };

    const setupOneSignal = async () => {
      try {
        await initOneSignal();
        await savePlayerId(await getOneSignalPlayerId());

        OneSignal.User.PushSubscription.addEventListener("change", (event) => {
          savePlayerId(event.current?.id);
        });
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
