import { useState, useEffect, useCallback } from "react";
import { fetchAPI } from "../../services/api";
import { useCrmContext } from "./useCrmContext";

/**
 * useCrmCatalogos
 * Carga catálogos de apoyo del CRM (vendedores, regiones, zonas, bodegas).
 * Los endpoints usan el prefijo /crm/catalogos/*.
 */
export const useCrmCatalogos = ({
  cargarVendedores = true,
  cargarRegiones = true,
  cargarZonas = false,
  cargarBodegas = false,
} = {}) => {
  const { getContextHeaders } = useCrmContext();
  const headers = getContextHeaders("catalogos", "catalogos");

  const [vendedores, setVendedores] = useState([]);
  const [regiones, setRegiones] = useState([]);
  const [zonas, setZonas] = useState([]);
  const [bodegas, setBodegas] = useState([]);
  const [loading, setLoading] = useState(false);

  const cargar = useCallback(async () => {
    try {
      setLoading(true);
      const tasks = [];
      if (cargarVendedores)
        tasks.push(
          fetchAPI(`/crm/vendedores?per_page=100`, { headers }).then((r) =>
            setVendedores(r?.data || []),
          ),
        );
      if (cargarRegiones)
        tasks.push(
          fetchAPI(`/crm/regiones?per_page=100`, { headers }).then((r) =>
            setRegiones(r?.data || []),
          ),
        );
      if (cargarZonas)
        tasks.push(
          fetchAPI(`/crm/zonas?per_page=100`, { headers }).then((r) =>
            setZonas(r?.data || []),
          ),
        );
      if (cargarBodegas)
        tasks.push(
          fetchAPI(`/crm/bodegas?per_page=100`, { headers }).then((r) =>
            setBodegas(r?.data || []),
          ),
        );
      await Promise.all(tasks);
    } catch (err) {
      console.error("Error al cargar catálogos CRM:", err);
    } finally {
      setLoading(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    cargar();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const zonasFiltradas = useCallback(
    (regionId) =>
      regionId
        ? zonas.filter((z) => String(z.region_id) === String(regionId))
        : zonas,
    [zonas],
  );

  const bodegasFiltradas = useCallback(
    (zonaId) =>
      zonaId
        ? bodegas.filter((b) => String(b.zona_id) === String(zonaId))
        : bodegas,
    [bodegas],
  );

  return {
    vendedores,
    regiones,
    zonas,
    bodegas,
    loading,
    reload: cargar,
    zonasFiltradas,
    bodegasFiltradas,
  };
};

export default useCrmCatalogos;
