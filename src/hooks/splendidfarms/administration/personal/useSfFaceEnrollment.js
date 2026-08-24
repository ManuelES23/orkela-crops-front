import { useState, useCallback } from "react";
import { fetchAPI, getCurrentEnterpriseSlug } from "../../../../services/api";

const getBaseUrl = () =>
  `/${getCurrentEnterpriseSlug()}/administration/personal/empleados`;

const getContextHeaders = () => ({
  "X-Enterprise-Slug": getCurrentEnterpriseSlug(),
  "X-Application-Slug": "administration",
  "X-Module-Slug": "personal",
  "X-Submodule-Slug": "empleados",
});

/**
 * Hook para enrolar/revocar la plantilla facial de un empleado SF.
 * FormData: claves en snake_case manual (no pasa por la conversión de fetchAPI).
 */
export const useSfFaceEnrollment = () => {
  const [enrolling, setEnrolling] = useState(false);

  const enroll = useCallback(
    async (employeeId, { photoBlob, consentSigned, consentFile = null }) => {
      setEnrolling(true);
      try {
        const data = new FormData();
        data.append("photo", photoBlob, "face.jpg");
        data.append("consent_signed", consentSigned ? "1" : "0");
        if (consentFile) data.append("consent_document", consentFile);

        return await fetchAPI(`${getBaseUrl()}/${employeeId}/face-template`, {
          method: "POST",
          body: data,
          headers: getContextHeaders(),
        });
      } finally {
        setEnrolling(false);
      }
    },
    [],
  );

  const revoke = useCallback(async (employeeId) => {
    setEnrolling(true);
    try {
      return await fetchAPI(`${getBaseUrl()}/${employeeId}/face-template`, {
        method: "DELETE",
        headers: getContextHeaders(),
      });
    } finally {
      setEnrolling(false);
    }
  }, []);

  return { enrolling, enroll, revoke };
};

export default useSfFaceEnrollment;
