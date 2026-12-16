// @vitest-environment node
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { version } from "../package.json";
import { reportFailure } from "./lib/diagnostics.server";
import { render } from "./lib/render.server";
import server from "./server";

vi.mock("./lib/render.server", () => ({ render: vi.fn() }));

function request(init?: RequestInit) {
  return server.fetch(new Request("https://example.test/missions?private=secret", init), {});
}

describe("Production request boundary", () => {
  beforeEach(() => {
    vi.mocked(render).mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });
  afterEach(() => vi.restoreAllMocks());

  it("keeps overlapping failures private and correlates each diagnostic with its own response", async () => {
    let release!: () => void;
    let started!: () => void;
    const ready = new Promise<void>((resolve) => {
      started = resolve;
    });
    const waiting = new Promise<void>((resolve) => {
      release = resolve;
    });
    vi.mocked(render)
      .mockImplementationOnce(async () => {
        started();
        await waiting;
        reportFailure({ event: "inspection", code: "quota" });
        throw new Error("secret data:image/jpeg;base64,private");
      })
      .mockImplementationOnce(async () => {
        return Response.json({ unhandled: true, message: "HTTPError" }, { status: 500 });
      });
    const pending = request();
    await ready;
    const second = await request();
    release();
    const first = await pending;
    const firstId = first.headers.get("x-request-id");
    const secondId = second.headers.get("x-request-id");
    expect(firstId).toBeTruthy();
    expect(secondId).toBeTruthy();
    expect(firstId).not.toBe(secondId);
    for (const response of [first, second]) {
      expect(response.status).toBe(500);
      expect(response.headers.get("content-type")).toContain("text/html");
      expect(response.headers.get("cache-control")).toBe("no-store");
      const html = await response.text();
      expect(html).toContain("Try again");
      expect(html).not.toMatch(/secret|private|HTTPError/);
    }
    expect(console.error).toHaveBeenCalledTimes(3);
    expect(console.error).toHaveBeenCalledWith("Clutterbug", {
      requestId: firstId,
      event: "inspection",
      code: "quota",
    });
    expect(console.error).toHaveBeenCalledWith("Clutterbug", {
      requestId: firstId,
      event: "page",
      code: "exception",
      status: 500,
    });
    expect(console.error).toHaveBeenCalledWith("Clutterbug", {
      requestId: secondId,
      event: "page",
      code: "response",
      status: 500,
    });
  });

  it("leaves RPC and non-document errors intact and HEAD responses empty", async () => {
    for (const init of [
      { method: "POST" },
      { headers: { accept: "application/json" } },
      { headers: { "x-tsr-serverfn": "true" } },
    ]) {
      vi.mocked(render).mockResolvedValueOnce(Response.json({ retry: true }, { status: 503 }));
      const response = await request(init);
      expect(response.status).toBe(503);
      expect(await response.json()).toEqual({ retry: true });
    }
    vi.mocked(render).mockRejectedValueOnce(new Error("sensitive"));
    const head = await request({ method: "HEAD" });
    expect(head.status).toBe(500);
    expect(head.body).toBeNull();
  });

  it("keeps redirects, cookies and existing policies while securing dynamic responses", async () => {
    vi.mocked(render).mockResolvedValueOnce(Response.redirect("https://example.test/"));
    expect((await request()).headers.get("location")).toBe("https://example.test/");
    const headers = new Headers({
      "content-security-policy": "default-src 'self'",
      "x-tss-serialized": "true",
    });
    headers.append("set-cookie", "a=1");
    headers.append("set-cookie", "b=2");
    vi.mocked(render).mockResolvedValueOnce(new Response("ok", { headers }));
    const response = await request();
    expect(await response.text()).toBe("ok");
    expect(response.headers.getSetCookie()).toEqual(["a=1", "b=2"]);
    expect(response.headers.get("x-clutterbug-version")).toBe(version);
    expect(response.headers.get("content-security-policy")).toContain("default-src 'self'");
    expect(response.headers.get("content-security-policy")).toContain("frame-ancestors 'none'");
    expect(response.headers.get("permissions-policy")).toContain("camera=(self)");
    expect(response.headers.get("referrer-policy")).toBe("same-origin");
    expect(response.headers.get("x-content-type-options")).toBe("nosniff");
    expect(response.headers.get("x-frame-options")).toBe("DENY");
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(console.error).not.toHaveBeenCalled();
  });
});
