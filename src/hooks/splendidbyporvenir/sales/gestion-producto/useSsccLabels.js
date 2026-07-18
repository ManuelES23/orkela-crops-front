import { useCallback, useState } from "react";
import { fetchAPI } from "../../../../services/api";

const BASE_URL = "/splendidbyporvenir/sales/gestion-producto/etiquetas-sscc";

const contextHeaders = {
  "X-Enterprise-Slug": "splendidbyporvenir",
  "X-Application-Slug": "sales",
  "X-Module-Slug": "gestion-producto",
  "X-Submodule-Slug": "etiquetas-sscc",
};

export const useSsccLabels = () => {
  const [labels, setLabels] = useState([]);
  const [meta, setMeta] = useState({
    total: 0,
    perPage: 25,
    currentPage: 1,
    lastPage: 1,
  });
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);

  const fetchLabels = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const query = new URLSearchParams(
        Object.entries(params).reduce((acc, [key, value]) => {
          if (value !== undefined && value !== null && value !== "") {
            acc[key] = String(value);
          }
          return acc;
        }, {}),
      ).toString();

      const result = await fetchAPI(`${BASE_URL}${query ? `?${query}` : ""}`, {
        headers: contextHeaders,
      });

      const list = Array.isArray(result?.data) ? result.data : [];
      setLabels(list);
      setMeta({
        total: Number(result?.meta?.total || 0),
        perPage: Number(result?.meta?.perPage || result?.meta?.per_page || 25),
        currentPage: Number(
          result?.meta?.currentPage || result?.meta?.current_page || 1,
        ),
        lastPage: Number(
          result?.meta?.lastPage || result?.meta?.last_page || 1,
        ),
      });

      return result;
    } finally {
      setLoading(false);
    }
  }, []);

  const importExcel = useCallback(
    async ({ file, companyPrefix, extensionDigit, serialStart }) => {
      setImporting(true);
      try {
        const form = new FormData();
        form.append("file", file);
        form.append("company_prefix", String(companyPrefix || "").trim());
        form.append("extension_digit", String(extensionDigit || "").trim());
        if (
          serialStart !== undefined &&
          serialStart !== null &&
          serialStart !== ""
        ) {
          form.append("serial_start", String(serialStart).trim());
        }

        const result = await fetchAPI(`${BASE_URL}/importar-excel`, {
          method: "POST",
          headers: contextHeaders,
          body: form,
        });

        const importedLabels = Array.isArray(result?.data?.labels)
          ? result.data.labels
          : [];

        if (importedLabels.length > 0) {
          setLabels(importedLabels);
          setMeta((prev) => ({
            ...prev,
            total: Number(result?.data?.created || importedLabels.length),
          }));
        }

        return result;
      } finally {
        setImporting(false);
      }
    },
    [],
  );

  const markPrinted = useCallback(async (ids) => {
    const result = await fetchAPI(`${BASE_URL}/marcar-impresas`, {
      method: "POST",
      headers: contextHeaders,
      body: JSON.stringify({ ids }),
    });

    setLabels((prev) =>
      prev.map((item) =>
        ids.includes(item.id)
          ? { ...item, status: "printed", printedAt: new Date().toISOString() }
          : item,
      ),
    );

    return result;
  }, []);

  const deleteLabel = useCallback(async (id) => {
    const result = await fetchAPI(`${BASE_URL}/${id}`, {
      method: "DELETE",
      headers: contextHeaders,
    });

    setLabels((prev) => prev.filter((item) => item.id !== id));

    return result;
  }, []);

  return {
    labels,
    meta,
    loading,
    importing,
    fetchLabels,
    importExcel,
    markPrinted,
    deleteLabel,
  };
};

export default useSsccLabels;
