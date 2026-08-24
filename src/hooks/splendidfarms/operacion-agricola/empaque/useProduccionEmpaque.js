import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/produccion`;
const getProcesoApi = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/proceso`;
const getRecipesApi = () =>
  `/${getCurrentEnterpriseSlug()}/inventario/catalogos/recetas`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "produccion",
});

const recipeHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "inventario",
  "X-Module-Slug": "catalogos",
  "X-Submodule-Slug": "recetas",
});

export const useProduccionEmpaque = (temporadaId, entityId, cultivoId) => {
  const [producciones, setProducciones] = useState([]);
  const [procesosEnProceso, setProcesosEnProceso] = useState([]);
  const [recetasEmpaque, setRecetasEmpaque] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchProducciones = useCallback(async () => {
    if (!temporadaId) return;
    try {
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${getApiBase()}?${params}`, {
        headers: contextHeaders(),
      });
      setProducciones(data.data || []);
    } catch (err) {
      console.error("Error cargando producción empaque:", err);
      setProducciones([]);
    }
  }, [temporadaId, entityId]);

  const fetchProcesosEnProceso = useCallback(async () => {
    if (!temporadaId) return;
    try {
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${getProcesoApi()}/en-proceso?${params}`, {
        headers: contextHeaders(),
      });
      setProcesosEnProceso(data.data || []);
    } catch (err) {
      console.error("Error cargando procesos en proceso:", err);
      setProcesosEnProceso([]);
    }
  }, [temporadaId, entityId]);

  const fetchRecetasEmpaque = useCallback(async () => {
    if (!cultivoId) return;
    try {
      const params = new URLSearchParams({
        recipe_type: "empaque",
        cultivo_id: cultivoId,
        active_only: "1",
      });
      const data = await fetchAPI(`${getRecipesApi()}?${params}`, {
        headers: recipeHeaders(),
      });
      setRecetasEmpaque(data.data || []);
    } catch (err) {
      console.error("Error cargando recetas empaque:", err);
      setRecetasEmpaque([]);
    }
  }, [cultivoId]);

  const fetchRecipeDetail = useCallback(async (recipeId) => {
    if (!recipeId) return null;
    try {
      const data = await fetchAPI(`${getRecipesApi()}/${recipeId}`, {
        headers: recipeHeaders(),
      });
      return data.data || data;
    } catch (err) {
      console.error("Error cargando detalle de receta:", err);
      return null;
    }
  }, []);

  const fetchAll = useCallback(async () => {
    if (!temporadaId) return;
    setLoading(true);
    try {
      await Promise.all([
        fetchProducciones(),
        fetchProcesosEnProceso(),
        fetchRecetasEmpaque(),
      ]);
    } finally {
      setLoading(false);
    }
  }, [
    temporadaId,
    fetchProducciones,
    fetchProcesosEnProceso,
    fetchRecetasEmpaque,
  ]);

  const fetchNextPalletNumber = useCallback(
    async (entId) => {
      const eId = entId || entityId;
      if (!eId) return null;
      try {
        const data = await fetchAPI(
          `${getApiBase()}/next-pallet?entity_id=${eId}`,
          {
            headers: contextHeaders(),
          },
        );
        return data.data || null;
      } catch (err) {
        console.error("Error obteniendo siguiente pallet:", err);
        return null;
      }
    },
    [entityId],
  );

  const fetchNextColaNumber = useCallback(
    async (entId) => {
      const eId = entId || entityId;
      if (!eId) return null;
      try {
        const params = new URLSearchParams({ entity_id: eId });
        if (temporadaId) params.append("temporada_id", temporadaId);
        const data = await fetchAPI(`${getApiBase()}/next-cola?${params}`, {
          headers: contextHeaders(),
        });
        return data.data || null;
      } catch (err) {
        console.error("Error obteniendo siguiente cola:", err);
        return null;
      }
    },
    [entityId, temporadaId],
  );

  const fetchColaPallets = useCallback(async () => {
    if (!temporadaId) return [];
    try {
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${getApiBase()}/cola-pallets?${params}`, {
        headers: contextHeaders(),
      });
      return data.data || [];
    } catch (err) {
      console.error("Error cargando pallets cola:", err);
      return [];
    }
  }, [temporadaId, entityId]);

  const createProduccion = useCallback(
    async (formData) => {
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify({ ...formData, temporadaId }),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchProducciones();
      return data;
    },
    [temporadaId, fetchProducciones],
  );

  const updateProduccion = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${getApiBase()}/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchProducciones();
      return data;
    },
    [fetchProducciones],
  );

  const deleteProduccion = useCallback(
    async (id) => {
      await fetchAPI(`${getApiBase()}/${id}`, {
        method: "DELETE",
        headers: contextHeaders(),
      });
      await fetchProducciones();
    },
    [fetchProducciones],
  );

  const toggleCuartoFrio = useCallback(
    async (id, payload = null) => {
      const data = await fetchAPI(`${getApiBase()}/${id}/toggle-cuarto-frio`, {
        method: "POST",
        ...(payload
          ? {
              body: JSON.stringify(payload),
              headers: {
                ...contextHeaders(),
                "Content-Type": "application/json",
              },
            }
          : { headers: contextHeaders() }),
      });
      await fetchProducciones();
      return data;
    },
    [fetchProducciones],
  );

  const toggleCuartoFrioMasivo = useCallback(
    async (ids, enCuartoFrio) => {
      const data = await fetchAPI(`${getApiBase()}/toggle-cuarto-frio-masivo`, {
        method: "POST",
        body: JSON.stringify({ ids, en_cuarto_frio: enCuartoFrio }),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchProducciones();
      return data;
    },
    [fetchProducciones],
  );

  const actualizarPesoBascula = useCallback(
    async (id, pesoBasculaKg) => {
      const data = await fetchAPI(`${getApiBase()}/${id}/peso-bascula`, {
        method: "POST",
        body: JSON.stringify({ peso_bascula_kg: pesoBasculaKg }),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchProducciones();
      return data;
    },
    [fetchProducciones],
  );

  const completarCola = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${getApiBase()}/${id}/completar-cola`, {
        method: "POST",
        body: JSON.stringify(formData),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchProducciones();
      return data;
    },
    [fetchProducciones],
  );

  const mixtearColas = useCallback(
    async (mixItems, numeroPallet = null) => {
      const data = await fetchAPI(`${getApiBase()}/mixtear-colas`, {
        method: "POST",
        body: JSON.stringify({ mixItems, numeroPallet }),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchProducciones();
      return data;
    },
    [fetchProducciones],
  );

  const revertirMixteo = useCallback(
    async (produccionId) => {
      const data = await fetchAPI(
        `${getApiBase()}/${produccionId}/revertir-mixteo`,
        {
          method: "POST",
          headers: { ...contextHeaders(), "Content-Type": "application/json" },
        },
      );
      await fetchProducciones();
      return data;
    },
    [fetchProducciones],
  );

  const revertirMixteoCola = useCallback(
    async (produccionId, payload) => {
      const data = await fetchAPI(
        `${getApiBase()}/${produccionId}/revertir-mixteo-cola`,
        {
          method: "POST",
          body: JSON.stringify(payload),
          headers: { ...contextHeaders(), "Content-Type": "application/json" },
        },
      );
      await fetchProducciones();
      return data;
    },
    [fetchProducciones],
  );

  const updateProduccionDetalle = useCallback(
    async (produccionId, detalleId, data) => {
      const response = await fetchAPI(
        `${getApiBase()}/${produccionId}/detalle/${detalleId}`,
        {
          method: "PATCH",
          body: JSON.stringify(data),
          headers: { ...contextHeaders(), "Content-Type": "application/json" },
        },
      );
      await fetchProducciones();
      return response;
    },
    [fetchProducciones],
  );

  const deleteProduccionDetalle = useCallback(
    async (produccionId, detalleId) => {
      await fetchAPI(`${getApiBase()}/${produccionId}/detalle/${detalleId}`, {
        method: "DELETE",
        headers: contextHeaders(),
      });
      await fetchProducciones();
    },
    [fetchProducciones],
  );

  const buscarPorQr = useCallback(async (qrCode) => {
    const data = await fetchAPI(`${getApiBase()}/buscar-qr`, {
      method: "POST",
      body: JSON.stringify({ qr_code: qrCode }),
      headers: { ...contextHeaders(), "Content-Type": "application/json" },
    });
    return data;
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    producciones,
    procesosEnProceso,
    recetasEmpaque,
    loading,
    fetchProducciones,
    fetchRecipeDetail,
    fetchNextPalletNumber,
    fetchNextColaNumber,
    fetchColaPallets,
    createProduccion,
    updateProduccion,
    updateProduccionDetalle,
    deleteProduccionDetalle,
    deleteProduccion,
    toggleCuartoFrio,
    toggleCuartoFrioMasivo,
    actualizarPesoBascula,
    completarCola,
    mixtearColas,
    revertirMixteo,
    revertirMixteoCola,
    buscarPorQr,
  };
};
