import { z } from "zod";

export function validatePhoto(value: unknown): Blob {
  if (
    !(value instanceof Blob) ||
    value.size === 0 ||
    value.size > 6 * 1024 * 1024 ||
    !["image/jpeg", "image/png", "image/webp"].includes(value.type)
  ) {
    throw new Error("Choose a non-empty JPEG, PNG, or WebP photograph up to 6 MiB.");
  }
  return value;
}

const score = z.number().min(0).max(100);
const xp = z.number().int().min(0).max(10000);
export const missionSchema = z.object({
  mission_name: z.string().min(1).max(150),
  space_type: z.string().min(1).max(80),
  mission_category: z.string().max(80),
  mission_tags: z.array(z.string().max(80)).max(20),
  clutter_score: score,
  difficulty_rating: z.number().int().min(1).max(5),
  objectives: z
    .array(
      z.object({ id: z.string().min(1).max(30), description: z.string().max(500), xp_reward: xp }),
    )
    .min(1)
    .max(10)
    .refine(
      (items) => new Set(items.map((item) => item.id)).size === items.length,
      "Each objective must have a unique ID.",
    ),
  total_xp: xp,
  estimated_duration: z.union([z.string().max(80), z.number().min(0)]),
  motivational_message: z.string().max(1000),
});
export const evaluationSchema = z.object({
  same_space: z.boolean(),
  space_verification_notes: z.string(),
  original_clutter_score: score,
  new_clutter_score: score,
  percentage_improvement: score,
  star_rating: z.number().int().min(0).max(5),
  objectives_evaluation: z.array(
    z.object({
      id: z.string(),
      status: z.enum(["completed", "partially_completed", "incomplete", "unverifiable"]),
      xp_awarded: xp,
      max_xp: xp,
      notes: z.string(),
    }),
  ),
  total_xp_earned: xp,
  max_possible_xp: xp,
  verified_mission_tags: z.array(z.string()),
  victory_message: z.string(),
});
export function validateEvaluation(mission: z.infer<typeof missionSchema>, input: unknown) {
  const result = evaluationSchema.parse(input);
  if (!result.same_space)
    throw new Error(
      `We couldn’t confirm these photos show the same space. ${result.space_verification_notes} Please retake the after photo from the original angle. No XP has been awarded.`,
    );
  if (result.percentage_improvement === 0)
    throw new Error(
      "The inspector couldn’t see new tidying improvements yet. Your quest is still open—try one small objective, then take another after photo. No XP or bugs have been awarded.",
    );
  const ids = new Set(result.objectives_evaluation.map((o) => o.id));
  const valid =
    ids.size === mission.objectives.length &&
    result.objectives_evaluation.length === mission.objectives.length &&
    result.objectives_evaluation.every((o) => {
      const original = mission.objectives.find((v) => v.id === o.id);
      return (
        original &&
        o.max_xp === original.xp_reward &&
        o.xp_awarded <= o.max_xp &&
        (!(o.status === "incomplete" || o.status === "unverifiable") || o.xp_awarded === 0)
      );
    });
  if (
    !valid ||
    result.total_xp_earned !== result.objectives_evaluation.reduce((n, o) => n + o.xp_awarded, 0) ||
    result.max_possible_xp !== mission.total_xp ||
    result.total_xp_earned > mission.total_xp ||
    result.original_clutter_score !== mission.clutter_score
  )
    throw new Error(
      "The inspection rewards couldn’t be verified. No XP has been awarded. Please try again.",
    );
  return result;
}
