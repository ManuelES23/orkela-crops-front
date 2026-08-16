import { openDB } from "idb";

const DB_NAME = "sentinel-checador-campo";
const DB_VERSION = 1;
const STORE_CREW = "crewPackage";
const STORE_QUEUE = "pendingChecks";
const META_KEY = "sentinel_crew_meta";

let dbPromise = null;

function getDB() {
  if (!dbPromise) {
    dbPromise = openDB(DB_NAME, DB_VERSION, {
      upgrade(db) {
        if (!db.objectStoreNames.contains(STORE_CREW)) {
          db.createObjectStore(STORE_CREW, { keyPath: "id" });
        }
        if (!db.objectStoreNames.contains(STORE_QUEUE)) {
          db.createObjectStore(STORE_QUEUE, { keyPath: "clientUuid" });
        }
      },
    });
  }
  return dbPromise;
}

/**
 * Guarda el paquete de cuadrilla completo, reemplazando el anterior.
 */
export async function saveCrewPackage(employees, meta) {
  const db = await getDB();
  const tx = db.transaction(STORE_CREW, "readwrite");
  await tx.store.clear();
  await Promise.all(employees.map((emp) => tx.store.put(emp)));
  await tx.done;

  localStorage.setItem(
    META_KEY,
    JSON.stringify({ ...meta, downloadedAt: new Date().toISOString() }),
  );
}

export async function getCrewPackage() {
  const db = await getDB();
  return db.getAll(STORE_CREW);
}

export function getCrewMeta() {
  const raw = localStorage.getItem(META_KEY);
  return raw ? JSON.parse(raw) : null;
}

export async function clearCrewPackage() {
  const db = await getDB();
  await db.clear(STORE_CREW);
  localStorage.removeItem(META_KEY);
}

/**
 * Agrega un chequeo a la cola local. No falla si ya existe el mismo clientUuid (put = upsert).
 */
export async function enqueueCheck(check) {
  const db = await getDB();
  await db.put(STORE_QUEUE, { ...check, status: "queued" });
}

export async function getPendingChecks() {
  const db = await getDB();
  return db.getAll(STORE_QUEUE);
}

export async function removeCheck(clientUuid) {
  const db = await getDB();
  await db.delete(STORE_QUEUE, clientUuid);
}

export async function countPendingChecks() {
  const db = await getDB();
  return db.count(STORE_QUEUE);
}
