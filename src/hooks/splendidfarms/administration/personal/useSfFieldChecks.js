// sentinel-front/src/hooks/splendidfarms/administration/personal/useSfFieldChecks.js
import { useState, useEffect, useCallback, useRef } from "react";
import { fetchAPI } from "../../../../services/api";
import {
  saveCrewPackage,
  getCrewPackage,
  enqueueCheck,
  getPendingChecks,
  removeCheck,
  countPendingChecks,
} from "../../../../services/fieldChecksDB";
import {
  loadModels,
  detectFaceWithLandmarks,
  findBestMatch,
} from "../../../../services/faceMatcher";

const BASE_URL = "/splendidfarms/administration/personal/field-checks";
// Umbral solo para retroalimentación de UI en el cliente (mostrar "confiable" o pedir
// confirmación manual). El servidor SIEMPRE revalida el embedding desde la foto contra
// su propio config('biometrics.match_threshold') — este valor no es la decisión final.
const MATCH_DISTANCE_THRESHOLD = 0.5;
const SYNC_BATCH_SIZE = 10;

const getContextHeaders = () => ({
  "X-Enterprise-Slug": "splendidfarms",
  "X-Application-Slug": "administration",
  "X-Module-Slug": "personal",
  "X-Submodule-Slug": "checador-campo",
});

function blobToBase64(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export const useSfFieldChecks = (enterpriseId) => {
  const [modelsReady, setModelsReady] = useState(false);
  const [crewReady, setCrewReady] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const crewCacheRef = useRef([]);

  const refreshPendingCount = useCallback(async () => {
    setPendingCount(await countPendingChecks());
  }, []);

  useEffect(() => {
    loadModels().then(() => setModelsReady(true));

    getCrewPackage().then((employees) => {
      if (employees.length > 0) {
        crewCacheRef.current = employees;
        setCrewReady(true);
      }
    });

    refreshPendingCount();

    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    return () => {
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
    };
  }, [refreshPendingCount]);

  const downloadCrewPackage = useCallback(async () => {
    const response = await fetchAPI(
      `${BASE_URL}/crew-package?enterprise_id=${enterpriseId}`,
      { headers: getContextHeaders() },
    );
    const employees = response.data.employees;
    await saveCrewPackage(employees, {
      modelVersion: response.data.modelVersion,
      generatedAt: response.data.generatedAt,
      enterpriseId,
    });
    crewCacheRef.current = employees;
    setCrewReady(true);
    return employees;
  }, [enterpriseId]);

  const recognize = useCallback(async (videoElement) => {
    const detection = await detectFaceWithLandmarks(videoElement);
    if (!detection) return null;

    const match = findBestMatch(
      Array.from(detection.descriptor),
      crewCacheRef.current,
    );
    if (!match) return null;

    return {
      employeeId: match.employeeId,
      distance: match.distance,
      confident: match.distance <= MATCH_DISTANCE_THRESHOLD,
      landmarks: detection.landmarks,
    };
  }, []);

  const enqueueLocalCheck = useCallback(
    async ({
      sfEmployeeId,
      type,
      photoBlob,
      clientConfidence,
      manualOverride = false,
      latitude = null,
      longitude = null,
    }) => {
      const clientUuid = crypto.randomUUID();
      await enqueueCheck({
        clientUuid,
        sfEmployeeId,
        type,
        checkedAt: new Date().toISOString(),
        evidencePhotoBlob: photoBlob,
        clientConfidence,
        manualOverride,
        latitude,
        longitude,
        deviceInfo: { userAgent: navigator.userAgent },
      });
      await refreshPendingCount();
      return clientUuid;
    },
    [refreshPendingCount],
  );

  const syncPending = useCallback(async () => {
    const pending = await getPendingChecks();
    let synced = 0;
    let failed = 0;

    for (let i = 0; i < pending.length; i += SYNC_BATCH_SIZE) {
      const batch = pending.slice(i, i + SYNC_BATCH_SIZE);
      const checks = await Promise.all(
        batch.map(async (item) => ({
          clientUuid: item.clientUuid,
          sfEmployeeId: item.sfEmployeeId,
          type: item.type,
          checkedAt: item.checkedAt,
          evidencePhoto: await blobToBase64(item.evidencePhotoBlob),
          clientConfidence: item.clientConfidence,
          manualOverride: item.manualOverride,
          latitude: item.latitude,
          longitude: item.longitude,
          deviceInfo: item.deviceInfo,
        })),
      );

      // Nota: fetchAPI (src/services/api.js) serializa este body con JSON.stringify y lo pasa
      // por toSnakeCase (src/utils/caseConverter.js), que SÍ recorre arrays anidados
      // (Array.isArray(obj) -> obj.map(toSnakeCase)) ademas de objetos anidados, asi que cada
      // elemento de `checks` llega al backend en snake_case (client_uuid, sf_employee_id, etc.)
      // sin necesidad de conversion manual. Confirmado leyendo caseConverter.js y
      // SfFieldCheckController::sync (valida checks.*.client_uuid, checks.*.sf_employee_id, etc.).
      try {
        const response = await fetchAPI(`${BASE_URL}/sync`, {
          method: "POST",
          headers: getContextHeaders(),
          body: JSON.stringify({ enterpriseId: enterpriseId, checks }),
        });

        for (const result of response.data.results) {
          if (result.status === "accepted" || result.status === "duplicate") {
            await removeCheck(result.clientUuid);
            synced += 1;
          } else {
            failed += 1;
          }
        }
      } catch {
        failed += batch.length;
      }
    }

    await refreshPendingCount();
    return { synced, failed };
  }, [enterpriseId, refreshPendingCount]);

  return {
    modelsReady,
    crewReady,
    pendingCount,
    isOnline,
    downloadCrewPackage,
    recognize,
    enqueueLocalCheck,
    syncPending,
  };
};

export default useSfFieldChecks;
