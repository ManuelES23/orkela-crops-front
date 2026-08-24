import { createBrowserRouter, Navigate } from "react-router-dom";
import {
  ProtectedRoute,
  EnterpriseProtectedRoute,
  AdminProtectedRoute,
  ErrorBoundary,
  NotFound,
} from "./components/sistema";

// Auth & Workspace Views
import Login from "./views/auth/Login";
import EnterpriseSelector from "./views/workspace/EnterpriseSelector";
import ApplicationSelector from "./views/workspace/ApplicationSelector";
import Dashboard from "./views/workspace/Dashboard";
import Unauthorized from "./views/Unauthorized";

// Sistema Views
import { ProfileView } from "./views/sistema";

// Layouts
import LayoutAdmin from "./layouts/LayoutAdmin";

// Admin Views
import AdminDashboard from "./views/admin/Dashboard";
import AdminUsers from "./views/admin/Users";
import AdminEnterprises from "./views/admin/Enterprises";
import AdminApplications from "./views/admin/Applications";
import AdminModules from "./views/admin/Modules";
import AdminSubmodules from "./views/admin/Submodules";
import AdminPermissions from "./views/admin/Permissions";
import AdminSettings from "./views/admin/Settings";
import AdminApprovalConfig from "./views/admin/ApprovalConfig";
import AdminEntityAccess from "./views/admin/EntityAccess";
import { LogsView } from "./views/admin/logs";
import SubmodulePermissionTypes from "./views/admin/SubmodulePermissionTypes";

// Checador (Público - sin autenticación)
import { ChecadorView } from "./views/grupoesplendido/rh";

const router = createBrowserRouter([
  {
    // Home.jsx (splash "SENTINEL 3.0" pre-login) se eliminó por inservible —
    // "/" manda directo al login; Login ya redirige solo si ya hay sesión.
    path: "/",
    element: <Navigate to='/login' replace />,
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/login",
    element: <Login />,
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/select-enterprise",
    element: (
      <ProtectedRoute>
        <EnterpriseSelector />
      </ProtectedRoute>
    ),
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/select-application",
    element: (
      <ProtectedRoute>
        <ApplicationSelector />
      </ProtectedRoute>
    ),
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/unauthorized",
    element: <Unauthorized />,
    errorElement: <ErrorBoundary />,
  },
  // Ruta pública del Checador - Terminal de asistencia (sin autenticación)
  {
    path: "/checador",
    element: <ChecadorView />,
    errorElement: <ErrorBoundary />,
  },
  // Ruta de Perfil del usuario
  {
    path: "/profile",
    element: (
      <ProtectedRoute>
        <ProfileView />
      </ProtectedRoute>
    ),
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/inicio",
    element: (
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    ),
    errorElement: <ErrorBoundary />,
  },
  // Rutas dinámicas jerárquicas: /:enterprise/:application/:module?/:submodule?
  {
    path: "/:enterpriseSlug/:applicationSlug",
    element: (
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    ),
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/:enterpriseSlug/:applicationSlug/:moduleSlug",
    element: (
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    ),
    errorElement: <ErrorBoundary />,
  },
  // Ruta específica para detalle de temporada (usa Dashboard para mantener el contexto)
  {
    path: "/:enterpriseSlug/:applicationSlug/:moduleSlug/temporadas/:temporadaId",
    element: (
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    ),
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/:enterpriseSlug/:applicationSlug/:moduleSlug/:submoduleSlug",
    element: (
      <ProtectedRoute>
        <Dashboard />
      </ProtectedRoute>
    ),
    errorElement: <ErrorBoundary />,
  },
  // Admin Routes
  {
    path: "/admin",
    element: (
      <AdminProtectedRoute>
        <LayoutAdmin />
      </AdminProtectedRoute>
    ),
    errorElement: <ErrorBoundary />,
    children: [
      {
        path: "dashboard",
        element: <AdminDashboard />,
      },
      {
        path: "users",
        element: <AdminUsers />,
      },
      {
        path: "enterprises",
        element: <AdminEnterprises />,
      },
      {
        path: "applications",
        element: <AdminApplications />,
      },
      {
        path: "modules",
        element: <AdminModules />,
      },
      {
        path: "submodules",
        element: <AdminSubmodules />,
      },
      {
        path: "permissions",
        element: <AdminPermissions />,
      },
      {
        path: "permission-types",
        element: <SubmodulePermissionTypes />,
      },
      {
        path: "logs",
        element: <LogsView />,
      },
      {
        path: "settings",
        element: <AdminSettings />,
      },
      {
        path: "approval-config",
        element: <AdminApprovalConfig />,
      },
      {
        path: "entity-access",
        element: <AdminEntityAccess />,
      },
    ],
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default router;
