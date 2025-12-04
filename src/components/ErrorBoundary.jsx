import React from "react";
import { Link, useRouteError } from "react-router-dom";

export function ErrorBoundary() {
  const error = useRouteError();

  return (
    <div className='min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-md w-full space-y-8 text-center'>
        <div>
          <div className='mx-auto h-20 w-20 bg-red-100 rounded-full flex items-center justify-center'>
            <span className='text-3xl'>❌</span>
          </div>
          <h2 className='mt-6 text-3xl font-extrabold text-gray-900'>
            Oops! Algo salió mal
          </h2>
          <p className='mt-2 text-sm text-gray-600'>
            {error?.status === 404
              ? "La página que buscas no existe"
              : "Ocurrió un error inesperado"}
          </p>

          {error?.statusText && (
            <p className='mt-2 text-xs text-red-600'>
              Error: {error.statusText}
            </p>
          )}
        </div>

        <div className='space-y-4'>
          <Link
            to='/dashboard'
            className='w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
          >
            Ir al Dashboard
          </Link>

          <Link
            to='/'
            className='w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
          >
            Ir al Inicio
          </Link>
        </div>
      </div>
    </div>
  );
}

export function NotFound() {
  return (
    <div className='min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8'>
      <div className='max-w-md w-full space-y-8 text-center'>
        <div>
          <div className='mx-auto h-20 w-20 bg-blue-100 rounded-full flex items-center justify-center'>
            <span className='text-3xl'>🔍</span>
          </div>
          <h2 className='mt-6 text-3xl font-extrabold text-gray-900'>
            404 - Página no encontrada
          </h2>
          <p className='mt-2 text-sm text-gray-600'>
            La página que buscas no existe o fue movida
          </p>
        </div>

        <div className='space-y-4'>
          <Link
            to='/dashboard'
            className='w-full flex justify-center py-2 px-4 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
          >
            Ir al Dashboard
          </Link>

          <Link
            to='/'
            className='w-full flex justify-center py-2 px-4 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500'
          >
            Ir al Inicio
          </Link>
        </div>
      </div>
    </div>
  );
}
