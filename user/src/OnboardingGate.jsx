import { useEffect, useState } from "react";
import LaunchSplashScreen from "./screens/LaunchSplashScreen";
import SplashScreen from "./screens/SplashScreen";
import IntroScreen from "./screens/IntroScreen";
import { safeStorage } from "./utils/safeStorage";

const ONBOARDING_COMPLETE_KEY = "j4turf:onboarding:v2:complete";
const LEGACY_VISITED_STORAGE_KEY = "visited";
const LAUNCH_SPLASH_DURATION = 3000;
const MOBILE_BREAKPOINT = 1024;

const OnboardingGate = ({ children }) => {
  const [isDesktop, setIsDesktop] = useState(() => {
    if (typeof window !== "undefined") {
      return window.innerWidth >= MOBILE_BREAKPOINT;
    }
    return true; // Default to desktop if window is undefined
  });
  
  const [stage, setStage] = useState("loading");

  useEffect(() => {
    const checkDesktop = () => setIsDesktop(window.innerWidth >= MOBILE_BREAKPOINT);
    window.addEventListener("resize", checkDesktop);
    return () => window.removeEventListener("resize", checkDesktop);
  }, []);

  useEffect(() => {
    if (isDesktop) return;

    const timer = setTimeout(() => {
      const isFirstTime = safeStorage.getItem(ONBOARDING_COMPLETE_KEY) !== "true";
      setStage(isFirstTime ? "splash" : "app");
    }, LAUNCH_SPLASH_DURATION);
    
    return () => clearTimeout(timer);
  }, [isDesktop]);

  useEffect(() => {
    if (isDesktop) {
      document.body.style.overflow = "";
      return;
    }
    
    document.body.style.overflow = stage === "app" ? "" : "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, [stage, isDesktop]);

  if (isDesktop) {
    return children;
  }

  if (stage === "loading") {
    return <LaunchSplashScreen />;
  }

  if (stage === "splash") {
    return (
      <div className="onboarding-stage lg:hidden">
        <SplashScreen onContinue={() => setStage("intro")} />
      </div>
    );
  }

  if (stage === "intro") {
    return (
      <div className="onboarding-stage lg:hidden">
        <IntroScreen
          onGetStarted={() => {
            safeStorage.setItem(ONBOARDING_COMPLETE_KEY, "true");
            safeStorage.removeItem(LEGACY_VISITED_STORAGE_KEY);
            setStage("app");
          }}
        />
      </div>
    );
  }

  return children;
};

export default OnboardingGate;