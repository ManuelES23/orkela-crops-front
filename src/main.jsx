import { StrictMode } from "react";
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
import "./index.css";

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
