import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/cosecha/calidad`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "cosecha",
  "X-Submodule-Slug": "calidad",
});

export const useCalidadCosecha = (temporadaId) => {
  const [inspecciones, setInspecciones] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchInspecciones = useCallback(async () => {
    if (!temporadaId) return;
    try {
      setLoading(true);
      const params = new URLSearchParams({ temporada_id: temporadaId });
      const data = await fetchAPI(`${getApiBase()}?${params}`, {
        headers: contextHeaders(),
      });
      setInspecciones(data.data || []);
    } catch (err) {
      console.error("Error cargando inspecciones de calidad:", err);
      setInspecciones([]);
    } finally {
      setLoading(false);
    }
  }, [temporadaId]);

  const createInspeccion = useCallback(
    async (formData) => {
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify({ ...formData, temporadaId }),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchInspecciones();
      return data;
    },
    [temporadaId, fetchInspecciones],
  );

  const updateInspeccion = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${getApiBase()}/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchInspecciones();
      return data;
    },
    [fetchInspecciones],
  );

  const deleteInspeccion = useCallback(
    async (id) => {
      await fetchAPI(`${getApiBase()}/${id}`, {
        method: "DELETE",
        headers: contextHeaders(),
      });
      await fetchInspecciones();
    },
    [fetchInspecciones],
  );

  useEffect(() => {
    fetchInspecciones();
  }, [fetchInspecciones]);

  return {
    inspecciones,
    loading,
    fetchInspecciones,
    createInspeccion,
    updateInspeccion,
    deleteInspeccion,
  };
};
