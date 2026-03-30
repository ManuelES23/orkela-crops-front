import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";

export const useBrands = () => {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const contextHeaders = {
    "X-Enterprise-Slug": "splendidfarms",
    "X-Application-Slug": "inventario",
    "X-Module-Slug": "catalogos",
    "X-Submodule-Slug": "marcas",
  };

  const handleRealtimeEvent = useCallback((event) => {
    const { action, data } = event;

    switch (action) {
      case "created":
        setBrands((prev) => {
          if (prev.find((b) => b.id === data.id)) return prev;
          return [...prev, data];
        });
        break;

      case "updated":
        setBrands((prev) =>
          prev.map((b) => (b.id === data.id ? { ...b, ...data } : b)),
        );
        break;

      case "deleted":
        setBrands((prev) => prev.filter((b) => b.id !== data.id));
        break;
    }
  }, []);

  useModuleChannel(
    {
      enterprise: "splendidfarms",
      application: "inventario",
      module: "catalogos",
    },
    "brand.updated",
    handleRealtimeEvent,
  );

  useEffect(() => {
    fetchBrands();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const fetchBrands = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);

      const queryString = new URLSearchParams(params).toString();
      const endpoint = `/splendidfarms/inventario/catalogos/marcas${queryString ? `?${queryString}` : ""}`;

      const data = await fetchAPI(endpoint, { headers: contextHeaders });
      const brandsData = data.data || [];
      setBrands(brandsData);
      return brandsData;
    } catch (err) {
      console.error("Error al cargar marcas:", err);
      setError(err.message);
      setBrands([]);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchBrandsList = useCallback(async () => {
    try {
      const data = await fetchAPI(
        "/splendidfarms/inventario/catalogos/marcas/list",
        { headers: contextHeaders },
      );
      return data.data || [];
    } catch (err) {
      console.error("Error al cargar lista de marcas:", err);
      return [];
    }
  }, []);

  const createBrand = useCallback(async (brandData) => {
    const data = await fetchAPI("/splendidfarms/inventario/catalogos/marcas", {
      method: "POST",
      headers: contextHeaders,
      body: JSON.stringify(brandData),
    });

    if (data.data && !data.broadcasted) {
      setBrands((prev) => [...prev, data.data]);
    }

    return data;
  }, []);

  const updateBrand = useCallback(async (id, brandData) => {
    const data = await fetchAPI(
      `/splendidfarms/inventario/catalogos/marcas/${id}`,
      {
        method: "PUT",
        headers: contextHeaders,
        body: JSON.stringify(brandData),
      },
    );

    if (data.data && !data.broadcasted) {
      setBrands((prev) =>
        prev.map((b) => (b.id === id ? { ...b, ...data.data } : b)),
      );
    }

    return data;
  }, []);

  const deleteBrand = useCallback(async (id) => {
    const data = await fetchAPI(
      `/splendidfarms/inventario/catalogos/marcas/${id}`,
      {
        method: "DELETE",
        headers: contextHeaders,
      },
    );

    if (!data.broadcasted) {
      setBrands((prev) => prev.filter((b) => b.id !== id));
    }

    return data;
  }, []);

  return {
    brands,
    loading,
    error,
    fetchBrands,
    fetchBrandsList,
    createBrand,
    updateBrand,
    deleteBrand,
  };
};

export default useBrands;
