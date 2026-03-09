import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";

/**
 * Hook para gestionar recetas (BOM - Bill of Materials)
 * Usa fetchAPI centralizado para manejo consistente de auth y errores
 * Incluye soporte para tiempo real via WebSockets
 */
export const useRecipes = () => {
  const [recipes, setRecipes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Headers de contexto para logging del backend
  const contextHeaders = {
    "X-Enterprise-Slug": "splendidfarms",
    "X-Application-Slug": "inventario",
    "X-Module-Slug": "catalogos",
    "X-Submodule-Slug": "recetas",
  };

  const API_BASE = "/splendidfarms/inventario/catalogos/recetas";

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log("📡 [Recipes] Evento en tiempo real:", event);
    const { action, data } = event;

    switch (action) {
      case "created":
        setRecipes((prev) => {
          if (prev.find((r) => r.id === data.id)) return prev;
          return [...prev, data].sort((a, b) =>
            (a.name || "").localeCompare(b.name || ""),
          );
        });
        break;
      case "updated":
        setRecipes((prev) =>
          prev.map((r) => (r.id === data.id ? { ...r, ...data } : r)),
        );
        break;
      case "deleted":
        setRecipes((prev) => prev.filter((r) => r.id !== data.id));
        break;
      default:
        console.warn("Acción de receta desconocida:", action);
    }
  }, []);

  // Suscribirse a eventos del módulo inventario/catalogos
  useModuleChannel(
    {
      enterprise: "splendidfarms",
      application: "inventario",
      module: "catalogos",
    },
    "recipe.updated",
    handleRealtimeEvent,
  );

  // Cargar recetas al montar
  useEffect(() => {
    fetchRecipes();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── CRUD Recetas ──────────────────────────────────────────

  const fetchRecipes = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      const qs = new URLSearchParams(params).toString();
      const endpoint = `${API_BASE}${qs ? `?${qs}` : ""}`;
      const data = await fetchAPI(endpoint, { headers: contextHeaders });
      const list = data.data || [];
      setRecipes(list);
      return list;
    } catch (err) {
      console.error("Error al cargar recetas:", err);
      setError(err.message);
      setRecipes([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchRecipe = useCallback(async (id) => {
    try {
      const data = await fetchAPI(`${API_BASE}/${id}`, {
        headers: contextHeaders,
      });
      return data.data || data;
    } catch (err) {
      console.error("Error al cargar receta:", err);
      throw err;
    }
  }, []);

  const createRecipe = useCallback(async (recipeData) => {
    const data = await fetchAPI(API_BASE, {
      method: "POST",
      headers: contextHeaders,
      body: JSON.stringify(recipeData),
    });

    if (data.data && !data.broadcasted) {
      setRecipes((prev) => [...prev, data.data]);
    }
    return data;
  }, []);

  const updateRecipe = useCallback(async (id, recipeData) => {
    const data = await fetchAPI(`${API_BASE}/${id}`, {
      method: "PUT",
      headers: contextHeaders,
      body: JSON.stringify(recipeData),
    });

    if (data.data && !data.broadcasted) {
      setRecipes((prev) =>
        prev.map((r) => (r.id === id ? { ...r, ...data.data } : r)),
      );
    }
    return data;
  }, []);

  const deleteRecipe = useCallback(async (id) => {
    const data = await fetchAPI(`${API_BASE}/${id}`, {
      method: "DELETE",
      headers: contextHeaders,
    });

    if (!data.broadcasted) {
      setRecipes((prev) => prev.filter((r) => r.id !== id));
    }
    return data;
  }, []);

  // ── Items / Ingredientes ──────────────────────────────────

  const addItem = useCallback(async (recipeId, itemData) => {
    const data = await fetchAPI(`${API_BASE}/${recipeId}/items`, {
      method: "POST",
      headers: contextHeaders,
      body: JSON.stringify(itemData),
    });
    return data;
  }, []);

  const updateItem = useCallback(async (recipeId, itemId, itemData) => {
    const data = await fetchAPI(`${API_BASE}/${recipeId}/items/${itemId}`, {
      method: "PUT",
      headers: contextHeaders,
      body: JSON.stringify(itemData),
    });
    return data;
  }, []);

  const deleteItem = useCallback(async (recipeId, itemId) => {
    const data = await fetchAPI(`${API_BASE}/${recipeId}/items/${itemId}`, {
      method: "DELETE",
      headers: contextHeaders,
    });
    return data;
  }, []);

  const recalculateCost = useCallback(async (recipeId) => {
    const data = await fetchAPI(`${API_BASE}/${recipeId}/recalculate-cost`, {
      method: "POST",
      headers: contextHeaders,
    });
    return data;
  }, []);

  return {
    recipes,
    loading,
    error,
    fetchRecipes,
    fetchRecipe,
    createRecipe,
    updateRecipe,
    deleteRecipe,
    addItem,
    updateItem,
    deleteItem,
    recalculateCost,
  };
};

export default useRecipes;
