import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect,
} from "react";
import TemporadaOAContext from "./TemporadaOAContext";

/**
 * EmpaqueOAContext
 *
 * Contexto que mantiene el empaque (entidad) seleccionado para Operación Agrícola.
 * Cuando el usuario entra al módulo Empaque, debe seleccionar la planta.
 * Persiste la selección en sessionStorage durante la sesión.
 */
const EmpaqueOAContext = createContext();

const STORAGE_KEY = "sentinel_empaque_oa";

export function EmpaqueOAProvider({ children }) {
  const temporadaCtx = useContext(TemporadaOAContext);
  const [empaqueActivo, setEmpaqueActivo] = useState(() => {
    const saved = sessionStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch {
        return null;
      }
    }
    return null;
  });

  const seleccionarEmpaque = useCallback((empaque) => {
    setEmpaqueActivo(empaque);
    if (empaque) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(empaque));
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const limpiarEmpaque = useCallback(() => {
    setEmpaqueActivo(null);
    sessionStorage.removeItem(STORAGE_KEY);
  }, []);

  // Limpiar empaque automáticamente cuando cambia la temporada activa
  useEffect(() => {
    setEmpaqueActivo(null);
    sessionStorage.removeItem(STORAGE_KEY);
  }, [temporadaCtx?.temporadaActiva?.id]);

  return (
    <EmpaqueOAContext.Provider
      value={{
        empaqueActivo,
        seleccionarEmpaque,
        limpiarEmpaque,
        tieneEmpaque: !!empaqueActivo,
      }}
    >
      {children}
    </EmpaqueOAContext.Provider>
  );
}

export function useEmpaqueOA() {
  const context = useContext(EmpaqueOAContext);
  if (!context) {
    throw new Error("useEmpaqueOA debe usarse dentro de EmpaqueOAProvider");
  }
  return context;
}

export default EmpaqueOAContext;
