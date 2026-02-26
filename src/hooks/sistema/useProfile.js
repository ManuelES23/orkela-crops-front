import { useState, useCallback } from "react";
import { profileAPI } from "../../services/api";
import { useAlert } from "../../contexts/AlertContext";

/**
 * Hook para gestionar el perfil del usuario
 */
export const useProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const alert = useAlert();

  // Cargar perfil
  const loadProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await profileAPI.get();
      setProfile(response.data || response);
      return response.data || response;
    } catch (err) {
      setError(err.message);
      console.error("Error loading profile:", err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Actualizar perfil
  const updateProfile = useCallback(
    async (data) => {
      setLoading(true);
      try {
        const response = await profileAPI.update(data);
        // Actualizar solo datos del usuario en el profile
        setProfile((prev) => ({
          ...prev,
          user: response.data || response,
        }));
        alert.success("Perfil actualizado correctamente");
        return response.data || response;
      } catch (err) {
        alert.error(err.message || "Error al actualizar perfil");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [alert],
  );

  // Cambiar contraseña
  const changePassword = useCallback(
    async (data) => {
      setLoading(true);
      try {
        await profileAPI.changePassword(data);
        alert.success("Contraseña actualizada correctamente");
        return true;
      } catch (err) {
        alert.error(err.message || "Error al cambiar contraseña");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [alert],
  );

  // Solicitar vacaciones
  const requestVacation = useCallback(
    async (data) => {
      setLoading(true);
      try {
        const response = await profileAPI.requestVacation(data);
        alert.success("Solicitud de vacaciones enviada correctamente");
        // Recargar perfil para actualizar balance
        await loadProfile();
        return response.data || response;
      } catch (err) {
        alert.error(err.message || "Error al solicitar vacaciones");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [alert, loadProfile],
  );

  // Cancelar solicitud de vacaciones
  const cancelVacationRequest = useCallback(
    async (requestId) => {
      setLoading(true);
      try {
        await profileAPI.cancelVacationRequest(requestId);
        alert.success("Solicitud cancelada");
        // Recargar perfil para actualizar balance
        await loadProfile();
        return true;
      } catch (err) {
        alert.error(err.message || "Error al cancelar solicitud");
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [alert, loadProfile],
  );

  // Obtener historial de vacaciones
  const getVacationHistory = useCallback(async () => {
    try {
      const response = await profileAPI.getVacationHistory();
      return response.data || response;
    } catch (err) {
      console.error("Error loading vacation history:", err);
      return null;
    }
  }, []);

  return {
    profile,
    loading,
    error,
    loadProfile,
    updateProfile,
    changePassword,
    requestVacation,
    cancelVacationRequest,
    getVacationHistory,
  };
};

export default useProfile;
