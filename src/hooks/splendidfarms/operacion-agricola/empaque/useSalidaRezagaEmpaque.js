import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/salida-rezaga`;
const getRezagaApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/empaque/rezaga`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "empaque",
  "X-Submodule-Slug": "salida-rezaga",
});

export const useSalidaRezagaEmpaque = (temporadaId, entityId) => {
  const [salidas, setSalidas] = useState([]);
  const [rezagaPendienteKg, setRezagaPendienteKg] = useState(0);
  const [rezagaPendienteCount, setRezagaPendienteCount] = useState(0);
  const [rezagaPendienteItems, setRezagaPendienteItems] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchSalidas = useCallback(async () => {
    if (!temporadaId) return;
    try {
      setLoading(true);
      const params = new URLSearchParams({ temporada_id: temporadaId });
      if (entityId) params.append("entity_id", entityId);
      const data = await fetchAPI(`${getApiBase()}?${params}`, {
        headers: contextHeaders(),
      });
      setSalidas(data.data || []);
    } catch (err) {
      console.error("Error cargando salidas de rezaga:", err);
      setSalidas([]);
    } finally {
      setLoading(false);
    }
  }, [temporadaId, entityId]);

  const fetchRezagaPendiente = useCallback(async () => {
    if (!temporadaId || !entityId) {
      setRezagaPendienteKg(0);
      setRezagaPendienteCount(0);
      setRezagaPendienteItems([]);
      return;
    }

    try {
      const params = new URLSearchParams({
        temporada_id: String(temporadaId),
        entity_id: String(entityId),
        status: "pendiente",
      });
      const data = await fetchAPI(`${getRezagaApiBase()}?${params}`, {
        headers: contextHeaders(),
      });

      const list = data.data || [];
      const totalKg = list.reduce(
        (acc, item) => acc + (parseFloat(item.cantidadKg ?? 0) || 0),
        0,
      );

      setRezagaPendienteKg(totalKg);
      setRezagaPendienteCount(list.length);
      setRezagaPendienteItems(list);
    } catch (err) {
      console.error("Error cargando acumulado de rezaga pendiente:", err);
      setRezagaPendienteKg(0);
      setRezagaPendienteCount(0);
      setRezagaPendienteItems([]);
    }
  }, [temporadaId, entityId]);

  const createSalida = useCallback(
    async (formData) => {
      const data = await fetchAPI(getApiBase(), {
        method: "POST",
        body: JSON.stringify({ ...formData, temporadaId }),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchSalidas();
      await fetchRezagaPendiente();
      return data;
    },
    [temporadaId, fetchSalidas, fetchRezagaPendiente],
  );

  const updateSalida = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${getApiBase()}/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchSalidas();
      await fetchRezagaPendiente();
      return data;
    },
    [fetchSalidas, fetchRezagaPendiente],
  );

  const reviewSalida = useCallback(
    async (id, reviewData) => {
      const payload = new FormData();
      payload.append(
        "revision_kilos_ok",
        reviewData.revisionKilosOk ? "1" : "0",
      );
      payload.append(
        "revision_importe_ok",
        reviewData.revisionImporteOk ? "1" : "0",
      );

      if (reviewData.revisionObservaciones?.trim()) {
        payload.append(
          "revision_observaciones",
          reviewData.revisionObservaciones.trim(),
        );
      }

      if (reviewData.ticketTransferencia) {
        payload.append("ticket_transferencia", reviewData.ticketTransferencia);
      }

      const data = await fetchAPI(`${getApiBase()}/${id}/revisar`, {
        method: "POST",
        headers: contextHeaders(),
        body: payload,
      });

      await fetchSalidas();
      await fetchRezagaPendiente();
      return data;
    },
    [fetchSalidas, fetchRezagaPendiente],
  );

  const deleteSalida = useCallback(
    async (id) => {
      await fetchAPI(`${getApiBase()}/${id}`, {
        method: "DELETE",
        headers: contextHeaders(),
      });
      await fetchSalidas();
      await fetchRezagaPendiente();
    },
    [fetchSalidas, fetchRezagaPendiente],
  );

  useEffect(() => {
    fetchSalidas();
    fetchRezagaPendiente();
  }, [fetchSalidas, fetchRezagaPendiente]);

  return {
    salidas,
    rezagaPendienteKg,
    rezagaPendienteCount,
    rezagaPendienteItems,
    loading,
    fetchSalidas,
    fetchRezagaPendiente,
    createSalida,
    updateSalida,
    reviewSalida,
    deleteSalida,
  };
};
