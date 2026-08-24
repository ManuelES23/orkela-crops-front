import { useState, useEffect, useCallback } from "react";
import {
  organizationAPI,
  getCurrentEnterpriseSlug,
} from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";

export const useAreas = (filters = {}) => {
  const [areas, setAreas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { enterprise } = useWorkspace();
  const sameAreaId = (a, b) => String(a) === String(b);

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log("📡 Evento area en tiempo real:", event);
    const { action, data } = event;

    switch (action) {
      case "created":
        setAreas((prev) => {
          if (prev.find((a) => sameAreaId(a.id, data.id))) return prev;
          return [...prev, data].sort((a, b) => a.name.localeCompare(b.name));
        });
        break;

      case "updated":
      case "assigned":
      case "unassigned":
      case "assignment_updated":
        setAreas((prev) =>
          prev.map((a) => (sameAreaId(a.id, data.id) ? { ...a, ...data } : a)),
        );
        break;

      case "deleted":
        setAreas((prev) => prev.filter((a) => !sameAreaId(a.id, data.id)));
        break;

      default:
        console.warn("Acción de area desconocida:", action);
    }
  }, []);

  // Suscribirse a eventos del módulo organización
  useModuleChannel(
    {
      enterprise: enterprise?.slug || getCurrentEnterpriseSlug(),
      application: "administration",
      module: "organizacion",
    },
    "area.updated",
    handleRealtimeEvent,
  );

  useEffect(() => {
    loadAreas();
  }, [filters.activeOnly]);

  const loadAreas = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await organizationAPI.areas.getAll(filters);
      setAreas(response.data || []);
      return response.data;
    } catch (err) {
      console.error("Error al cargar áreas:", err);
      setError(err.message);
      setAreas([]);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createArea = async (areaData) => {
    try {
      const response = await organizationAPI.areas.create(areaData);
      setAreas((prev) => {
        const nextArea = response.data;
        if (!nextArea) return prev;

        const existingIndex = prev.findIndex((a) =>
          sameAreaId(a.id, nextArea.id),
        );
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = { ...updated[existingIndex], ...nextArea };
          return updated.sort((a, b) => a.name.localeCompare(b.name));
        }

        return [...prev, nextArea].sort((a, b) => a.name.localeCompare(b.name));
      });
      return response.data;
    } catch (err) {
      console.error("Error al crear área:", err);
      throw err;
    }
  };

  const updateArea = async (id, areaData) => {
    try {
      const response = await organizationAPI.areas.update(id, areaData);
      // Actualización optimista del estado local
      setAreas((prev) =>
        prev.map((a) =>
          sameAreaId(a.id, id) ? { ...a, ...response.data } : a,
        ),
      );
      return response.data;
    } catch (err) {
      console.error("Error al actualizar área:", err);
      throw err;
    }
  };

  const deleteArea = async (id) => {
    try {
      await organizationAPI.areas.delete(id);
      // Eliminar del estado local
      setAreas((prev) => prev.filter((a) => !sameAreaId(a.id, id)));
    } catch (err) {
      console.error("Error al eliminar área:", err);
      throw err;
    }
  };

  // Asignar área a una entidad
  const assignToEntity = async (areaId, entityId, assignmentData = {}) => {
    try {
      const response = await organizationAPI.areas.assignToEntity(areaId, {
        entity_id: entityId,
        ...assignmentData,
      });
      // Actualizar el estado local
      setAreas((prev) =>
        prev.map((a) =>
          sameAreaId(a.id, areaId) ? { ...a, ...response.data } : a,
        ),
      );
      return response.data;
    } catch (err) {
      console.error("Error al asignar área:", err);
      throw err;
    }
  };

  // Desasignar área de una entidad
  const unassignFromEntity = async (areaId, entityId) => {
    try {
      const response = await organizationAPI.areas.unassignFromEntity(
        areaId,
        entityId,
      );
      // Actualizar el estado local
      setAreas((prev) =>
        prev.map((a) =>
          sameAreaId(a.id, areaId) ? { ...a, ...response.data } : a,
        ),
      );
      return response.data;
    } catch (err) {
      console.error("Error al desasignar área:", err);
      throw err;
    }
  };

  // Actualizar datos de la asignación
  const updateAssignment = async (areaId, entityId, assignmentData) => {
    try {
      const response = await organizationAPI.areas.updateAssignment(
        areaId,
        entityId,
        assignmentData,
      );
      // Actualizar el estado local
      setAreas((prev) =>
        prev.map((a) =>
          sameAreaId(a.id, areaId) ? { ...a, ...response.data } : a,
        ),
      );
      return response.data;
    } catch (err) {
      console.error("Error al actualizar asignación:", err);
      throw err;
    }
  };

  // Obtener áreas de una entidad específica
  const getAreasByEntity = async (entityId) => {
    try {
      const response = await organizationAPI.areas.getByEntity(entityId);
      return response.data || [];
    } catch (err) {
      console.error("Error al cargar áreas de entidad:", err);
      throw err;
    }
  };

  return {
    areas,
    loading,
    error,
    loadAreas,
    createArea,
    updateArea,
    deleteArea,
    assignToEntity,
    unassignFromEntity,
    updateAssignment,
    getAreasByEntity,
  };
};
