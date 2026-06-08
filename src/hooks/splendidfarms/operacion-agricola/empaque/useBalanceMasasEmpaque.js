import { useCallback, useState } from "react";
import { fetchAPI } from "../../../../services/api";

const API_BASE = "/splendidfarms/operacion-agricola/empaque/balance-masas";

const contextHeaders = {
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "balance-masas",
};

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
      if (!temporadaId) {
        setRows([]);
        setSummary(null);
        return null;
      }

      const params = new URLSearchParams({ temporada_id: String(temporadaId) });
      // Este reporte es transversal de trazabilidad y no debe quedar vacío
      // por la planta activa del contexto si no tiene movimientos.

      Object.entries(filters).forEach(([key, value]) => {
        if (value === null || value === undefined || value === "") return;
        params.append(key, String(value));
      });

      setLoading(true);
      try {
        const result = await fetchAPI(`${API_BASE}?${params.toString()}`, {
          headers: contextHeaders,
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
