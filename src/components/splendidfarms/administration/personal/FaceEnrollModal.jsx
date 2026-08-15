import { useState, useRef, useEffect, useCallback } from "react";
import { Camera, Upload, RefreshCw, ShieldCheck, Trash2 } from "lucide-react";
import { Modal, Button } from "../../../sistema";
import { useAlert } from "../../../../contexts/AlertContext";
import { useConfirm } from "../../../../contexts/ConfirmContext";
import { useSfFaceEnrollment } from "../../../../hooks/splendidfarms/administration/personal";

/**
 * Modal de enrolamiento de plantilla facial.
 * Captura con cámara o archivo; exige consentimiento firmado.
 * La validación de "hay un rostro" la hace el servidor (servicio face-service).
 */
export const FaceEnrollModal = ({ isOpen, employee, onClose, onEnrolled }) => {
  const alert = useAlert();
  const { confirm } = useConfirm();
  const { enrolling, enroll, revoke } = useSfFaceEnrollment();

  const [source, setSource] = useState("camera"); // camera | file
  const [photoBlob, setPhotoBlob] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [consentSigned, setConsentSigned] = useState(false);
  const [consentFile, setConsentFile] = useState(null);
  const [cameraError, setCameraError] = useState(null);

  const videoRef = useRef(null);
  const streamRef = useRef(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
  }, []);

  // La adquisición del stream vive directamente en el efecto (en vez de en un
  // useCallback aparte) para que la asignación a setCameraError ocurra sólo
  // dentro del .then()/.catch() de la promesa — nunca de forma síncrona en
  // el cuerpo del efecto (react-hooks/set-state-in-effect) — y para que la
  // función de limpieza pueda marcar la petición como cancelada (`aborted`)
  // si el modal se cierra mientras el permiso del navegador sigue pendiente.
  // No hay otros call sites de la adquisición de cámara fuera de este efecto.
  useEffect(() => {
    if (!(isOpen && source === "camera" && !photoBlob)) return undefined;
    const controller = new AbortController();
    navigator.mediaDevices
      .getUserMedia({
        video: { facingMode: "user", width: { ideal: 640 }, height: { ideal: 480 } },
      })
      .then((stream) => {
        if (controller.signal.aborted) {
          // El modal se cerró (o cambiaron las condiciones) mientras el
          // permiso del navegador seguía pendiente: no dejar el stream vivo
          // sin referencia — pararlo de inmediato.
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) videoRef.current.srcObject = stream;
        setCameraError(null);
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setCameraError(
            "No se pudo acceder a la cámara. Revisa permisos del navegador o usa la opción de subir archivo.",
          );
        }
      });
    return () => {
      controller.abort();
      stopCamera();
    };
  }, [isOpen, source, photoBlob, stopCamera]);

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video || !video.videoWidth || !video.videoHeight) return;
    const canvas = document.createElement("canvas");
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    canvas.getContext("2d").drawImage(video, 0, 0);
    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        setPhotoBlob(blob);
        setPhotoPreview(URL.createObjectURL(blob));
        stopCamera();
      },
      "image/jpeg",
      0.9,
    );
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoBlob(file);
    setPhotoPreview(URL.createObjectURL(file));
  };

  const resetPhoto = () => {
    if (photoPreview) URL.revokeObjectURL(photoPreview);
    setPhotoBlob(null);
    setPhotoPreview(null);
  };

  const handleClose = () => {
    stopCamera();
    resetPhoto();
    setConsentSigned(false);
    setConsentFile(null);
    onClose();
  };

  const handleEnroll = async () => {
    if (!photoBlob || !consentSigned) return;
    try {
      await enroll(employee.id, { photoBlob, consentSigned, consentFile });
      alert.success("Plantilla facial enrolada correctamente");
      onEnrolled?.();
      handleClose();
    } catch (err) {
      alert.error(err.message || "Error al enrolar la plantilla facial");
    }
  };

  const handleRevoke = async () => {
    const ok = await confirm({
      title: "Revocar plantilla facial",
      message:
        "¿Revocar la plantilla facial de este empleado? Dejará de poder checarse por biometría hasta re-enrolarse.",
      confirmText: "Revocar",
      cancelText: "Cancelar",
      type: "danger",
    });
    if (!ok) return;
    try {
      await revoke(employee.id);
      alert.success("Plantilla facial revocada");
      onEnrolled?.();
      handleClose();
    } catch (err) {
      alert.error(err.message || "Error al revocar la plantilla");
    }
  };

  if (!employee) return null;
  const fullName = `${employee.firstName || employee.first_name || ""} ${employee.lastName || employee.last_name || ""}`.trim();
  const hasTemplate = employee.hasFaceTemplate ?? employee.has_face_template;

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title={`Biometría facial — ${fullName}`} size='md'>
      <div className='space-y-4'>
        {/* Selector de fuente */}
        {!photoPreview && (
          <div className='flex gap-2'>
            <button
              type='button'
              onClick={() => setSource("camera")}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border text-sm font-medium transition-colors ${
                source === "camera"
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700"
              }`}
            >
              <Camera size={16} /> Cámara
            </button>
            <button
              type='button'
              onClick={() => { stopCamera(); setSource("file"); }}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg border text-sm font-medium transition-colors ${
                source === "file"
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-200 border-slate-300 dark:border-slate-600 hover:bg-slate-50 dark:hover:bg-slate-700"
              }`}
            >
              <Upload size={16} /> Subir foto
            </button>
          </div>
        )}

        {/* Captura / preview */}
        <div className='relative bg-slate-900 rounded-xl overflow-hidden aspect-[4/3] flex items-center justify-center'>
          {photoPreview ? (
            <img src={photoPreview} alt='Foto capturada' className='max-h-full max-w-full object-contain' />
          ) : source === "camera" ? (
            cameraError ? (
              <p className='text-red-400 text-sm text-center px-6'>{cameraError}</p>
            ) : (
              <video ref={videoRef} autoPlay playsInline muted className='w-full h-full object-cover' />
            )
          ) : (
            <label className='cursor-pointer text-slate-300 text-sm flex flex-col items-center gap-2 p-8'>
              <Upload size={32} />
              Seleccionar imagen (JPEG/PNG, máx 5 MB)
              <input type='file' accept='image/jpeg,image/png' onChange={handleFileChange} className='hidden' />
            </label>
          )}
        </div>

        <div className='flex gap-2'>
          {photoPreview ? (
            <Button variant='secondary' icon={RefreshCw} onClick={resetPhoto} className='flex-1'>
              Tomar otra
            </Button>
          ) : (
            source === "camera" && !cameraError && (
              <Button icon={Camera} onClick={capturePhoto} className='flex-1'>
                Capturar
              </Button>
            )
          )}
        </div>

        {/* Consentimiento */}
        <label className='flex items-start gap-3 p-3 rounded-lg bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 cursor-pointer'>
          <input
            type='checkbox'
            checked={consentSigned}
            onChange={(e) => setConsentSigned(e.target.checked)}
            className='mt-1'
          />
          <span className='text-sm text-amber-900 dark:text-amber-200'>
            Confirmo que el empleado firmó el aviso de privacidad con cláusula de datos
            biométricos (obligatorio — LFPDPPP).
          </span>
        </label>

        <label className='block text-sm text-slate-600 dark:text-slate-300'>
          Documento de consentimiento firmado (opcional, PDF/imagen):
          <input
            type='file'
            accept='application/pdf,image/jpeg,image/png'
            onChange={(e) => setConsentFile(e.target.files?.[0] || null)}
            className='mt-1 block w-full text-sm'
          />
        </label>

        {/* Acciones */}
        <div className='flex gap-2 pt-2'>
          {hasTemplate && (
            <Button variant='danger' icon={Trash2} onClick={handleRevoke} disabled={enrolling}>
              Revocar plantilla
            </Button>
          )}
          <div className='flex-1' />
          <Button variant='secondary' onClick={handleClose} disabled={enrolling}>
            Cancelar
          </Button>
          <Button
            icon={ShieldCheck}
            loading={enrolling}
            onClick={handleEnroll}
            disabled={!photoBlob || !consentSigned || enrolling}
          >
            {hasTemplate ? "Re-enrolar" : "Enrolar"}
          </Button>
        </div>
      </div>
    </Modal>
  );
};

export default FaceEnrollModal;
