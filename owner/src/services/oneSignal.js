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
let latestMedianOneSignalInfo = null;

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const hasWindow = () => typeof window !== "undefined";

if (hasWindow()) {
  window.median_onesignal_info = (oneSignalInfo) => {
    latestMedianOneSignalInfo = oneSignalInfo;
  };
}

export const isMedianApp = () => {
  if (!hasWindow()) return false;
  return Boolean(window.median || latestMedianOneSignalInfo);
};

const getMedianOneSignalInfo = async () => {
  if (!hasWindow()) return null;

  const median = window.median;

  if (typeof median?.onesignal?.onesignalInfo === "function") {
    const info = await median.onesignal.onesignalInfo();
    latestMedianOneSignalInfo = info;
    return info;
  }

  if (typeof median?.onesignal?.info === "function") {
    const info = await median.onesignal.info();
    if (info) {
      latestMedianOneSignalInfo = info;
      return info;
    }

    median.onesignal.info({ callback: "median_onesignal_info" });
  }

  if (typeof median?.run?.onesignalInfo === "function") {
    median.run.onesignalInfo();
  }

  return latestMedianOneSignalInfo;
};

const getMedianPlayerId = (oneSignalInfo) => {
  return (
    oneSignalInfo?.subscription?.id ||
    oneSignalInfo?.pushSubscription?.id ||
    oneSignalInfo?.oneSignalId ||
    oneSignalInfo?.oneSignalUserId ||
    oneSignalInfo?.userId ||
    oneSignalInfo?.playerId ||
    null
  );
};

const isMedianOptedOut = (oneSignalInfo) => {
  return (
    oneSignalInfo?.subscription?.optedIn === false ||
    oneSignalInfo?.pushSubscription?.optedIn === false ||
    oneSignalInfo?.oneSignalSubscribed === false
  );
};

export const isMedianOneSignalAvailable = () => {
  if (!hasWindow()) return false;
  return Boolean(window.median?.onesignal || latestMedianOneSignalInfo);
};

export const getOneSignalStatus = async ({ retries = 10, delay = 500 } = {}) => {
  if (isMedianApp()) {
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      const oneSignalInfo = await getMedianOneSignalInfo();
      const playerId = getMedianPlayerId(oneSignalInfo);

      if (playerId) {
        return { playerId, mode: "median", optedOut: isMedianOptedOut(oneSignalInfo) };
      }

      await wait(delay);
    }

    return {
      playerId: null,
      mode: "median",
      optedOut: isMedianOptedOut(latestMedianOneSignalInfo),
      hasBridge: Boolean(hasWindow() && window.median?.onesignal),
    };
  }

  await initOneSignal();

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const playerId = OneSignal.User?.PushSubscription?.id;
    if (playerId) return { playerId, mode: "web", optedOut: false };

    await OneSignal.User.PushSubscription.optIn();
    await wait(delay);
  }

  return { playerId: null, mode: "web", optedOut: !OneSignal.Notifications.permission };
};

export const isOneSignalAllowedHost = () => {
  if (typeof window === "undefined") return false;
  return ONE_SIGNAL_HOSTS.includes(window.location.hostname);
};

export const initOneSignal = async () => {
  if (!isOneSignalAllowedHost()) {
    console.warn("Skipping OneSignal init on host:", window.location.hostname);
    return null;
  }

  if (isMedianApp() || isMedianOneSignalAvailable()) return null;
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
  const status = await getOneSignalStatus({ retries, delay });
  return status.playerId;
};
