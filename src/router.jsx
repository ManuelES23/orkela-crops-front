import { createBrowserRouter } from "react-router-dom";
import {
  ProtectedRoute,
  EnterpriseProtectedRoute,
  AdminProtectedRoute,
} from "./components/ProtectedRoute";
import { ErrorBoundary, NotFound } from "./components/ErrorBoundary";

// Auth & Workspace Views
import Home from "./views/Home.jsx";
import Login from "./views/auth/Login";
import EnterpriseSelector from "./views/workspace/EnterpriseSelector";
import ApplicationSelector from "./views/workspace/ApplicationSelector";
import Dashboard from "./views/workspace/Dashboard";
import Unauthorized from "./views/Unauthorized";

// Layouts
import LayoutAdmin from "./layouts/LayoutAdmin";
import LayoutUser from "./layouts/LayoutUser";

// Admin Views
import AdminDashboard from "./views/admin/Dashboard";
import AdminUsers from "./views/admin/Users";
import AdminEnterprises from "./views/admin/Enterprises";
import AdminApplications from "./views/admin/Applications";
import AdminModules from "./views/admin/Modules";
import AdminSubmodules from "./views/admin/Submodules";
import AdminPermissions from "./views/admin/Permissions";
import AdminSettings from "./views/admin/Settings";

const router = createBrowserRouter([
  {
    path: "/",
    element: <Home />,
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
  {
    path: "/dashboard",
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
        path: "settings",
        element: <AdminSettings />,
      },
    ],
  },
  {
    path: "/splendidfarms",
    element: (
      <EnterpriseProtectedRoute enterpriseId='splendidfarms'>
        <div className='p-8 text-center'>
          <h1 className='text-2xl font-bold'>Splendid Farms</h1>
          <p>Selecciona una aplicación desde el dashboard</p>
        </div>
      </EnterpriseProtectedRoute>
    ),
    errorElement: <ErrorBoundary />,
  },
  {
    path: "/splendidbyporvenir",
    element: (
      <EnterpriseProtectedRoute enterpriseId='splendidbyporvenir'>
        <div className='p-8 text-center'>
          <h1 className='text-2xl font-bold'>Splendid by Porvenir</h1>
          <p>Selecciona una aplicación desde el dashboard</p>
        </div>
      </EnterpriseProtectedRoute>
    ),
    errorElement: <ErrorBoundary />,
  },
  {
    path: "*",
    element: <NotFound />,
  },
]);

export default router;
