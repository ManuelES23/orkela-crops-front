import { useCallback, useState } from "react";
import { fetchAPI } from "../../../../services/api";

const BASE_URL = "/splendidfarms/administration/personal/asistencia";

const getContextHeaders = () => ({
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "administration",
  "X-Module-Slug": "personal",
  "X-Submodule-Slug": "asistencia",
});

export const useSfAttendance = () => {
  const [records, setRecords] = useState([]);
  const [positionAssignments, setPositionAssignments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [assigning, setAssigning] = useState(false);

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
        `${BASE_URL}${queryString ? `?${queryString}` : ""}`,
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

    return fetchAPI(`${BASE_URL}/importar-excel`, {
      method: "POST",
      headers: getContextHeaders(),
      body: formData,
    });
  }, []);

  const getPayrollSummary = useCallback(async (params) => {
    const queryString = new URLSearchParams(params).toString();
    return fetchAPI(`${BASE_URL}/nomina-resumen?${queryString}`, {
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
        `${BASE_URL}/asignacion-puestos${queryString ? `?${queryString}` : ""}`,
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
      const response = await fetchAPI(`${BASE_URL}/asignacion-puestos/scan`, {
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
