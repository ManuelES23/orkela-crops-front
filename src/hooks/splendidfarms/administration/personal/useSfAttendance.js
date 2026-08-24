import { useCallback, useState } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";

// Mismo canal/convención que el resto de hooks de este directorio (X-Enterprise-Slug
// hardcodeado a "splendidfarms" — precedente ya establecido, ver useSfFieldChecks.js).
const CHANNEL_CONFIG = {
  enterprise: getCurrentEnterpriseSlug(),
  application: "administration",
  module: "personal",
};

const getBaseUrl = () =>
  `/${getCurrentEnterpriseSlug()}/administration/personal/asistencia`;

const getContextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "administration",
  "X-Module-Slug": "personal",
  "X-Submodule-Slug": "asistencia",
});

export const useSfAttendance = () => {
  const [records, setRecords] = useState([]);
  const [positionAssignments, setPositionAssignments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);

  // El checador de campo consolida asistencia de forma asíncrona (job en cola /
  // aprobación de RH) — sin esto, el usuario tendría que refrescar la página a mano
  // para ver un chequeo recién confirmado. El payload llega en snake_case (Eloquent
  // toArray() crudo, sin pasar por fetchAPI); esta vista ya lee cada campo con el
  // fallback camelCase||snake_case existente, así que se mezcla tal cual, sin convertir.
  const handleRealtimeEvent = useCallback((event) => {
    const { action, data } = event;

    switch (action) {
      case "created":
        setRecords((prev) => {
          if (prev.find((r) => r.id === data.id)) return prev;
          return [data, ...prev];
        });
        break;

      case "updated":
        setRecords((prev) =>
          prev.map((r) => (r.id === data.id ? { ...r, ...data } : r)),
        );
        break;

      default:
        break;
    }
  }, []);

  useModuleChannel(CHANNEL_CONFIG, "sf-attendance-record.updated", handleRealtimeEvent);

  const loadRecords = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(
          ([, v]) => v !== undefined && v !== null && v !== "",
        ),
      );
      const queryString = new URLSearchParams(cleanParams).toString();
      const response = await fetchAPI(
        `${getBaseUrl()}${queryString ? `?${queryString}` : ""}`,
        {
          headers: getContextHeaders(),
        },
      );

      const list = response.data?.data || response.data || [];
      setRecords(list);
      return list;
    } finally {
      setLoading(false);
    }
  }, []);

  const importFromExcel = useCallback(async (file, enterpriseId) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("enterprise_id", String(enterpriseId));

    return fetchAPI(`${getBaseUrl()}/importar-excel`, {
      method: "POST",
      headers: getContextHeaders(),
      body: formData,
    });
  }, []);

  const getPayrollSummary = useCallback(async (params) => {
    const queryString = new URLSearchParams(params).toString();
    return fetchAPI(`${getBaseUrl()}/nomina-resumen?${queryString}`, {
      headers: getContextHeaders(),
    });
  }, []);

  const loadPositionAssignments = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const cleanParams = Object.fromEntries(
        Object.entries(params).filter(
          ([, v]) => v !== undefined && v !== null && v !== "",
        ),
      );
      const queryString = new URLSearchParams(cleanParams).toString();
      const response = await fetchAPI(
        `${getBaseUrl()}/asignacion-puestos${queryString ? `?${queryString}` : ""}`,
        {
          headers: getContextHeaders(),
        },
      );

      const list = response.data || [];
      setPositionAssignments(list);
      return list;
    } finally {
      setLoading(false);
    }
  }, []);

  const assignPositionByQr = useCallback(async (payload) => {
    try {
      setAssigning(true);
      const response = await fetchAPI(`${getBaseUrl()}/asignacion-puestos/scan`, {
        method: "POST",
        headers: getContextHeaders(),
        body: JSON.stringify(payload),
      });
      return response;
    } finally {
      setAssigning(false);
    }
  }, []);

  return {
    records,
    positionAssignments,
    loading,
    assigning,
    loadRecords,
    importFromExcel,
    getPayrollSummary,
    loadPositionAssignments,
    assignPositionByQr,
  };
};
