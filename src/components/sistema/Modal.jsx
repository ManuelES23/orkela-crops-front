import Modal from "react-modal";
import { X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// Configurar el elemento root para react-modal
if (typeof window !== "undefined") {
  Modal.setAppElement("#root");
}

// Modal base reutilizable
const BaseModal = ({
  isOpen,
  onClose,
  title,
  children,
  size = "md",
  showCloseButton = true,
}) => {
  const sizeClasses = {
    sm: "max-w-md",
    md: "max-w-lg",
    lg: "max-w-2xl",
    xl: "max-w-4xl",
    full: "max-w-7xl",
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      className='modal-content'
      overlayClassName='modal-overlay'
      closeTimeoutMS={200}
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className={`bg-white rounded-xl shadow-2xl w-full ${sizeClasses[size]} max-h-[90vh] flex flex-col mx-auto`}
          >
            {/* Header */}
            {(title || showCloseButton) && (
              <div className='flex items-center justify-between px-6 py-4 border-b border-gray-200 bg-linear-to-r from-blue-50 to-indigo-50 rounded-t-xl'>
                {title && (
                  <h2 className='text-2xl font-bold text-gray-900'>{title}</h2>
                )}
                {showCloseButton && (
                  <button
                    onClick={onClose}
                    className='p-2 hover:bg-white/60 rounded-lg transition-all'
                    aria-label='Cerrar'
                  >
                    <X className='w-5 h-5 text-gray-600' />
                  </button>
                )}
              </div>
            )}

            {/* Content */}
            <div className='overflow-y-auto flex-1 p-6'>{children}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
};

// Importar estilos CSS
import "./Modal.css";

export default BaseModal;
