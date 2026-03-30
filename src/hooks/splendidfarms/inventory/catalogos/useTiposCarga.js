import { useState, useCallback, useEffect } from "react";
import { fetchAPI } from "../../../../services/api";

const API_BASE = "/splendidfarms/inventario/catalogos/tipos-carga";

const contextHeaders = {
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "inventario",
  "X-Module-Slug": "catalogos",
  "X-Submodule-Slug": "tipos-carga",
};

export const useTiposCarga = (cultivoId = null) => {
  const [tiposCarga, setTiposCarga] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchTiposCarga = useCallback(
    async (overrideCultivoId = null) => {
      try {
        setLoading(true);
        const params = new URLSearchParams();
        const cId = overrideCultivoId || cultivoId;
        if (cId) params.append("cultivo_id", cId);
        const qs = params.toString() ? `?${params}` : "";
        const data = await fetchAPI(`${API_BASE}${qs}`, {
          headers: contextHeaders,
        });
        setTiposCarga(data.data || []);
      } catch (err) {
        console.error("Error cargando tipos de carga:", err);
        setTiposCarga([]);
      } finally {
        setLoading(false);
      }
    },
    [cultivoId],
  );

  const createTipoCarga = useCallback(
    async (formData) => {
      const data = await fetchAPI(API_BASE, {
        method: "POST",
        body: JSON.stringify(formData),
        headers: { ...contextHeaders, "Content-Type": "application/json" },
      });
      await fetchTiposCarga();
      return data;
    },
    [fetchTiposCarga],
  );

  const updateTipoCarga = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${API_BASE}/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: { ...contextHeaders, "Content-Type": "application/json" },
      });
      await fetchTiposCarga();
      return data;
    },
    [fetchTiposCarga],
  );

  const deleteTipoCarga = useCallback(
    async (id) => {
      await fetchAPI(`${API_BASE}/${id}`, {
        method: "DELETE",
        headers: contextHeaders,
      });
      await fetchTiposCarga();
    },
    [fetchTiposCarga],
  );

  useEffect(() => {
    fetchTiposCarga();
  }, [fetchTiposCarga]);

  return {
    tiposCarga,
    loading,
    fetchTiposCarga,
    createTipoCarga,
    updateTipoCarga,
    deleteTipoCarga,
  };
};
