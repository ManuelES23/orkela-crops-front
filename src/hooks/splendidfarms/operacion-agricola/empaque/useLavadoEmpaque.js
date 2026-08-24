import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/lavado`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "lavado",
});

export const useLavadoEmpaque = (
  temporadaId,
  entityId,
  canViewHistorico = true,
) => {
  const [pendientes, setPendientes] = useState([]);
  const [historico, setHistorico] = useState([]);
  const [pipeline, setPipeline] = useState({
    lavando: [],
    lavado: [],
    hidrotermico: [],
    enfriando: [],
    listoProduccion: [],
  });
  const [usaHidrotermico, setUsaHidrotermico] = useState(false);
  const [loading, setLoading] = useState(false);

  const fetchPendientes = useCallback(async () => {
    if (!temporadaId) return;
    try {
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${getApiBase()}/pendientes?${params}`, {
        headers: contextHeaders(),
      });
      setPendientes(data.data || []);
    } catch (err) {
      console.error("Error cargando pendientes lavado:", err);
      setPendientes([]);
    }
  }, [temporadaId, entityId]);

  const fetchPipeline = useCallback(async () => {
    if (!temporadaId) return;
    try {
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${getApiBase()}/pipeline?${params}`, {
        headers: contextHeaders(),
      });
      setPipeline(data.data || {});
      setUsaHidrotermico(data.usaHidrotermico || false);
    } catch (err) {
      console.error("Error cargando pipeline lavado:", err);
      setPipeline({
        lavando: [],
        lavado: [],
        hidrotermico: [],
        enfriando: [],
        listoProduccion: [],
      });
    }
  }, [temporadaId, entityId]);

  const fetchHistorico = useCallback(async () => {
    if (!canViewHistorico) {
      setHistorico([]);
      return;
    }
    if (!temporadaId) return;
    try {
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${getApiBase()}/historico?${params}`, {
        headers: contextHeaders(),
      });
      setHistorico(data.data || []);
    } catch (err) {
      console.error("Error cargando histórico de lavado:", err);
      setHistorico([]);
    }
  }, [temporadaId, entityId, canViewHistorico]);

  const fetchAll = useCallback(async () => {
    if (!temporadaId) return;
    setLoading(true);
    try {
      await Promise.all([fetchPendientes(), fetchPipeline(), fetchHistorico()]);
    } finally {
      setLoading(false);
    }
  }, [temporadaId, fetchPendientes, fetchPipeline, fetchHistorico]);

  const moverALavado = useCallback(
    async (recepcionId, payload) => {
      // payload acepta dos formas:
      //  - número/entero: cantidad de cajas (modo cajas, retro-compatible)
      //  - objeto: { cantidad?, cantidadKg? } (modo cajas o modo kilos)
      const body =
        typeof payload === "object" && payload !== null
          ? { temporadaId, recepcionId, ...payload }
          : { temporadaId, recepcionId, cantidad: payload };

      const data = await fetchAPI(`${getApiBase()}/mover-a-lavado`, {
        method: "POST",
        body: JSON.stringify(body),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchAll();
      return data;
    },
    [temporadaId, fetchAll],
  );

  const completarLavado = useCallback(
    async (id, rezagaData) => {
      const data = await fetchAPI(`${getApiBase()}/${id}/completar-lavado`, {
        method: "POST",
        body: rezagaData ? JSON.stringify(rezagaData) : undefined,
        headers: rezagaData
          ? { ...contextHeaders(), "Content-Type": "application/json" }
          : contextHeaders(),
      });
      await fetchAll();
      return data;
    },
    [fetchAll],
  );

  const iniciarHidrotermico = useCallback(
    async (id, payload) => {
      const body =
        payload == null
          ? undefined
          : typeof payload === "object"
            ? payload
            : { kgHidrotermico: payload };
      const data = await fetchAPI(`${getApiBase()}/${id}/iniciar-hidrotermico`, {
        method: "POST",
        body: body ? JSON.stringify(body) : undefined,
        headers: body
          ? { ...contextHeaders(), "Content-Type": "application/json" }
          : contextHeaders(),
      });
      await fetchAll();
      return data;
    },
    [fetchAll],
  );

  const completarHidrotermico = useCallback(
    async (id, rezagaData) => {
      const data = await fetchAPI(`${getApiBase()}/${id}/completar-hidrotermico`, {
        method: "POST",
        body: rezagaData ? JSON.stringify(rezagaData) : undefined,
        headers: rezagaData
          ? { ...contextHeaders(), "Content-Type": "application/json" }
          : contextHeaders(),
      });
      await fetchAll();
      return data;
    },
    [fetchAll],
  );

  const completarEnfriamiento = useCallback(
    async (id) => {
      const data = await fetchAPI(`${getApiBase()}/${id}/completar-enfriamiento`, {
        method: "POST",
        headers: contextHeaders(),
      });
      await fetchAll();
      return data;
    },
    [fetchAll],
  );

  const registrarRezaga = useCallback(
    async (id, rezagaData) => {
      const data = await fetchAPI(`${getApiBase()}/${id}/rezaga`, {
        method: "POST",
        body: JSON.stringify(rezagaData),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchAll();
      return data;
    },
    [fetchAll],
  );

  const actualizarCaptura = useCallback(
    async (id, capturaData) => {
      const data = await fetchAPI(`${getApiBase()}/${id}/actualizar-captura`, {
        method: "PATCH",
        body: JSON.stringify(capturaData),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchAll();
      return data;
    },
    [fetchAll],
  );

  const devolverAPiso = useCallback(
    async (id) => {
      const data = await fetchAPI(`${getApiBase()}/${id}/devolver-piso`, {
        method: "POST",
        headers: contextHeaders(),
      });
      await fetchAll();
      return data;
    },
    [fetchAll],
  );

  const devolverALavado = useCallback(
    async (id) => {
      const data = await fetchAPI(`${getApiBase()}/${id}/devolver-lavado`, {
        method: "POST",
        headers: contextHeaders(),
      });
      await fetchAll();
      return data;
    },
    [fetchAll],
  );

  const resetearFolio = useCallback(
    async (id) => {
      const data = await fetchAPI(`${getApiBase()}/${id}/resetear-folio`, {
        method: "POST",
        headers: contextHeaders(),
      });
      await fetchAll();
      return data;
    },
    [fetchAll],
  );

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  return {
    pendientes,
    historico,
    pipeline,
    usaHidrotermico,
    loading,
    fetchAll,
    fetchPendientes,
    fetchPipeline,
    fetchHistorico,
    moverALavado,
    completarLavado,
    iniciarHidrotermico,
    completarHidrotermico,
    completarEnfriamiento,
    registrarRezaga,
    actualizarCaptura,
    devolverAPiso,
    devolverALavado,
    resetearFolio,
  };
};
