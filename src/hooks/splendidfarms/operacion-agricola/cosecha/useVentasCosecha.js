import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/cosecha/ventas`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "cosecha",
  "X-Submodule-Slug": "ventas-cosecha",
});

export const useVentasCosecha = (temporadaId) => {
  const [ventas, setVentas] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchVentas = useCallback(async () => {
    if (!temporadaId) return;
    try {
      setLoading(true);
      const params = new URLSearchParams({ temporada_id: temporadaId });
      const data = await fetchAPI(`${getApiBase()}?${params}`, {
        headers: contextHeaders(),
      });
      setVentas(data.data || []);
    } catch (err) {
      console.error("Error cargando ventas de cosecha:", err);
      setVentas([]);
    } finally {
      setLoading(false);
    }
  }, [temporadaId]);

  const createVenta = useCallback(
    async (formData) => {
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify({ ...formData, temporadaId }),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchVentas();
      return data;
    },
    [temporadaId, fetchVentas],
  );

  const updateVenta = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${getApiBase()}/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchVentas();
      return data;
    },
    [fetchVentas],
  );

  const deleteVenta = useCallback(
    async (id) => {
      await fetchAPI(`${getApiBase()}/${id}`, {
        method: "DELETE",
        headers: contextHeaders(),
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
