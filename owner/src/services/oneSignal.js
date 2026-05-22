import OneSignal from "react-onesignal";

const ONE_SIGNAL_APP_ID = "fc6de5cf-2de8-44b9-907f-ec9a430d4f15";
const SAFARI_WEB_ID = "web.onesignal.auto.0be2159b-fe04-48af-91ed-a963117d84ac";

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

export const initOneSignal = async () => {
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
