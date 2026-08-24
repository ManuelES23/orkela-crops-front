import { useCallback, useState } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getBaseUrl = () =>
  `/${getCurrentEnterpriseSlug()}/administration/personal/grupos`;

const getContextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "administration",
  "X-Module-Slug": "personal",
  "X-Submodule-Slug": "grupos",
});

export const useSfPositionGroups = () => {
  const [groups, setGroups] = useState([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
    perPage: 15,
    total: 0,
  });

  const loadGroups = useCallback(async (params = {}) => {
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
      setGroups(list);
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

  const loadGroupsList = useCallback(async (params = {}) => {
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

  const createGroup = useCallback(async (data) => {
    return fetchAPI(getBaseUrl(), {
      method: "POST",
      headers: getContextHeaders(),
      body: JSON.stringify(data),
    });
  }, []);

  const updateGroup = useCallback(async (id, data) => {
    return fetchAPI(`${getBaseUrl()}/${id}`, {
      method: "PUT",
      headers: getContextHeaders(),
      body: JSON.stringify(data),
    });
  }, []);

  const deleteGroup = useCallback(async (id) => {
    return fetchAPI(`${getBaseUrl()}/${id}`, {
      method: "DELETE",
      headers: getContextHeaders(),
    });
  }, []);

  return {
    groups,
    loading,
    pagination,
    loadGroups,
    loadGroupsList,
    createGroup,
    updateGroup,
    deleteGroup,
  };
};
