import { useState, useCallback } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/operacion-agricola/agricola/catalogos`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "agricola",
  "X-Submodule-Slug": "etapas",
});

export const useCatalogosOA = () => {
  const [variedades, setVariedades] = useState([]);
  const [tiposVariedad, setTiposVariedad] = useState([]);
  const [loadingVariedades, setLoadingVariedades] = useState(false);
  const [loadingTipos, setLoadingTipos] = useState(false);
  const [etapasFenologicas, setEtapasFenologicas] = useState([]);
  const [plagasCatalogo, setPlagasCatalogo] = useState([]);
  const [productos, setProductos] = useState([]);
  const [unidades, setUnidades] = useState([]);
  const [loadingProductos, setLoadingProductos] = useState(false);

  const fetchVariedades = useCallback(async (cultivoId) => {
    try {
      setLoadingVariedades(true);
      const url = cultivoId
        ? `${getApiBase()}/variedades?cultivo_id=${cultivoId}`
        : `${getApiBase()}/variedades`;
      const data = await fetchAPI(url, { headers: contextHeaders() });
      setVariedades(data.data || []);
    } catch (err) {
      console.error("Error cargando variedades:", err);
      setVariedades([]);
    } finally {
      setLoadingVariedades(false);
    }
  }, []);

  const fetchTiposVariedad = useCallback(async (variedadId) => {
    if (!variedadId) {
      setTiposVariedad([]);
      return;
    }
    try {
      setLoadingTipos(true);
      const data = await fetchAPI(
        `${getApiBase()}/tipos-variedad?variedad_id=${variedadId}`,
        { headers: contextHeaders() },
      );
      setTiposVariedad(data.data || []);
    } catch (err) {
      console.error("Error cargando tipos de variedad:", err);
      setTiposVariedad([]);
    } finally {
      setLoadingTipos(false);
    }
  }, []);

  const fetchEtapasFenologicas = useCallback(async (cultivoId) => {
    if (!cultivoId) {
      setEtapasFenologicas([]);
      return;
    }
    try {
      const data = await fetchAPI(
        `${getApiBase()}/etapas-fenologicas?cultivo_id=${cultivoId}`,
        { headers: contextHeaders() },
      );
      setEtapasFenologicas(data.data || []);
    } catch (err) {
      console.error("Error cargando etapas fenológicas:", err);
      setEtapasFenologicas([]);
    }
  }, []);

  const fetchPlagasCatalogo = useCallback(async () => {
    try {
      const data = await fetchAPI(`${getApiBase()}/plagas`, {
        headers: contextHeaders(),
      });
      setPlagasCatalogo(data.data || []);
    } catch (err) {
      console.error("Error cargando plagas:", err);
      setPlagasCatalogo([]);
    }
  }, []);

  const fetchProductos = useCallback(async (search = "", categoryId = null) => {
    try {
      setLoadingProductos(true);
      const params = new URLSearchParams();
      if (search) params.append("search", search);
      if (categoryId) params.append("category_id", categoryId);
      const data = await fetchAPI(`${getApiBase()}/productos?${params}`, {
        headers: contextHeaders(),
      });
      setProductos(data.data || []);
    } catch (err) {
      console.error("Error cargando productos:", err);
      setProductos([]);
    } finally {
      setLoadingProductos(false);
    }
  }, []);

  const fetchUnidades = useCallback(async () => {
    try {
      const data = await fetchAPI(`${getApiBase()}/unidades`, {
        headers: contextHeaders(),
      });
      setUnidades(data.data || []);
    } catch (err) {
      console.error("Error cargando unidades:", err);
      setUnidades([]);
    }
  }, []);

  return {
    variedades,
    tiposVariedad,
    loadingVariedades,
    loadingTipos,
    fetchVariedades,
    fetchTiposVariedad,
    etapasFenologicas,
    plagasCatalogo,
    productos,
    unidades,
    loadingProductos,
    fetchEtapasFenologicas,
    fetchPlagasCatalogo,
    fetchProductos,
    fetchUnidades,
  };
};
