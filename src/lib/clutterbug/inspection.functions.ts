import { createServerFn } from "@tanstack/react-start";
import { missionSchema, validatePhoto } from "./schemas";

export const generateMissionFn = createServerFn({ method: "POST" })
  .validator((form: FormData) => {
    if (!(form instanceof FormData)) throw new Error("Photograph required");
    return { before: validatePhoto(form.get("before_photo")) };
  })
  .handler(async ({ data }) => {
    const { generateInspection } = await import("./inspection.server");
    return generateInspection(data.before);
  });
export const evaluateMissionFn = createServerFn({ method: "POST" })
  .validator((form: FormData) => {
    if (!(form instanceof FormData)) throw new Error("Photographs required");
    const raw = form.get("mission_data");
    if (typeof raw !== "string" || raw.length > 20000)
      throw new Error("Original mission is required.");
    let mission;
    try {
      mission = missionSchema.parse(JSON.parse(raw));
    } catch {
      throw new Error("The original mission couldn’t be verified. No XP has been awarded.");
    }
    return {
      mission,
      before: validatePhoto(form.get("before_photo")),
      after: validatePhoto(form.get("after_photo")),
    };
  })
  .handler(async ({ data }) => {
    const { evaluateInspection } = await import("./inspection.server");
    return evaluateInspection(data.mission, data.before, data.after);
  });
