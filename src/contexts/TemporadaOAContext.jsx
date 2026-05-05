import React, { createContext, useContext, useState, useCallback } from "react";

/**
 * TemporadaOAContext
 *
 * Contexto que mantiene la temporada seleccionada para Operación Agrícola.
 * Cuando el usuario entra a la app, debe seleccionar una temporada.
 * El contexto persiste la selección en sessionStorage durante la sesión.
 */
const TemporadaOAContext = createContext();

const STORAGE_KEY = "sentinel_temporada_oa";
// Clave del empaque activo — se limpia cuando cambia la temporada
const EMPAQUE_STORAGE_KEY = "sentinel_empaque_oa";

export function TemporadaOAProvider({ children }) {
  const [temporadaActiva, setTemporadaActiva] = useState(() => {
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

  const seleccionarTemporada = useCallback((temporada) => {
    // Limpiar empaque activo para forzar re-selección con la nueva temporada
    sessionStorage.removeItem(EMPAQUE_STORAGE_KEY);
    setTemporadaActiva(temporada);
    if (temporada) {
      sessionStorage.setItem(STORAGE_KEY, JSON.stringify(temporada));
    } else {
      sessionStorage.removeItem(STORAGE_KEY);
    }
  }, []);

  const limpiarTemporada = useCallback(() => {
    // Limpiar también el empaque al limpiar la temporada
    sessionStorage.removeItem(EMPAQUE_STORAGE_KEY);
    setTemporadaActiva(null);
    sessionStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <TemporadaOAContext.Provider
      value={{
        temporadaActiva,
        seleccionarTemporada,
        limpiarTemporada,
        tieneTemporada: !!temporadaActiva,
      }}
    >
      {children}
    </TemporadaOAContext.Provider>
  );
}

export function useTemporadaOA() {
  const context = useContext(TemporadaOAContext);
  if (!context) {
    throw new Error("useTemporadaOA debe usarse dentro de TemporadaOAProvider");
  }
  return context;
}

export default TemporadaOAContext;
