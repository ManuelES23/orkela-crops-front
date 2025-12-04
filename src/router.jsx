import { createBrowserRouter } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import {
  ProtectedRoute,
  EnterpriseProtectedRoute,
} from "./components/ProtectedRoute";
import { ErrorBoundary, NotFound } from "./components/ErrorBoundary";

// Views
import Home from "./views/Home.jsx";
import Login from "./views/auth/Login";
import SelectEnterprise from "./views/auth/SelectEnterprise";
import SelectApplication from "./views/auth/SelectApplication";
import Dashboard from "./views/Dashboard";
import Unauthorized from "./views/Unauthorized";

// Wrapper para agregar AuthProvider a todas las rutas
function AppWrapper({ children }) {
  return <AuthProvider>{children}</AuthProvider>;
}

const router = createBrowserRouter([
  {
    path: "/",
    element: (
      <AppWrapper>
        <Home />
      </AppWrapper>
    ),
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/login",
    element: (
      <AppWrapper>
        <Login />
      </AppWrapper>
    ),
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/select-enterprise",
    element: (
      <AppWrapper>
        <ProtectedRoute>
          <SelectEnterprise />
        </ProtectedRoute>
      </AppWrapper>
    ),
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/select-application",
    element: (
      <AppWrapper>
        <ProtectedRoute>
          <SelectApplication />
        </ProtectedRoute>
      </AppWrapper>
    ),
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/unauthorized",
    element: (
      <AppWrapper>
        <Unauthorized />
      </AppWrapper>
    ),
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/dashboard",
    element: (
      <AppWrapper>
        <ProtectedRoute>
          <Dashboard />
        </ProtectedRoute>
      </AppWrapper>
    ),
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/splendidfarms",
    element: (
      <AppWrapper>
        <EnterpriseProtectedRoute enterpriseId='splendidfarms'>
          <div className='p-8 text-center'>
            <h1 className='text-2xl font-bold'>Splendid Farms</h1>
            <p>Selecciona una aplicación desde el dashboard</p>
          </div>
        </EnterpriseProtectedRoute>
      </AppWrapper>
    ),
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/splendidbyporvenir",
    element: (
      <AppWrapper>
        <EnterpriseProtectedRoute enterpriseId='splendidbyporvenir'>
          <div className='p-8 text-center'>
            <h1 className='text-2xl font-bold'>Splendid by Porvenir</h1>
            <p>Selecciona una aplicación desde el dashboard</p>
          </div>
        </EnterpriseProtectedRoute>
      </AppWrapper>
    ),
    errorElement: <ErrorBoundary />,
  },
  {
    path: "*",
    element: (
      <AppWrapper>
        <NotFound />
      </AppWrapper>
    ),
  },
]);

export default router;
