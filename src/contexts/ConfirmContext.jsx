import React, { createContext, useContext, useState, useCallback } from "react";
import ConfirmModal from "../components/modals/ConfirmModal";

const ConfirmContext = createContext(null);

/**
 * Provider para el sistema de confirmaciones
 * Permite mostrar modales de confirmación desde cualquier parte de la app
 */
export const ConfirmProvider = ({ children }) => {
  const [confirmState, setConfirmState] = useState({
    isOpen: false,
    title: "",
    message: "",
    confirmText: "Confirmar",
    cancelText: "Cancelar",
    type: "danger",
    onConfirm: null,
    loading: false,
  });

  /**
   * Muestra un modal de confirmación
   * @param {Object} options - Opciones del modal
   * @returns {Promise<boolean>} - true si confirma, false si cancela
   */
  const confirm = useCallback((options) => {
    return new Promise((resolve) => {
      setConfirmState({
        isOpen: true,
        title: options.title || "Confirmar acción",
        message: options.message || "¿Estás seguro de realizar esta acción?",
        confirmText: options.confirmText || "Confirmar",
        cancelText: options.cancelText || "Cancelar",
        type: options.type || "danger",
        loading: false,
        onConfirm: async () => {
          setConfirmState((prev) => ({ ...prev, loading: true }));
          try {
            if (options.onConfirm) {
              await options.onConfirm();
            }
            resolve(true);
          } catch (error) {
            resolve(false);
            throw error;
          } finally {
            setConfirmState((prev) => ({
              ...prev,
              isOpen: false,
              loading: false,
            }));
          }
        },
        onCancel: () => {
          setConfirmState((prev) => ({ ...prev, isOpen: false }));
          resolve(false);
        },
      });
    });
  }, []);

  /**
   * Atajos para tipos comunes de confirmación
   */
  const confirmDelete = useCallback(
    (itemName, onConfirm) => {
      return confirm({
        title: "Eliminar elemento",
        message: `¿Estás seguro de que deseas eliminar "${itemName}"? Esta acción no se puede deshacer.`,
        confirmText: "Eliminar",
        cancelText: "Cancelar",
        type: "danger",
        onConfirm,
      });
    },
    [confirm]
  );

  const confirmWarning = useCallback(
    (title, message, onConfirm) => {
      return confirm({
        title,
        message,
        confirmText: "Continuar",
        cancelText: "Cancelar",
        type: "warning",
        onConfirm,
      });
    },
    [confirm]
  );

  const confirmInfo = useCallback(
    (title, message, onConfirm) => {
      return confirm({
        title,
        message,
        confirmText: "Aceptar",
        cancelText: "Cancelar",
        type: "info",
        onConfirm,
      });
    },
    [confirm]
  );

  const handleClose = useCallback(() => {
    if (confirmState.onCancel) {
      confirmState.onCancel();
    } else {
      setConfirmState((prev) => ({ ...prev, isOpen: false }));
    }
  }, [confirmState]);

  return (
    <ConfirmContext.Provider
      value={{
        confirm,
        confirmDelete,
        confirmWarning,
        confirmInfo,
      }}
    >
      {children}
      <ConfirmModal
        isOpen={confirmState.isOpen}
        onClose={handleClose}
        onConfirm={confirmState.onConfirm}
        title={confirmState.title}
        message={confirmState.message}
        confirmText={confirmState.confirmText}
        cancelText={confirmState.cancelText}
        type={confirmState.type}
        loading={confirmState.loading}
      />
    </ConfirmContext.Provider>
  );
};

/**
 * Hook para usar el sistema de confirmaciones
 * @returns {Object} - Métodos de confirmación
 */
export const useConfirm = () => {
  const context = useContext(ConfirmContext);
  if (!context) {
    throw new Error("useConfirm debe usarse dentro de un ConfirmProvider");
  }
  return context;
};

export default ConfirmContext;
