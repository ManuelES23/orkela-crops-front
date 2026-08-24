import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/calidad`;
const getRecepcionesApi = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/recepciones`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "calidad",
});

export const useCalidadEmpaque = (temporadaId, entityId) => {
  const [evaluaciones, setEvaluaciones] = useState([]);
  const [recepciones, setRecepciones] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchEvaluaciones = useCallback(
    async (tipoEvaluacion = null) => {
      if (!temporadaId) return;
      try {
        const params = new URLSearchParams({ temporada_id: temporadaId });
        if (entityId) params.append("entity_id", entityId);
        if (tipoEvaluacion) params.append("tipo_evaluacion", tipoEvaluacion);
        const data = await fetchAPI(`${getApiBase()}?${params}`, {
          headers: contextHeaders(),
        });
        setEvaluaciones(data.data || []);
      } catch (err) {
        console.error("Error cargando calidad empaque:", err);
        setEvaluaciones([]);
      }
    },
    [temporadaId, entityId],
  );

  const fetchRecepciones = useCallback(async () => {
    if (!temporadaId) return;
    try {
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${getRecepcionesApi()}?${params}`, {
        headers: contextHeaders(),
      });
      setRecepciones(data.data || []);
    } catch (err) {
      console.error("Error cargando recepciones:", err);
      setRecepciones([]);
    }
  }, [temporadaId, entityId]);

  const fetchAll = useCallback(async () => {
    if (!temporadaId) return;
    setLoading(true);
    try {
      await Promise.all([fetchEvaluaciones(), fetchRecepciones()]);
    } finally {
      setLoading(false);
    }
  }, [temporadaId, fetchEvaluaciones, fetchRecepciones]);

  const createEvaluacion = useCallback(
    async (formData) => {
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify({ ...formData, temporadaId, entityId }),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchEvaluaciones();
      return data;
    },
    [temporadaId, entityId, fetchEvaluaciones],
  );

  const updateEvaluacion = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${getApiBase()}/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchEvaluaciones();
      return data;
    },
    [fetchEvaluaciones],
  );

  const deleteEvaluacion = useCallback(
    async (id) => {
      await fetchAPI(`${getApiBase()}/${id}`, {
        method: "DELETE",
        headers: contextHeaders(),
      });
      await fetchEvaluaciones();
    },
    [fetchEvaluaciones],
  );

  const getEvaluacion = useCallback(async (id) => {
    const data = await fetchAPI(`${getApiBase()}/${id}`, {
      headers: contextHeaders(),
    });
    return data.data;
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    evaluaciones,
    recepciones,
    loading,
    fetchEvaluaciones,
    fetchRecepciones,
    createEvaluacion,
    updateEvaluacion,
    deleteEvaluacion,
    getEvaluacion,
  };
};
