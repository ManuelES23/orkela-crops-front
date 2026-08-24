import { useState, useCallback } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/agricola/productos-aplicacion`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "agricola",
  "X-Submodule-Slug": "aplicaciones",
});

export const useProductosAplicacion = () => {
  const [productos, setProductos] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchProductos = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const qs = new URLSearchParams(params);
      const data = await fetchAPI(`${getApiBase()}?${qs}`, {
        headers: contextHeaders(),
      });
      setProductos(data.data || []);
      return data.data || [];
    } catch (err) {
      console.error("Error cargando productos de aplicación:", err);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const createProducto = useCallback(async (formData) => {
    const data = await fetchAPI(getApiBase(), {
      method: "POST",
      body: JSON.stringify(formData),
      headers: { ...contextHeaders(), "Content-Type": "application/json" },
    });
    setProductos((prev) => [...prev, data.data]);
    return data;
  }, []);

  return { productos, loading, fetchProductos, createProducto };
};
