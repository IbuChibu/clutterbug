import { z } from "zod";
import {
  addCompleted,
  freshGame,
  STARTER_MISSIONS,
  type Draft,
  type GameMode,
  type GameState,
} from "./game";
import { evaluationSchema, missionSchema, validateEvaluation } from "./schemas";

const legacyKey = "clutterbug-save-v1";
const keys = { normal: "clutterbug-save-v2", demo: "clutterbug-demo-save-v2" };
const sampleIds = new Set(STARTER_MISSIONS.map((mission) => mission.id));
const id = z.string().trim().min(1).max(128);
const mission = missionSchema.refine(
  ({ objectives, total_xp }) =>
    objectives.reduce((sum, item) => sum + item.xp_reward, 0) === total_xp,
);

const draft = z
  .object({
    id,
    stage: z.enum(["upload", "briefing", "active", "after"]),
    checked: z.array(z.string()).max(10),
    mission: mission.optional(),
    startedAt: z.number().int().positive().optional(),
    elapsedSeconds: z.number().int().nonnegative().optional(),
    analysisSource: z.literal("demo-recovery").optional(),
  })
  .refine(
    (d) =>
      !sampleIds.has(d.id) &&
      (d.stage === "upload" ? !d.mission : !!d.mission) &&
      (d.stage !== "active" || d.startedAt !== undefined) &&
      new Set(d.checked).size === d.checked.length &&
      d.checked.every((key) => d.mission?.objectives.some((item) => item.id === key)),
  )
  .transform(
    ({ id, stage, checked, mission, startedAt, elapsedSeconds, analysisSource }): Draft => ({
      id,
      stage,
      checked,
      ...(mission && { mission }),
      ...(startedAt !== undefined && { startedAt }),
      ...(elapsedSeconds !== undefined && { elapsedSeconds }),
      ...(analysisSource && { analysisSource }),
    }),
  );

// Discovery IDs and sample photo URLs are derived locally, never trusted from storage.
const completed = z.object({
  id,
  mission,
  evaluation: evaluationSchema,
  completedAt: z.iso.datetime({ offset: true }),
  discoveryRules: z.enum(["classic", "paced"]).default("classic"),
  completionHour: z.number().int().min(0).max(23).optional(),
  elapsedSeconds: z.number().int().nonnegative(),
  source: z.enum(["sample", "demo-recovery"]).optional(),
});
const game = z.object({
  name: z.string().min(1).max(24),
  missions: z.array(completed),
  draft: draft.nullable(),
});
const legacy = game.extend({ version: z.literal(1).optional() });
const current = game.extend({ version: z.literal(2), mode: z.enum(["normal", "demo"]) });

function restore(mode: GameMode, saved: z.infer<typeof game>): GameState {
  let state = freshGame(mode);
  const seen = new Set([saved.draft?.id]);
  for (const record of saved.missions) {
    if (record.source === "sample" || sampleIds.has(record.id)) continue;
    if (seen.has(record.id)) throw new Error("Duplicate mission ID");
    seen.add(record.id);
    state = addCompleted(state, {
      id: record.id,
      mission: record.mission,
      evaluation: validateEvaluation(record.mission, record.evaluation),
      completedAt: record.completedAt,
      discoveryRules: record.discoveryRules,
      ...(record.completionHour !== undefined && { completionHour: record.completionHour }),
      elapsedSeconds: record.elapsedSeconds,
      bugs: [],
      ...(record.source && { source: record.source }),
    });
  }
  return { ...state, name: saved.name, draft: saved.draft };
}

export function saveGame(mode: GameMode, state: GameState) {
  const missions = state.missions.filter((record) => record.source !== "sample");
  localStorage.setItem(keys[mode], JSON.stringify({ version: 2, mode, ...state, missions }));
}

export function loadGame(mode: GameMode): GameState {
  const raw = localStorage.getItem(keys[mode]);
  if (raw !== null) {
    const saved = current.parse(JSON.parse(raw));
    if (saved.mode !== mode) throw new Error("Unexpected game mode");
    return restore(mode, saved);
  }
  if (mode === "demo") return freshGame(mode);
  const previous = localStorage.getItem(legacyKey);
  if (previous === null) return freshGame(mode);
  const migrated = restore(mode, legacy.parse(JSON.parse(previous)));
  // A parse or quota failure must leave the original save and its IndexedDB keys intact.
  saveGame(mode, migrated);
  localStorage.removeItem(legacyKey);
  return migrated;
}

export function clearGame(mode: GameMode) {
  if (mode === "normal") localStorage.removeItem(legacyKey);
  localStorage.removeItem(keys[mode]);
}
