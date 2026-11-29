// @vitest-environment node

import { describe, expect, it } from "vitest";
import {
  DEMO_RECOVERY_EVALUATION,
  DEMO_RECOVERY_MISSION,
  matchesExactHash,
  matchesDemoMission,
} from "./demo-recovery";

describe("explicit desk demo recovery", () => {
  it("rejects changed bytes even when the original hash is allowed", async () => {
    const expected = "6db7d803e74f1ffa7d8f5adc0bf95b3e15bf4c8373fffadf546227cc6c6742cb";
    expect(await matchesExactHash(new Blob(["before"]), expected)).toBe(true);
    expect(await matchesExactHash(new Blob(["before\0"]), expected)).toBe(false);
  });

  it("requires the exact cached mission contract", () => {
    expect(matchesDemoMission(DEMO_RECOVERY_MISSION)).toBe(true);
    expect(
      matchesDemoMission({ ...DEMO_RECOVERY_MISSION, mission_name: "A different mission" }),
    ).toBe(false);
    expect(DEMO_RECOVERY_EVALUATION.percentage_improvement).toBe(93);
  });
});
