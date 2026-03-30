import { useState, useCallback, useEffect } from "react";
import { fetchAPI } from "../../../../services/api";

const API_BASE = "/splendidfarms/operacion-agricola/cosecha/cierres";

const contextHeaders = {
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "cosecha",
  "X-Submodule-Slug": "cierres-cosecha",
};

export const useCierresCosecha = (temporadaId) => {
  const [cierres, setCierres] = useState([]);
  const [resumen, setResumen] = useState(null);
  const [loading, setLoading] = useState(false);
  const [resumenLoading, setResumenLoading] = useState(false);

  const fetchCierres = useCallback(
    async (filters = {}) => {
      if (!temporadaId) return;
      try {
        setLoading(true);
        const params = new URLSearchParams({ temporada_id: temporadaId });
        Object.entries(filters).forEach(([k, v]) => {
          if (v) params.append(k, v);
        });
        const data = await fetchAPI(`${API_BASE}?${params}`, {
          headers: contextHeaders,
        });
        setCierres(data.data || []);
      } catch (err) {
        console.error("Error cargando cierres de cosecha:", err);
        setCierres([]);
      } finally {
        setLoading(false);
      }
    },
    [temporadaId],
  );

  const fetchResumen = useCallback(async () => {
    if (!temporadaId) return;
    try {
      setResumenLoading(true);
      const params = new URLSearchParams({ temporada_id: temporadaId });
      const data = await fetchAPI(`${API_BASE}/resumen?${params}`, {
        headers: contextHeaders,
      });
      setResumen(data.data || null);
    } catch (err) {
      console.error("Error cargando resumen:", err);
      setResumen(null);
    } finally {
      setResumenLoading(false);
    }
  }, [temporadaId]);

  const createCierre = useCallback(
    async (formData) => {
      const data = await fetchAPI(API_BASE, {
        method: "POST",
        body: JSON.stringify({ ...formData, temporadaId }),
        headers: { ...contextHeaders, "Content-Type": "application/json" },
      });
      await fetchCierres();
      await fetchResumen();
      return data;
    },
    [temporadaId, fetchCierres, fetchResumen],
  );

  const updateCierre = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${API_BASE}/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: { ...contextHeaders, "Content-Type": "application/json" },
      });
      await fetchCierres();
      await fetchResumen();
      return data;
    },
    [fetchCierres, fetchResumen],
  );

  const deleteCierre = useCallback(
    async (id) => {
      await fetchAPI(`${API_BASE}/${id}`, {
        method: "DELETE",
        headers: contextHeaders,
      });
      await fetchCierres();
      await fetchResumen();
    },
    [fetchCierres, fetchResumen],
  );

  const generarCierre = useCallback(
    async (fecha) => {
      if (!temporadaId) return;
      const data = await fetchAPI(`${API_BASE}/generar`, {
        method: "POST",
        body: JSON.stringify({ temporadaId, fecha }),
        headers: { ...contextHeaders, "Content-Type": "application/json" },
      });
      await fetchCierres();
      await fetchResumen();
      return data;
    },
    [temporadaId, fetchCierres, fetchResumen],
  );

  useEffect(() => {
    fetchCierres();
    fetchResumen();
  }, [fetchCierres, fetchResumen]);

  return {
    cierres,
    resumen,
    loading,
    resumenLoading,
    fetchCierres,
    fetchResumen,
    createCierre,
    updateCierre,
    deleteCierre,
    generarCierre,
  };
};
