import { useState, useEffect, useCallback } from "react";
import { organizationAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";

export const useEntityTypes = () => {
  const [entityTypes, setEntityTypes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { enterprise } = useWorkspace();

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log("📡 Evento entity-type en tiempo real:", event);
    const { action, data } = event;

    switch (action) {
      case "created":
        setEntityTypes((prev) => {
          if (prev.find((et) => et.id === data.id)) return prev;
          return [...prev, data].sort(
            (a, b) => a.order - b.order || a.name.localeCompare(b.name),
          );
        });
        break;

      case "updated":
        setEntityTypes((prev) =>
          prev.map((et) => (et.id === data.id ? { ...et, ...data } : et)),
        );
        break;

      case "deleted":
        setEntityTypes((prev) => prev.filter((et) => et.id !== data.id));
        break;

      default:
        console.warn("Acción de entity-type desconocida:", action);
    }
  }, []);

  // Suscribirse a eventos del módulo organización
  useModuleChannel(
    {
      enterprise: enterprise?.slug || "splendidfarms",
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
      // Agregar al estado local
      setEntityTypes((prev) =>
        [...prev, response.data].sort((a, b) => a.name.localeCompare(b.name)),
      );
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
        prev.map((t) => (t.id === id ? { ...t, ...response.data } : t)),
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
      setEntityTypes((prev) => prev.filter((t) => t.id !== id));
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
