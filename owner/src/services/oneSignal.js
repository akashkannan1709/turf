import OneSignal from "react-onesignal";

const ONE_SIGNAL_APP_ID = "fc6de5cf-2de8-44b9-907f-ec9a430d4f15";
const SAFARI_WEB_ID = "web.onesignal.auto.0be2159b-fe04-48af-91ed-a963117d84ac";
const ONE_SIGNAL_HOSTS = [
  "j4turf-owner.vercel.app",
  "localhost",
  "127.0.0.1",
  "::1",
];

let initPromise = null;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

const getMedianOneSignalInfo = async () => {
  const median = window.median;
  if (!median?.onesignal) return null;

  if (typeof median.onesignal.onesignalInfo === "function") {
    return median.onesignal.onesignalInfo();
  }

  if (typeof median.onesignal.info === "function") {
    return median.onesignal.info();
  }

  return null;
};

const getMedianPlayerId = (oneSignalInfo) => {
  return oneSignalInfo?.subscription?.id || oneSignalInfo?.oneSignalUserId || null;
};

export const isMedianOneSignalAvailable = () => Boolean(window.median?.onesignal);

export const isOneSignalAllowedHost = () => {
  if (typeof window === "undefined") return false;
  return ONE_SIGNAL_HOSTS.includes(window.location.hostname);
};

export const initOneSignal = async () => {
  if (!isOneSignalAllowedHost()) {
    console.warn("Skipping OneSignal init on host:", window.location.hostname);
    return null;
  }

  if (isMedianOneSignalAvailable()) return null;
  if (initPromise) return initPromise;

  initPromise = OneSignal.init({
    appId: ONE_SIGNAL_APP_ID,
    safari_web_id: SAFARI_WEB_ID,
    notifyButton: {
      enable: true,
    },
    allowLocalhostAsSecureOrigin: true,
    serviceWorkerPath: "OneSignalSDKWorker.js",
    serviceWorkerParam: {
      scope: "/",
    },
  }).then(async () => {
    if (!OneSignal.Notifications.permission) {
      await OneSignal.Slidedown.promptPush();
    }

    await OneSignal.User.PushSubscription.optIn();
  });

  return initPromise;
};

export const getOneSignalPlayerId = async ({ retries = 10, delay = 500 } = {}) => {
  if (isMedianOneSignalAvailable()) {
    const oneSignalInfo = await getMedianOneSignalInfo();
    return getMedianPlayerId(oneSignalInfo);
  }

  await initOneSignal();

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const playerId = OneSignal.User?.PushSubscription?.id;
    if (playerId) return playerId;

    await OneSignal.User.PushSubscription.optIn();
    await wait(delay);
  }

  return null;
};
