import React, { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../views/layout/Sidebar";
import Topbar from "../views/layout/Topbar";

/**
 * Layout de Administrador
 * Incluye sidebar completo con todas las opciones administrativas
 * y topbar con búsqueda, notificaciones y perfil de usuario
 */
const LayoutAdmin = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  return (
    <div className='flex h-screen bg-gray-50 dark:bg-gray-900'>
      {/* Sidebar */}
      <Sidebar
        isCollapsed={isSidebarCollapsed}
        setIsCollapsed={setIsSidebarCollapsed}
      />

      {/* Contenido principal */}
      <div className='flex-1 flex flex-col overflow-hidden'>
        {/* Topbar */}
        <Topbar />

        {/* Área de contenido */}
        <main className='flex-1 overflow-y-auto'>
          <div className='container mx-auto px-6 py-8'>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default LayoutAdmin;
