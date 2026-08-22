import { useState, useCallback, useEffect } from "react";
import { settingsAPI } from "../../services/api";

/**
 * Hook para la configuración global del sistema (panel de administración).
 */
export const useSettings = () => {
  const [groups, setGroups] = useState(null);
  const [systemInfo, setSystemInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const response = await settingsAPI.getAll();
      const data = response.data || response;
      setGroups(data.groups || {});
      setSystemInfo(data.systemInfo || null);
      return data;
    } finally {
      setLoading(false);
    }
  }, []);

  const save = useCallback(async (changedSettings) => {
    setSaving(true);
    try {
      const response = await settingsAPI.update(changedSettings);
      const data = response.data || response;
      setGroups(data.groups || {});
      setSystemInfo(data.systemInfo || null);
      return data;
    } finally {
      setSaving(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  return { groups, systemInfo, loading, saving, load, save };
};

export default useSettings;
