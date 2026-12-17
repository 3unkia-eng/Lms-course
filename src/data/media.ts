/**
 * Uploaded session files (prototype: they never leave the browser).
 * The course data in localStorage only keeps name, size and length. The file itself is kept in IndexedDB under the
 * session id, so the preview and the player can still play it after a reload.
 */
const DB = 'lms-prototype-media';
const STORE = 'files';

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB, 1);
    req.onupgradeneeded = () => req.result.createObjectStore(STORE);
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

const urls = new Map<string, string>();

export async function saveMedia(sessionId: string, file: Blob): Promise<void> {
  try {
    const db = await open();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE, 'readwrite');
      tx.objectStore(STORE).put(file, sessionId);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    const old = urls.get(sessionId);
    if (old) { URL.revokeObjectURL(old); urls.delete(sessionId); }
  } catch { /* private mode or quota: the preview falls back to the sample player */ }
}

/** Object URL for a session's file, or null when none was kept (sample courses, cleared storage). */
export async function mediaUrl(sessionId: string): Promise<string | null> {
  const cached = urls.get(sessionId);
  if (cached) return cached;
  try {
    const db = await open();
    const blob = await new Promise<Blob | undefined>((resolve, reject) => {
      const req = db.transaction(STORE).objectStore(STORE).get(sessionId);
      req.onsuccess = () => resolve(req.result as Blob | undefined);
      req.onerror = () => reject(req.error);
    });
    if (!blob) return null;
    const url = URL.createObjectURL(blob);
    urls.set(sessionId, url);
    return url;
  } catch { return null; }
}

export async function deleteMedia(sessionId: string): Promise<void> {
  const old = urls.get(sessionId);
  if (old) { URL.revokeObjectURL(old); urls.delete(sessionId); }
  try {
    const db = await open();
    db.transaction(STORE, 'readwrite').objectStore(STORE).delete(sessionId);
  } catch { /* ignore */ }
}
