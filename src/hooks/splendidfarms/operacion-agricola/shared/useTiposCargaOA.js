import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";

export const useTiposCargaOA = (cultivoId = null) => {
  const [tiposCarga, setTiposCarga] = useState([]);
  const [loading, setLoading] = useState(false);

  const { enterprise } = useWorkspace();
  const slug = enterprise?.slug || getCurrentEnterpriseSlug();

  const API_BASE = `/${slug}/inventario/catalogos/tipos-carga`;
  const contextHeaders = {
    "X-Enterprise-Slug": slug,
    "X-Application-Slug": "operacion-agricola",
    "X-Module-Slug": "catalogos",
    "X-Submodule-Slug": "tipos-carga",
  };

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
    [cultivoId, API_BASE],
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
    [fetchTiposCarga, API_BASE],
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
    [fetchTiposCarga, API_BASE],
  );

  const deleteTipoCarga = useCallback(
    async (id) => {
      await fetchAPI(`${API_BASE}/${id}`, {
        method: "DELETE",
        headers: contextHeaders,
      });
      await fetchTiposCarga();
    },
    [fetchTiposCarga, API_BASE],
  );

  useEffect(() => {
    if (cultivoId) {
      fetchTiposCarga();
    }
  }, [fetchTiposCarga, cultivoId]);

  return {
    tiposCarga,
    loading,
    fetchTiposCarga,
    createTipoCarga,
    updateTipoCarga,
    deleteTipoCarga,
  };
};
