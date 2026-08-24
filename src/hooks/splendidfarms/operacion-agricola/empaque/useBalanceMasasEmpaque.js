import { useCallback, useState } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/balance-masas`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "balance-masas",
});

export const useBalanceMasasEmpaque = (temporadaId, entityId) => {
  const [loading, setLoading] = useState(false);
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState(null);
  const [options, setOptions] = useState({
    productores: [],
    lotes: [],
    zonasCultivo: [],
    variedades: [],
  });

  const fetchBalance = useCallback(
    async (filters = {}) => {
      if (!temporadaId || !entityId) {
        setRows([]);
        setSummary(null);
        setOptions({
          productores: [],
          lotes: [],
          zonasCultivo: [],
          variedades: [],
        });
        return null;
      }

      const params = new URLSearchParams({
        temporada_id: String(temporadaId),
        entity_id: String(entityId),
      });

      Object.entries(filters).forEach(([key, value]) => {
        if (value === null || value === undefined || value === "") return;
        params.append(key, String(value));
      });

      setLoading(true);
      try {
        const result = await fetchAPI(`${getApiBase()}?${params.toString()}`, {
          headers: contextHeaders(),
        });

        const data = result?.data || {};
        setRows(Array.isArray(data?.rows) ? data.rows : []);
        setSummary(data?.summary || null);
        setOptions({
          productores: Array.isArray(data?.options?.productores)
            ? data.options.productores
            : [],
          lotes: Array.isArray(data?.options?.lotes) ? data.options.lotes : [],
          zonasCultivo: Array.isArray(data?.options?.zonas_cultivo)
            ? data.options.zonas_cultivo
            : [],
          variedades: Array.isArray(data?.options?.variedades)
            ? data.options.variedades
            : [],
        });

        return data;
      } finally {
        setLoading(false);
      }
    },
    [temporadaId, entityId],
  );

  return {
    loading,
    rows,
    summary,
    options,
    fetchBalance,
  };
};
