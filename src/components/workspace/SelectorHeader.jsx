import React from "react";
import { LogOut } from "lucide-react";

/**
 * Header para selectores (Enterprise y Application)
 */
const SelectorHeader = ({
  title,
  subtitle,
  user,
  onLogout,
  showLogout = true,
}) => {
  return (
    <div className='bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 shadow-sm sticky top-0 z-10'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
        <div className='flex items-center justify-between'>
          {/* Logo y título */}
          <div className='flex items-center gap-3'>
            <div className='relative'>
              <div className='w-10 h-10 sm:w-11 sm:h-11 bg-blue-600 rounded-xl flex items-center justify-center shadow-lg overflow-visible'>
                <img
                  src='/img/logos/icono-logo.blanco.png'
                  alt='Sentinel'
                  className='w-8 h-8 object-contain'
                  style={{ transform: "scale(2.6)" }}
                />
              </div>
              <div className='absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white shadow-sm' />
            </div>
            <div>
              <h1 className='text-lg sm:text-xl font-bold text-gray-900 dark:text-white tracking-tight'>
                SENTINEL
              </h1>
              <p className='text-xs text-blue-600 font-medium'>
                Sistema de Gestión
              </p>
            </div>
          </div>

          {/* Usuario y logout */}
          {showLogout && user && (
            <div className='flex items-center gap-3'>
              <div className='hidden sm:flex items-center gap-3 px-4 py-2 bg-blue-50 dark:bg-gray-700 rounded-xl border border-blue-100 dark:border-gray-600'>
                <div className='w-9 h-9 bg-blue-600 rounded-lg flex items-center justify-center text-white text-sm font-bold shadow-md'>
                  {user?.name?.charAt(0)?.toUpperCase()}
                </div>
                <div className='hidden md:block'>
                  <p className='text-sm font-semibold text-gray-900 dark:text-white'>
                    {user.name}
                  </p>
                  <p className='text-xs text-blue-600'>{user.email}</p>
                </div>
              </div>

              <button
                onClick={onLogout}
                className='p-2 text-gray-600 dark:text-gray-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-lg transition-all shadow-sm border border-gray-200 dark:border-gray-600 hover:border-red-200 dark:border-gray-700'
                title='Cerrar sesión'
              >
                <LogOut className='w-5 h-5' />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SelectorHeader;
