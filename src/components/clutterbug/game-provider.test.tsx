import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GameProvider } from "./game-provider";
import { useGame } from "./game-context";
import { addCompleted, freshGame, previewDeletion, type GameMode } from "@/lib/clutterbug/game";
import { DEMO_RECOVERY_MISSION, DEMO_RECOVERY_EVALUATION } from "@/lib/clutterbug/demo-recovery";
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

  function savedMissions(mode: GameMode) {
    const state = ["first", "second"].reduce(
      (game, id) =>
        addCompleted(game, {
          id,
          mission: DEMO_RECOVERY_MISSION,
          evaluation: DEMO_RECOVERY_EVALUATION,
          completedAt: "2026-12-02T12:00:00.000Z",
          elapsedSeconds: 600,
          bugs: [],
        }),
      freshGame(mode),
    );
    saveGame(mode, { ...state, draft: { id: "unfinished", stage: "upload", checked: [] } });
    return mount(mode);
  }

  it.each(["normal", "demo"] as const)(
    "persists the previewed %s discoveries and keeps the draft",
    async (mode) => {
      const game = savedMissions(mode);
      const preview = previewDeletion(game.current.state.missions, "first");
      await act(async () => game.current.remove("first"));
      expect(deletePhotos).toHaveBeenCalledExactlyOnceWith(mode, "first");
      expect(game.current.state.missions).toEqual(preview?.missions);
      expect(game.current.state.missions.at(-1)?.bugs).toContain(2);
      expect(game.current.state.draft?.id).toBe("unfinished");
      expect(loadGame(mode)).toEqual(game.current.state);
    },
  );

  it("refuses to remove samples, missing records and draft photos", async () => {
    const game = savedMissions("demo");
    for (const id of ["sample-bedroom-reset", "missing", "unfinished"]) {
      await expect(game.current.remove(id)).rejects.toThrow("can’t be deleted");
    }
    expect(deletePhotos).not.toHaveBeenCalled();
  });

  it("leaves both photos untouched if saving the change fails", async () => {
    const game = savedMissions("normal");
    const previous = game.current.state;
    const write = vi.spyOn(Storage.prototype, "setItem").mockImplementationOnce(() => {
      throw new Error("Quota exceeded");
    });
    try {
      await expect(game.current.remove("first")).rejects.toThrow("unchanged");
      expect(deletePhotos).not.toHaveBeenCalled();
      expect(loadGame("normal")).toEqual(previous);
    } finally {
      write.mockRestore();
    }
  });

  it("restores the saved mission when the photo transaction aborts, then allows retry", async () => {
    const game = savedMissions("normal");
    const previous = game.current.state;
    vi.mocked(deletePhotos).mockRejectedValueOnce(new Error("Aborted"));
    await expect(game.current.remove("first")).rejects.toThrow("Aborted");
    expect(game.current.state).toEqual(previous);
    expect(loadGame("normal")).toEqual(previous);
    await act(async () => game.current.remove("first"));
    expect(loadGame("normal").missions.map((m) => m.id)).toEqual(["second"]);
  });
});
