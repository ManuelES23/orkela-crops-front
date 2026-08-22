import { StrictMode, useEffect } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import router from "./router.jsx";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import { WorkspaceProvider } from "./contexts/WorkspaceContext.jsx";
import { AlertProvider } from "./contexts/AlertContext.jsx";
import { ConfirmProvider } from "./contexts/ConfirmContext.jsx";
import { ThemeProvider } from "./contexts/ThemeContext.jsx";
import { TemporadaOAProvider } from "./contexts/TemporadaOAContext.jsx";
import { EmpaqueOAProvider } from "./contexts/EmpaqueOAContext.jsx";
import { WebSocketIndicator, GlobalErrorBoundary } from "./components/sistema";
import { brand } from "./brand.config.js";
import "./index.css";

// Pisa el fallback de --color-brand (definido en index.css) con el color
// real del fork, tomado de VITE_BRAND_PRIMARY_COLOR. Todos los tonos
// --color-brand-50..900 se derivan de esta variable vía color-mix(), así
// que un fork nuevo solo necesita cambiar el .env — nunca este archivo ni
// el CSS.
document.documentElement.style.setProperty("--color-brand", brand.primaryColor);

function NumberInputWheelGuard() {
  useEffect(() => {
    const options = { passive: false };

    const handleWheel = (event) => {
      const target = event.target;

      if (!(target instanceof HTMLInputElement)) {
        return;
      }

      if (target.type !== "number") {
        return;
      }

      if (document.activeElement !== target) {
        return;
      }

      event.preventDefault();
    };

    document.addEventListener("wheel", handleWheel, options);

    return () => {
      document.removeEventListener("wheel", handleWheel, options);
    };
  }, []);

  return null;
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <GlobalErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <WorkspaceProvider>
            <TemporadaOAProvider>
              <EmpaqueOAProvider>
                <AlertProvider>
                  <ConfirmProvider>
                    <NumberInputWheelGuard />
                    <RouterProvider router={router} />
                    <WebSocketIndicator />
                  </ConfirmProvider>
                </AlertProvider>
              </EmpaqueOAProvider>
            </TemporadaOAProvider>
          </WorkspaceProvider>
        </AuthProvider>
      </ThemeProvider>
    </GlobalErrorBoundary>
  </StrictMode>,
);
