// @vitest-environment node

import { afterEach, describe, expect, it, vi } from "vitest";
import { isRecoverableInspectionFailure } from "./api";
import { DEMO_RECOVERY_MISSION as mission } from "./demo-recovery";
import { inspectWithGemini } from "./gemini.server";
import { evaluateInspection, generateInspection } from "./inspection.server";

vi.mock("./gemini.server", () => ({ inspectWithGemini: vi.fn() }));

const objectives = mission.objectives.map(({ id }) => ({
  id,
  status: "completed",
  completion_fraction: 1,
  notes: "Task verified",
}));
const report = {
  same_space: true,
  space_verification_notes: "Same desk",
  new_clutter_score: 15,
  objectives_evaluation: objectives,
  verified_mission_tags: ["paperwork"],
  victory_message: "Well done",
};
function evaluate(changes: Partial<typeof report>) {
  vi.mocked(inspectWithGemini).mockResolvedValueOnce({ ...report, ...changes });
  return evaluateInspection(mission, new Blob(), new Blob());
}

describe("Inspection evidence before rewards", () => {
  afterEach(() => vi.restoreAllMocks());

  it("counts only original, verified evidence once and excludes partial-only reports", async () => {
    const result = await evaluate({ verified_mission_tags: ["paperwork", "paperwork", "cables"] });
    expect(result.verified_mission_tags).toEqual(["paperwork"]);
    const partial = await evaluate({
      objectives_evaluation: objectives.map((o) => ({
        ...o,
        status: "partially_completed",
        completion_fraction: 0.5,
      })),
    });
    expect(partial.total_xp_earned).toBeGreaterThan(0);
    expect(partial.verified_mission_tags).toEqual([]);
  });

  it("rejects evidence outside the five supported tags", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(evaluate({ verified_mission_tags: ["legendary"] })).rejects.toThrow(
      "unusable result",
    );
  });

  it.each(["mission", "evaluation"])(
    "keeps malformed %s data out of errors and diagnostics",
    async (operation) => {
      const log = vi.spyOn(console, "error").mockImplementation(() => {});
      vi.mocked(inspectWithGemini).mockResolvedValueOnce({
        ...report,
        ...mission,
        is_tidyable_space: true,
        difficulty_rating: 99,
        objectives_evaluation: [{ ...objectives[0], status: "private photo content" }],
      });
      const result =
        operation === "mission"
          ? generateInspection(new Blob())
          : evaluateInspection(mission, new Blob(), new Blob());
      await expect(result).rejects.toThrow("unusable result");
      await expect(result).rejects.toSatisfy(
        (error: unknown) => !isRecoverableInspectionFailure(error),
      );
      expect(log.mock.calls).toEqual([
        ["Clutterbug", { requestId: undefined, event: "inspection", code: `invalid_${operation}` }],
      ]);
    },
  );

  it.each([
    ["missing", objectives.slice(1)],
    ["duplicate", [...objectives.slice(1), objectives[1]!]],
    ["unknown", objectives.map((o, i) => (i === 0 ? { ...o, id: "other" } : o))],
    ["extra", [...objectives, { ...objectives[0]!, id: "other" }]],
    [
      "unverifiable",
      objectives.map((o) => ({ ...o, status: "unverifiable", completion_fraction: 0 })),
    ],
  ] as const)("rejects %s objectives before awarding progress", async (_, items) => {
    await expect(evaluate({ objectives_evaluation: [...items] })).rejects.toThrow("No XP");
  });

  it("rejects unchanged photos and different spaces without offering a cached reward", async () => {
    await expect(evaluate({ new_clutter_score: mission.clutter_score })).rejects.toThrow("No XP");
    const result = evaluate({
      same_space: false,
      space_verification_notes: "The display reads ‘temporarily busy’.",
    });
    await expect(result).rejects.toThrow("No XP");
    await result.catch((error) => expect(isRecoverableInspectionFailure(error)).toBe(false));
  });

  it("accepts reordered results and awards only verified work", async () => {
    const items = objectives.map((o, i) =>
      i === 0 ? { ...o, status: "unverifiable", completion_fraction: 0 } : o,
    );
    const result = await evaluate({ objectives_evaluation: items.reverse() });
    expect(result.total_xp_earned).toBe(mission.total_xp - mission.objectives[0]!.xp_reward);
    expect(
      result.objectives_evaluation.find((o) => o.id === mission.objectives[0]!.id)?.xp_awarded,
    ).toBe(0);
  });
});
