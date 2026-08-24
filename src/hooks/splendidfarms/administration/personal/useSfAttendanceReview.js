import { useCallback, useState } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const REVIEWABLE_STATUSES = ["low_confidence", "mismatch", "no_template"];

const getContextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "administration",
  "X-Module-Slug": "personal",
  "X-Submodule-Slug": "revision-asistencia",
});

/**
 * Bandeja de revisión RH: lista los chequeos de campo pendientes de
 * resolución humana y expone aprobar/rechazar (con reasignación opcional de
 * empleado). Sin tiempo real (Reverb) — el volumen esperado no lo justifica.
 */
export const useSfAttendanceReview = (enterpriseId) => {
  const [checks, setChecks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadChecks = useCallback(async () => {
    if (!enterpriseId) return;

    setLoading(true);
    setError(null);
    try {
      const results = await Promise.all(
        REVIEWABLE_STATUSES.map((status) =>
          fetchAPI(
            `/${getCurrentEnterpriseSlug()}/administration/personal/field-checks?enterprise_id=${enterpriseId}&verification_status=${status}&per_page=100`,
            { headers: getContextHeaders() },
          ),
        ),
      );

      const merged = results.flatMap((r) => r?.data?.data ?? []);
      merged.sort(
        (a, b) => new Date(b.checkedAt || b.checked_at) - new Date(a.checkedAt || a.checked_at),
      );
      setChecks(merged);
    } catch (err) {
      setError(err.message || "No se pudieron cargar los chequeos pendientes de revisión.");
    } finally {
      setLoading(false);
    }
  }, [enterpriseId]);

  const review = useCallback(
    async (checkId, decision, sfEmployeeId = undefined) => {
      const response = await fetchAPI(
        `/${getCurrentEnterpriseSlug()}/administration/personal/field-checks/${checkId}/review`,
        {
          method: "POST",
          headers: getContextHeaders(),
          body: JSON.stringify({
            decision,
            ...(sfEmployeeId !== undefined ? { sfEmployeeId } : {}),
          }),
        },
      );

      if (response.success) {
        setChecks((prev) => prev.filter((c) => c.id !== checkId));
      }

      return response;
    },
    [],
  );

  return { checks, loading, error, loadChecks, review };
};
