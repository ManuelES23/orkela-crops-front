import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";

/**
 * Hook para gestionar categorías de productos
 * Usa fetchAPI centralizado para manejo consistente de auth y errores
 * Incluye soporte para tiempo real via WebSockets
 */
export const useProductCategories = () => {
  const [categories, setCategories] = useState([]);
  const [categoryTree, setCategoryTree] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Headers de contexto para logging del backend
  const contextHeaders = {
    "X-Enterprise-Slug": "splendidfarms",
    "X-Application-Slug": "inventario",
    "X-Module-Slug": "catalogos",
    "X-Submodule-Slug": "categorias",
  };

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log("📡 [Categories] Evento en tiempo real:", event);

    const { action, data } = event;

    switch (action) {
      case "created":
        setCategories((prev) => {
          if (prev.find((c) => c.id === data.id)) return prev;
          return [...prev, data].sort((a, b) =>
            (a.name || "").localeCompare(b.name || ""),
          );
        });
        break;

      case "updated":
        setCategories((prev) =>
          prev.map((c) => (c.id === data.id ? { ...c, ...data } : c)),
        );
        break;

      case "deleted":
        setCategories((prev) => prev.filter((c) => c.id !== data.id));
        break;

      default:
        console.warn("Acción de categoría desconocida:", action);
    }
  }, []);

  // Suscribirse a eventos del módulo inventario/catalogos
  useModuleChannel(
    {
      enterprise: "splendidfarms",
      application: "inventario",
      module: "catalogos",
    },
    "category.updated",
    handleRealtimeEvent,
  );

  // Cargar categorías y árbol al montar
  useEffect(() => {
    const loadInitialData = async () => {
      await fetchCategories();
      await fetchCategoryTree();
    };
    loadInitialData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchCategories = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `/splendidfarms/inventario/catalogos/categorias${queryString ? `?${queryString}` : ""}`;

      const data = await fetchAPI(endpoint, { headers: contextHeaders });
      const categoriesData = data.data || [];
      setCategories(categoriesData);
      return categoriesData;
    } catch (err) {
      console.error("Error al cargar categorías:", err);
      setError(err.message);
      setCategories([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCategoryTree = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchAPI(
        "/splendidfarms/inventario/catalogos/categorias/tree",
        { headers: contextHeaders },
      );

      const treeData = data.data || [];
      setCategoryTree(treeData);
      return treeData;
    } catch (err) {
      console.error("Error al cargar árbol:", err);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCategory = useCallback(async (id) => {
    try {
      const data = await fetchAPI(
        `/splendidfarms/inventario/catalogos/categorias/${id}`,
        { headers: contextHeaders },
      );
      return data.data || data;
    } catch (err) {
      console.error("Error al cargar categoría:", err);
      throw err;
    }
  }, []);

  const createCategory = useCallback(async (categoryData) => {
    const data = await fetchAPI(
      "/splendidfarms/inventario/catalogos/categorias",
      {
        method: "POST",
        headers: contextHeaders,
        body: JSON.stringify(categoryData),
      },
    );

    if (data.data && !data.broadcasted) {
      setCategories((prev) => [...prev, data.data]);
    }

    return data;
  }, []);

  const updateCategory = useCallback(async (id, categoryData) => {
    const data = await fetchAPI(
      `/splendidfarms/inventario/catalogos/categorias/${id}`,
      {
        method: "PUT",
        headers: contextHeaders,
        body: JSON.stringify(categoryData),
      },
    );

    if (data.data && !data.broadcasted) {
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...data.data } : c)),
      );
    }

    return data;
  }, []);

  const deleteCategory = useCallback(async (id) => {
    const data = await fetchAPI(
      `/splendidfarms/inventario/catalogos/categorias/${id}`,
      {
        method: "DELETE",
        headers: contextHeaders,
      },
    );

    if (!data.broadcasted) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
    }

    return data;
  }, []);

  return {
    categories,
    categoryTree,
    loading,
    error,
    fetchCategories,
    fetchCategoryTree,
    fetchCategory,
    createCategory,
    updateCategory,
    deleteCategory,
  };
};

export default useProductCategories;
