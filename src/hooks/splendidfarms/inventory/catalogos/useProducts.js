import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";
import { useInventoryContext } from "../../../shared/useInventoryContext";

/**
 * Hook para gestionar productos/artículos del inventario
 * Usa fetchAPI centralizado para manejo consistente de auth y errores
 * Incluye soporte para tiempo real via WebSockets
 * Soporta múltiples empresas dinámicamente via WorkspaceContext
 */
export const useProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { enterpriseSlug, getBaseUrl, getContextHeaders, getChannelConfig } =
    useInventoryContext();

  const BASE_URL = getBaseUrl("catalogos", "articulos");
  const contextHeaders = getContextHeaders("catalogos", "articulos");

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log("📡 [Products] Evento en tiempo real:", event);

    const { action, data } = event;

    switch (action) {
      case "created":
        setProducts((prev) => {
          if (prev.find((p) => p.id === data.id)) return prev;
          return [...prev, data].sort((a, b) =>
            (a.name || "").localeCompare(b.name || ""),
          );
        });
        break;

      case "updated":
        setProducts((prev) =>
          prev.map((p) => (p.id === data.id ? { ...p, ...data } : p)),
        );
        break;

      case "deleted":
        setProducts((prev) => prev.filter((p) => p.id !== data.id));
        break;

      default:
        console.warn("Acción de producto desconocida:", action);
    }
  }, []);

  // Suscribirse a eventos del módulo inventario/catalogos
  useModuleChannel(
    getChannelConfig("catalogos"),
    "product.updated",
    handleRealtimeEvent,
  );

  // Cargar productos al montar
  useEffect(() => {
    fetchProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchProducts = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `${BASE_URL}${queryString ? `?${queryString}` : ""}`;

      const data = await fetchAPI(endpoint, { headers: contextHeaders });
      const productsData = data.data || [];
      setProducts(productsData);
      return productsData;
    } catch (err) {
      console.error("Error al cargar productos:", err);
      setError(err.message);
      setProducts([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchProduct = useCallback(async (id) => {
    try {
      const data = await fetchAPI(`${BASE_URL}/${id}`, {
        headers: contextHeaders,
      });
      return data.data || data;
    } catch (err) {
      console.error("Error al cargar producto:", err);
      throw err;
    }
  }, []);

  const createProduct = useCallback(async (productData) => {
    const isFormData = productData instanceof FormData;

    const data = await fetchAPI(BASE_URL, {
      method: "POST",
      headers: isFormData ? contextHeaders : contextHeaders,
      body: isFormData ? productData : JSON.stringify(productData),
    });

    // Si no hay WebSocket activo, actualizar localmente
    if (data.data && !data.broadcasted) {
      setProducts((prev) => [...prev, data.data]);
    }

    return data;
  }, []);

  const updateProduct = useCallback(async (id, productData) => {
    const isFormData = productData instanceof FormData;

    if (isFormData) {
      productData.append("_method", "PUT");
    }

    const data = await fetchAPI(`${BASE_URL}/${id}`, {
      method: isFormData ? "POST" : "PUT",
      headers: contextHeaders,
      body: isFormData ? productData : JSON.stringify(productData),
    });

    // Si no hay WebSocket activo, actualizar localmente
    if (data.data && !data.broadcasted) {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...data.data } : p)),
      );
    }

    return data;
  }, []);

  const deleteProduct = useCallback(async (id) => {
    const data = await fetchAPI(`${BASE_URL}/${id}`, {
      method: "DELETE",
      headers: contextHeaders,
    });

    // Si no hay WebSocket activo, actualizar localmente
    if (!data.broadcasted) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }

    return data;
  }, []);

  const fetchProductStock = useCallback(async (id, params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const endpoint = `${BASE_URL}/${id}/stock${queryString ? `?${queryString}` : ""}`;

      const data = await fetchAPI(endpoint, { headers: contextHeaders });
      return data.data || data;
    } catch (err) {
      console.error("Error al cargar stock:", err);
      throw err;
    }
  }, []);

  /**
   * Obtener artículos disponibles para importar desde otras empresas
   */
  const fetchAvailableImports = useCallback(async (params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const endpoint = `${BASE_URL}/available-import${queryString ? `?${queryString}` : ""}`;

      const data = await fetchAPI(endpoint, { headers: contextHeaders });
      return data.data || [];
    } catch (err) {
      console.error("Error al cargar artículos disponibles:", err);
      throw err;
    }
  }, []);

  /**
   * Importar (vincular) artículos de otras empresas a la empresa actual
   */
  const importProducts = useCallback(async (productIds) => {
    const data = await fetchAPI(`${BASE_URL}/import`, {
      method: "POST",
      headers: contextHeaders,
      body: JSON.stringify({ productIds }),
    });

    if (data.data) {
      setProducts((prev) => {
        const newProducts = data.data.filter(
          (np) => !prev.find((p) => p.id === np.id),
        );
        return [...prev, ...newProducts].sort((a, b) =>
          (a.name || "").localeCompare(b.name || ""),
        );
      });
    }

    return data;
  }, []);

  /**
   * Desvincular un artículo de la empresa actual
   */
  const unlinkProduct = useCallback(async (id) => {
    const data = await fetchAPI(`${BASE_URL}/${id}/unlink`, {
      method: "DELETE",
      headers: contextHeaders,
    });

    setProducts((prev) => prev.filter((p) => p.id !== id));

    return data;
  }, []);

  return {
    products,
    loading,
    error,
    fetchProducts,
    fetchProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    fetchProductStock,
    fetchAvailableImports,
    importProducts,
    unlinkProduct,
    enterpriseSlug,
  };
};

export default useProducts;
