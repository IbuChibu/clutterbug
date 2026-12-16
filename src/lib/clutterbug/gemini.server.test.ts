// @vitest-environment node

import type { GenerateContentParameters } from "@google/genai";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { isRecoverableInspectionFailure } from "./api";
import { inspectWithGemini } from "./gemini.server";
import { validatePhoto } from "./schemas";

function jpeg() {
  return new Blob([new Uint8Array([0xff, 0xd8, 0xff, 0xd9])], { type: "image/jpeg" });
}

describe("Gemini photographic inspector", () => {
  beforeEach(() => {
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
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
      maxOutputTokens: 5000,
      httpOptions: { timeout: 45000 },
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
    await expect(
      inspectWithGemini(
        "private prompt",
        [jpeg()],
        { type: "object" },
        {
          model: "sensitive model setting",
          apiKey: "test-credential",
          generateContent: async () => {
            throw {
              name: "data:image/jpeg;base64,/9j/2Q==",
              status: 429,
              message: "private provider detail",
            };
          },
        },
      ),
    ).rejects.toThrow("usage limit");
    expect(vi.mocked(console.error).mock.calls).toEqual([
      ["Clutterbug", { requestId: undefined, event: "inspection", code: "quota" }],
    ]);
  });

  it("classifies a connection failure without logging the underlying error", async () => {
    const result = inspectWithGemini(
      "private",
      [jpeg()],
      {},
      {
        generateContent: async () => {
          throw new DOMException("private", "TimeoutError");
        },
      },
    );
    await expect(result).rejects.toSatisfy(isRecoverableInspectionFailure);
    expect(console.error).toHaveBeenCalledWith("Clutterbug", {
      requestId: undefined,
      event: "inspection",
      code: "network",
    });
  });

  it("rejects empty responses without offering a cached reward", async () => {
    const result = inspectWithGemini(
      "private",
      [jpeg()],
      {},
      {
        generateContent: async () => ({ text: undefined }),
      },
    );
    await expect(result).rejects.toThrow("couldn’t assess");
    await expect(result).rejects.toSatisfy(
      (error: unknown) => !isRecoverableInspectionFailure(error),
    );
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

  it("enforces the same size and type limits for uploads and server functions", () => {
    const limit = 6 * 1024 * 1024;
    const full = new Blob([new Uint8Array(limit)], { type: "image/jpeg" });
    expect(validatePhoto(full)).toBe(full);
    for (const bad of [
      null,
      "photo",
      new Blob([], { type: "image/jpeg" }),
      new Blob(["x"], { type: "image/gif" }),
      new Blob([full, "x"], { type: full.type }),
    ]) {
      expect(() => validatePhoto(bad)).toThrow("6 MiB");
    }
  });

  it.each([
    new Blob(["not an image"], { type: "image/jpeg" }),
    new Blob([jpeg()], { type: "image/png" }),
    new Blob([new Uint8Array([137, 80, 78, 71])], { type: "image/png" }),
  ])(
    "checks the declared type against the signature before calling Gemini (%#)",
    async (invalid) => {
      const generateContent = vi.fn(async () => ({ text: "{}" }));
      await expect(
        inspectWithGemini(
          "Inspect",
          [invalid],
          { type: "object" },
          {
            model: "gemini-test",
            generateContent,
          },
        ),
      ).rejects.toThrow("JPEG, PNG, or WebP");
      expect(generateContent).not.toHaveBeenCalled();
    },
  );
});
