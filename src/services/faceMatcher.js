// sentinel-front/src/services/faceMatcher.js
import * as faceapi from "@vladmandic/face-api";

const MODEL_URL = "/models";
let modelsLoaded = false;

export async function loadModels() {
  if (modelsLoaded) return;
  await faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL);
  await faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL);
  await faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL);
  modelsLoaded = true;
}

/**
 * Detecta un rostro en el frame actual del video y retorna su descriptor (embedding) + landmarks.
 * Retorna null si no hay rostro (nunca lanza por "no face" — es una condición esperada en video en vivo).
 */
export async function detectFaceWithLandmarks(videoElement) {
  const result = await faceapi
    .detectSingleFace(videoElement)
    .withFaceLandmarks()
    .withFaceDescriptor();

  if (!result) return null;

  return { descriptor: result.descriptor, landmarks: result.landmarks };
}

/**
 * Compara un descriptor contra el paquete de cuadrilla cacheado, retorna el mejor match.
 */
export function findBestMatch(descriptor, crewPackage) {
  if (!crewPackage.length) return null;

  let best = null;
  for (const employee of crewPackage) {
    const distance = faceapi.euclideanDistance(descriptor, employee.embedding);
    if (!best || distance < best.distance) {
      best = { employeeId: employee.id, distance };
    }
  }
  return best;
}

// Índices de landmarks del ojo izquierdo/derecho (esquema de 68 puntos, dlib/ibug)
const LEFT_EYE = [36, 37, 38, 39, 40, 41];
const RIGHT_EYE = [42, 43, 44, 45, 46, 47];
// EAR_THRESHOLD (2026-08-16): diagnóstico de campo en un dispositivo real mostró
// que el EAR de "ojos abiertos" y "ojos cerrados sostenidos 3s" se traslapan casi
// por completo en cámaras selfie típicas (~0.28-0.30 en ambos casos) — este umbral,
// sin más datos de campo, no distingue de forma confiable. Por eso
// LIVENESS_CHECK_ENABLED está en `false` en ChecadorCampoSfView.jsx (que es quien
// consume createBlinkDetector). El código de detección se deja intacto para
// reactivarse una vez que haya una señal de viveza que sí discrimine en la práctica.
const EAR_THRESHOLD = 0.22;
// Ventana de descalificación en tiempo real (reloj de pared), NO en cantidad de frames.
// El consumidor real (ChecadorCampoSfView) alimenta feed() a una cadencia efectiva de
// ~350-750ms/frame (SCAN_FRAME_INTERVAL_MS=150 + costo real de la inferencia SSD
// MobileNet en un teléfono), muy lejos de los ~33ms/frame que asumiría un conteo de
// frames calibrado a 30fps. Un umbral basado en frames queda indefinido respecto a la
// cadencia real de muestreo; uno basado en tiempo real no depende de ella en absoluto.
const BLINK_WINDOW_MS = 500; // parpadeos naturales duran ~100-400ms; margen generoso

function distance(p1, p2) {
  return Math.hypot(p1.x - p2.x, p1.y - p2.y);
}

function eyeAspectRatio(eyePoints) {
  const vertical1 = distance(eyePoints[1], eyePoints[5]);
  const vertical2 = distance(eyePoints[2], eyePoints[4]);
  const horizontal = distance(eyePoints[0], eyePoints[3]);
  return (vertical1 + vertical2) / (2 * horizontal);
}

/**
 * Detector de parpadeo: acumula EAR por frame; confirma viveza si el EAR cae bajo el umbral
 * y vuelve a subir dentro de una ventana de TIEMPO REAL (parpadeo real, no ojos cerrados
 * sostenidos como en una foto impresa/pantalla). Independiente de la cadencia de feed().
 */
export function createBlinkDetector() {
  let state = "open"; // "open" | "closing" | "disqualified"
  let closingStartedAt = null;
  let blinked = false;

  return {
    feed(landmarks) {
      if (blinked) return;

      const points = landmarks.positions;
      const leftEAR = eyeAspectRatio(LEFT_EYE.map((i) => points[i]));
      const rightEAR = eyeAspectRatio(RIGHT_EYE.map((i) => points[i]));
      const avgEAR = (leftEAR + rightEAR) / 2;
      const eyesLow = avgEAR < EAR_THRESHOLD;

      if (eyesLow) {
        if (state === "open") {
          state = "closing";
          closingStartedAt = Date.now();
        } else if (state === "closing") {
          if (Date.now() - closingStartedAt > BLINK_WINDOW_MS) {
            // Cerrados por más tiempo real del que permite un parpadeo natural —
            // descalifica este cierre, sin importar cuántos/pocos frames se hayan
            // alimentado durante ese lapso.
            state = "disqualified";
          }
        }
        // state === "disqualified": se mantiene mientras los ojos sigan bajos.
      } else {
        // Ojos abiertos en este frame.
        if (
          state === "closing" &&
          Date.now() - closingStartedAt <= BLINK_WINDOW_MS
        ) {
          // Reabrió dentro de la ventana tras un cierre genuino — parpadeo real.
          blinked = true;
        }
        state = "open";
        closingStartedAt = null;
      }
    },
    hasBlinked() {
      return blinked;
    },
    reset() {
      state = "open";
      closingStartedAt = null;
      blinked = false;
    },
  };
}
