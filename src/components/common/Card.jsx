import React from "react";
import { motion } from "framer-motion";

/**
 * Card reutilizable con animaciones
 */
const Card = ({
  children,
  className = "",
  hover = true,
  onClick,
  delay = 0,
  ...props
}) => {
  const Component = onClick ? motion.button : motion.div;

  return (
    <Component
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay }}
      whileHover={hover ? { y: -4, transition: { duration: 0.2 } } : {}}
      onClick={onClick}
      className={`bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-200 transition-all ${
        onClick ? "cursor-pointer text-left" : ""
      } ${className}`}
      {...props}
    >
      {children}
    </Component>
  );
};

export default Card;
