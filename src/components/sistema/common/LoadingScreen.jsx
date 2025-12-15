import React from "react";
import { Loader2 } from "lucide-react";

/**
 * Pantalla de carga reutilizable
 */
const LoadingScreen = ({ message = "Cargando...", className = "" }) => {
  return (
    <div
      className={`min-h-screen flex items-center justify-center bg-linear-to-br from-blue-50 via-indigo-50 to-purple-50 ${className}`}
    >
      <div className='text-center'>
        <Loader2 className='w-12 h-12 text-blue-600 animate-spin mx-auto mb-4' />
        <p className='text-gray-600'>{message}</p>
      </div>
    </div>
  );
};

export default LoadingScreen;
