import type { generateMissionFn, evaluateMissionFn } from "./inspection.functions";
import type { Mission, Evaluation } from "./game";
import { missionSchema, validateEvaluation } from "./schemas";

export function isRecoverableInspectionFailure(error: unknown) {
  if (!(error instanceof Error)) return false;
  return /not configured|API key|usage limit|model is unavailable|temporarily busy|couldn’t be reached|unavailable right now/i.test(
    error.message,
  );
}

// Same-origin multipart RPC through Lovable Cloud; no external FastAPI service.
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
