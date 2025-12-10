import React from "react";
import { Shield, LogOut } from "lucide-react";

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
    <div className='bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10'>
      <div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4'>
        <div className='flex items-center justify-between'>
          {/* Logo y título */}
          <div className='flex items-center gap-2 sm:gap-3'>
            <div className='relative'>
              <div className='w-9 h-9 sm:w-10 sm:h-10 bg-linear-to-br from-blue-600 to-blue-700 rounded-lg flex items-center justify-center shadow-lg'>
                <Shield className='w-4 h-4 sm:w-5 sm:h-5 text-white' />
              </div>
              <div className='absolute -top-0.5 -right-0.5 w-2.5 h-2.5 sm:w-3 sm:h-3 bg-green-500 rounded-full border-2 border-white' />
            </div>
            <div>
              <h1 className='text-base sm:text-lg font-bold text-gray-900'>
                SENTINEL 3.0
              </h1>
            </div>
          </div>

          {/* Usuario y logout */}
          {showLogout && user && (
            <div className='flex items-center gap-2 sm:gap-3'>
              <div className='hidden sm:flex items-center gap-2 sm:gap-3 px-2 sm:px-3 py-1.5 bg-gray-50 rounded-lg'>
                <div className='w-7 h-7 sm:w-8 sm:h-8 bg-linear-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center text-white text-xs sm:text-sm font-semibold shadow-md'>
                  {user?.name?.charAt(0)?.toUpperCase()}
                </div>
                <div className='hidden md:block'>
                  <p className='text-sm font-medium text-gray-900'>
                    {user.name}
                  </p>
                  <p className='text-xs text-gray-500'>{user.email}</p>
                </div>
              </div>

              <button
                onClick={onLogout}
                className='p-1.5 sm:p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all'
                title='Cerrar sesión'
              >
                <LogOut className='w-4 h-4 sm:w-5 sm:h-5' />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SelectorHeader;
