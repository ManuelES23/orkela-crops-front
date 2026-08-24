import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";
import { toCamelCase } from "../../../../utils/caseConverter";
import { useModuleChannel } from "../../../sistema/useEcho";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/cosecha/salidas-campo`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "cosecha",
  "X-Submodule-Slug": "salidas-campo",
});

export const useSalidasCampoCosecha = (temporadaId) => {
  const [salidas, setSalidas] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchSalidas = useCallback(async () => {
    if (!temporadaId) return;
    try {
      setLoading(true);
      const params = new URLSearchParams({ temporada_id: temporadaId });
      const data = await fetchAPI(`${getApiBase()}?${params}`, {
        headers: contextHeaders(),
      });
      setSalidas(data.data || []);
    } catch (err) {
      console.error("Error cargando salidas de campo:", err);
      setSalidas([]);
    } finally {
      setLoading(false);
    }
  }, [temporadaId]);

  // Real-time handler — broadcast data arrives in snake_case, convert to camelCase
  const handleRealtimeEvent = useCallback((event) => {
    const { action } = event;
    const data = toCamelCase(event.data);

    switch (action) {
      case "created":
        setSalidas((prev) => {
          const idx = prev.findIndex((s) => s.id === data.id);
          if (idx >= 0) {
            // Replace existing entry (may have been added by local state with richer data)
            const updated = [...prev];
            updated[idx] = { ...updated[idx], ...data };
            return updated;
          }
          return [data, ...prev];
        });
        break;

      case "updated":
        setSalidas((prev) =>
          prev.map((s) => (s.id === data.id ? { ...s, ...data } : s)),
        );
        break;

      case "deleted":
        setSalidas((prev) => prev.filter((s) => s.id !== data.id));
        break;
    }
  }, []);

  useModuleChannel(
    {
      enterprise: getCurrentEnterpriseSlug(),
      application: "operacion-agricola",
      module: "cosecha",
    },
    "salida-campo.updated",
    handleRealtimeEvent,
  );

  const createSalida = useCallback(
    async (formData) => {
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify({ ...formData, temporadaId }),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      if (data?.data) {
        setSalidas((prev) => {
          const idx = prev.findIndex((s) => s.id === data.data.id);
          if (idx >= 0) {
            // Broadcast may have arrived first — replace with full API data
            const updated = [...prev];
            updated[idx] = data.data;
            return updated;
          }
          return [data.data, ...prev];
        });
      }
      return data;
    },
    [temporadaId],
  );

  const updateSalida = useCallback(async (id, formData) => {
    const data = await fetchAPI(`${getApiBase()}/${id}`, {
      method: "PUT",
      body: JSON.stringify(formData),
      headers: { ...contextHeaders(), "Content-Type": "application/json" },
    });
    if (data?.data) {
      setSalidas((prev) =>
        prev.map((s) => (s.id === data.data.id ? { ...s, ...data.data } : s)),
      );
    }
    return data;
  }, []);

  const deleteSalida = useCallback(async (id) => {
    await fetchAPI(`${getApiBase()}/${id}`, {
      method: "DELETE",
      headers: contextHeaders(),
    });
    setSalidas((prev) => prev.filter((s) => s.id !== id));
  }, []);

  useEffect(() => {
    fetchSalidas();
  }, [fetchSalidas]);

  return {
    salidas,
    setSalidas,
    loading,
    fetchSalidas,
    createSalida,
    updateSalida,
    deleteSalida,
  };
};
