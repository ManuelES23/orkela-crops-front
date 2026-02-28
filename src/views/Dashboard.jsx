import React from "react";
import { useAuth } from "../contexts/AuthContext";
import {
  getAllEnterprises,
  getEnterpriseApplications,
} from "../config/enterprises";
import { Link } from "react-router-dom";

function Dashboard() {
  const { user, hasEnterpriseAccess, hasApplicationAccess, logout } = useAuth();

  const handleLogout = () => {
    logout();
  };

  return (
    <div className='min-h-screen bg-gray-50 dark:bg-gray-900'>
      {/* Header */}
      <header className='bg-white dark:bg-gray-800 shadow-sm border-b dark:border-gray-700'>
        <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
          <div className='flex justify-between items-center py-4'>
            <div className='flex items-center space-x-4'>
              <div className='h-10 w-10 bg-blue-600 rounded-full flex items-center justify-center'>
                <span className='text-white font-bold'>S3.0</span>
              </div>
              <h1 className='text-xl font-semibold text-gray-900 dark:text-white'>
                SENTINEL 3.0
              </h1>
            </div>
            <div className='flex items-center space-x-4'>
              <span className='text-sm text-gray-600 dark:text-gray-400'>
                Bienvenido, {user?.name}
              </span>
              <button
                onClick={handleLogout}
                className='bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded text-sm'
              >
                Cerrar sesión
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className='max-w-7xl mx-auto py-6 sm:px-6 lg:px-8'>
        <div className='px-4 py-6 sm:px-0'>
          <h2 className='text-2xl font-bold text-gray-900 dark:text-white mb-6'>
            Panel de Control
          </h2>

          {/* Empresas disponibles */}
          <div className='space-y-8'>
            {getAllEnterprises().map((enterprise) => {
              if (!hasEnterpriseAccess(enterprise.id)) return null;

              return (
                <div
                  key={enterprise.id}
                  className='bg-white dark:bg-gray-800 rounded-lg shadow'
                >
                  <div
                    className='px-6 py-4 border-l-4 rounded-t-lg'
                    style={{ borderLeftColor: enterprise.color }}
                  >
                    <h3 className='text-lg font-medium text-gray-900 dark:text-white'>
                      {enterprise.name}
                    </h3>
                    <p className='text-sm text-gray-600 dark:text-gray-400'>
                      {enterprise.description}
                    </p>
                  </div>

                  {/* Aplicaciones de la empresa */}
                  <div className='px-6 py-4'>
                    <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4'>
                      {getEnterpriseApplications(enterprise.id).map(
                        (application) => {
                          if (
                            !hasApplicationAccess(enterprise.id, application.id)
                          )
                            return null;

                          return (
                            <Link
                              key={application.id}
                              to={application.path}
                              className='block p-4 border border-gray-200 dark:border-gray-700 rounded-lg hover:border-blue-300 hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors'
                            >
                              <div className='flex items-center space-x-3'>
                                <span className='text-2xl'>
                                  {application.icon}
                                </span>
                                <div>
                                  <h4 className='font-medium text-gray-900 dark:text-white'>
                                    {application.name}
                                  </h4>
                                  <p className='text-sm text-gray-600 dark:text-gray-400'>
                                    {application.description}
                                  </p>
                                </div>
                              </div>
                            </Link>
                          );
                        },
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Mensaje si no hay acceso */}
          {getAllEnterprises().every(
            (enterprise) => !hasEnterpriseAccess(enterprise.id),
          ) && (
            <div className='bg-yellow-50 border border-yellow-200 rounded-lg p-6'>
              <div className='text-center'>
                <h3 className='text-lg font-medium text-yellow-800'>
                  Sin acceso a empresas
                </h3>
                <p className='mt-2 text-sm text-yellow-700'>
                  No tienes permisos para acceder a ninguna empresa. Contacta al
                  administrador.
                </p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
