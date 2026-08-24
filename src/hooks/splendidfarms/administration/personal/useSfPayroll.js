import { useCallback, useState } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getBaseUrl = () =>
  `/${getCurrentEnterpriseSlug()}/administration/personal/nomina`;

const getContextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "administration",
  "X-Module-Slug": "personal",
  "X-Submodule-Slug": "nomina",
});

export const useSfPayroll = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadHistory = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const query = new URLSearchParams(params).toString();
      const response = await fetchAPI(
        `${getBaseUrl()}/historico${query ? `?${query}` : ""}`,
        {
          headers: getContextHeaders(),
        },
      );

      const payload = response.data?.data || response.data;
      const list = payload?.data || [];
      setHistory(list);

      return payload;
    } finally {
      setLoading(false);
    }
  }, []);

  const getHistoryDetail = useCallback(async (id, enterpriseId) => {
    const query = new URLSearchParams({
      enterprise_id: enterpriseId,
    }).toString();
    const response = await fetchAPI(`${getBaseUrl()}/historico/${id}?${query}`, {
      headers: getContextHeaders(),
    });
    return response.data;
  }, []);

  const processFile = useCallback(
    async ({ file, enterpriseId, startDate, endDate }) => {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("enterprise_id", String(enterpriseId));
      formData.append("start_date", startDate);
      formData.append("end_date", endDate);

      return fetchAPI(`${getBaseUrl()}/procesar-archivo`, {
        method: "POST",
        headers: getContextHeaders(),
        body: formData,
      });
    },
    [],
  );

  return {
    history,
    loading,
    loadHistory,
    getHistoryDetail,
    processFile,
  };
};
