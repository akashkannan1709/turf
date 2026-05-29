import React from 'react'
import ReactDOM from 'react-dom/client'
 import './index.css'
import { Provider } from 'react-redux'
import {store, persistor} from "./redux/store";
import { PersistGate } from 'redux-persist/integration/react'
import { RouterProvider } from 'react-router-dom'
import router from "./router"
import { Toaster } from 'react-hot-toast'
import OnboardingGate from "./OnboardingGate"
import { useAuthValidation } from './hooks/useAuthValidation'
import { registerServiceWorker } from './utils/registerServiceWorker'
import { ThemeProvider } from './context/ThemeContext'

registerServiceWorker();

const AppWithAuthValidation = () => {
  useAuthValidation();
  return <RouterProvider router={router} />;
};

ReactDOM.createRoot(document.getElementById("root")).render(
  <>
    <Provider store={store}>
      <ThemeProvider>
        <OnboardingGate>
          <PersistGate loading={null} persistor={persistor}>
            <AppWithAuthValidation />
            <Toaster position="bottom-center" duration={500} />
          </PersistGate>
        </OnboardingGate>
      </ThemeProvider>
    </Provider>
  </>
);
