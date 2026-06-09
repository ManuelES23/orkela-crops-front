import { useState, useEffect, useCallback } from "react";
import { organizationAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";

export const useEntities = (filters = {}) => {
  const [entities, setEntities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { enterprise } = useWorkspace();
  const sameEntityId = (a, b) => String(a) === String(b);

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log("📡 Evento entity en tiempo real:", event);
    const { action, data } = event;

    switch (action) {
      case "created":
        setEntities((prev) => {
          if (prev.find((e) => sameEntityId(e.id, data.id))) return prev;
          return [...prev, data].sort((a, b) => a.name.localeCompare(b.name));
        });
        break;

      case "updated":
        setEntities((prev) =>
          prev.map((e) =>
            sameEntityId(e.id, data.id) ? { ...e, ...data } : e,
          ),
        );
        break;

      case "deleted":
        setEntities((prev) => prev.filter((e) => !sameEntityId(e.id, data.id)));
        break;

      default:
        console.warn("Acción de entity desconocida:", action);
    }
  }, []);

  // Suscribirse a eventos del módulo organización
  useModuleChannel(
    {
      enterprise: enterprise?.slug,
      application: "administration",
      module: "organizacion",
    },
    "entity.updated",
    handleRealtimeEvent,
  );

  useEffect(() => {
    loadEntities();
  }, [filters.branchId, filters.entityTypeId, filters.activeOnly]);

  const loadEntities = useCallback(async () => {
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
  }, [filters]);

  const createEntity = useCallback(async (entityData) => {
    try {
      const response = await organizationAPI.entities.create(entityData);
      // Upsert local para evitar duplicados cuando también llega broadcast
      setEntities((prev) => {
        const nextEntity = response.data;
        if (!nextEntity) return prev;

        const existingIndex = prev.findIndex((e) =>
          sameEntityId(e.id, nextEntity.id),
        );
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = { ...updated[existingIndex], ...nextEntity };
          return updated.sort((a, b) => a.name.localeCompare(b.name));
        }

        return [...prev, nextEntity].sort((a, b) =>
          a.name.localeCompare(b.name),
        );
      });
      return response.data;
    } catch (err) {
      console.error("Error al crear entidad:", err);
      throw err;
    }
  }, []);

  const updateEntity = useCallback(async (id, entityData) => {
    try {
      const response = await organizationAPI.entities.update(id, entityData);
      // Actualización optimista del estado local
      setEntities((prev) =>
        prev.map((e) =>
          sameEntityId(e.id, id) ? { ...e, ...response.data } : e,
        ),
      );
      return response.data;
    } catch (err) {
      console.error("Error al actualizar entidad:", err);
      throw err;
    }
  }, []);

  const deleteEntity = useCallback(async (id) => {
    try {
      await organizationAPI.entities.delete(id);
      // Eliminar del estado local
      setEntities((prev) => prev.filter((e) => !sameEntityId(e.id, id)));
    } catch (err) {
      console.error("Error al eliminar entidad:", err);
      throw err;
    }
  }, []);

  const fetchExternalOptions = useCallback(async (entityTypeId = null) => {
    try {
      const response = await organizationAPI.entities.getExternalOptions({
        entityTypeId,
      });
      return response.data || [];
    } catch (err) {
      console.error("Error al cargar entidades externas disponibles:", err);
      throw err;
    }
  }, []);

  /** Vincula una entidad de otra empresa mediante pivot (sin crear copia). */
  const linkEntity = useCallback(async (entityId) => {
    try {
      const response = await organizationAPI.entities.link(entityId);
      setEntities((prev) => {
        if (prev.find((e) => String(e.id) === String(response.data?.id))) {
          return prev;
        }
        return [...prev, response.data].sort((a, b) =>
          a.name.localeCompare(b.name),
        );
      });
      return response.data;
    } catch (err) {
      console.error("Error al vincular entidad:", err);
      throw err;
    }
  }, []);

  /** Elimina el vínculo de una entidad externa (no la elimina de la BD). */
  const unlinkEntity = useCallback(async (entityId) => {
    try {
      await organizationAPI.entities.unlink(entityId);
      setEntities((prev) =>
        prev.filter((e) => String(e.id) !== String(entityId)),
      );
    } catch (err) {
      console.error("Error al desvincular entidad:", err);
      throw err;
    }
  }, []);

  return {
    entities,
    loading,
    error,
    loadEntities,
    createEntity,
    updateEntity,
    deleteEntity,
    fetchExternalOptions,
    linkEntity,
    unlinkEntity,
  };
};
