function database(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("clutterbug-photos", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("photos");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () =>
      reject(
        new Error("Photo storage is unavailable. Please allow local storage in your browser."),
      );
  });
}
export async function savePhoto(id: string, side: "before" | "after", photo: Blob) {
  const db = await database();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("photos", "readwrite");
      tx.objectStore("photos").put(photo, `${id}:${side}`);
      tx.oncomplete = () => resolve();
      tx.onerror = () =>
        reject(new Error("Your photo couldn’t be saved. Your device storage may be full."));
    });
  } finally {
    db.close();
  }
}
export async function getPhoto(id: string, side: "before" | "after"): Promise<Blob | undefined> {
  const db = await database();
  try {
    return await new Promise<Blob | undefined>((resolve, reject) => {
      const r = db.transaction("photos").objectStore("photos").get(`${id}:${side}`);
      r.onsuccess = () => resolve(r.result as Blob | undefined);
      r.onerror = () => reject(new Error("Your photo couldn’t be opened."));
    });
  } finally {
    db.close();
  }
}
export async function deletePhotos(id: string) {
  const db = await database();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction("photos", "readwrite");
      for (const side of ["before", "after"]) tx.objectStore("photos").delete(`${id}:${side}`);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(new Error("Photos couldn’t be removed. Please try again."));
    });
  } finally {
    db.close();
  }
}
export async function clearPhotos() {
  const db = await database();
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
