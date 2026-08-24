import { useState, useEffect, useCallback } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";
import { useTemporadaOA } from "../../../../contexts/TemporadaOAContext";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/agricola/productores`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "agricola",
  "X-Submodule-Slug": "productores",
});

export const useProductoresSimple = () => {
  const [productores, setProductores] = useState([]);
  const [loading, setLoading] = useState(true);
  const { temporadaActiva } = useTemporadaOA();

  const fetchProductores = useCallback(async () => {
    if (!temporadaActiva?.id) {
      setProductores([]);
      setLoading(false);
      return;
    }
    try {
      setLoading(true);
      const params = new URLSearchParams({ temporada_id: temporadaActiva.id });
      const data = await fetchAPI(`${getApiBase()}?${params}`, {
        headers: contextHeaders(),
      });
      setProductores(data.data || []);
    } catch (err) {
      console.error("Error cargando productores:", err);
    } finally {
      setLoading(false);
    }
  }, [temporadaActiva?.id]);

  useEffect(() => {
    fetchProductores();
  }, [fetchProductores]);

  const createProductor = async (formData) => {
    if (!temporadaActiva?.id) return;
    const body = { ...formData, temporada_id: temporadaActiva.id };
    const data = await fetchAPI(getApiBase(), {
      method: "POST",
      body: JSON.stringify(body),
      headers: contextHeaders(),
    });
    setProductores((prev) => [...prev, data.data]);
    return data.data;
  };

  const updateProductor = async (id, formData) => {
    if (!temporadaActiva?.id) return;
    const body = { ...formData, temporada_id: temporadaActiva.id };
    const data = await fetchAPI(`${getApiBase()}/${id}`, {
      method: "PUT",
      body: JSON.stringify(body),
      headers: contextHeaders(),
    });
    setProductores((prev) => prev.map((p) => (p.id === id ? data.data : p)));
    return data.data;
  };

  const deleteProductor = async (id) => {
    await fetchAPI(`${getApiBase()}/${id}`, {
      method: "DELETE",
      headers: contextHeaders(),
    });
    setProductores((prev) => prev.filter((p) => p.id !== id));
  };

  return {
    productores,
    loading,
    fetchProductores,
    createProductor,
    updateProductor,
    deleteProductor,
    temporadaActiva,
  };
};
