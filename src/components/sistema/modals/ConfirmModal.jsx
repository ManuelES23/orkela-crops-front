import React from "react";
import Modal from "react-modal";
import { motion, AnimatePresence } from "framer-motion";
import { AlertTriangle, Trash2, Info, HelpCircle, X } from "lucide-react";

// Configurar el elemento root para react-modal
if (typeof window !== "undefined") {
  Modal.setAppElement("#root");
}

/**
 * Modal de confirmación reutilizable
 * Soporta diferentes tipos: danger, warning, info, question
 */
const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = "Confirmar acción",
  message = "¿Estás seguro de realizar esta acción?",
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  type = "danger", // danger, warning, info, question
  loading = false,
}) => {
  const typeConfig = {
    danger: {
      icon: Trash2,
      iconBg: "bg-red-100",
      iconColor: "text-red-600",
      confirmBg: "bg-red-600 hover:bg-red-700",
      confirmText: "text-white",
      headerBg: "from-red-50 to-red-100",
    },
    warning: {
      icon: AlertTriangle,
      iconBg: "bg-amber-100",
      iconColor: "text-amber-600",
      confirmBg: "bg-amber-600 hover:bg-amber-700",
      confirmText: "text-white",
      headerBg: "from-amber-50 to-amber-100",
    },
    info: {
      icon: Info,
      iconBg: "bg-blue-100",
      iconColor: "text-blue-600",
      confirmBg: "bg-blue-600 hover:bg-blue-700",
      confirmText: "text-white",
      headerBg: "from-blue-50 to-blue-100",
    },
    question: {
      icon: HelpCircle,
      iconBg: "bg-purple-100",
      iconColor: "text-purple-600",
      confirmBg: "bg-purple-600 hover:bg-purple-700",
      confirmText: "text-white",
      headerBg: "from-purple-50 to-purple-100",
    },
  };

  const config = typeConfig[type] || typeConfig.danger;
  const Icon = config.icon;

  const handleConfirm = async () => {
    if (onConfirm) {
      await onConfirm();
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={onClose}
      className='modal-content'
      overlayClassName='modal-overlay confirm-modal-overlay'
      closeTimeoutMS={200}
    >
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            transition={{ duration: 0.2 }}
            className='bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-md mx-auto overflow-hidden'
          >
            {/* Header con icono */}
            <div
              className={`bg-linear-to-r ${config.headerBg} dark:from-gray-800 dark:to-gray-800 px-6 py-5`}
            >
              <div className='flex items-center gap-4'>
                <div className={`p-3 rounded-full ${config.iconBg}`}>
                  <Icon className={`w-6 h-6 ${config.iconColor}`} />
                </div>
                <div className='flex-1'>
                  <h3 className='text-lg font-semibold text-gray-900 dark:text-white'>
                    {title}
                  </h3>
                </div>
                <button
                  onClick={onClose}
                  className='p-2 hover:bg-white/60 rounded-lg transition-all'
                  aria-label='Cerrar'
                >
                  <X className='w-5 h-5 text-gray-500 dark:text-gray-400' />
                </button>
              </div>
            </div>

            {/* Content */}
            <div className='px-6 py-5'>
              <p className='text-gray-600 dark:text-gray-300 text-sm leading-relaxed'>
                {message}
              </p>
            </div>

            {/* Footer con botones */}
            <div className='px-6 py-4 bg-gray-50 dark:bg-gray-900 flex justify-end gap-3 border-t border-gray-200 dark:border-gray-700'>
              <button
                onClick={onClose}
                disabled={loading}
                className='px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors disabled:opacity-50'
              >
                {cancelText}
              </button>
              <button
                onClick={handleConfirm}
                disabled={loading}
                className={`px-4 py-2 text-sm font-medium ${config.confirmText} ${config.confirmBg} rounded-lg transition-colors disabled:opacity-50 flex items-center gap-2`}
              >
                {loading && (
                  <svg
                    className='animate-spin h-4 w-4'
                    xmlns='http://www.w3.org/2000/svg'
                    fill='none'
                    viewBox='0 0 24 24'
                  >
                    <circle
                      className='opacity-25'
                      cx='12'
                      cy='12'
                      r='10'
                      stroke='currentColor'
                      strokeWidth='4'
                    ></circle>
                    <path
                      className='opacity-75'
                      fill='currentColor'
                      d='M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z'
                    ></path>
                  </svg>
                )}
                {confirmText}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
};

export default ConfirmModal;
