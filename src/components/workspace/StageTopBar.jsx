import React from "react";
import { ChevronLeft, LogOut } from "lucide-react";
import { brand } from "../../brand.config";

/**
 * Barra superior translúcida para las pantallas "Mirador" (selección de
 * empresa y de aplicación) — a diferencia del antiguo SelectorHeader, no
 * lleva fondo propio: vive sobre el degradado de color de la empresa/marca,
 * así que todo su texto es blanco/translúcido.
 */
const StageTopBar = ({ user, onLogout, onBack, backLabel }) => {
  return (
    <div className='flex items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-4 relative z-10'>
      <div className='flex items-center gap-3 min-w-0'>
        {/* Fondo sólido (no translúcido): el degradado de fondo cambia por
            empresa y puede ser verde — un chip de vidrio dejaría el propio
            verde del logo perdido contra el mismo tono. */}
        <div className='bg-white rounded-2xl px-4 py-2.5 sm:px-5 sm:py-3 shadow-lg shrink-0'>
          <img
            src={brand.logoHorizontalDarkUrl}
            alt={brand.name}
            className='hidden sm:block h-12 lg:h-14 w-auto object-contain'
          />
          <img
            src={brand.logoUrl}
            alt={brand.name}
            className='sm:hidden w-12 h-12 object-contain'
          />
        </div>

        {onBack && (
          <button
            onClick={onBack}
            className='ml-1 flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white text-sm font-medium transition-colors min-h-[36px]'
          >
            <ChevronLeft className='w-4 h-4' />
            <span className='truncate max-w-[140px] sm:max-w-none'>{backLabel}</span>
          </button>
        )}
      </div>

      {user && (
        <div className='flex items-center gap-2 sm:gap-3 shrink-0'>
          <div className='hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 border border-white/20'>
            <div className='w-7 h-7 rounded-full bg-white/25 flex items-center justify-center text-white text-xs font-bold'>
              {user?.name?.charAt(0)?.toUpperCase()}
            </div>
            <span className='text-white text-sm font-medium max-w-[140px] truncate'>
              {user.name}
            </span>
          </div>
          <button
            onClick={onLogout}
            className='p-2.5 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-colors'
            title='Cerrar sesión'
            aria-label='Cerrar sesión'
          >
            <LogOut className='w-4.5 h-4.5' />
          </button>
        </div>
      )}
    </div>
  );
};

export default StageTopBar;
