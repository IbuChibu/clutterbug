import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { DEMO_RECOVERY_MISSION, DEMO_RECOVERY_EVALUATION } from "./demo-recovery";
import { addCompleted, freshGame, stats, type CompletedMission } from "./game";
import { loadGame, saveGame } from "./saves";
import { generateMission } from "./api";

const key = "clutterbug-save-v1";
const personal: CompletedMission = {
  id: "my-desk",
  mission: DEMO_RECOVERY_MISSION,
  evaluation: DEMO_RECOVERY_EVALUATION,
  completedAt: "2026-12-01T12:00:00.000Z",
  elapsedSeconds: 600,
  bugs: [7],
};
const old = {
  name: "Returning Player",
  missions: [...freshGame("demo").missions, personal],
  draft: {
    id: "unfinished",
    stage: "active",
    checked: ["objective_1"],
    startedAt: 123456,
    mission: personal.mission,
  },
};

describe("versioned local saves", () => {
  beforeEach(() => localStorage.clear());
  afterEach(() => vi.restoreAllMocks());

  it("migrates once, retaining photo IDs, the timer and earned rewards without starter credit", () => {
    localStorage.setItem(key, JSON.stringify(old));
    const game = loadGame("normal");
    expect(game.name).toBe(old.name);
    expect(game.draft).toEqual(old.draft);
    expect(game.missions).toHaveLength(1);
    expect(game.missions[0]).toMatchObject({
      id: personal.id,
      mission: personal.mission,
      evaluation: personal.evaluation,
    });
    expect(game.missions[0]?.bugs).toContain(2);
    expect(game.missions[0]?.bugs).not.toContain(7);
    expect(stats(game.missions)).toMatchObject({ xp: 175, count: 1, level: 1 });
    expect(localStorage.getItem(key)).toBeNull();
    expect(loadGame("normal")).toEqual(game);
  });

  it("replays pre-R8 awards and caps later discoveries without trusting stored IDs", () => {
    const storageKey = "clutterbug-save-v2";
    localStorage.setItem(
      storageKey,
      JSON.stringify({ ...old, version: 2, mode: "normal", draft: null, missions: [personal] }),
    );
    const restored = loadGame("normal");
    expect(restored.missions[0]?.bugs).toEqual([2, 3, 12, 15]);
    const state = addCompleted(restored, { ...personal, id: "new", elapsedSeconds: 120 });
    expect(state.missions[1]?.bugs).toEqual([]);
    saveGame("normal", state);
    expect(loadGame("normal")).toEqual(state);
  });

  it("leaves an empty legacy profile empty, including on subsequent loads", () => {
    const empty = { ...freshGame("normal"), name: "Pat" };
    localStorage.setItem(key, JSON.stringify(empty));
    expect(loadGame("normal")).toEqual(empty);
    expect(loadGame("normal")).toEqual(empty);
  });

  it("keeps legacy recovery provenance and an after-photo draft", () => {
    const draft = {
      ...old.draft,
      stage: "after",
      elapsedSeconds: 0,
      analysisSource: "demo-recovery",
    };
    localStorage.setItem(
      key,
      JSON.stringify({ ...old, missions: [{ ...personal, source: "demo-recovery" }], draft }),
    );
    const migrated = loadGame("normal");
    expect(migrated.missions[0]?.source).toBe("demo-recovery");
    expect(migrated.draft).toEqual(draft);
  });

  it("opens the demo independently and reconstructs its samples exactly once", () => {
    const raw = JSON.stringify(old);
    localStorage.setItem(key, raw);
    const demo = loadGame("demo");
    expect(demo).toEqual(freshGame("demo"));
    saveGame("demo", { ...demo, name: "Showcase", missions: [...demo.missions, personal] });
    expect(localStorage.getItem(key)).toBe(raw);
    expect(loadGame("demo").missions).toHaveLength(3);
    expect(loadGame("normal").name).toBe(old.name);
    expect(loadGame("demo").name).toBe("Showcase");
    expect(localStorage.getItem("clutterbug-demo-save-v2")).not.toContain("sample-bedroom-reset");
  });

  it.each([
    { ...old, version: 99 },
    { ...old, draft: { id: "broken", stage: "active", checked: [] } },
    { ...old, draft: { ...old.draft, checked: ["unknown"] } },
    { ...old, missions: [personal, personal] },
    { ...old, draft: { ...old.draft, id: personal.id } },
    {
      ...old,
      missions: [{ ...personal, evaluation: { ...personal.evaluation, total_xp_earned: 999 } }],
    },
  ])("refuses malformed legacy data without writing anything, case %#", (saved) => {
    const raw = JSON.stringify(saved);
    localStorage.setItem(key, raw);
    expect(() => loadGame("normal")).toThrow();
    expect(localStorage.getItem(key)).toBe(raw);
    expect(localStorage.getItem("clutterbug-save-v2")).toBeNull();
  });

  it("leaves the old save intact if writing the migrated game fails", () => {
    const raw = JSON.stringify(old);
    localStorage.setItem(key, raw);
    vi.spyOn(Storage.prototype, "setItem").mockImplementationOnce(() => {
      throw new Error("Quota exceeded");
    });
    expect(() => loadGame("normal")).toThrow("Quota exceeded");
    expect(localStorage.getItem(key)).toBe(raw);
    expect(loadGame("normal").name).toBe(old.name);
  });

  it("rejects a save belonging to another mode", () => {
    localStorage.setItem(
      "clutterbug-save-v2",
      JSON.stringify({ ...freshGame("demo"), version: 2, mode: "demo" }),
    );
    expect(() => loadGame("normal")).toThrow("Unexpected game mode");
  });

  it("rejects duplicate task IDs in both a new inspection and a saved draft", async () => {
    const mission = {
      ...personal.mission,
      objectives: personal.mission.objectives.map((item) => ({ ...item, id: "objective_1" })),
    };
    await expect(generateMission(new Blob(), async () => mission)).rejects.toThrow("unique ID");
    localStorage.setItem(key, JSON.stringify({ ...old, draft: { ...old.draft, mission } }));
    expect(() => loadGame("normal")).toThrow("unique ID");
    expect(localStorage.getItem("clutterbug-save-v2")).toBeNull();
  });
});
