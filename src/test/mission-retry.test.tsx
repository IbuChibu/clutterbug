import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GameProvider } from "@/components/clutterbug/game-provider";
import { freshGame } from "@/lib/clutterbug/game";
import { savePhoto } from "@/lib/clutterbug/photos";
import { loadGame, saveGame } from "@/lib/clutterbug/saves";
import { generateMissionFn, evaluateMissionFn } from "@/lib/clutterbug/inspection.functions";
import {
  DEMO_RECOVERY_EVALUATION,
  DEMO_RECOVERY_MISSION,
  matchesDemoBefore,
  matchesDemoPair,
} from "@/lib/clutterbug/demo-recovery";
import { Route } from "@/routes/missions";

vi.mock("@tanstack/react-start", () => ({ useServerFn: (fn: unknown) => fn }));
vi.mock("@tanstack/react-router", async (original) => ({
  ...(await original<typeof import("@tanstack/react-router")>()),
  Link: "a",
}));
vi.mock("@/lib/clutterbug/inspection.functions", () => ({
  generateMissionFn: vi.fn(),
  evaluateMissionFn: vi.fn(),
}));
vi.mock("@/lib/clutterbug/photos", () => ({
  getPhoto: async () => new Blob(["test photo"], { type: "image/jpeg" }),
  savePhoto: vi.fn(),
}));
vi.mock("@/lib/clutterbug/demo-recovery", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/lib/clutterbug/demo-recovery")>()),
  matchesDemoBefore: vi.fn(async () => true),
  matchesDemoPair: vi.fn(async () => true),
}));

const Missions = Route.options.component!;
async function click(name: string) {
  fireEvent.click(await screen.findByRole("button", { name }));
}

