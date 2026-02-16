import { useState, useCallback, useEffect, useRef } from "react";

const API_URL =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api";

/**
 * Hook para el checador de asistencia (kiosco/terminal)
 * NO usa autenticación Sanctum - es endpoint público
 */
export const useTimeClock = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [lastCheck, setLastCheck] = useState(null);
  const [serverTime, setServerTime] = useState(null);
  const [todayChecks, setTodayChecks] = useState([]);
  const timeInterval = useRef(null);

  // Fetch sin autenticación
  const fetchPublic = async (endpoint, options = {}) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        ...options.headers,
      },
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Error en la petición");
    }

    return data;
  };

  // Checar por código QR
  const checkByQR = useCallback(async (qrCode, deviceId = null) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetchPublic("/checador/qr", {
        method: "POST",
        body: JSON.stringify({
          qr_code: qrCode,
          device_id: deviceId,
        }),
      });

      // Normalizar respuesta para el frontend
      const normalizedResponse = {
        success: response.success,
        type: response.type,
        message: response.message,
        employee: response.data?.employee,
        time: response.data?.check_time || response.data?.check_out_time,
        lateMinutes: response.data?.late_minutes || 0,
        hoursWorked: response.data?.hours_worked,
      };

      setLastCheck(normalizedResponse);
      await loadTodayChecks();
      return normalizedResponse;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Checar por PIN
  const checkByPIN = useCallback(
    async (employeeNumber, pin, deviceId = null) => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetchPublic("/checador/pin", {
          method: "POST",
          body: JSON.stringify({
            employee_number: employeeNumber,
            pin: pin,
            device_id: deviceId,
          }),
        });

        // Normalizar respuesta para el frontend
        const normalizedResponse = {
          success: response.success,
          type: response.type,
          message: response.message,
          employee: response.data?.employee,
          time: response.data?.check_time || response.data?.check_out_time,
          lateMinutes: response.data?.late_minutes || 0,
          hoursWorked: response.data?.hours_worked,
        };

        setLastCheck(normalizedResponse);
        await loadTodayChecks();
        return normalizedResponse;
      } catch (err) {
        setError(err.message);
        throw err;
      } finally {
        setLoading(false);
      }
    },
    [],
  );

  // Obtener estado de un empleado
  const getStatus = useCallback(async (qrCodeOrNumber, isQR = true) => {
    try {
      setLoading(true);
      setError(null);

      const params = isQR
        ? `?qr_code=${qrCodeOrNumber}`
        : `?employee_number=${qrCodeOrNumber}`;

      const response = await fetchPublic(`/checador/status${params}`);
      return response.data;
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  // Obtener hora del servidor
  const loadServerTime = useCallback(async () => {
    try {
      const response = await fetchPublic("/checador/server-time");
      setServerTime(response.data);
      return response.data;
    } catch (err) {
      console.error("Error obteniendo hora del servidor:", err);
      return null;
    }
  }, []);

  // Obtener checadas del día
  const loadTodayChecks = useCallback(async (enterpriseId = null) => {
    try {
      const params = enterpriseId ? `?enterprise_id=${enterpriseId}` : "";
      const response = await fetchPublic(`/checador/today-checks${params}`);
      setTodayChecks(response.data || []);
      return response.data;
    } catch (err) {
      console.error("Error obteniendo checadas:", err);
      return [];
    }
  }, []);

  // Sincronizar hora con el servidor cada minuto
  useEffect(() => {
    loadServerTime();
    loadTodayChecks();

    timeInterval.current = setInterval(() => {
      loadServerTime();
    }, 60000); // Cada minuto

    return () => {
      if (timeInterval.current) {
        clearInterval(timeInterval.current);
      }
    };
  }, [loadServerTime, loadTodayChecks]);

  // Limpiar último check después de 5 segundos
  useEffect(() => {
    if (lastCheck) {
      const timeout = setTimeout(() => {
        setLastCheck(null);
      }, 5000);
      return () => clearTimeout(timeout);
    }
  }, [lastCheck]);

  return {
    loading,
    error,
    lastCheck,
    serverTime,
    todayChecks,
    checkByQR,
    checkByPIN,
    getStatus,
    loadServerTime,
    loadTodayChecks,
    clearLastCheck: () => setLastCheck(null),
    clearError: () => setError(null),
  };
};

export default useTimeClock;
