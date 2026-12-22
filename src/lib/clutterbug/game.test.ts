import { assert, describe, expect, it } from "vitest";
import {
  BUGS,
  LEVEL_THRESHOLDS,
  FRESH_GAME,
  freshGame,
  addCompleted,
  discoveredBugs,
  levelProgress,
  previewDeletion,
  stats,
  unlockProgress,
  upcomingBugs,
  type CompletedMission,
} from "./game";
import { validateEvaluation } from "./schemas";
function record(overrides: Partial<CompletedMission> = {}): CompletedMission {
  return {
    id: "first",
    mission: {
      mission_name: "A tidy test",
      space_type: "workspace",
      mission_category: "surface",
      mission_tags: ["paperwork"],
      clutter_score: 80,
      difficulty_rating: 1,
      objectives: [{ id: "a", description: "Organise papers", xp_reward: 100 }],
      total_xp: 100,
      estimated_duration: "5 minutes",
      motivational_message: "Small steps count",
    },
    evaluation: {
      same_space: true,
      space_verification_notes: "Matching landmarks",
      original_clutter_score: 80,
      new_clutter_score: 40,
      percentage_improvement: 50,
      star_rating: 3,
      objectives_evaluation: [
        { id: "a", status: "completed", xp_awarded: 100, max_xp: 100, notes: "Papers organised" },
      ],
      total_xp_earned: 100,
      max_possible_xp: 100,
      verified_mission_tags: [],
      victory_message: "Well done",
    },
    completedAt: "2026-11-29T12:00:00",
    elapsedSeconds: 301,
    bugs: [],
    ...overrides,
  };
}
function changed(
  options: {
    space?: string;
    tags?: string[];
    difficulty?: number;
    improvement?: number;
    xp?: number;
    elapsed?: number;
    date?: string;
  } = {},
) {
  const r = record();
  return {
    ...r,
    mission: {
      ...r.mission,
      space_type: options.space ?? "other",
      mission_tags: options.tags ?? [],
      difficulty_rating: options.difficulty ?? 1,
    },
    evaluation: {
      ...r.evaluation,
      verified_mission_tags: options.tags ?? [],
      percentage_improvement: options.improvement ?? 50,
      total_xp_earned: options.xp ?? 50,
    },
    elapsedSeconds: options.elapsed ?? 301,
    completedAt: options.date ?? r.completedAt,
  };
}
const count = (n: number) => Array.from({ length: n }, (_, i) => ({ ...changed(), id: String(i) }));
const EMPTY_GAME = { ...FRESH_GAME, missions: [] };
const play = (ms: CompletedMission[]) => ms.reduce(addCompleted, EMPTY_GAME).missions;
describe("Fresh game and levels", () => {
  it("starts personal games with only Lady Tidy and no earned XP", () => {
    expect(stats(freshGame("normal").missions)).toMatchObject({ xp: 0, level: 1, count: 0 });
    expect(discoveredBugs(FRESH_GAME.missions).map((bug) => bug.id)).toEqual([1]);
  });
  it("starts demos with two marked samples and four discoveries", () => {
    const { missions } = freshGame("demo");
    expect(stats(missions)).toMatchObject({ xp: 225, level: 1, count: 2 });
    expect(missions.every((mission) => mission.source === "sample")).toBe(true);
    expect(discoveredBugs(missions).map((bug) => bug.id)).toEqual([1, 4, 5, 10]);
    for (const sample of missions) {
      expect(validateEvaluation(sample.mission, sample.evaluation)).toEqual(sample.evaluation);
    }
  });
  it.each(LEVEL_THRESHOLDS.map((xp, i) => [i + 1, xp]))(
    "level %i begins at exactly %i XP",
    (level, xp) => {
      expect(levelProgress(xp ?? 0).level).toBe(level);
      if (xp && xp > 0) expect(levelProgress(xp - 1).level).toBe((level ?? 1) - 1);
    },
  );
  it("contains exactly 20 numbered unique bugs", () => {
    expect(BUGS.map((b) => b.id)).toEqual(Array.from({ length: 20 }, (_, i) => i + 1));
    expect(new Set(BUGS.map((b) => b.name)).size).toBe(20);
  });
});
describe("Deterministic bug discoveries", () => {
  it("previews only upcoming bugs in progress order and reserves the King for last", () => {
    const demo = freshGame("demo");
    const next = upcomingBugs(demo.missions).map((b) => b.id);
    expect(next[0]).toBe(7);
    expect(next.filter((id) => [1, 4, 5, 10, 20].includes(id))).toEqual([]);
    expect(
      upcomingBugs([record({ bugs: Array.from({ length: 18 }, (_, i) => i + 2) })]).map(
        (b) => b.id,
      ),
    ).toEqual([20]);
  });
  it("001 stays unlocked independently of missions", () => {
    expect(unlockProgress(1, [])).toBe(1);
    expect(unlockProgress(1, [record()])).toBe(1);
  });
  it("002 requires a workspace mission", () => {
    expect(unlockProgress(2, [changed()])).toBe(0);
    expect(unlockProgress(2, [changed({ space: "workspace" })])).toBe(1);
  });
  it.each([
    [3, "paperwork"],
    [4, "clothing"],
    [6, "shelf"],
    [9, "cables"],
    [11, "drawer"],
  ] as const)("%i requires verified %s organisation", (id, tag) => {
    expect(unlockProgress(id, [record()])).toBe(0);
    expect(unlockProgress(id, [changed({ tags: [tag] })])).toBe(1);
  });
  it("005 requires a kitchen or dining mission", () => {
    expect(unlockProgress(5, [changed()])).toBe(0);
    expect(unlockProgress(5, [changed({ space: "kitchen" })])).toBe(1);
    expect(unlockProgress(5, [changed({ space: "dining" })])).toBe(1);
  });
  it("007 requires three completed missions", () => {
    expect(discoveredBugs(play(count(2))).some((b) => b.id === 7)).toBe(false);
    expect(discoveredBugs(play(count(3))).some((b) => b.id === 7)).toBe(true);
  });
  it("008 requires at most five minutes", () => {
    expect(unlockProgress(8, [changed({ elapsed: 301 })])).toBe(0);
    expect(unlockProgress(8, [changed({ elapsed: 300 })])).toBe(1);
  });
  it("010 requires a bedroom mission", () => {
    expect(unlockProgress(10, [changed()])).toBe(0);
    expect(unlockProgress(10, [changed({ space: "bedroom" })])).toBe(1);
  });
  it("012 counts three independent 80% improvements", () => {
    const ms = [79, 80, 81, 95].map((improvement, i) => ({
      ...changed({ improvement }),
      id: String(i),
    }));
    expect(unlockProgress(12, ms.slice(0, 3))).toBe(2);
    expect(play(ms).at(-1)?.bugs).toEqual([12]);
  });
  it("013 requires an evening completion, not midday", () => {
    expect(unlockProgress(13, [changed({ date: "2026-11-29T12:00:00" })])).toBe(0);
    expect(unlockProgress(13, [changed({ date: "2026-11-29T19:00:00" })])).toBe(1);
  });
  it("014 requires difficulty four", () => {
    expect(unlockProgress(14, [changed({ difficulty: 3 })])).toBe(0);
    expect(unlockProgress(14, [changed({ difficulty: 4 })])).toBe(1);
  });
  it("015 requires all available XP", () => {
    expect(unlockProgress(15, [changed({ xp: 99 })])).toBe(0);
    expect(unlockProgress(15, [changed({ xp: 100 })])).toBe(1);
  });
  it("016 requires five different spaces", () => {
    const ms = ["workspace", "bedroom", "kitchen", "living_room", "bathroom"].map((space, i) => ({
      ...changed({ space }),
      id: String(i),
    }));
    expect(discoveredBugs(play(ms.slice(0, 4))).some((b) => b.id === 16)).toBe(false);
    expect(discoveredBugs(play(ms)).some((b) => b.id === 16)).toBe(true);
  });
  it("017 requires difficulty five", () => {
    expect(unlockProgress(17, [changed({ difficulty: 4 })])).toBe(0);
    expect(unlockProgress(17, [changed({ difficulty: 5 })])).toBe(1);
  });
  it("018 requires 20 missions", () => {
    expect(discoveredBugs(play(count(19))).some((b) => b.id === 18)).toBe(false);
    expect(discoveredBugs(play(count(20))).some((b) => b.id === 18)).toBe(true);
  });
  it("019 requires 10,000 lifetime XP", () => {
    expect(discoveredBugs(play([changed({ xp: 9999 })])).some((b) => b.id === 19)).toBe(false);
    expect(discoveredBugs(play([changed({ xp: 10000 })])).some((b) => b.id === 19)).toBe(true);
  });
  it("020 requires all other 19 bugs", () => {
    const ms = Array.from({ length: 21 }, (_, i) => ({
      ...changed({
        space: ["workspace", "bedroom", "kitchen", "living_room", "bathroom"][i % 5]!,
        tags: ["paperwork", "clothing", "shelf", "cables", "drawer"],
        difficulty: i % 2 ? 4 : 5,
        improvement: 80,
        xp: i === 0 ? 10000 : 100,
        elapsed: 300,
        date: "2026-11-29T19:00:00",
      }),
      id: String(i),
    }));
    const played = play(ms);
    expect(played.every((m) => m.bugs.length <= 1)).toBe(true);
    expect(unlockProgress(20, played.slice(0, 19))).toBe(18);
    expect(unlockProgress(20, played.slice(0, 20))).toBe(19);
    expect(played.at(-1)?.bugs).toEqual([20]);
    expect(discoveredBugs(played)).toHaveLength(20);
  });
});
describe("Mission deletion", () => {
  it("shows the exact level and XP drop and keeps the welcome companion", () => {
    const game = [record(), record({ id: "second" }), record({ id: "third" })].reduce(
      addCompleted,
      EMPTY_GAME,
    );
    const preview = previewDeletion(game.missions, "first");
    assert(preview);
    expect(preview.before).toMatchObject({ xp: 300, level: 2 });
    expect(preview.after).toMatchObject({ xp: 200, level: 1 });
    expect(preview.relocked.map((bug) => bug.id)).toEqual([7]);
    expect(game.missions).toHaveLength(3);
    const last = previewDeletion(play([record()]), "first");
    assert(last);
    expect(last.relocked.map((bug) => bug.id)).toEqual([2]);
    expect(discoveredBugs(last.missions).map((bug) => bug.id)).toEqual([1]);
  });

  it("moves individual and cumulative discoveries to the first remaining qualifying mission", () => {
    const game = ["first", "second", "third", "fourth"]
      .map((id) => record({ id }))
      .reduce(addCompleted, EMPTY_GAME);
    const preview = previewDeletion(game.missions, "first");
    assert(preview);
    expect(preview.relocked.map((b) => b.id)).toEqual([15]);
    expect(preview.missions.map((m) => [m.id, m.bugs])).toEqual([
      ["second", [2]],
      ["third", []],
      ["fourth", [7]],
    ]);
    expect(game.missions[2]?.bugs).toEqual([7]);
    expect(preview.before.level).toBe(preview.after.level);
  });

  it("relocks a milestone earned later even when the removed mission unlocked nothing", () => {
    const game = count(3).reduce(addCompleted, EMPTY_GAME);
    const preview = previewDeletion(game.missions, "0");
    assert(preview);
    expect(game.missions[0]?.bugs).toEqual([]);
    expect(preview.relocked.map((bug) => bug.id)).toEqual([7]);
    expect(preview.missions.flatMap((mission) => mission.bugs)).toEqual([]);
  });

  it("keeps the two protected demo stories and their discoveries", () => {
    const demo = freshGame("demo");
    const game = addCompleted(demo, record());
    expect(previewDeletion(game.missions, "sample-bedroom-reset")).toBeNull();
    expect(previewDeletion(game.missions, "missing")).toBeNull();
    const preview = previewDeletion(game.missions, "first");
    expect(preview?.missions).toEqual(demo.missions);
    expect(preview?.after.xp).toBe(225);
  });
});

