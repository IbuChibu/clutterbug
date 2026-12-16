import type { GameMode } from "./game";

function database(mode: GameMode): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const name = mode === "demo" ? "clutterbug-demo-photos" : "clutterbug-photos";
    const request = indexedDB.open(name, 1);
    request.onupgradeneeded = () => request.result.createObjectStore("photos");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(
        new Error("Photo storage is unavailable. Please allow local storage in your browser."),
      );
  });
}
export async function savePhoto(mode: GameMode, id: string, side: "before" | "after", photo: Blob) {
  const db = await database(mode);
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("photos", "readwrite");
      tx.objectStore("photos").put(photo, `${id}:${side}`);
      tx.oncomplete = () => resolve();
      tx.onerror = tx.onabort = () =>
        reject(new Error("Your photo couldn’t be saved. Your device storage may be full."));
    });
  } finally {
    db.close();
  }
}
export async function getPhoto(
  mode: GameMode,
  id: string,
  side: "before" | "after",
): Promise<Blob | undefined> {
  const db = await database(mode);
  try {
    return await new Promise<Blob | undefined>((resolve, reject) => {
      const tx = db.transaction("photos");
      const request = tx.objectStore("photos").get(`${id}:${side}`);
      tx.oncomplete = () => resolve(request.result as Blob | undefined);
      tx.onerror = tx.onabort = () => reject(new Error("Your photo couldn’t be opened."));
    });
  } finally {
    db.close();
  }
}
export async function deletePhotos(mode: GameMode, id: string) {
  const db = await database(mode);
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("photos", "readwrite");
      for (const side of ["before", "after"]) tx.objectStore("photos").delete(`${id}:${side}`);
      tx.oncomplete = () => resolve();
      tx.onerror = tx.onabort = () =>
        reject(new Error("Photos couldn’t be removed. Please try again."));
    });
  } finally {
    db.close();
  }
}
export async function clearPhotos(mode: GameMode) {
  const db = await database(mode);
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("photos", "readwrite");
      tx.objectStore("photos").clear();
      tx.oncomplete = () => resolve();
      tx.onerror = tx.onabort = () =>
        reject(new Error("Photos couldn’t be cleared. Please try again."));
    });
  } finally {
    db.close();
  }
}
