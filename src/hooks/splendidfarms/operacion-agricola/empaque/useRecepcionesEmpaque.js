import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/recepciones`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "recepciones",
});

export const useRecepcionesEmpaque = (temporadaId, entityId) => {
  const [recepciones, setRecepciones] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchRecepciones = useCallback(async () => {
    if (!temporadaId) return;
    try {
      setLoading(true);
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${getApiBase()}?${params}`, {
        headers: contextHeaders(),
      });
      setRecepciones(data.data || []);
    } catch (err) {
      console.error("Error cargando recepciones empaque:", err);
      setRecepciones([]);
    } finally {
      setLoading(false);
    }
  }, [temporadaId, entityId]);

  const createRecepcion = useCallback(
    async (formData) => {
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify({ ...formData, temporadaId, entityId }),

        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchRecepciones();
      return data;
    },
    [temporadaId, entityId, fetchRecepciones],
  );

  const updateRecepcion = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${getApiBase()}/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchRecepciones();
      return data;
    },
    [fetchRecepciones],
  );

  const deleteRecepcion = useCallback(
    async (id) => {
      await fetchAPI(`${getApiBase()}/${id}`, {
        method: "DELETE",
        headers: contextHeaders(),
      });
      await fetchRecepciones();
    },
    [fetchRecepciones],
  );

  const fetchSalidasDisponibles = useCallback(
    async (overrideEntityId) => {
      const params = new URLSearchParams({ temporada_id: temporadaId });
      const eid = overrideEntityId || entityId;
      if (eid) params.append("entity_id", eid);
      const data = await fetchAPI(`${getApiBase()}/salidas-disponibles?${params}`, {
        headers: contextHeaders(),
      });
      return data.data || [];
    },
    [temporadaId, entityId],
  );

  const confirmarLlegada = useCallback(async (salidaId) => {
    const data = await fetchAPI(
      `${getApiBase()}/salidas/${salidaId}/confirmar-llegada`,
      {
        method: "POST",
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      },
    );
    return data;
  }, []);

  useEffect(() => {
    fetchRecepciones();
  }, [fetchRecepciones]);

  return {
    recepciones,
    loading,
    fetchRecepciones,
    createRecepcion,
    updateRecepcion,
    deleteRecepcion,
    fetchSalidasDisponibles,
    confirmarLlegada,
  };
};
