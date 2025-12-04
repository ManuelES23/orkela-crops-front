import React from "react";
import { Link } from "react-router-dom";

function Unauthorized() {
  return (
    <div className='min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-md w-full space-y-8 text-center'>
        <div>
          <div className='mx-auto h-20 w-20 bg-red-100 rounded-full flex items-center justify-center'>
            <span className='text-3xl'>🚫</span>
          </div>
          <h2 className='mt-6 text-3xl font-extrabold text-gray-900'>
            Acceso denegado
          </h2>
          <p className='mt-2 text-sm text-gray-600'>
            No tienes permisos para acceder a esta sección
          </p>
        </div>

        <div className='space-y-4'>
          <Link
            to='/dashboard'
            className='w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
          >
            Volver al Dashboard
          </Link>

          <p className='text-xs text-gray-500'>
            Si crees que esto es un error, contacta al administrador del sistema
          </p>
        </div>
      </div>
    </div>
  );
}

export default Unauthorized;
