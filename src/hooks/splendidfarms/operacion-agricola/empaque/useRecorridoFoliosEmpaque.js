import { useState, useCallback } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/recorrido-folios`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "recorrido-folios",
});

export const useRecorridoFoliosEmpaque = (temporadaId, entityId) => {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState(null);

  const buscarRecorrido = useCallback(
    async (folio) => {
      const folioLimpio = String(folio || "").trim();
      if (!folioLimpio) {
        setData(null);
        return null;
      }

      const params = new URLSearchParams({ folio: folioLimpio });
      if (temporadaId) params.append("temporada_id", temporadaId);
      if (entityId) params.append("entity_id", entityId);

      setLoading(true);
      try {
        const result = await fetchAPI(`${getApiBase()}?${params.toString()}`, {
          headers: contextHeaders(),
        });
        setData(result?.data || null);
        return result?.data || null;
      } finally {
        setLoading(false);
      }
    },
    [temporadaId, entityId],
  );

  const clear = useCallback(() => {
    setData(null);
  }, []);

  return {
    loading,
    data,
    buscarRecorrido,
    clear,
  };
};
