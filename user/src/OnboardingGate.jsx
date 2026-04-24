import { useEffect, useState } from "react";
import SplashScreen from "./screens/SplashScreen";
import IntroScreen from "./screens/IntroScreen";
import { safeSessionStorage, safeStorage } from "./utils/safeStorage";

const SPLASH_STORAGE_KEY = "hasSeenSplash";
const LAUNCH_SPLASH_SESSION_KEY = "hasSeenLaunchSplash";
const ONBOARDING_VERSION = "v3";
const ALWAYS_SHOW_ONBOARDING_IN_DEV = import.meta.env.DEV;

const isWrappedAppLaunch = () => {
  if (typeof window === "undefined" || typeof navigator === "undefined") {
    return false;
  }

  const userAgent = navigator.userAgent || "";
  const isAndroidWebView = /Android/i.test(userAgent) && /; wv\)/i.test(userAgent);
  const isStandaloneDisplay =
    typeof window.matchMedia === "function" &&
    window.matchMedia("(display-mode: standalone)").matches;
  const openedFromAndroidApp = document.referrer.startsWith("android-app://");

  return isAndroidWebView || isStandaloneDisplay || openedFromAndroidApp;
};

const OnboardingGate = ({ children }) => {
  const [stage, setStage] = useState("loading");
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  useEffect(() => {
    if (ALWAYS_SHOW_ONBOARDING_IN_DEV) {
      setHasCompletedOnboarding(false);
      setStage("splash");
      return;
    }

    const hasSeenSplash = safeStorage.getItem(SPLASH_STORAGE_KEY) === ONBOARDING_VERSION;
    const shouldShowLaunchSplash = isWrappedAppLaunch() && safeSessionStorage.getItem(LAUNCH_SPLASH_SESSION_KEY) !== "true";

    setHasCompletedOnboarding(hasSeenSplash);

    if (shouldShowLaunchSplash) {
      safeSessionStorage.setItem(LAUNCH_SPLASH_SESSION_KEY, "true");
      setStage("splash");
      return;
    }

    setStage(hasSeenSplash ? "app" : "splash");
  }, []);

  useEffect(() => {
    if (stage === "app") {
      document.body.style.overflow = "";
      return undefined;
    }

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [stage]);

  if (stage === "loading") {
    return <div className="min-h-screen bg-[#09b458]" />;
  }

  if (stage === "splash") {
    return (
      <div className="onboarding-stage">
        <SplashScreen onContinue={() => setStage(hasCompletedOnboarding ? "app" : "intro")} />
      </div>
    );
  }

  if (stage === "intro") {
    return (
      <div className="onboarding-stage">
        <IntroScreen
          onGetStarted={() => {
            safeStorage.setItem(SPLASH_STORAGE_KEY, ONBOARDING_VERSION);
            setHasCompletedOnboarding(true);
            setStage("app");
          }}
        />
      </div>
    );
  }

  return children;
};

export default OnboardingGate;
