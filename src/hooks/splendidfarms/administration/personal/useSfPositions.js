import { useCallback, useState } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getBaseUrl = () =>
  `/${getCurrentEnterpriseSlug()}/administration/personal/puestos`;

const getContextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "administration",
  "X-Module-Slug": "personal",
  "X-Submodule-Slug": "puestos",
});

export const useSfPositions = () => {
  const [positions, setPositions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
    perPage: 15,
    total: 0,
  });

  const loadPositions = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const cleanParams = Object.fromEntries(
        Object.entries({ per_page: 15, ...params }).filter(
          ([, v]) => v !== undefined && v !== null && v !== "",
        ),
      );
      const queryString = new URLSearchParams(cleanParams).toString();
      const response = await fetchAPI(`${getBaseUrl()}?${queryString}`, {
        headers: getContextHeaders(),
      });

      const payload = response.data || {};
      const list = payload.data || [];
      setPositions(list);
      setPagination({
        currentPage: payload.currentPage || 1,
        lastPage: payload.lastPage || 1,
        perPage: payload.perPage || 15,
        total: payload.total || list.length,
      });

      return list;
    } finally {
      setLoading(false);
    }
  }, []);

  const loadPositionsList = useCallback(async (params = {}) => {
    const cleanParams = Object.fromEntries(
      Object.entries(params).filter(
        ([, v]) => v !== undefined && v !== null && v !== "",
      ),
    );
    const queryString = new URLSearchParams(cleanParams).toString();
    const response = await fetchAPI(
      `${getBaseUrl()}/list${queryString ? `?${queryString}` : ""}`,
      {
        headers: getContextHeaders(),
      },
    );
    return response.data || [];
  }, []);

  const createPosition = useCallback(async (data) => {
    return fetchAPI(getBaseUrl(), {
      method: "POST",
      headers: getContextHeaders(),
      body: JSON.stringify(data),
    });
  }, []);

  const updatePosition = useCallback(async (id, data) => {
    return fetchAPI(`${getBaseUrl()}/${id}`, {
      method: "PUT",
      headers: getContextHeaders(),
      body: JSON.stringify(data),
    });
  }, []);

  const deletePosition = useCallback(async (id) => {
    return fetchAPI(`${getBaseUrl()}/${id}`, {
      method: "DELETE",
      headers: getContextHeaders(),
    });
  }, []);

  return {
    positions,
    loading,
    pagination,
    loadPositions,
    loadPositionsList,
    createPosition,
    updatePosition,
    deletePosition,
  };
};
