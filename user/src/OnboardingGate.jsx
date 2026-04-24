import { useEffect, useState } from "react";
import SplashScreen from "./screens/SplashScreen";
import IntroScreen from "./screens/IntroScreen";

const SPLASH_STORAGE_KEY = "hasSeenSplash_v2";

const OnboardingGate = ({ children }) => {
  const [stage, setStage] = useState("loading");

  useEffect(() => {
    const hasSeenSplash = localStorage.getItem(SPLASH_STORAGE_KEY) === "true";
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
        <SplashScreen onContinue={() => setStage("intro")} />
      </div>
    );
  }

  if (stage === "intro") {
    return (
      <div className="onboarding-stage">
        <IntroScreen
          onGetStarted={() => {
            localStorage.setItem(SPLASH_STORAGE_KEY, "true");
            setStage("app");
          }}
        />
      </div>
    );
  }

  return children;
};

export default OnboardingGate;
