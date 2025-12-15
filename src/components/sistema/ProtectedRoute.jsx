import React from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../../contexts/AuthContext";

// Componente para rutas que requieren autenticación
export function ProtectedRoute({ children }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to='/login' state={{ from: location }} replace />;
  }

  return children;
}

// Componente para rutas que requieren acceso a empresa específica
export function EnterpriseProtectedRoute({ enterpriseId, children }) {
  const { hasEnterpriseAccess, isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to='/login' state={{ from: location }} replace />;
  }

  if (!hasEnterpriseAccess(enterpriseId)) {
    return <Navigate to='/unauthorized' replace />;
  }

  return children;
}

// Componente para rutas que requieren rol de administrador
export function AdminProtectedRoute({ children }) {
  const { isAuthenticated, user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to='/login' state={{ from: location }} replace />;
  }

  // Verificar si el usuario tiene rol de admin
  if (user?.role !== "admin") {
    return <Navigate to='/unauthorized' replace />;
  }

  return children;
}

// Componente para rutas que requieren acceso a aplicación específica
export function ApplicationProtectedRoute({
  enterpriseId,
  applicationId,
  children,
}) {
  const {
    hasEnterpriseAccess,
    hasApplicationAccess,
    isAuthenticated,
    loading,
  } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className='min-h-screen flex items-center justify-center'>
        <div className='animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600'></div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to='/login' state={{ from: location }} replace />;
  }

  if (!hasEnterpriseAccess(enterpriseId)) {
    return <Navigate to='/unauthorized' replace />;
  }

  if (!hasApplicationAccess(enterpriseId, applicationId)) {
    return <Navigate to='/unauthorized' replace />;
  }

  return children;
}
