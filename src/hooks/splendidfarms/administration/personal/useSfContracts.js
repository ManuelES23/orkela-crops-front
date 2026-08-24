import { useCallback, useState } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getBaseUrl = () =>
  `/${getCurrentEnterpriseSlug()}/administration/personal/contratos`;

const getContextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "administration",
  "X-Module-Slug": "personal",
  "X-Submodule-Slug": "contratos",
});

/**
 * Hook para gestionar contratos de empleados Splendid Farms.
 * La generación de PDF/DOCX se realiza en el cliente (ver utils/sfContractDocument).
 */
export const useSfContracts = () => {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(false);

  const loadContracts = useCallback(async (params = {}) => {
    try {
      setLoading(true);
      const cleanParams = Object.fromEntries(
        Object.entries({ per_page: 50, ...params }).filter(
          ([, v]) => v !== undefined && v !== null && v !== "",
        ),
      );
      const queryString = new URLSearchParams(cleanParams).toString();
      const response = await fetchAPI(`${getBaseUrl()}?${queryString}`, {
        headers: getContextHeaders(),
      });
      const list = response.data?.data || response.data || [];
      setContracts(list);
      return list;
    } catch (err) {
      console.error("[useSfContracts] load error", err);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  const createContract = useCallback(async (data) => {
    return fetchAPI(getBaseUrl(), {
      method: "POST",
      headers: getContextHeaders(),
      body: JSON.stringify(data),
    });
  }, []);

  const updateContract = useCallback(async (id, data) => {
    return fetchAPI(`${getBaseUrl()}/${id}`, {
      method: "PUT",
      headers: getContextHeaders(),
      body: JSON.stringify(data),
    });
  }, []);

  const deleteContract = useCallback(async (id) => {
    return fetchAPI(`${getBaseUrl()}/${id}`, {
      method: "DELETE",
      headers: getContextHeaders(),
    });
  }, []);

  return {
    contracts,
    loading,
    loadContracts,
    createContract,
    updateContract,
    deleteContract,
  };
};
