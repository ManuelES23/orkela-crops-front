import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";
import { useTemporadaOA } from "../../../../contexts/TemporadaOAContext";

const API_BASE = "/splendidfarms/operacion-agricola/agricola/requisiciones";

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "agricola",
  "X-Submodule-Slug": "requisiciones",
});

export const useRequisicionesCampo = () => {
  const { temporadaActiva } = useTemporadaOA();
  const [requisiciones, setRequisiciones] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchRequisiciones = useCallback(
    async (filters = {}) => {
      if (!temporadaActiva?.id) return;
      try {
        setLoading(true);
        setError(null);
        const params = new URLSearchParams({
          temporada_id: temporadaActiva.id,
          ...filters,
        });
        const data = await fetchAPI(`${API_BASE}?${params}`, {
          headers: contextHeaders(),
        });
        setRequisiciones(data.data || []);
      } catch (err) {
        console.error("Error cargando requisiciones:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    },
    [temporadaActiva?.id],
  );

  const getRequisicion = useCallback(async (id) => {
    const data = await fetchAPI(`${API_BASE}/${id}`, {
      headers: contextHeaders(),
    });
    return data.data;
  }, []);

  const createRequisicion = useCallback(
    async (formData) => {
      const payload = {
        ...formData,
        temporadaId: temporadaActiva?.id,
      };
      const data = await fetchAPI(API_BASE, {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchRequisiciones();
      return data;
    },
    [temporadaActiva?.id, fetchRequisiciones],
  );

  const updateRequisicion = useCallback(
    async (id, formData) => {
      const data = await fetchAPI(`${API_BASE}/${id}`, {
        method: "PUT",
        body: JSON.stringify(formData),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchRequisiciones();
      return data;
    },
    [fetchRequisiciones],
  );

  const deleteRequisicion = useCallback(
    async (id) => {
      await fetchAPI(`${API_BASE}/${id}`, {
        method: "DELETE",
        headers: contextHeaders(),
      });
      await fetchRequisiciones();
    },
    [fetchRequisiciones],
  );

  // ─── Acciones de Workflow ───

  const submitRequisicion = useCallback(
    async (id) => {
      const data = await fetchAPI(`${API_BASE}/${id}/enviar`, {
        method: "POST",
        headers: contextHeaders(),
      });
      await fetchRequisiciones();
      return data;
    },
    [fetchRequisiciones],
  );

  const approveRequisicion = useCallback(
    async (id) => {
      const data = await fetchAPI(`${API_BASE}/${id}/aprobar`, {
        method: "POST",
        headers: contextHeaders(),
      });
      await fetchRequisiciones();
      return data;
    },
    [fetchRequisiciones],
  );

  const rejectRequisicion = useCallback(
    async (id, notasRechazo) => {
      const data = await fetchAPI(`${API_BASE}/${id}/rechazar`, {
        method: "POST",
        body: JSON.stringify({ notasRechazo }),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchRequisiciones();
      return data;
    },
    [fetchRequisiciones],
  );

  const cancelRequisicion = useCallback(
    async (id) => {
      const data = await fetchAPI(`${API_BASE}/${id}/cancelar`, {
        method: "POST",
        headers: contextHeaders(),
      });
      await fetchRequisiciones();
      return data;
    },
    [fetchRequisiciones],
  );

  const generarOrden = useCallback(
    async (id, payload) => {
      const data = await fetchAPI(`${API_BASE}/${id}/generar-orden`, {
        method: "POST",
        body: JSON.stringify(payload),
        headers: { ...contextHeaders(), "Content-Type": "application/json" },
      });
      await fetchRequisiciones();
      return data;
    },
    [fetchRequisiciones],
  );

  // ─── Proveedores ───

  const fetchSuppliers = useCallback(async () => {
    const data = await fetchAPI(`${API_BASE}/proveedores`, {
      headers: contextHeaders(),
    });
    return data.data || [];
  }, []);

  useEffect(() => {
    fetchRequisiciones();
  }, [fetchRequisiciones]);

  return {
    requisiciones,
    loading,
    error,
    fetchRequisiciones,
    getRequisicion,
    createRequisicion,
    updateRequisicion,
    deleteRequisicion,
    submitRequisicion,
    approveRequisicion,
    rejectRequisicion,
    cancelRequisicion,
    generarOrden,
    fetchSuppliers,
    temporadaActiva,
  };
};
