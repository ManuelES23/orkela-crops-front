import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";
import { useInventoryContext } from "../../../shared/useInventoryContext";

/**
 * Hook para gestionar Tipos de Activo / Subtipos de Activo
 * (catálogo jerárquico usado por Activos Fijos).
 * Usa fetchAPI centralizado para manejo consistente de auth y errores.
 * Soporta múltiples empresas dinámicamente via WorkspaceContext.
 */
export const useAssetCategories = () => {
  const [categories, setCategories] = useState([]);
  const [categoryTree, setCategoryTree] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { getBaseUrl, getContextHeaders, getChannelConfig } =
    useInventoryContext();

  const BASE_URL = getBaseUrl("activos-fijos", "tipos-activo");
  const contextHeaders = getContextHeaders("activos-fijos", "tipos-activo");

  const handleRealtimeEvent = useCallback((event) => {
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
        break;
    }
  }, []);

  useModuleChannel(
    getChannelConfig("activos-fijos"),
    "asset-category.updated",
    handleRealtimeEvent,
  );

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
      const endpoint = `${BASE_URL}${queryString ? `?${queryString}` : ""}`;

      const data = await fetchAPI(endpoint, { headers: contextHeaders });
      const categoriesData = data.data || [];
      setCategories(categoriesData);
      return categoriesData;
    } catch (err) {
      console.error("Error al cargar tipos de activo:", err);
      setError(err.message);
      setCategories([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchCategoryTree = useCallback(async () => {
    try {
      const data = await fetchAPI(`${BASE_URL}/tree`, {
        headers: contextHeaders,
      });
      const treeData = data.data || [];
      setCategoryTree(treeData);
      return treeData;
    } catch (err) {
      console.error("Error al cargar árbol de tipos de activo:", err);
      throw err;
    }
  }, []);

  const createCategory = useCallback(async (categoryData) => {
    const data = await fetchAPI(BASE_URL, {
      method: "POST",
      headers: contextHeaders,
      body: JSON.stringify(categoryData),
    });

    if (data.data && !data.broadcasted) {
      setCategories((prev) => [...prev, data.data]);
    }

    return data;
  }, []);

  const updateCategory = useCallback(async (id, categoryData) => {
    const data = await fetchAPI(`${BASE_URL}/${id}`, {
      method: "PUT",
      headers: contextHeaders,
      body: JSON.stringify(categoryData),
    });

    if (data.data && !data.broadcasted) {
      setCategories((prev) =>
        prev.map((c) => (c.id === id ? { ...c, ...data.data } : c)),
      );
    }

    return data;
  }, []);

  const deleteCategory = useCallback(async (id) => {
    const data = await fetchAPI(`${BASE_URL}/${id}`, {
      method: "DELETE",
      headers: contextHeaders,
    });

    if (!data.broadcasted) {
      setCategories((prev) => prev.filter((c) => c.id !== id));
    }

    return data;
  }, []);

  /** Solo los tipos raíz (sin padre): son las opciones de "Tipo de Activo" */
  const parentCategories = categories.filter((c) => !c.parentId);

  /** Subtipos de un tipo de activo específico */
  const subcategoriesOf = useCallback(
    (parentId) =>
      parentId
        ? categories.filter((c) => String(c.parentId) === String(parentId))
        : [],
    [categories],
  );

  /** Catálogo de características sugeridas para un Tipo/Subtipo de Activo */
  const fetchCharacteristics = useCallback(async (categoryId) => {
    if (!categoryId) return [];
    try {
      const data = await fetchAPI(`${BASE_URL}/${categoryId}/caracteristicas`, {
        headers: contextHeaders,
      });
      return data.data || [];
    } catch (err) {
      console.error("Error al cargar características:", err);
      return [];
    }
  }, []);

  /** Registra una nueva característica sugerida para un Tipo/Subtipo */
  const createCharacteristicDefinition = useCallback(
    async (categoryId, name) => {
      const data = await fetchAPI(`${BASE_URL}/${categoryId}/caracteristicas`, {
        method: "POST",
        headers: contextHeaders,
        body: JSON.stringify({ name }),
      });
      return data;
    },
    [],
  );

  /** Quita una característica del catálogo de sugerencias */
  const deleteCharacteristicDefinition = useCallback(async (id) => {
    const base = getBaseUrl("activos-fijos", "caracteristicas");
    const data = await fetchAPI(`${base}/${id}`, {
      method: "DELETE",
      headers: contextHeaders,
    });
    return data;
  }, []);

  return {
    categories,
    categoryTree,
    parentCategories,
    subcategoriesOf,
    loading,
    error,
    fetchCategories,
    fetchCategoryTree,
    createCategory,
    updateCategory,
    deleteCategory,
    fetchCharacteristics,
    createCharacteristicDefinition,
    deleteCharacteristicDefinition,
  };
};

export default useAssetCategories;
