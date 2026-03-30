import { useState, useCallback, useEffect } from "react";
import { fetchAPI } from "../../../../services/api";

const API_BASE = "/splendidfarms/administration/organizacion/entidades";

const contextHeaders = {
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "operacion-agricola",
  "X-Module-Slug": "cosecha",
  "X-Submodule-Slug": "salidas-campo",
};

/**
 * Hook que carga entidades de tipo EMPAQUE para usar como destinos.
 * Primero obtiene el entity_type_id de código EMPAQUE, luego filtra entidades.
 */
export const useEntidadesEmpaque = () => {
  const [entidades, setEntidades] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchEntidades = useCallback(async () => {
    try {
      setLoading(true);
      // Obtener entity types para encontrar el ID de EMPAQUE
      const typesRes = await fetchAPI(
        "/splendidfarms/administration/organizacion/tipos-entidades",
        { headers: contextHeaders },
      );
      const types = typesRes.data || [];
      const empaqueType = types.find(
        (t) => t.code === "EMPAQUE" || t.slug === "empaque",
      );

      if (!empaqueType) {
        setEntidades([]);
        return;
      }

      const data = await fetchAPI(
        `${API_BASE}?entity_type_id=${empaqueType.id}`,
        { headers: contextHeaders },
      );
      setEntidades(data.data || []);
    } catch (err) {
      console.error("Error cargando entidades empaque:", err);
      setEntidades([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchEntidades();
  }, [fetchEntidades]);

  return {
    entidades,
    loading,
    fetchEntidades,
  };
};
