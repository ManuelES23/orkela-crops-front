import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/proceso`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "proceso",
});

export const useProcesoEmpaque = (temporadaId, entityId) => {
  const [piso, setPiso] = useState([]);
  const [procesos, setProcesos] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchPiso = useCallback(async () => {
    if (!temporadaId) return;
    try {
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${getApiBase()}/piso?${params}`, {
        headers: contextHeaders(),
      });
      setPiso(data.data || []);
    } catch (err) {
      console.error("Error cargando piso:", err);
      setPiso([]);
    }
  }, [temporadaId, entityId]);

  const fetchProcesos = useCallback(async () => {
    if (!temporadaId) return;
    try {
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${getApiBase()}?${params}`, {
        headers: contextHeaders(),
      });
      setProcesos(data.data || []);
    } catch (err) {
      console.error("Error cargando procesos empaque:", err);
      setProcesos([]);
    }
  }, [temporadaId, entityId]);

  const fetchAll = useCallback(async () => {
    if (!temporadaId) return;
    setLoading(true);
    try {
      await Promise.all([fetchPiso(), fetchProcesos()]);
    } finally {
      setLoading(false);
    }
  }, [temporadaId, fetchPiso, fetchProcesos]);

  // Move from piso to procesando
  // Direct flow: moverAProceso(recepcionId, cantidad)
  // From lavado: moverAProceso(null, null, procesoId)
  const moverAProceso = useCallback(
    async (recepcionId, cantidad, procesoId) => {
      const body = procesoId
        ? { procesoId }
        : { temporadaId, recepcionId, cantidad };
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify(body),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchAll();
      return data;
    },
    [temporadaId, fetchAll],
  );

  // Devolver a piso = delete the proceso record
  const devolverAPiso = useCallback(
    async (id) => {
      const data = await fetchAPI(`${getApiBase()}/${id}`, {
        method: "DELETE",
        headers: contextHeaders(),
      });
      await fetchAll();
      return data;
    },
    [fetchAll],
  );

  // Close a procesando folio
  const cerrarProceso = useCallback(
    async (id, cantidadCuartoFrio, cantidadFresco, rezagaData) => {
      const body = { cantidadCuartoFrio, cantidadFresco };
      if (rezagaData) Object.assign(body, rezagaData);
      const data = await fetchAPI(`${getApiBase()}/${id}/cerrar`, {
        method: "POST",
        body: JSON.stringify(body),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchAll();
      return data;
    },
    [fetchAll],
  );

  // Reopen a closed (procesado) folio
  const reabrirProceso = useCallback(
    async (id) => {
      const data = await fetchAPI(`${getApiBase()}/${id}/reabrir`, {
        method: "POST",
        headers: contextHeaders(),
      });
      await fetchAll();
      return data;
    },
    [fetchAll],
  );

  // Delete a consumed (procesado) folio — requires delete_procesado permission
  const eliminarConsumido = useCallback(
    async (id) => {
      const data = await fetchAPI(`${getApiBase()}/${id}/eliminar-consumido`, {
        method: "DELETE",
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
    piso,
    procesos,
    loading,
    fetchPiso,
    fetchProcesos,
    fetchAll,
    moverAProceso,
    devolverAPiso,
    cerrarProceso,
    reabrirProceso,
    eliminarConsumido,
  };
};
