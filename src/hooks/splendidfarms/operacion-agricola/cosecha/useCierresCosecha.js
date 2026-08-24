import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/cosecha/cierres`;
const getEmpaqueProduccionApi = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/produccion`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "cosecha",
  "X-Submodule-Slug": "cierres-cosecha",
});

const empaqueHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "produccion",
});

export const useCierresCosecha = (temporadaId) => {
  const [cierres, setCierres] = useState([]);
  const [produccionesEmpaque, setProduccionesEmpaque] = useState([]);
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
        const data = await fetchAPI(`${getApiBase()}?${params}`, {
          headers: contextHeaders(),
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
      const data = await fetchAPI(`${getApiBase()}/resumen?${params}`, {
        headers: contextHeaders(),
      });
      setResumen(data.data || null);
    } catch (err) {
      console.error("Error cargando resumen:", err);
      setResumen(null);
    } finally {
      setResumenLoading(false);
    }
  }, [temporadaId]);

  const fetchProduccionesEmpaque = useCallback(async () => {
    if (!temporadaId) return;
    try {
      const params = new URLSearchParams({
        temporada_id: temporadaId,
        per_page: "1000",
      });
      const data = await fetchAPI(`${getEmpaqueProduccionApi()}?${params}`, {
        headers: empaqueHeaders(),
      });
      setProduccionesEmpaque(data.data || []);
    } catch (err) {
      console.error("Error cargando producciones de empaque:", err);
      setProduccionesEmpaque([]);
    }
  }, [temporadaId]);

  const createCierre = useCallback(
    async (formData) => {
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify({ ...formData, temporadaId }),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchCierres();
      await fetchResumen();
      await fetchProduccionesEmpaque();
      return data;
    },
    [temporadaId, fetchCierres, fetchResumen, fetchProduccionesEmpaque],
  );

  const updateCierre = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${getApiBase()}/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchCierres();
      await fetchResumen();
      await fetchProduccionesEmpaque();
      return data;
    },
    [fetchCierres, fetchResumen, fetchProduccionesEmpaque],
  );

  const deleteCierre = useCallback(
    async (id) => {
      await fetchAPI(`${getApiBase()}/${id}`, {
        method: "DELETE",
        headers: contextHeaders(),
      });
      await fetchCierres();
      await fetchResumen();
      await fetchProduccionesEmpaque();
    },
    [fetchCierres, fetchResumen, fetchProduccionesEmpaque],
  );

  const generarCierre = useCallback(
    async (fecha) => {
      if (!temporadaId) return;
      const data = await fetchAPI(`${getApiBase()}/generar`, {
        method: "POST",
        body: JSON.stringify({ temporadaId, fecha }),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchCierres();
      await fetchResumen();
      await fetchProduccionesEmpaque();
      return data;
    },
    [temporadaId, fetchCierres, fetchResumen, fetchProduccionesEmpaque],
  );

  useEffect(() => {
    fetchCierres();
    fetchResumen();
    fetchProduccionesEmpaque();
  }, [fetchCierres, fetchResumen, fetchProduccionesEmpaque]);

  return {
    cierres,
    produccionesEmpaque,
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
