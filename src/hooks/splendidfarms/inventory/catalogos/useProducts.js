import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";

/**
 * Hook para gestionar productos/artículos del inventario
 * Usa fetchAPI centralizado para manejo consistente de auth y errores
 * Incluye soporte para tiempo real via WebSockets
 */
export const useProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Headers de contexto para logging del backend
  const contextHeaders = {
    "X-Enterprise-Slug": "splendidfarms",
    "X-Application-Slug": "inventario",
    "X-Module-Slug": "catalogos",
    "X-Submodule-Slug": "articulos",
  };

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
    {
      enterprise: "splendidfarms",
      application: "inventario",
      module: "catalogos",
    },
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
      const endpoint = `/splendidfarms/inventario/catalogos/articulos${queryString ? `?${queryString}` : ""}`;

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
      const data = await fetchAPI(
        `/splendidfarms/inventario/catalogos/articulos/${id}`,
        { headers: contextHeaders },
      );
      return data.data || data;
    } catch (err) {
      console.error("Error al cargar producto:", err);
      throw err;
    }
  }, []);

  const createProduct = useCallback(async (productData) => {
    const isFormData = productData instanceof FormData;

    const data = await fetchAPI(
      "/splendidfarms/inventario/catalogos/articulos",
      {
        method: "POST",
        headers: isFormData ? contextHeaders : contextHeaders,
        body: isFormData ? productData : JSON.stringify(productData),
      },
    );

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

    const data = await fetchAPI(
      `/splendidfarms/inventario/catalogos/articulos/${id}`,
      {
        method: isFormData ? "POST" : "PUT",
        headers: contextHeaders,
        body: isFormData ? productData : JSON.stringify(productData),
      },
    );

    // Si no hay WebSocket activo, actualizar localmente
    if (data.data && !data.broadcasted) {
      setProducts((prev) =>
        prev.map((p) => (p.id === id ? { ...p, ...data.data } : p)),
      );
    }

    return data;
  }, []);

  const deleteProduct = useCallback(async (id) => {
    const data = await fetchAPI(
      `/splendidfarms/inventario/catalogos/articulos/${id}`,
      {
        method: "DELETE",
        headers: contextHeaders,
      },
    );

    // Si no hay WebSocket activo, actualizar localmente
    if (!data.broadcasted) {
      setProducts((prev) => prev.filter((p) => p.id !== id));
    }

    return data;
  }, []);

  const fetchProductStock = useCallback(async (id, params = {}) => {
    try {
      const queryString = new URLSearchParams(params).toString();
      const endpoint = `/splendidfarms/inventario/catalogos/articulos/${id}/stock${queryString ? `?${queryString}` : ""}`;

      const data = await fetchAPI(endpoint, { headers: contextHeaders });
      return data.data || data;
    } catch (err) {
      console.error("Error al cargar stock:", err);
      throw err;
    }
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
  };
};

export default useProducts;
