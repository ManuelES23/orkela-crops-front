import { useState, useEffect, useCallback } from "react";
import { organizationAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";

export const useEntities = (filters = {}) => {
  const [entities, setEntities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { enterprise } = useWorkspace();

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log("📡 Evento entity en tiempo real:", event);
    const { action, data } = event;

    switch (action) {
      case "created":
        setEntities((prev) => {
          if (prev.find((e) => e.id === data.id)) return prev;
          return [...prev, data].sort((a, b) => a.name.localeCompare(b.name));
        });
        break;

      case "updated":
        setEntities((prev) =>
          prev.map((e) => (e.id === data.id ? { ...e, ...data } : e)),
        );
        break;

      case "deleted":
        setEntities((prev) => prev.filter((e) => e.id !== data.id));
        break;

      default:
        console.warn("Acción de entity desconocida:", action);
    }
  }, []);

  // Suscribirse a eventos del módulo organización
  useModuleChannel(
    {
      enterprise: enterprise?.slug || "splendidfarms",
      application: "administration",
      module: "organizacion",
    },
    "entity.updated",
    handleRealtimeEvent,
  );

  useEffect(() => {
    loadEntities();
  }, [filters.branchId, filters.entityTypeId, filters.activeOnly]);

  const loadEntities = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await organizationAPI.entities.getAll(filters);
      setEntities(response.data || []);
      return response.data;
    } catch (err) {
      console.error("Error al cargar entidades:", err);
      setError(err.message);
      setEntities([]);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createEntity = async (entityData) => {
    try {
      const response = await organizationAPI.entities.create(entityData);
      // Agregar al estado local
      setEntities((prev) =>
        [...prev, response.data].sort((a, b) => a.name.localeCompare(b.name)),
      );
      return response.data;
    } catch (err) {
      console.error("Error al crear entidad:", err);
      throw err;
    }
  };

  const updateEntity = async (id, entityData) => {
    try {
      const response = await organizationAPI.entities.update(id, entityData);
      // Actualización optimista del estado local
      setEntities((prev) =>
        prev.map((e) => (e.id === id ? { ...e, ...response.data } : e)),
      );
      return response.data;
    } catch (err) {
      console.error("Error al actualizar entidad:", err);
      throw err;
    }
  };

  const deleteEntity = async (id) => {
    try {
      await organizationAPI.entities.delete(id);
      // Eliminar del estado local
      setEntities((prev) => prev.filter((e) => e.id !== id));
    } catch (err) {
      console.error("Error al eliminar entidad:", err);
      throw err;
    }
  };

  const fetchExternalOptions = async (entityTypeId = null) => {
    try {
      const response = await organizationAPI.entities.getExternalOptions({
        entityTypeId,
      });
      return response.data || [];
    } catch (err) {
      console.error("Error al cargar entidades externas disponibles:", err);
      throw err;
    }
  };

  return {
    entities,
    loading,
    error,
    loadEntities,
    createEntity,
    updateEntity,
    deleteEntity,
    fetchExternalOptions,
  };
};
