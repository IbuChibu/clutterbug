import { createServerFn } from "@tanstack/react-start";
import { missionSchema } from "./schemas";
function photo(form: FormData, key: string) {
  const blob = form.get(key);
  if (
    !(blob instanceof Blob) ||
    blob.size === 0 ||
    blob.size > 6 * 1024 * 1024 ||
    !["image/jpeg", "image/png", "image/webp"].includes(blob.type)
  )
    throw new Error("Please choose a JPEG, PNG, or WebP photograph smaller than 6 MB.");
  return blob;
}
export const generateMissionFn = createServerFn({ method: "POST" })
  .inputValidator((form: FormData) => {
    if (!(form instanceof FormData)) throw new Error("Photograph required");
    return { before: photo(form, "before_photo") };
  })
  .handler(async ({ data }) => {
    const { generateInspection } = await import("./inspection.server");
    return generateInspection(data.before);
  });
export const evaluateMissionFn = createServerFn({ method: "POST" })
  .inputValidator((form: FormData) => {
    if (!(form instanceof FormData)) throw new Error("Photographs required");
    const raw = form.get("mission_data");
    if (typeof raw !== "string" || raw.length > 20000)
      throw new Error("Original mission is required.");
    return {
      mission: missionSchema.parse(JSON.parse(raw)),
      before: photo(form, "before_photo"),
      after: photo(form, "after_photo"),
    };
  })
  .handler(async ({ data }) => {
    const { evaluateInspection } = await import("./inspection.server");
    return evaluateInspection(data.mission, data.before, data.after);
  });
