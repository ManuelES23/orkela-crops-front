import { useState, useCallback } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/consignatarios`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "embarques",
});

export const useConsignatarios = (enterpriseId) => {
  const [consignatarios, setConsignatarios] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchList = useCallback(async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (enterpriseId) params.append("enterprise_id", enterpriseId);
      const data = await fetchAPI(`${getApiBase()}/list?${params}`, {
        headers: contextHeaders(),
      });
      setConsignatarios(data.data || []);
    } catch (err) {
      console.error("Error cargando consignatarios:", err);
      setConsignatarios([]);
    } finally {
      setLoading(false);
    }
  }, [enterpriseId]);

  const createConsignatario = useCallback(
    async (formData) => {
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify({ ...formData, enterprise_id: enterpriseId }),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchList();
      return data;
    },
    [enterpriseId, fetchList],
  );

  return {
    consignatarios,
    loading,
    fetchList,
    createConsignatario,
  };
};
