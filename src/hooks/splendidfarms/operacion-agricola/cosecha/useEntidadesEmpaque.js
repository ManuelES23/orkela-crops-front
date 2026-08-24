import { useState, useCallback, useEffect } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getApiBase = () =>
  `/${getCurrentEnterpriseSlug()}/administration/organizacion/entidades`;

const contextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "cosecha",
  "X-Submodule-Slug": "salidas-campo",
});

/**
 * Hook que carga entidades de tipo EMPAQUE para usar como destinos.
 * Si se pasa cultivoId, filtra solo empaques que manejan ese cultivo.
 */
export const useEntidadesEmpaque = (cultivoId = null) => {
  const [entidades, setEntidades] = useState([]);
  const [todasEntidades, setTodasEntidades] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchEntidades = useCallback(async () => {
    try {
      setLoading(true);
      // Obtener entity types para encontrar el ID de EMPAQUE
      const typesRes = await fetchAPI(
        `/${getCurrentEnterpriseSlug()}/administration/organizacion/tipos-entidades`,
        { headers: contextHeaders() },
      );
      const types = typesRes.data || [];
      const empaqueType = types.find(
        (t) => t.code === "EMPAQUE" || t.slug === "empaque",
      );

      if (!empaqueType) {
        setEntidades([]);
        setTodasEntidades([]);
        return;
      }

      // Cargar todas las entidades de tipo EMPAQUE
      const allData = await fetchAPI(
        `${getApiBase()}?entity_type_id=${empaqueType.id}`,
        { headers: contextHeaders() },
      );
      const todas = allData.data || [];
      setTodasEntidades(todas);

      // Si hay filtro de cultivo, aplicarlo
      if (cultivoId) {
        const filtradas = todas.filter((e) => {
          const cultivos = e.cultivos || [];
          return cultivos.some((c) => String(c.id) === String(cultivoId));
        });
        setEntidades(filtradas);
      } else {
        setEntidades(todas);
      }
    } catch (err) {
      console.error("Error cargando entidades empaque:", err);
      setEntidades([]);
      setTodasEntidades([]);
    } finally {
      setLoading(false);
    }
  }, [cultivoId]);

  useEffect(() => {
    fetchEntidades();
  }, [fetchEntidades]);

  return {
    entidades,
    todasEntidades,
    loading,
    fetchEntidades,
  };
};
