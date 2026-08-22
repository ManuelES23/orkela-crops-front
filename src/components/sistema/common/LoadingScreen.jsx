import React from "react";
import { Loader2 } from "lucide-react";

/**
 * Pantalla de carga reutilizable
 */
const LoadingScreen = ({ message = "Cargando...", className = "" }) => {
  return (
    <div
      className={`min-h-screen flex items-center justify-center bg-linear-to-br from-brand-50 via-brand-100 to-brand-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 ${className}`}
    >
      <div className='text-center'>
        <Loader2 className='w-12 h-12 text-brand-600 animate-spin mx-auto mb-4' />
        <p className='text-gray-600 dark:text-gray-400'>{message}</p>
      </div>
    </div>
  );
};

export default LoadingScreen;
