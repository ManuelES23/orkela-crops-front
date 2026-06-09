import { useState, useEffect, useCallback } from "react";
import { organizationAPI } from "../../../../services/api";
import { useModuleChannel } from "../../../sistema/useEcho";
import { useWorkspace } from "../../../../contexts/WorkspaceContext";

export const useBranches = () => {
  const [branches, setBranches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { enterprise } = useWorkspace();

  const sameBranchId = (a, b) => String(a) === String(b);

  // Handler para eventos en tiempo real
  const handleRealtimeEvent = useCallback((event) => {
    console.log("📡 Evento branch en tiempo real:", event);
    const { action, data } = event;

    switch (action) {
      case "created":
        setBranches((prev) => {
          if (prev.find((b) => sameBranchId(b.id, data.id))) return prev;
          return [...prev, data].sort((a, b) => {
            if (a.isMain !== b.isMain) return b.isMain ? 1 : -1;
            return a.name.localeCompare(b.name);
          });
        });
        break;

      case "updated":
        setBranches((prev) =>
          prev.map((b) =>
            sameBranchId(b.id, data.id) ? { ...b, ...data } : b,
          ),
        );
        break;

      case "deleted":
        setBranches((prev) => prev.filter((b) => !sameBranchId(b.id, data.id)));
        break;

      default:
        console.warn("Acción de branch desconocida:", action);
    }
  }, []);

  // Suscribirse a eventos del módulo organización
  useModuleChannel(
    {
      enterprise: enterprise?.slug,
      application: "administration",
      module: "organizacion",
    },
    "branch.updated",
    handleRealtimeEvent,
  );

  useEffect(() => {
    loadBranches();
  }, []);

  const loadBranches = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await organizationAPI.branches.getAll();
      setBranches(response.data || []);
      return response.data;
    } catch (err) {
      console.error("Error al cargar sucursales:", err);
      setError(err.message);
      setBranches([]);
      return [];
    } finally {
      setLoading(false);
    }
  };

  const createBranch = async (branchData) => {
    try {
      const response = await organizationAPI.branches.create(branchData);
      // Evitar duplicados cuando también llega el evento realtime de creación.
      setBranches((prev) => {
        if (prev.find((b) => sameBranchId(b.id, response.data?.id))) {
          return prev;
        }

        return [...prev, response.data].sort((a, b) =>
          a.name.localeCompare(b.name),
        );
      });
      return response.data;
    } catch (err) {
      console.error("Error al crear sucursal:", err);
      throw err;
    }
  };

  const updateBranch = async (id, branchData) => {
    try {
      const response = await organizationAPI.branches.update(id, branchData);
      // Actualización optimista del estado local
      setBranches((prev) =>
        prev.map((b) =>
          sameBranchId(b.id, id) ? { ...b, ...response.data } : b,
        ),
      );
      return response.data;
    } catch (err) {
      console.error("Error al actualizar sucursal:", err);
      throw err;
    }
  };

  const deleteBranch = async (id) => {
    try {
      await organizationAPI.branches.delete(id);
      // Eliminar del estado local
      setBranches((prev) => prev.filter((b) => !sameBranchId(b.id, id)));
    } catch (err) {
      console.error("Error al eliminar sucursal:", err);
      throw err;
    }
  };

  return {
    branches,
    loading,
    error,
    loadBranches,
    createBranch,
    updateBranch,
    deleteBranch,
  };
};
