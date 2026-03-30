import { useState, useCallback, useEffect } from "react";
import { fetchAPI } from "../../../../services/api";

const API_BASE = "/splendidfarms/operacion-agricola/empaque/venta-rezaga";

const contextHeaders = {
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "venta-rezaga",
};

export const useVentaRezagaEmpaque = (temporadaId, entityId) => {
  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchVentas = useCallback(async () => {
    if (!temporadaId) return;
    try {
      setLoading(true);
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${API_BASE}?${params}`, {
        headers: contextHeaders,
      });
      setVentas(data.data || []);
    } catch (err) {
      console.error("Error cargando ventas de rezaga:", err);
      setVentas([]);
    } finally {
      setLoading(false);
    }
  }, [temporadaId, entityId]);

  const createVenta = useCallback(
    async (formData) => {
      const data = await fetchAPI(API_BASE, {
        method: "POST",
        body: JSON.stringify({ ...formData, temporadaId }),
        headers: { ...contextHeaders, "Content-Type": "application/json" },
      });
      await fetchVentas();
      return data;
    },
    [temporadaId, fetchVentas],
  );

  const updateVenta = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${API_BASE}/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: { ...contextHeaders, "Content-Type": "application/json" },
      });
      await fetchVentas();
      return data;
    },
    [fetchVentas],
  );

  const deleteVenta = useCallback(
    async (id) => {
      await fetchAPI(`${API_BASE}/${id}`, {
        method: "DELETE",
        headers: contextHeaders,
      });
      await fetchVentas();
    },
    [fetchVentas],
  );

  useEffect(() => {
    fetchVentas();
  }, [fetchVentas]);

  return {
    ventas,
    loading,
    fetchVentas,
    createVenta,
    updateVenta,
    deleteVenta,
  };
};