describe("Verified, once-only mission awards", () => {
  it("does not accept unchanged photographs as a completed mission", () => {
    const r = record();
    r.evaluation.percentage_improvement = 0;
    r.evaluation.new_clutter_score = 80;
    expect(() => validateEvaluation(r.mission, r.evaluation)).toThrow("No XP or bugs");
  });
  it("does not award XP or discoveries if the space is unverified", () => {
    const r = record();
    r.evaluation.same_space = false;
    expect(addCompleted(EMPTY_GAME, r)).toEqual(EMPTY_GAME);
    expect(stats([r]).xp).toBe(0);
    expect(discoveredBugs([r])).toEqual(discoveredBugs([]));
    expect(() => validateEvaluation(r.mission, r.evaluation)).toThrow();
  });
  it("awards a mission once even if submitted again", () => {
    const once = addCompleted(EMPTY_GAME, record());
    const twice = addCompleted(once, record());
    expect(twice.missions).toHaveLength(1);
    expect(stats(twice.missions).xp).toBe(100);
  });
  it("caps discoveries and carries qualifying goals forward", () => {
    const missions = play([
      record(),
      record({ id: "b" }),
      record({ id: "c" }),
      { ...changed(), id: "d" },
    ]);
    expect(missions.map((m) => m.bugs)).toEqual([[2], [], [7], [15]]);
    expect(discoveredBugs(missions.slice(0, 3)).map((b) => b.id)).toEqual([1, 2, 7]);
  });
  it("prefers contextual evidence over milestones in the demo", () => {
    const demo = addCompleted(freshGame("demo"), record());
    expect(demo.missions.at(-1)?.bugs).toEqual([2]);
    expect(addCompleted(demo, record({ id: "second" })).missions.at(-1)?.bugs).toEqual([7]);
  });
  it("requires an original tag and a verified result, counting each mission once", () => {
    const m = changed({ tags: ["paperwork", "paperwork", "clothing"] });
    m.mission.mission_tags = ["paperwork"];
    expect(unlockProgress(4, [m])).toBe(0);
    expect(unlockProgress(3, [m])).toBe(1);
    expect(play([m, { ...m, id: "again" }]).at(-1)?.bugs).toEqual([3]);
    expect(unlockProgress(8, [changed({ elapsed: 0 })])).toBe(0);
  });
  it.each(["incomplete", "unverifiable", "partially_completed"] as const)(
    "does not discover from %s tasks alone",
    (status) => {
      const m = record();
      m.evaluation.objectives_evaluation[0]!.status = status;
      expect(play([m])[0]?.bugs).toEqual([]);
      expect(unlockProgress(2, [m])).toBe(0);
    },
  );
  it("rewards verified partial improvement without needing perfect completion", () => {
    const r = record();
    r.evaluation.objectives_evaluation = [
      {
        id: "a",
        status: "partially_completed",
        xp_awarded: 40,
        max_xp: 100,
        notes: "Some papers organised",
      },
    ];
    r.evaluation.total_xp_earned = 40;
    expect(validateEvaluation(r.mission, r.evaluation).total_xp_earned).toBe(40);
  });
  it("cannot award XP for an unverifiable objective", () => {
    const r = record();
    const objective = r.evaluation.objectives_evaluation[0];
    assert(objective);
    objective.status = "unverifiable";
    expect(() => validateEvaluation(r.mission, r.evaluation)).toThrow();
  });
  it("rejects rewards that exceed the original objective budget", () => {
    const r = record();
    r.evaluation.total_xp_earned = 101;
    const o = r.evaluation.objectives_evaluation[0];
    if (o) o.xp_awarded = 101;
    expect(() => validateEvaluation(r.mission, r.evaluation)).toThrow();
  });
});
