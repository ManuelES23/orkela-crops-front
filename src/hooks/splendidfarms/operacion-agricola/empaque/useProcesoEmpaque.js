import { useState, useCallback, useEffect } from "react";
import { fetchAPI } from "../../../../services/api";

const API_BASE = "/splendidfarms/operacion-agricola/empaque/proceso";

const contextHeaders = {
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "proceso",
};

export const useProcesoEmpaque = (temporadaId, entityId) => {
  const [piso, setPiso] = useState([]);
  const [procesos, setProcesos] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchPiso = useCallback(async () => {
    if (!temporadaId) return;
    try {
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${API_BASE}/piso?${params}`, {
        headers: contextHeaders,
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
      const data = await fetchAPI(`${API_BASE}?${params}`, {
        headers: contextHeaders,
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

  // Move from piso (recepcion) to procesando
  const moverAProceso = useCallback(
    async (recepcionId, cantidad) => {
      const data = await fetchAPI(API_BASE, {
        method: "POST",
        body: JSON.stringify({ temporadaId, recepcionId, cantidad }),
        headers: { ...contextHeaders, "Content-Type": "application/json" },
      });
      await fetchAll();
      return data;
    },
    [temporadaId, fetchAll],
  );

  // Devolver a piso = delete the proceso record
  const devolverAPiso = useCallback(
    async (id) => {
      const data = await fetchAPI(`${API_BASE}/${id}`, {
        method: "DELETE",
        headers: contextHeaders,
      });
      await fetchAll();
      return data;
    },
    [fetchAll],
  );

  // Close a procesando folio
  const cerrarProceso = useCallback(
    async (id, cantidadCuartoFrio, cantidadFresco) => {
      const data = await fetchAPI(`${API_BASE}/${id}/cerrar`, {
        method: "POST",
        body: JSON.stringify({ cantidadCuartoFrio, cantidadFresco }),
        headers: { ...contextHeaders, "Content-Type": "application/json" },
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
  };
};
