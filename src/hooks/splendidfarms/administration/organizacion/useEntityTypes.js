import { useState, useEffect, useCallback } from "react";
import { organizationAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";

export const useEntityTypes = () => {
  const [entityTypes, setEntityTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { enterprise } = useWorkspace();
  const sameEntityTypeId = (a, b) => String(a) === String(b);

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log("📡 Evento entity-type en tiempo real:", event);
    const { action, data } = event;

    switch (action) {
      case "created":
        setEntityTypes((prev) => {
          if (prev.find((et) => sameEntityTypeId(et.id, data.id))) return prev;
          return [...prev, data].sort(
            (a, b) => a.order - b.order || a.name.localeCompare(b.name),
          );
        });
        break;

      case "updated":
        setEntityTypes((prev) =>
          prev.map((et) =>
            sameEntityTypeId(et.id, data.id) ? { ...et, ...data } : et,
          ),
        );
        break;

      case "deleted":
        setEntityTypes((prev) =>
          prev.filter((et) => !sameEntityTypeId(et.id, data.id)),
        );
        break;

      default:
        console.warn("Acción de entity-type desconocida:", action);
    }
  }, []);

  // Suscribirse a eventos del módulo organización
  useModuleChannel(
    {
      enterprise: enterprise?.slug,
      application: "administration",
      module: "organizacion",
    },
    "entity-type.updated",
    handleRealtimeEvent,
  );

  useEffect(() => {
    loadEntityTypes();
  }, []);

  const loadEntityTypes = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await organizationAPI.entityTypes.getAll();
      setEntityTypes(response.data || []);
      return response.data;
    } catch (err) {
      console.error("Error al cargar tipos de entidades:", err);
      setError(err.message);
      setEntityTypes([]);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createEntityType = async (typeData) => {
    try {
      const response = await organizationAPI.entityTypes.create(typeData);
      // Upsert local para evitar duplicados por diferencias de tipo en id
      setEntityTypes((prev) => {
        const nextType = response.data;
        if (!nextType) return prev;

        const existingIndex = prev.findIndex((et) =>
          sameEntityTypeId(et.id, nextType.id),
        );
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = { ...updated[existingIndex], ...nextType };
          return updated.sort((a, b) => a.name.localeCompare(b.name));
        }

        return [...prev, nextType].sort((a, b) => a.name.localeCompare(b.name));
      });
      return response.data;
    } catch (err) {
      console.error("Error al crear tipo de entidad:", err);
      throw err;
    }
  };

  const updateEntityType = async (id, typeData) => {
    try {
      const response = await organizationAPI.entityTypes.update(id, typeData);
      // Actualización optimista del estado local
      setEntityTypes((prev) =>
        prev.map((t) =>
          sameEntityTypeId(t.id, id) ? { ...t, ...response.data } : t,
        ),
      );
      return response.data;
    } catch (err) {
      console.error("Error al actualizar tipo de entidad:", err);
      throw err;
    }
  };

  const deleteEntityType = async (id) => {
    try {
      await organizationAPI.entityTypes.delete(id);
      // Eliminar del estado local
      setEntityTypes((prev) => prev.filter((t) => !sameEntityTypeId(t.id, id)));
    } catch (err) {
      console.error("Error al eliminar tipo de entidad:", err);
      throw err;
    }
  };

  return {
    entityTypes,
    loading,
    error,
    loadEntityTypes,
    createEntityType,
    updateEntityType,
    deleteEntityType,
  };
};
