import OneSignal from "react-onesignal";

const ONE_SIGNAL_APP_ID = "fc6de5cf-2de8-44b9-907f-ec9a430d4f15";
const SAFARI_WEB_ID = "web.onesignal.auto.0be2159b-fe04-48af-91ed-a963117d84ac";
const ONE_SIGNAL_HOSTS = [
  "j4turf-owner.vercel.app",
  "localhost",
  "127.0.0.1",
  "::1",
];

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const hasWindow = () => typeof window !== "undefined";

let initPromise = null;
let latestMedianOneSignalInfo = hasWindow() ? window.__medianOneSignalInfo : null;

if (hasWindow()) {
  const previousMedianCallback = window.median_onesignal_info;

  window.median_onesignal_info = (oneSignalInfo) => {
    if (typeof previousMedianCallback === "function") {
      previousMedianCallback(oneSignalInfo);
    }

    window.__medianOneSignalInfo = oneSignalInfo;
    latestMedianOneSignalInfo = oneSignalInfo;
  };
}

const normalizeOneSignalInfo = (oneSignalInfo) => {
  if (!oneSignalInfo) return null;

  if (typeof oneSignalInfo === "string") {
    try {
      return JSON.parse(oneSignalInfo);
    } catch {
      return null;
    }
  }

  return oneSignalInfo.oneSignalInfo || oneSignalInfo.data || oneSignalInfo;
};

const saveLatestMedianInfo = (oneSignalInfo) => {
  const normalizedInfo = normalizeOneSignalInfo(oneSignalInfo);
  if (!normalizedInfo) return null;

  latestMedianOneSignalInfo = normalizedInfo;

  if (hasWindow()) {
    window.__medianOneSignalInfo = normalizedInfo;
  }

  return normalizedInfo;
};

export const isMedianApp = () => {
  if (!hasWindow()) return false;
  return Boolean(window.median || window.gonative || latestMedianOneSignalInfo || window.__medianOneSignalInfo);
};

const getMedianOneSignalInfo = async () => {
  if (!hasWindow()) return null;

  const median = window.median || window.gonative;

  if (typeof median?.onesignal?.onesignalInfo === "function") {
    const info = saveLatestMedianInfo(await median.onesignal.onesignalInfo());
    return info;
  }

  if (median?.onesignal?.onesignalInfo && typeof median.onesignal.onesignalInfo.then === "function") {
    const info = saveLatestMedianInfo(await median.onesignal.onesignalInfo);
    return info;
  }

  if (typeof median?.onesignal?.info === "function") {
    const info = saveLatestMedianInfo(await median.onesignal.info());
    if (info) {
      return info;
    }

    median.onesignal.info({ callback: "median_onesignal_info" });
  }

  if (typeof median?.run?.onesignalInfo === "function") {
    median.run.onesignalInfo();
  }

  return saveLatestMedianInfo(latestMedianOneSignalInfo || window.__medianOneSignalInfo);
};

const requestMedianPushRegistration = async () => {
  if (!hasWindow()) return;

  const median = window.median || window.gonative;

  try {
    if (typeof median?.onesignal?.userPrivacyConsent?.grant === "function") {
      await median.onesignal.userPrivacyConsent.grant();
    }

    if (typeof median?.onesignal?.register === "function") {
      await median.onesignal.register();
    }
  } catch (error) {
    console.error("Median OneSignal registration request failed:", error);
  }
};

const getMedianPushTarget = (oneSignalInfo) => {
  const subscription = oneSignalInfo?.subscription || oneSignalInfo?.pushSubscription || {};

  const subscriptionId =
    subscription?.id ||
    subscription?.subscriptionId ||
    oneSignalInfo?.subscriptionId ||
    oneSignalInfo?.pushSubscriptionId;

  if (subscriptionId) {
    return { playerId: subscriptionId, playerIdType: "subscription" };
  }

  const legacyPlayerId =
    subscription?.playerId ||
    oneSignalInfo?.oneSignalUserId ||
    oneSignalInfo?.playerId;

  if (legacyPlayerId) {
    return { playerId: legacyPlayerId, playerIdType: "player" };
  }

  return { playerId: null, playerIdType: "subscription" };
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
  const median = window.median || window.gonative;
  return Boolean(median?.onesignal || latestMedianOneSignalInfo || window.__medianOneSignalInfo);
};

export const getOneSignalStatus = async ({ retries = 10, delay = 500 } = {}) => {
  if (isMedianApp()) {
    await requestMedianPushRegistration();

    for (let attempt = 0; attempt <= retries; attempt += 1) {
      const oneSignalInfo = await getMedianOneSignalInfo();
      const { playerId, playerIdType } = getMedianPushTarget(oneSignalInfo);

      if (playerId) {
        return { playerId, playerIdType, mode: "median", optedOut: isMedianOptedOut(oneSignalInfo) };
      }

      await wait(delay);
    }

    return {
      playerId: null,
      mode: "median",
      optedOut: isMedianOptedOut(latestMedianOneSignalInfo),
      hasBridge: Boolean(hasWindow() && (window.median?.onesignal || window.gonative?.onesignal)),
    };
  }

  await initOneSignal();

  for (let attempt = 0; attempt <= retries; attempt += 1) {
    const playerId = OneSignal.User?.PushSubscription?.id;
    if (playerId) return { playerId, playerIdType: "subscription", mode: "web", optedOut: false };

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
