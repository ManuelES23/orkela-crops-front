import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { ShieldAlert, Home, LogOut } from "lucide-react";

function Unauthorized() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <div className='min-h-screen bg-linear-to-br from-red-50 via-white to-orange-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-md w-full space-y-8'>
        <div className='text-center'>
          <div className='mx-auto h-24 w-24 bg-linear-to-br from-red-500 to-orange-500 rounded-full flex items-center justify-center shadow-xl'>
            <ShieldAlert className='w-12 h-12 text-white' />
          </div>
          <h2 className='mt-6 text-3xl font-extrabold text-gray-900 dark:text-white'>
            Acceso Denegado
          </h2>
          <p className='mt-2 text-sm text-gray-600 dark:text-gray-400'>
            No tienes permisos para acceder a esta sección
          </p>
          {user && (
            <div className='mt-4 p-4 bg-orange-50 rounded-lg border border-orange-200'>
              <p className='text-sm text-gray-700 dark:text-gray-300'>
                Usuario actual:{" "}
                <span className='font-semibold'>{user.name}</span>
              </p>
              <p className='text-xs text-gray-500 dark:text-gray-400 mt-1'>
                Rol:{" "}
                <span className='font-medium'>
                  {user.role === "admin" ? "Administrador" : "Usuario"}
                </span>
              </p>
            </div>
          )}
        </div>

        <div className='space-y-3'>
          <Link
            to='/inicio'
            className='w-full flex items-center justify-center gap-2 py-3 px-4 border border-transparent rounded-lg shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 transition-colors'
          >
            <Home className='w-4 h-4' />
            Volver al Inicio
          </Link>

          <button
            onClick={handleLogout}
            className='w-full flex items-center justify-center gap-2 py-3 px-4 border border-gray-300 dark:border-gray-600 rounded-lg shadow-sm text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors'
          >
            <LogOut className='w-4 h-4' />
            Cerrar Sesión
          </button>

          <p className='text-xs text-gray-500 dark:text-gray-400 text-center pt-4'>
            Si necesitas acceso administrativo, contacta al administrador del
            sistema
          </p>
        </div>
      </div>
    </div>
  );
}

export default Unauthorized;
