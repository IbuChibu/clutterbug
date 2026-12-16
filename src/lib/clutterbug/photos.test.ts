// @vitest-environment node

import { IDBFactory, IDBObjectStore } from "fake-indexeddb";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearPhotos, deletePhotos, getPhoto, savePhoto } from "./photos";
import type { GameMode } from "./game";

const photo = (label: string) => new Blob([label], { type: "image/jpeg" });

async function pair(mode: GameMode) {
  return Promise.all(
    (["before", "after"] as const).map(async (side) =>
      (await getPhoto(mode, "quest", side))?.text(),
    ),
  );
}

// A request can succeed before the transaction commits. Interrupt that exact window.
function interrupt<T>(request: IDBRequest<T>) {
  request.addEventListener("success", () => request.transaction!.abort(), { once: true });
  return request;
}

describe.each(["normal", "demo"] as const)("%s photo storage", (mode) => {
  const other = mode === "normal" ? "demo" : "normal";
  beforeEach(async () => {
    vi.stubGlobal("indexedDB", new IDBFactory());
    await savePhoto(mode, "quest", "before", photo("original"));
    await savePhoto(mode, "quest", "after", photo("tidy"));
    await savePhoto(other, "quest", "before", photo("separate"));
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("rejects an interrupted read and can reopen the same photo", async () => {
    const get = IDBObjectStore.prototype.get;
    vi.spyOn(IDBObjectStore.prototype, "get").mockImplementationOnce(function (
      this: IDBObjectStore,
      key,
    ) {
      return interrupt(get.call(this, key));
    });
    await expect(getPhoto(mode, "quest", "before")).rejects.toThrow("opened");
    expect(await pair(mode)).toEqual(["original", "tidy"]);
  });

  it("retains the original photo after an interrupted replacement", async () => {
    const put = IDBObjectStore.prototype.put;
    vi.spyOn(IDBObjectStore.prototype, "put").mockImplementationOnce(function (
      this: IDBObjectStore,
      value,
      key,
    ) {
      return interrupt(put.call(this, value, key));
    });
    await expect(savePhoto(mode, "quest", "before", photo("replacement"))).rejects.toThrow("saved");
    expect(await pair(mode)).toEqual(["original", "tidy"]);
    await savePhoto(mode, "quest", "before", photo("replacement"));
    expect(await pair(mode)).toEqual(["replacement", "tidy"]);
  });

  it("rolls back both photos if interrupted after the first delete", async () => {
    const remove = IDBObjectStore.prototype.delete;
    vi.spyOn(IDBObjectStore.prototype, "delete").mockImplementationOnce(function (
      this: IDBObjectStore,
      key,
    ) {
      return interrupt(remove.call(this, key));
    });
    await expect(deletePhotos(mode, "quest")).rejects.toThrow("removed");
    expect(await pair(mode)).toEqual(["original", "tidy"]);
    await deletePhotos(mode, "quest");
    expect(await pair(mode)).toEqual([undefined, undefined]);
    expect(await pair(other)).toEqual(["separate", undefined]);
  });

  it("retries an aborted reset, clearing only the selected database including orphan photos", async () => {
    await savePhoto(mode, "orphan", "after", photo("unreferenced"));
    const clear = IDBObjectStore.prototype.clear;
    vi.spyOn(IDBObjectStore.prototype, "clear").mockImplementationOnce(function (
      this: IDBObjectStore,
    ) {
      return interrupt(clear.call(this));
    });
    await expect(clearPhotos(mode)).rejects.toThrow("cleared");
    expect(await pair(mode)).toEqual(["original", "tidy"]);
    expect(await getPhoto(mode, "orphan", "after")).toBeDefined();
    await clearPhotos(mode);
    expect(await pair(mode)).toEqual([undefined, undefined]);
    expect(await getPhoto(mode, "orphan", "after")).toBeUndefined();
    expect(await pair(other)).toEqual(["separate", undefined]);
  });
});
