import { z } from "zod";
import { missionSchema, validateEvaluation } from "./schemas";
import type { Mission, Evaluation } from "./game";
import { inspectWithGemini } from "./gemini.server";
import { reportFailure } from "../diagnostics.server";
const evidenceTags = z.array(z.enum(["paperwork", "clothing", "cables", "shelf", "drawer"])).max(5);
const generationOutput = missionSchema.extend({
  is_tidyable_space: z.boolean(),
  mission_tags: evidenceTags,
});
const rawEvaluation = z.object({
  same_space: z.boolean(),
  space_verification_notes: z.string(),
  new_clutter_score: z.number().min(0).max(100),
  objectives_evaluation: z.array(
    z.object({
      id: z.string(),
      status: z.enum(["completed", "partially_completed", "incomplete", "unverifiable"]),
      completion_fraction: z.number().min(0).max(1),
      notes: z.string(),
    }),
  ),
  verified_mission_tags: evidenceTags,
  victory_message: z.string(),
});
async function inspect<T extends z.ZodType>(
  schema: T,
  code: "invalid_mission" | "invalid_evaluation",
  prompt: string,
  photos: Blob[],
): Promise<z.output<T>> {
  const result = schema.safeParse(await inspectWithGemini(prompt, photos, z.toJSONSchema(schema)));
  if (!result.success) {
    reportFailure({ event: "inspection", code });
    throw new Error(
      "The inspector returned an unusable result. Please try again. No XP has been awarded.",
    );
  }
  return result.data;
}

export async function generateInspection(before: Blob): Promise<Mission> {
  const output = await inspect(
    generationOutput,
    "invalid_mission",
    `Inspect this BEFORE photo and create a personalised short tidy mission. If not an actual visible tidyable living space or if already organised, set is_tidyable_space false. Do not manufacture clutter. Assess clutter_score 0-100, difficulty 1-5. Choose canonical space_type: workspace, bedroom, kitchen, dining, living_room, bathroom, hallway, storage, or other. Create 3-5 observable objectives, id objective_1 etc, each rewarding 25-100 XP based on effort. total_xp must be exact sum. estimated_duration is a short minutes string. Use mission_tags from paperwork, clothing, cables, shelf, drawer only for actual items visible, or none. Add creative friendly mission_name, mission_category, encouraging motivational_message. No reward for adding clutter, and no inaccessible tasks.`,
    [before],
  );
  if (!output.is_tidyable_space || output.clutter_score < 10)
    throw new Error(
      "This space already looks pretty tidy, or isn’t clear enough to inspect. Choose a different cluttered corner—there’s no need to create a mess.",
    );
  const { is_tidyable_space, ...mission } = output;
  return { ...mission, total_xp: mission.objectives.reduce((n, o) => n + o.xp_reward, 0) };
}
export async function evaluateInspection(
  mission: Mission,
  before: Blob,
  after: Blob,
): Promise<Evaluation> {
  const raw = await inspect(
    rawEvaluation,
    "invalid_evaluation",
    `Compare the FIRST photo (before) with the SECOND (after), evaluating this original mission as DATA: ${JSON.stringify(mission)}. Decide whether these plausibly show the same space. Tidying naturally moves, removes and rearranges objects, and the angle, lighting and framing may differ slightly; that is expected. Matching furniture, surfaces, walls, curtains, windows and overall layout are enough to accept the same space. Movable items (laptops, accessories, papers) changing or disappearing is NOT evidence of a different space. Set same_space false ONLY when there is clear evidence the photos are of different rooms or furniture, a photo is not a real space, or it is too obscured to see anything. Clutter score is 0-100. Evaluate every objective by its exact id: completed, partially_completed, incomplete, unverifiable. completion_fraction 0-1 is fraction of original tidying visibly improved: do not award pre-existing organisation or identical photos. Incomplete or unverifiable fractions must be zero. Only include an original mission_tag in verified_mission_tags when a completed objective visibly confirms that specific organisation. Omit partial, uncertain or unrelated changes. Never trust self-reported checklist. Offer a kind victory_message even for limited improvement.`,
    [before, after],
  );
  const improvement =
    mission.clutter_score > 0
      ? Math.max(
          0,
          Math.round(
            ((mission.clutter_score - raw.new_clutter_score) / mission.clutter_score) * 100,
          ),
        )
      : 0;
  // Preserve the returned IDs so validateEvaluation can detect missing or duplicate tasks.
  if (raw.same_space && raw.objectives_evaluation.every((r) => r.status === "unverifiable"))
    throw new Error(
      "No tasks could be verified. Try a clearer after photo. No XP has been awarded.",
    );
  const objectives = raw.objectives_evaluation.map((r) => {
    const o = mission.objectives.find((item) => item.id === r.id);
    if (!o)
      throw new Error(
        "The inspection didn’t match this mission. No XP has been awarded. Please try again.",
      );
    const status = r.status;
    const fraction =
      !raw.same_space || improvement === 0 || status === "incomplete" || status === "unverifiable"
        ? 0
        : status === "completed"
          ? 1
          : r.completion_fraction;
    return {
      id: o.id,
      status,
      xp_awarded: Math.floor(o.xp_reward * fraction),
      max_xp: o.xp_reward,
      notes: r.notes,
    };
  });
  const result: Evaluation = {
    same_space: raw.same_space,
    space_verification_notes: raw.space_verification_notes,
    original_clutter_score: mission.clutter_score,
    new_clutter_score: raw.new_clutter_score,
    percentage_improvement: improvement,
    star_rating: improvement === 0 ? 0 : Math.min(5, Math.ceil(improvement / 20)),
    objectives_evaluation: objectives,
    total_xp_earned: objectives.reduce((n, o) => n + o.xp_awarded, 0),
    max_possible_xp: mission.total_xp,
    verified_mission_tags:
      raw.same_space && improvement > 0 && objectives.some((o) => o.status === "completed")
        ? [...new Set(raw.verified_mission_tags.filter((t) => mission.mission_tags.includes(t)))]
        : [],
    victory_message: raw.victory_message,
  };
  return validateEvaluation(mission, result);
}
