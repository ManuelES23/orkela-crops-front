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
const EAR_THRESHOLD = 0.22;
const BLINK_WINDOW_FRAMES = 15;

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
 * y vuelve a subir dentro de una ventana de frames (parpadeo real, no ojos cerrados sostenidos
 * como en una foto impresa/pantalla).
 */
export function createBlinkDetector() {
  let state = "open"; // "open" | "closing" | "disqualified"
  let lowStreakFrames = 0;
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
          lowStreakFrames = 1;
        } else if (state === "closing") {
          lowStreakFrames += 1;
          if (lowStreakFrames > BLINK_WINDOW_FRAMES) {
            // Closed too long to be a natural blink — disqualify this closure.
            state = "disqualified";
          }
        }
        // state === "disqualified": stays disqualified while eyes remain low.
      } else {
        // Eyes are open this frame.
        if (state === "closing") {
          // Reopened within the window after a genuine closure — real blink.
          blinked = true;
        }
        state = "open";
        lowStreakFrames = 0;
      }
    },
    hasBlinked() {
      return blinked;
    },
    reset() {
      state = "open";
      lowStreakFrames = 0;
      blinked = false;
    },
  };
}
