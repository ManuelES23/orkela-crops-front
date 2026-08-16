import { useEffect, useState } from "react";
import { API_URL, STORAGE_KEYS } from "../../config/api.config";

/**
 * Carga una imagen protegida (requiere el token Bearer de Sanctum) y expone
 * un blob: URL utilizable en <img src>. fetchAPI() no sirve aquí porque
 * siempre parsea la respuesta como JSON (services/api.js) — este hook hace
 * su propio fetch() esperando un binario.
 */
export const useProtectedImage = (url) => {
  const [blobUrl, setBlobUrl] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!url) {
      setBlobUrl(null);
      return;
    }

    let cancelled = false;
    let localBlobUrl = null;

    const load = async () => {
      setLoading(true);
      setError(null);
      try {
        const token = localStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
        const response = await fetch(`${API_URL}${url}`, {
          headers: {
            Accept: "image/jpeg",
            ...(token && { Authorization: `Bearer ${token}` }),
          },
        });

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "La foto ya no está disponible."
              : "No se pudo cargar la foto.",
          );
        }

        const blob = await response.blob();
        if (cancelled) return;

        localBlobUrl = URL.createObjectURL(blob);
        setBlobUrl(localBlobUrl);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    load();

    return () => {
      cancelled = true;
      if (localBlobUrl) URL.revokeObjectURL(localBlobUrl);
    };
  }, [url]);

  return { blobUrl, loading, error };
};
