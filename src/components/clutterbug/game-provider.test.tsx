import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GameProvider, useGame } from "./game-provider";
import { freshGame, type GameMode } from "@/lib/clutterbug/game";
import { clearPhotos, deletePhotos } from "@/lib/clutterbug/photos";
import { loadGame, saveGame } from "@/lib/clutterbug/saves";

vi.mock("@/lib/clutterbug/photos", () => ({ clearPhotos: vi.fn(), deletePhotos: vi.fn() }));

function mount(mode: GameMode) {
  return renderHook(useGame, {
    wrapper: ({ children }) => <GameProvider mode={mode}>{children}</GameProvider>,
  }).result;
}

describe("GameProvider storage boundaries", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetAllMocks();
  });

  it.each(["normal", "demo"] as const)("resets only the %s game and its photos", async (mode) => {
    const other = mode === "demo" ? "normal" : "demo";
    const saved = { ...freshGame(other), name: "Keep Player" };
    saveGame(other, saved);
    localStorage.setItem("unrelated-preference", "keep");
    const game = mount(mode);
    act(() => {
      game.current.setName("Test Player");
      game.current.saveDraft({ id: "quest", stage: "upload", checked: [] });
    });
    expect(loadGame(mode)).toMatchObject({ name: "Test Player", draft: { id: "quest" } });
    await act(async () => game.current.clearLocalData());
    expect(clearPhotos).toHaveBeenCalledExactlyOnceWith(mode);
    expect(game.current.state).toEqual(freshGame(mode));
    expect(loadGame(mode)).toEqual(freshGame(mode));
    expect(loadGame(other)).toEqual(saved);
    expect(localStorage.getItem("unrelated-preference")).toBe("keep");
  });

  it("keeps the game when the photo clear transaction fails", async () => {
    const saved = { ...freshGame("normal"), name: "Keep Player" };
    saveGame("normal", saved);
    vi.mocked(clearPhotos).mockRejectedValueOnce(new Error("Storage unavailable"));
    const game = mount("normal");
    await expect(game.current.clearLocalData()).rejects.toThrow("Storage unavailable");
    expect(game.current.state).toEqual(saved);
    expect(loadGame("normal")).toEqual(saved);
  });

  it("protects an unreadable save from accidental updates", () => {
    localStorage.setItem("clutterbug-save-v1", "{");
    const game = mount("normal");
    expect(game.current.loadFailed).toBe(true);
    act(() => game.current.setName("Overwrite"));
    expect(localStorage.getItem("clutterbug-save-v1")).toBe("{");
    expect(localStorage.getItem("clutterbug-save-v2")).toBeNull();
    expect(deletePhotos).not.toHaveBeenCalled();
  });
});
