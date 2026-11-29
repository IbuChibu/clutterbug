import { act, render, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { GameProvider, useGame } from "./game-provider";
import { FRESH_GAME } from "@/lib/clutterbug/game";
import { clearPhotos } from "@/lib/clutterbug/photos";

vi.mock("@/lib/clutterbug/photos", () => ({ clearPhotos: vi.fn(), deletePhotos: vi.fn() }));

describe("Clear local data", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.resetAllMocks();
  });

  it("resets the saved game and clears all photos without removing unrelated storage", async () => {
    localStorage.setItem(
      "clutterbug-save-v1",
      JSON.stringify({ ...FRESH_GAME, name: "Test Player", draft: { id: "unfinished-quest" } }),
    );
    localStorage.setItem("unrelated-preference", "keep");
    let game: ReturnType<typeof useGame> | undefined;
    function Probe() {
      game = useGame();
      return null;
    }
    render(
      <GameProvider>
        <Probe />
      </GameProvider>,
    );
    await waitFor(() => expect(game?.state.name).toBe("Test Player"));
    await act(async () => {
      await game?.clearLocalData();
    });
    expect(clearPhotos).toHaveBeenCalledOnce();
    expect(localStorage.getItem("clutterbug-save-v1")).toBeNull();
    expect(localStorage.getItem("unrelated-preference")).toBe("keep");
    expect(game?.state).toEqual(FRESH_GAME);
  });

  it("keeps the saved game when photo clearing fails", async () => {
    const saved = JSON.stringify({ ...FRESH_GAME, name: "Keep Player" });
    localStorage.setItem("clutterbug-save-v1", saved);
    vi.mocked(clearPhotos).mockRejectedValueOnce(new Error("Storage unavailable"));
    let game: ReturnType<typeof useGame> | undefined;
    function Probe() {
      game = useGame();
      return null;
    }
    render(
      <GameProvider>
        <Probe />
      </GameProvider>,
    );
    await waitFor(() => expect(game?.state.name).toBe("Keep Player"));
    await expect(game?.clearLocalData()).rejects.toThrow("Storage unavailable");
    expect(localStorage.getItem("clutterbug-save-v1")).toBe(saved);
    expect(game?.state.name).toBe("Keep Player");
  });

  it("adds starter history to an existing empty local profile", async () => {
    localStorage.setItem(
      "clutterbug-save-v1",
      JSON.stringify({ name: "Returning Player", missions: [], draft: null }),
    );
    let game: ReturnType<typeof useGame> | undefined;
    function Probe() {
      game = useGame();
      return null;
    }
    render(
      <GameProvider>
        <Probe />
      </GameProvider>,
    );

    await waitFor(() => expect(game?.state.missions).toHaveLength(FRESH_GAME.missions.length));
    expect(game?.state.name).toBe("Returning Player");
    expect(game?.state.missions.map((mission) => mission.id)).toEqual(
      FRESH_GAME.missions.map((mission) => mission.id),
    );
    expect(JSON.parse(localStorage.getItem("clutterbug-save-v1") ?? "").missions).toHaveLength(
      FRESH_GAME.missions.length,
    );
  });
});
