import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GameProvider } from "@/components/clutterbug/game-provider";
import { freshGame } from "@/lib/clutterbug/game";
import { loadGame, saveGame } from "@/lib/clutterbug/saves";
import { generateMissionFn, evaluateMissionFn } from "@/lib/clutterbug/inspection.functions";
import {
  DEMO_RECOVERY_MISSION,
  matchesDemoBefore,
  matchesDemoPair,
} from "@/lib/clutterbug/demo-recovery";
import { Route } from "@/routes/missions";

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@/lib/clutterbug/inspection.functions", () => ({
  generateMissionFn: vi.fn(),
  evaluateMissionFn: vi.fn(),
}));
vi.mock("@/lib/clutterbug/photos", () => ({
  getPhoto: async () => new Blob(["test photo"], { type: "image/jpeg" }),
}));
vi.mock("@/lib/clutterbug/demo-recovery", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/clutterbug/demo-recovery")>()),
  matchesDemoBefore: vi.fn(async () => true),
  matchesDemoPair: vi.fn(async () => true),
}));

const Missions = Route.options.component!;
async function click(name: string) {
  fireEvent.click(await screen.findByRole("button", { name }));
}

describe("Mission recovery controls", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    vi.stubGlobal(
      "URL",
      class extends URL {
        static override createObjectURL() {
          return "blob:photo";
        }
        static override revokeObjectURL() {}
      },
    );
  });
  afterEach(() => vi.unstubAllGlobals());

  it.each(["normal", "demo"] as const)(
    "preserves the %s draft on both failures and allows early finish",
    async (mode) => {
      const initial = freshGame(mode);
      saveGame(mode, { ...initial, draft: { id: "desk", stage: "upload", checked: [] } });
      const unavailable = new Error("The photo inspector is temporarily busy.");
      vi.mocked(generateMissionFn)
        .mockRejectedValueOnce(unavailable)
        .mockResolvedValueOnce(DEMO_RECOVERY_MISSION);
      vi.mocked(evaluateMissionFn)
        .mockRejectedValueOnce(unavailable)
        .mockRejectedValueOnce(unavailable);
      render(
        <GameProvider mode={mode}>
          <Missions />
        </GameProvider>,
      );

      await click("Analyse space");
      await screen.findByText(unavailable.message);
      expect(loadGame(mode).draft?.stage).toBe("upload");
      expect(screen.queryByText("Use pre-analysed demo mission") !== null).toBe(mode === "demo");
      await click("Retry analysis");
      await click("Start timer");
      expect(screen.getByRole("timer")).toBeTruthy();
      await click("Finish tidying");
      const beforeScoring = loadGame(mode);
      expect(beforeScoring.draft).toMatchObject({ stage: "after", checked: [], id: "desk" });
      expect(beforeScoring.missions).toEqual(initial.missions);
      await click("Score transformation");
      await screen.findByText(unavailable.message);
      expect(screen.queryByText("Use pre-analysed demo result") !== null).toBe(mode === "demo");
      await click("Retry scoring");
      await screen.findByText(unavailable.message);
      expect(generateMissionFn).toHaveBeenCalledTimes(2);
      expect(evaluateMissionFn).toHaveBeenCalledTimes(2);
      expect(matchesDemoBefore).toHaveBeenCalledTimes(mode === "demo" ? 1 : 0);
      expect(matchesDemoPair).toHaveBeenCalledTimes(mode === "demo" ? 2 : 0);
      expect(loadGame(mode)).toEqual(beforeScoring);
    },
  );
});
