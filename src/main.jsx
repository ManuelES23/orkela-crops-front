import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { RouterProvider } from "react-router-dom";
import router from "./router.jsx";
import { AuthProvider } from "./contexts/AuthContext.jsx";
import { WorkspaceProvider } from "./contexts/WorkspaceContext.jsx";
import { AlertProvider } from "./contexts/AlertContext.jsx";
import { ConfirmProvider } from "./contexts/ConfirmContext.jsx";
import { WebSocketIndicator, GlobalErrorBoundary } from "./components/sistema";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <GlobalErrorBoundary>
      <AuthProvider>
        <WorkspaceProvider>
          <AlertProvider>
            <ConfirmProvider>
              <RouterProvider router={router} />
              <WebSocketIndicator />
            </ConfirmProvider>
          </AlertProvider>
        </WorkspaceProvider>
      </AuthProvider>
    </GlobalErrorBoundary>
  </StrictMode>,
);
