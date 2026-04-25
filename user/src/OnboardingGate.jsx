import { useEffect, useState } from "react";
import SplashScreen from "./screens/SplashScreen";
import IntroScreen from "./screens/IntroScreen";
import { safeStorage } from "./utils/safeStorage";

const VISITED_STORAGE_KEY = "visited";

const OnboardingGate = ({ children }) => {
  const [stage, setStage] = useState("loading");

  useEffect(() => {
    const isFirstTime = safeStorage.getItem(VISITED_STORAGE_KEY) !== "true";
    setStage(isFirstTime ? "splash" : "app");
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
            safeStorage.setItem(VISITED_STORAGE_KEY, "true");
            setStage("app");
          }}
        />
      </div>
    );
  }

  return children;
};

export default OnboardingGate;
