import React from "react";

/**
 * Contenedor de icono con gradiente reutilizable
 */
const IconContainer = ({
  icon: Icon,
  size = "md",
  gradient = "blue",
  className = "",
}) => {
  const gradients = {
    blue: "bg-linear-to-br from-blue-500 to-blue-600",
    green: "bg-linear-to-br from-green-500 to-green-600",
    purple: "bg-linear-to-br from-purple-500 to-purple-600",
    orange: "bg-linear-to-br from-orange-500 to-orange-600",
    red: "bg-linear-to-br from-red-500 to-red-600",
    gray: "bg-linear-to-br from-gray-500 to-gray-600",
  };

  const sizes = {
    sm: "w-8 h-8",
    md: "w-12 h-12",
    lg: "w-14 h-14",
    xl: "w-16 h-16",
  };

  const iconSizes = {
    sm: "w-4 h-4",
    md: "w-6 h-6",
    lg: "w-7 h-7",
    xl: "w-8 h-8",
  };

  return (
    <div
      className={`${sizes[size]} ${gradients[gradient]} rounded-xl flex items-center justify-center shadow-lg ${className}`}
    >
      <Icon className={`${iconSizes[size]} text-white`} />
    </div>
  );
};

export default IconContainer;