describe("Mission recovery controls", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.clearAllMocks();
    vi.stubGlobal(
      "URL",
      class extends URL {
        static override createObjectURL() {
          return "blob:photo";
        }
        static override revokeObjectURL() {}
      },
    );
  });
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  async function start() {
    const view = render(
      <GameProvider mode="normal">
        <Missions />
      </GameProvider>,
    );
    await click("Start mission");
    return view;
  }

  it("explains photo processing before upload and on a resumed mission without sending anything", async () => {
    const view = await start();
    const notice = /Google Gemini checks photos on request/;
    fireEvent.click(screen.getByText(notice));
    expect(screen.getByText(/Delete a mission in Tidy Album/)).toBeTruthy();
    expect(screen.getByRole("link", { name: "abuse monitoring" }).getAttribute("href")).toBe(
      "https://ai.google.dev/gemini-api/docs/usage-policies",
    );
    view.unmount();
    saveGame("normal", {
      ...freshGame("normal"),
      draft: { id: "desk", stage: "upload", checked: [] },
    });
    render(
      <GameProvider mode="normal">
        <Missions />
      </GameProvider>,
    );
    await screen.findByRole("button", { name: "Analyse space" });
    expect(screen.getByText(notice)).toBeTruthy();
    expect(generateMissionFn).not.toHaveBeenCalled();
    expect(evaluateMissionFn).not.toHaveBeenCalled();
  });

  it("keeps a failed photo write out of the draft and lets the player retry", async () => {
    await start();
    const input = screen.getByLabelText("Upload mission photograph");
    const file = new File(["photo"], "before.jpg", { type: "image/jpeg" });
    vi.mocked(savePhoto)
      .mockRejectedValueOnce(new Error("Your photo couldn’t be saved."))
      .mockResolvedValueOnce(undefined);
    fireEvent.change(input, { target: { files: [file] } });
    await screen.findByText("Your photo couldn’t be saved.");
    expect(loadGame("normal").draft).toBeNull();
    expect(generateMissionFn).not.toHaveBeenCalled();
    fireEvent.change(input, { target: { files: [file] } });
    await screen.findByRole("button", { name: "Analyse space" });
    expect(loadGame("normal").draft?.stage).toBe("upload");
  });

  it.each(["close", "upload", "unmount", "playback failure"])(
    "releases all camera tracks on %s",
    async (action) => {
      const tracks = [{ stop: vi.fn() }, { stop: vi.fn() }];
      const stream = { getTracks: () => tracks };
      vi.stubGlobal("navigator", { mediaDevices: { getUserMedia: async () => stream } });
      const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
      if (action === "playback failure") play.mockRejectedValueOnce(new Error("Playback failed"));
      const view = await start();
      fireEvent.click(screen.getByText("Take before photo"));
      const preview = screen.getByLabelText(
        "Live camera preview for before photo",
      ) as HTMLVideoElement;
      await waitFor(() => expect(play).toHaveBeenCalled());
      if (action === "playback failure") await screen.findByText("Playback failed");
      else {
        expect(preview.srcObject).toBe(stream);
        if (action === "unmount") view.unmount();
        else await click(action === "upload" ? "Upload instead" : "Close");
      }
      expect(preview.srcObject).toBeNull();
      view.unmount();
      for (const track of tracks) expect(track.stop).toHaveBeenCalledTimes(1);
    },
  );

  it("releases a late camera grant without attaching it to a reopened dialog", async () => {
    const stop = vi.fn();
    let grant!: () => void;
    const late = new Promise((resolve) => {
      grant = () => resolve({ getTracks: () => [{ stop }] });
    });
    const current = { getTracks: () => [] };
    vi.stubGlobal("navigator", {
      mediaDevices: {
        getUserMedia: vi.fn().mockReturnValueOnce(late).mockResolvedValueOnce(current),
      },
    });
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    await start();
    fireEvent.click(screen.getByText("Take before photo"));
    await click("Close");
    fireEvent.click(screen.getByText("Take before photo"));
    await act(async () => grant());
    expect(stop).toHaveBeenCalledTimes(1);
    const preview = screen.getByLabelText(
      "Live camera preview for before photo",
    ) as HTMLVideoElement;
    expect(preview.srcObject).toBe(current);
  });

  it("keeps upload available if camera permission is refused", async () => {
    vi.stubGlobal("navigator", {
      mediaDevices: {
        getUserMedia: vi.fn().mockRejectedValue(new DOMException("", "NotAllowedError")),
      },
    });
    await start();
    fireEvent.click(screen.getByText("Take before photo"));
    await screen.findByText(/Camera permission was blocked/);
    expect(screen.getByRole("button", { name: "Upload instead" })).toBeTruthy();
    expect(screen.queryByRole("button", { name: "Capture photo" })).toBeNull();
    expect(savePhoto).not.toHaveBeenCalled();
  });

  it("ignores an encoded frame that arrives after closing the camera", async () => {
    vi.stubGlobal("navigator", {
      mediaDevices: { getUserMedia: async () => ({ getTracks: () => [] }) },
    });
    vi.spyOn(HTMLMediaElement.prototype, "play").mockResolvedValue(undefined);
    const drawImage = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue({
      drawImage,
    } as unknown as CanvasRenderingContext2D);
    const encode = vi.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(() => {});
    await start();
    fireEvent.click(screen.getByText("Take before photo"));
    const preview = screen.getByLabelText(
      "Live camera preview for before photo",
    ) as HTMLVideoElement;
    await waitFor(() => expect(preview.srcObject).toBeTruthy());
    Object.defineProperties(preview, { videoWidth: { value: 640 }, videoHeight: { value: 480 } });
    fireEvent.loadedMetadata(preview);
    fireEvent.change(screen.getByLabelText("Camera zoom"), { target: { value: "2" } });
    await click("Capture photo");
    expect(drawImage).toHaveBeenCalledWith(preview, 160, 120, 320, 240, 0, 0, 320, 240);
    await click("Close");
    const complete = encode.mock.calls[0]![0];
    await act(async () => complete(new Blob(["frame"], { type: "image/jpeg" })));
    expect(savePhoto).not.toHaveBeenCalled();
    expect(loadGame("normal").draft).toBeNull();
  });

  it.each(["workspace", "bedroom"])(
    "shows the reveal only for a new discovery in a %s",
    async (space) => {
      vi.spyOn(window, "scrollTo").mockImplementation(() => {});
      saveGame("normal", {
        ...freshGame("normal"),
        draft: {
          id: "test",
          stage: "after",
          checked: [],
          mission: { ...DEMO_RECOVERY_MISSION, space_type: space },
        },
      });
      vi.mocked(evaluateMissionFn).mockResolvedValueOnce(DEMO_RECOVERY_EVALUATION);
      render(
        <GameProvider mode="normal">
          <Missions />
        </GameProvider>,
      );
      await click("Score transformation");
      await screen.findByText("QUEST COMPLETE");
      if (space === "workspace") {
        await screen.findByRole("dialog", { name: "Desk Beetle" });
        await click("See my score");
      }
      await screen.findByRole("button", { name: "Finish quest" });
      expect(screen.queryByRole("dialog")).toBeNull();
      expect(loadGame("normal").missions[0]?.bugs).toEqual(space === "workspace" ? [2] : []);
    },
  );

  it.each(["normal", "demo"] as const)(
    "preserves the %s draft on both failures and allows early finish",
    async (mode) => {
      const initial = freshGame(mode);
      saveGame(mode, { ...initial, draft: { id: "desk", stage: "upload", checked: [] } });
      const unavailable = new Error("The photo inspector is temporarily busy.");
      vi.mocked(generateMissionFn)
        .mockRejectedValueOnce(unavailable)
        .mockResolvedValueOnce(DEMO_RECOVERY_MISSION);
      vi.mocked(evaluateMissionFn)
        .mockRejectedValueOnce(unavailable)
        .mockRejectedValueOnce(unavailable);
      render(
        <GameProvider mode={mode}>
          <Missions />
        </GameProvider>,
      );

      await click("Analyse space");
      await screen.findByText(unavailable.message);
      expect(loadGame(mode).draft?.stage).toBe("upload");
      expect(screen.queryByText("Use pre-analysed demo mission") !== null).toBe(mode === "demo");
      await click("Retry analysis");
      await click("Start timer");
      expect(screen.getByRole("timer")).toBeTruthy();
      await click("Finish tidying");
      const beforeScoring = loadGame(mode);
      expect(beforeScoring.draft).toMatchObject({ stage: "after", checked: [], id: "desk" });
      expect(beforeScoring.missions).toEqual(initial.missions);
      await click("Score transformation");
      await screen.findByText(unavailable.message);
      expect(screen.queryByText("Use pre-analysed demo result") !== null).toBe(mode === "demo");
      await click("Retry scoring");
      await screen.findByText(unavailable.message);
      expect(generateMissionFn).toHaveBeenCalledTimes(2);
      expect(evaluateMissionFn).toHaveBeenCalledTimes(2);
      expect(matchesDemoBefore).toHaveBeenCalledTimes(mode === "demo" ? 1 : 0);
      expect(matchesDemoPair).toHaveBeenCalledTimes(mode === "demo" ? 2 : 0);
      expect(loadGame(mode)).toEqual(beforeScoring);
    },
  );
});
