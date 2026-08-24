import { useState, useCallback, useRef } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getBaseUrl = () =>
  `/${getCurrentEnterpriseSlug()}/administration/personal/empleados`;

const getContextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "administration",
  "X-Module-Slug": "personal",
  "X-Submodule-Slug": "empleados",
});

/**
 * Hook CRUD para Empleados Splendid Farms (tabla independiente del RH corporativo).
 */
export const useSfEmployees = () => {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    lastPage: 1,
    perPage: 15,
    total: 0,
  });
  const lastParamsRef = useRef({});

  const loadEmployees = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      setError(null);
      lastParamsRef.current = params;

      const cleanParams = Object.fromEntries(
        Object.entries({
          page: params.page || 1,
          per_page: params.perPage || params.per_page || 15,
          ...params,
        }).filter(([, v]) => v !== undefined && v !== null && v !== ""),
      );

      const queryString = new URLSearchParams(cleanParams).toString();
      const response = await fetchAPI(`${getBaseUrl()}?${queryString}`, {
        headers: getContextHeaders(),
      });

      const list = response.data?.data || response.data || [];
      setEmployees(list);

      if (response.data) {
        setPagination({
          currentPage: response.data.currentPage || 1,
          lastPage: response.data.lastPage || 1,
          perPage: response.data.perPage || 15,
          total: response.data.total || list.length,
        });
      }

      return list;
    } catch (err) {
      console.error("[useSfEmployees] load error", err);
      setError(err.message);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const sendForm = useCallback((data, photoFile, method, endpoint) => {
    const formData = new FormData();
    Object.entries(data).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") return;
      const snakeKey = key.replace(/[A-Z]/g, (l) => `_${l.toLowerCase()}`);
      if (typeof value === "boolean") {
        formData.append(snakeKey, value ? "1" : "0");
      } else if (typeof value === "object" && !(value instanceof File)) {
        formData.append(snakeKey, JSON.stringify(value));
      } else {
        formData.append(snakeKey, value);
      }
    });
    if (photoFile) formData.append("photo", photoFile);
    if (method === "PUT") formData.append("_method", "PUT");

    return fetchAPI(endpoint, {
      method: method === "PUT" ? "POST" : method,
      headers: getContextHeaders(),
      body: formData,
    });
  }, []);

  const createEmployee = useCallback(
    async (data, photoFile = null) => {
      const response = await sendForm(data, photoFile, "POST", getBaseUrl());
      await loadEmployees(lastParamsRef.current);
      return response;
    },
    [sendForm, loadEmployees],
  );

  const updateEmployee = useCallback(
    async (id, data, photoFile = null) => {
      const response = await sendForm(
        data,
        photoFile,
        "PUT",
        `${getBaseUrl()}/${id}`,
      );
      await loadEmployees(lastParamsRef.current);
      return response;
    },
    [sendForm, loadEmployees],
  );

  const deleteEmployee = useCallback(
    async (id) => {
      const response = await fetchAPI(`${getBaseUrl()}/${id}`, {
        method: "DELETE",
        headers: getContextHeaders(),
      });
      await loadEmployees(lastParamsRef.current);
      return response;
    },
    [loadEmployees],
  );

  const getEmployee = useCallback(async (id) => {
    const response = await fetchAPI(`${getBaseUrl()}/${id}`, {
      headers: getContextHeaders(),
    });
    return response.data;
  }, []);

  return {
    employees,
    loading,
    error,
    pagination,
    loadEmployees,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getEmployee,
  };
};
