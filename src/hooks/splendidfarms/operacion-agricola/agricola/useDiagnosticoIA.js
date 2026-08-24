import { useState, useCallback } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";
import { useTemporadaOA } from "../../../../contexts/TemporadaOAContext";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/agricola/diagnostico-ia`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "agricola",
  "X-Submodule-Slug": "visitas-campo",
});

export const useDiagnosticoIA = () => {
  const [diagnostico, setDiagnostico] = useState(null);
  const [historial, setHistorial] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingHistorial, setLoadingHistorial] = useState(false);
  const [error, setError] = useState(null);
  const { temporadaActiva } = useTemporadaOA();

  /**
   * Analizar una imagen con IA
   * @param {File} imageFile - Archivo de imagen
   * @param {Object} options - { visitaCampoId, etapaId, observaciones }
   */
  const analizar = useCallback(
    async (imageFile, options = {}) => {
      if (!temporadaActiva?.id) {
        setError("No hay temporada activa");
        return null;
      }

      setLoading(true);
      setError(null);
      setDiagnostico(null);

      try {
        const formData = new FormData();
        formData.append("imagen", imageFile);
        formData.append("temporada_id", temporadaActiva.id);
        if (options.visitaCampoId)
          formData.append("visita_campo_id", options.visitaCampoId);
        if (options.etapaId) formData.append("etapa_id", options.etapaId);
        if (options.observaciones)
          formData.append("observaciones", options.observaciones);

        const result = await fetchAPI(`${getApiBase()}/analizar`, {
          method: "POST",
          body: formData,
          headers: {
            ...contextHeaders(),
            // No Content-Type — FormData lo pone automáticamente
          },
          skipContentType: true,
        });

        if (result.success) {
          setDiagnostico(result.data);
          return result.data;
        } else {
          setError(result.message || "Error en el diagnóstico");
          return null;
        }
      } catch (err) {
        const msg = err.message || "Error al comunicarse con el servicio de IA";
        setError(msg);
        return null;
      } finally {
        setLoading(false);
      }
    },
    [temporadaActiva?.id],
  );

  /**
   * Obtener historial de diagnósticos de la temporada
   */
  const fetchHistorial = useCallback(async () => {
    if (!temporadaActiva?.id) return;
    setLoadingHistorial(true);
    try {
      const result = await fetchAPI(
        `${getApiBase()}/historial?temporada_id=${temporadaActiva.id}`,
        { headers: contextHeaders() },
      );
      setHistorial(result.data || []);
    } catch (err) {
      console.error("Error cargando historial IA:", err);
    } finally {
      setLoadingHistorial(false);
    }
  }, [temporadaActiva?.id]);

  /**
   * Limpiar diagnóstico actual
   */
  const limpiar = useCallback(() => {
    setDiagnostico(null);
    setError(null);
  }, []);

  return {
    diagnostico,
    historial,
    loading,
    loadingHistorial,
    error,
    analizar,
    fetchHistorial,
    limpiar,
    temporadaActiva,
  };
};
