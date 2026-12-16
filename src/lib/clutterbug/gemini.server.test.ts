// @vitest-environment node

import type { GenerateContentParameters } from "@google/genai";
import { afterEach, describe, expect, it, vi } from "vitest";
import { isRecoverableInspectionFailure } from "./api";
import { inspectWithGemini } from "./gemini.server";

function jpeg() {
  return new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xd9])], { type: "image/jpeg" });
}

describe("Gemini photographic inspector", () => {
  afterEach(() => vi.restoreAllMocks());

  it("keeps credentials server-side and sends validated inline image data with a JSON schema", async () => {
    let request: GenerateContentParameters | undefined;
    const output = { accepted: true };
    const result = await inspectWithGemini(
      "Inspect this space",
      [jpeg()],
      { type: "object" },
      {
        model: "gemini-test",
        generateContent: async (parameters) => {
          request = parameters;
          return { text: JSON.stringify(output) };
        },
      },
    );

    expect(result).toEqual(output);
    expect(request?.model).toBe("gemini-test");
    expect(request?.config).toMatchObject({
      responseMimeType: "application/json",
      responseJsonSchema: { type: "object" },
      automaticContinuation: false,
    });
    expect(request?.contents).toEqual([
      {
        role: "user",
        parts: [
          { text: "Inspect this space" },
          { inlineData: { data: "/9j/2Q==", mimeType: "image/jpeg" } },
        ],
      },
    ]);
    expect(JSON.stringify(request)).not.toContain("GEMINI_API_KEY");
  });

  it("fails clearly when the server credential is missing", async () => {
    const request = inspectWithGemini("Inspect", [jpeg()], { type: "object" }, { apiKey: "" });
    await expect(request).rejects.toThrow("Photo analysis is unavailable right now");
    await expect(request).rejects.toSatisfy(isRecoverableInspectionFailure);
  });

  it.each([
    [400, false],
    [403, true],
    [404, true],
    [422, false],
    [429, true],
    [500, true],
    [503, true],
  ] as const)(
    "classifies Gemini status %i for exact-photo recovery",
    async (status, recoverable) => {
      vi.spyOn(console, "error").mockImplementation(() => {});
      const request = inspectWithGemini(
        "Inspect",
        [jpeg()],
        { type: "object" },
        {
          generateContent: async () => {
            throw { name: "ApiError", status };
          },
        },
      );
      await expect(request).rejects.toSatisfy(
        (error: unknown) => isRecoverableInspectionFailure(error) === recoverable,
      );
    },
  );

  it("maps quota failures without exposing provider details", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    await expect(
      inspectWithGemini(
        "Inspect",
        [jpeg()],
        { type: "object" },
        {
          model: "gemini-test",
          generateContent: async () => {
            throw { name: "ApiError", status: 429, message: "private provider detail" };
          },
        },
      ),
    ).rejects.toThrow("usage limit");
  });

  it("rejects malformed structured output without awarding a result", async () => {
    await expect(
      inspectWithGemini(
        "Inspect",
        [jpeg()],
        { type: "object" },
        {
          model: "gemini-test",
          generateContent: async () => ({ text: "not json" }),
        },
      ),
    ).rejects.toThrow("unusable result");
  });

  it("checks the real image signature before calling Gemini", async () => {
    const generateContent = vi.fn(async () => ({ text: "{}" }));
    await expect(
      inspectWithGemini(
        "Inspect",
        [new Blob(["not an image"])],
        { type: "object" },
        {
          model: "gemini-test",
          generateContent,
        },
      ),
    ).rejects.toThrow("JPEG, PNG, or WebP");
    expect(generateContent).not.toHaveBeenCalled();
  });
});
