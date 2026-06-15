import { FocusSession, Settings } from "@/lib/types";

const dbName = "focus-grove-db";
const storeName = "sessions";

function openDb(): Promise<IDBDatabase | null> {
  if (typeof window === "undefined" || !("indexedDB" in window)) return Promise.resolve(null);
  return new Promise((resolve) => {
    const request = indexedDB.open(dbName, 1);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(storeName)) {
        db.createObjectStore(storeName, { keyPath: "id" });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => resolve(null);
  });
}

export async function mirrorSessionToIndexedDb(session: FocusSession) {
  const db = await openDb();
  if (!db) return;
  const tx = db.transaction(storeName, "readwrite");
  tx.objectStore(storeName).put(session);
}

export async function clearIndexedDbSessions() {
  const db = await openDb();
  if (!db) return;
  const tx = db.transaction(storeName, "readwrite");
  tx.objectStore(storeName).clear();
}

export type PersistedState = {
  sessions: FocusSession[];
  settings: Settings;
};
