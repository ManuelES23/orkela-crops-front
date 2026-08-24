import React from "react";
import { motion } from "framer-motion";
import { Sun, Moon } from "lucide-react";
import { useTheme } from "../../contexts/ThemeContext";

/**
 * ThemeToggle - Botón animado para alternar entre modo claro y oscuro
 */
const ThemeToggle = ({ className = "" }) => {
  const { isDark, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className={`relative min-w-11 min-h-11 flex items-center justify-center rounded-xl transition-colors ${
        isDark
          ? "hover:bg-gray-700 text-yellow-400"
          : "hover:bg-gray-100 text-gray-600 dark:text-gray-400"
      } ${className}`}
      title={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
      aria-label={isDark ? "Cambiar a modo claro" : "Cambiar a modo oscuro"}
    >
      <motion.div
        initial={false}
        animate={{ rotate: isDark ? 180 : 0, scale: [0.8, 1] }}
        transition={{ duration: 0.3, ease: "easeInOut" }}
      >
        {isDark ? (
          <Sun className='w-4 h-4 md:w-5 md:h-5' />
        ) : (
          <Moon className='w-4 h-4 md:w-5 md:h-5' />
        )}
      </motion.div>
    </button>
  );
};

export default ThemeToggle;
