import type { generateMissionFn, evaluateMissionFn } from "./inspection.functions";
import type { Mission, Evaluation } from "./game";
import { missionSchema, validateEvaluation } from "./schemas";

// Only provider failures can offer recovery. Model-written verification notes may contain
// similar words and must never turn a rejected comparison into a recoverable outage.
const providerFailures = [
  "Photo analysis is not configured",
  "Photo analysis is unavailable right now",
  "The configured Gemini model is unavailable",
  "The photo inspector has reached its Gemini usage limit",
  "The photo inspector is temporarily busy",
  "The photo inspector couldn’t be reached",
  "The photo inspector is unavailable right now",
];
export function isRecoverableInspectionFailure(error: unknown) {
  return (
    error instanceof Error && providerFailures.some((prefix) => error.message.startsWith(prefix))
  );
}

// Send photos to the same-origin TanStack Start server functions.
export async function generateMission(
  before: Blob,
  request: (options: Parameters<typeof generateMissionFn>[0]) => Promise<Mission>,
): Promise<Mission> {
  const data = new FormData();
  data.append("before_photo", before, "before.jpg");
  return missionSchema.parse(await request({ data }));
}
export async function evaluateMission(
  mission: Mission,
  before: Blob,
  after: Blob,
  request: (options: Parameters<typeof evaluateMissionFn>[0]) => Promise<Evaluation>,
): Promise<Evaluation> {
  const data = new FormData();
  data.append("mission_data", JSON.stringify(mission));
  data.append("before_photo", before, "before.jpg");
  data.append("after_photo", after, "after.jpg");
  return validateEvaluation(mission, await request({ data }));
}
