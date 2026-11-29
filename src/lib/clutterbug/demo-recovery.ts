import type { Evaluation, Mission } from "./game";
import { missionSchema, validateEvaluation } from "./schemas";

const BEFORE_SHA256 = "eac5b2a404116c0b2d3c237cb946ee3f00cf1ba2f1aed7515c6be91ef784da1f";
const AFTER_SHA256 = "a0a5f515eca828f09a7943e1907a4781d45f0dbb151e6a505a04df76ba2a4700";

export const DEMO_RECOVERY_MISSION: Mission = missionSchema.parse({
  mission_name: "Desk Surface Revival",
  space_type: "workspace",
  mission_category: "desk reset",
  mission_tags: ["paperwork"],
  clutter_score: 75,
  difficulty_rating: 3,
  objectives: [
    {
      id: "objective_1",
      description: "Gather and recycle or file loose papers and charts scattered across the desk.",
      xp_reward: 50,
    },
    {
      id: "objective_2",
      description: "Remove the empty cup and any trash or crumpled paper to the recycling or bin.",
      xp_reward: 50,
    },
    {
      id: "objective_3",
      description:
        "Return loose pens, the stapler, and the hole punch to their proper storage spots.",
      xp_reward: 50,
    },
    {
      id: "objective_4",
      description: "Clear items off the laptop keyboard and gently wipe down the surface.",
      xp_reward: 25,
    },
  ],
  total_xp: 175,
  estimated_duration: "15 minutes",
  motivational_message:
    "You've got this! Taking it just one item at a time will transform your workspace into a calm and productive zone.",
});

export const DEMO_RECOVERY_EVALUATION: Evaluation = validateEvaluation(DEMO_RECOVERY_MISSION, {
  same_space: true,
  space_verification_notes:
    "The laptop, desk, stationery holder, and surrounding workspace match despite the changed framing.",
  original_clutter_score: 75,
  new_clutter_score: 5,
  percentage_improvement: 93,
  star_rating: 5,
  objectives_evaluation: DEMO_RECOVERY_MISSION.objectives.map((objective) => ({
    id: objective.id,
    status: "completed",
    xp_awarded: objective.xp_reward,
    max_xp: objective.xp_reward,
    notes: "The requested desk reset is visibly complete.",
  })),
  total_xp_earned: 175,
  max_possible_xp: 175,
  verified_mission_tags: ["paperwork"],
  victory_message: "Incredible job! Your desk looks transformed into a peaceful, productive space.",
});

async function sha256(blob: Blob) {
  const digest = await crypto.subtle.digest("SHA-256", await blob.arrayBuffer());
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export async function matchesExactHash(blob: Blob, expectedHash: string) {
  return (await sha256(blob)) === expectedHash;
}

export async function matchesDemoBefore(before: Blob) {
  return matchesExactHash(before, BEFORE_SHA256);
}

export async function matchesDemoPair(before: Blob, after: Blob) {
  const [beforeHash, afterHash] = await Promise.all([sha256(before), sha256(after)]);
  return beforeHash === BEFORE_SHA256 && afterHash === AFTER_SHA256;
}

export function matchesDemoMission(mission: Mission) {
  return JSON.stringify(missionSchema.parse(mission)) === JSON.stringify(DEMO_RECOVERY_MISSION);
}
