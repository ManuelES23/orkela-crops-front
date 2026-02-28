import React from "react";
import { Search, X } from "lucide-react";

/**
 * Barra de búsqueda reutilizable
 */
const SearchBar = ({
  value,
  onChange,
  onClear,
  placeholder = "Buscar...",
  className = "",
}) => {
  return (
    <div className={`relative ${className}`}>
      <Search className='absolute left-3 sm:left-4 top-1/2 -translate-y-1/2 w-4 h-4 sm:w-5 sm:h-5 text-gray-400' />
      <input
        type='text'
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className='w-full pl-10 sm:pl-12 pr-10 py-3 sm:py-4 rounded-xl border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 dark:text-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 transition-all outline-none text-sm sm:text-base'
      />
      {value && (
        <button
          onClick={onClear}
          className='absolute right-3 top-1/2 -translate-y-1/2 p-1 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-full transition-colors'
        >
          <X className='w-4 h-4 text-gray-400' />
        </button>
      )}
    </div>
  );
};

export default SearchBar;
