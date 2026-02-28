import React from "react";
import { Loader2 } from "lucide-react";

/**
 * Botón reutilizable con variantes
 */
const Button = ({
  children,
  variant = "primary",
  size = "md",
  loading = false,
  disabled = false,
  icon: Icon,
  iconPosition = "left",
  className = "",
  ...props
}) => {
  const variants = {
    primary:
      "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-500/20 shadow-lg shadow-blue-500/25",
    secondary:
      "bg-gray-600 text-white hover:bg-gray-700 focus:ring-gray-500/20",
    outline:
      "bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700 focus:ring-gray-500/20",
    ghost:
      "bg-transparent text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 focus:ring-gray-500/20",
    danger:
      "bg-red-600 text-white hover:bg-red-700 focus:ring-red-500/20 shadow-lg shadow-red-500/25",
    success:
      "bg-green-600 text-white hover:bg-green-700 focus:ring-green-500/20 shadow-lg shadow-green-500/25",
  };

  const sizes = {
    sm: "px-3 py-1.5 text-sm",
    md: "px-4 py-2 text-base",
    lg: "px-6 py-3 text-lg",
  };

  const isDisabled = disabled || loading;

  return (
    <button
      disabled={isDisabled}
      className={`inline-flex items-center justify-center gap-2 rounded-xl font-medium transition-all focus:ring-2 focus:outline-none ${
        variants[variant]
      } ${sizes[size]} ${
        isDisabled ? "opacity-50 cursor-not-allowed" : ""
      } ${className}`}
      {...props}
    >
      {loading && <Loader2 className='w-4 h-4 animate-spin' />}
      {!loading && Icon && iconPosition === "left" && (
        <Icon className='w-4 h-4' />
      )}
      {children}
      {!loading && Icon && iconPosition === "right" && (
        <Icon className='w-4 h-4' />
      )}
    </button>
  );
};

export default Button;
