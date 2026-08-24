import { useCallback, useState } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getBaseUrl = () =>
  `/${getCurrentEnterpriseSlug()}/sales/gestion-producto/etiquetas-sscc`;

const getContextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "sales",
  "X-Module-Slug": "gestion-producto",
  "X-Submodule-Slug": "etiquetas-sscc",
});

export const useSsccLabels = () => {
  const [labels, setLabels] = useState([]);
  const [importPreview, setImportPreview] = useState({
    detectedHeaders: [],
    sampleRows: [],
  });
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

      const result = await fetchAPI(`${getBaseUrl()}${query ? `?${query}` : ""}`, {
        headers: getContextHeaders(),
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
    async ({
      file,
      companyPrefix,
      extensionDigit,
      serialStart,
      lote,
      packDate,
      productOfCountry,
      productOfState,
    }) => {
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
        if (lote !== undefined && lote !== null && String(lote).trim() !== "") {
          form.append("lote", String(lote).trim());
        }
        if (
          packDate !== undefined &&
          packDate !== null &&
          String(packDate).trim() !== ""
        ) {
          form.append("pack_date", String(packDate).trim());
        }
        if (
          productOfCountry !== undefined &&
          productOfCountry !== null &&
          String(productOfCountry).trim() !== ""
        ) {
          form.append("product_of_country", String(productOfCountry).trim());
        }
        if (
          productOfState !== undefined &&
          productOfState !== null &&
          String(productOfState).trim() !== ""
        ) {
          form.append("product_of_state", String(productOfState).trim());
        }

        const result = await fetchAPI(`${getBaseUrl()}/importar-excel`, {
          method: "POST",
          headers: getContextHeaders(),
          body: form,
        });

        const importedLabels = Array.isArray(result?.data?.labels)
          ? result.data.labels
          : [];

        setImportPreview({
          detectedHeaders: Array.isArray(result?.data?.detectedHeaders)
            ? result.data.detectedHeaders
            : Array.isArray(result?.data?.detected_headers)
              ? result.data.detected_headers
              : [],
          sampleRows: Array.isArray(result?.data?.sampleRows)
            ? result.data.sampleRows
            : Array.isArray(result?.data?.sample_rows)
              ? result.data.sample_rows
              : [],
        });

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

  const createManual = useCallback(
    async ({ companyPrefix, extensionDigit, serialStart, items }) => {
      setImporting(true);
      try {
        const payload = {
          companyPrefix: String(companyPrefix || "").trim(),
          extensionDigit: String(extensionDigit || "").trim(),
          items,
        };

        if (
          serialStart !== undefined &&
          serialStart !== null &&
          serialStart !== ""
        ) {
          payload.serialStart = Number(serialStart);
        }

        const result = await fetchAPI(`${getBaseUrl()}/crear-manual`, {
          method: "POST",
          headers: getContextHeaders(),
          body: JSON.stringify(payload),
        });

        const generatedLabels = Array.isArray(result?.data?.labels)
          ? result.data.labels
          : [];

        if (generatedLabels.length > 0) {
          setLabels(generatedLabels);
          setMeta((prev) => ({
            ...prev,
            total: Number(result?.data?.created || generatedLabels.length),
          }));
        }

        return result;
      } finally {
        setImporting(false);
      }
    },
    [],
  );

  const previewExcel = useCallback(async (file) => {
    const form = new FormData();
    form.append("file", file);

    const result = await fetchAPI(`${getBaseUrl()}/preview-excel`, {
      method: "POST",
      headers: getContextHeaders(),
      body: form,
    });

    setImportPreview({
      detectedHeaders: Array.isArray(result?.data?.detectedHeaders)
        ? result.data.detectedHeaders
        : Array.isArray(result?.data?.detected_headers)
          ? result.data.detected_headers
          : [],
      sampleRows: Array.isArray(result?.data?.sampleRows)
        ? result.data.sampleRows
        : Array.isArray(result?.data?.sample_rows)
          ? result.data.sample_rows
          : [],
    });

    return result;
  }, []);

  const markPrinted = useCallback(async (ids) => {
    const result = await fetchAPI(`${getBaseUrl()}/marcar-impresas`, {
      method: "POST",
      headers: getContextHeaders(),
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
    const result = await fetchAPI(`${getBaseUrl()}/${id}`, {
      method: "DELETE",
      headers: getContextHeaders(),
    });

    setLabels((prev) => prev.filter((item) => item.id !== id));

    return result;
  }, []);

  const deleteManifest = useCallback(async (lote) => {
    const result = await fetchAPI(`${getBaseUrl()}/eliminar-manifiesto`, {
      method: "POST",
      headers: getContextHeaders(),
      body: JSON.stringify({ lote: lote ?? null }),
    });

    const normalizedLote = String(lote || "").trim();

    setLabels((prev) =>
      prev.filter((item) => {
        const itemLote = String(item?.lote || "").trim();

        if (normalizedLote === "") {
          return itemLote !== "";
        }

        return itemLote !== normalizedLote;
      }),
    );

    return result;
  }, []);

  return {
    labels,
    importPreview,
    meta,
    loading,
    importing,
    fetchLabels,
    previewExcel,
    importExcel,
    createManual,
    markPrinted,
    deleteLabel,
    deleteManifest,
  };
};

export default useSsccLabels;
