import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Bug,
  Camera,
  CheckCircle2,
  Clock,
  Flag,
  Images,
  Minus,
  Plus,
  ScanLine,
  Trash2,
  Upload,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { BugSprite } from "@/components/clutterbug/sprites";
import { Discovery } from "@/components/clutterbug/discovery";
import { MissionViewfinder } from "@/components/clutterbug/mission-viewfinder";
import { useGame } from "@/components/clutterbug/game-context";
import { ErrorBox, PrivacyNote, Stars } from "@/components/clutterbug/shared";
import { usePhoto } from "@/components/clutterbug/use-photo";
import {
  generateMission,
  evaluateMission,
  isRecoverableInspectionFailure,
} from "@/lib/clutterbug/api";
import { generateMissionFn, evaluateMissionFn } from "@/lib/clutterbug/inspection.functions";
import { getPhoto, savePhoto, deletePhotos } from "@/lib/clutterbug/photos";
import { validatePhoto } from "@/lib/clutterbug/schemas";
import { BUGS, stats, upcomingBugs, type Draft } from "@/lib/clutterbug/game";
import {
  DEMO_RECOVERY_EVALUATION,
  DEMO_RECOVERY_MISSION,
  matchesDemoBefore,
  matchesDemoMission,
  matchesDemoPair,
} from "@/lib/clutterbug/demo-recovery";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/missions")({
  head: () =>
    pageMeta(
      "Tidying Missions",
      "Photograph a cluttered space, receive personalised tidying objectives, and earn verified rewards with Clutterbug.",
    ),
  component: Missions,
});

function Missions() {
  const { mode, state, saveDraft, finish } = useGame();
  const draft = state.draft;
  const input = useRef<HTMLInputElement>(null);
  const errorRegion = useRef<HTMLDivElement>(null);
  const photoTarget = useRef<"before" | "after">("before");
  const requestMission = useServerFn(generateMissionFn);
  const requestEvaluation = useServerFn(evaluateMissionFn);
  const [loading, setLoading] = useState<"generate" | "evaluate" | null>(null);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState({ before: 0, after: 0 });
  const [elapsed, setElapsed] = useState(0);
  const [slide, setSlide] = useState(0);
  const [resultId, setResultId] = useState<string | null>(null);
  const [discard, setDiscard] = useState(false);
  const [cameraOpen, setCameraOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [opened, setOpened] = useState(false);
  const [recovery, setRecovery] = useState<"mission" | "evaluation" | null>(null);
  const before = usePhoto(draft?.id ?? "", "before", revision.before);
  const after = usePhoto(draft?.id ?? "", "after", revision.after);
  const stage = draft?.stage ?? "upload";
  const mission = draft?.mission;
  const result = state.missions.find((item) => item.id === resultId);
  const discovery = BUGS.find((bug) => bug.id === result?.bugs[0]);
  const resultTitle = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (result) {
      if (!discovery) resultTitle.current?.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }
  }, [result, discovery]);

  useEffect(() => {
    if (stage !== "active" || !draft?.startedAt) return;
    const start = draft.startedAt;
    const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - start) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [stage, draft?.startedAt]);

  useEffect(() => {
    if (error) errorRegion.current?.focus();
  }, [error]);

  function openPhoto(side: "before" | "after") {
    if (loading || saving) return;
    photoTarget.current = side;
    setError("");
    input.current?.click();
  }

  function openCamera(side: "before" | "after") {
    if (loading || saving) return;
    photoTarget.current = side;
    setError("");
    setCameraOpen(true);
  }

  async function choose(file: File | undefined) {
    if (!file) return;
    const side = photoTarget.current;
    setError("");
    setRecovery(null);
    setSaving(true);
    try {
      validatePhoto(file);
      const current: Draft = draft ?? { id: crypto.randomUUID(), stage: "upload", checked: [] };
      await savePhoto(mode, current.id, side, file);
      if (!draft) {
        saveDraft(current);
      } else if (side === "after") {
        saveDraft({
          ...current,
          stage: "after",
          elapsedSeconds: current.elapsedSeconds ?? elapsed,
        });
      }
      setRevision((value) => ({ ...value, [side]: value[side] + 1 }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your photo couldn’t be saved.");
    } finally {
      setSaving(false);
      if (input.current) input.current.value = "";
    }
  }

  async function analyse() {
    if (!draft || loading || saving) return;
    setError("");
    setRecovery(null);
    setLoading("generate");
    let photo: Blob | undefined;
    try {
      photo = await getPhoto(mode, draft.id, "before");
      if (!photo) throw new Error("Choose a before photograph first.");
      const generated = await generateMission(photo, requestMission);
      setSlide(0);
      const { analysisSource: _previousSource, ...cleanDraft } = draft;
      saveDraft({ ...cleanDraft, mission: generated, stage: "briefing" });
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "The inspector couldn’t analyse your space. Please try again.",
      );
      if (
        mode === "demo" &&
        photo &&
        isRecoverableInspectionFailure(cause) &&
        (await matchesDemoBefore(photo))
      ) {
        setRecovery("mission");
      }
    } finally {
      setLoading(null);
    }
  }

  function startMission() {
    if (!draft || !mission) return;
    const { elapsedSeconds: _previousElapsed, ...freshDraft } = draft;
    saveDraft({ ...freshDraft, stage: "active", startedAt: Date.now() });
    setElapsed(0);
    setError("");
  }

  function finishTidying() {
    if (!draft || !mission) return;
    saveDraft({ ...draft, stage: "after", elapsedSeconds: elapsed });
    setError("");
  }

  async function inspect() {
    if (!draft || !mission || loading || saving) return;
    setError("");
    setRecovery(null);
    setLoading("evaluate");
    let beforePhoto: Blob | undefined;
    let afterPhoto: Blob | undefined;
    try {
      [beforePhoto, afterPhoto] = await Promise.all([
        getPhoto(mode, draft.id, "before"),
        getPhoto(mode, draft.id, "after"),
      ]);
      if (!beforePhoto || !afterPhoto)
        throw new Error("Both photographs are needed for inspection.");
      const evaluation = await evaluateMission(mission, beforePhoto, afterPhoto, requestEvaluation);
      finish({
        id: draft.id,
        mission,
        evaluation,
        completedAt: new Date().toISOString(),
        elapsedSeconds: draft.elapsedSeconds ?? elapsed,
        bugs: [],
        ...(draft.analysisSource ? { source: draft.analysisSource } : {}),
      });
      setResultId(draft.id);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? cause.message
          : "The inspector couldn’t compare your photos. Please try again.",
      );
      if (
        mode === "demo" &&
        beforePhoto &&
        afterPhoto &&
        isRecoverableInspectionFailure(cause) &&
        matchesDemoMission(mission) &&
        (await matchesDemoPair(beforePhoto, afterPhoto))
      ) {
        setRecovery("evaluation");
      }
    } finally {
      setLoading(null);
    }
  }

  function useDemoRecovery() {
    if (mode !== "demo" || !draft || !recovery || saving || loading) return;
    if (recovery === "mission") {
      setSlide(0);
      saveDraft({
        ...draft,
        mission: DEMO_RECOVERY_MISSION,
        stage: "briefing",
        analysisSource: "demo-recovery",
      });
    } else {
      finish({
        id: draft.id,
        mission: DEMO_RECOVERY_MISSION,
        evaluation: DEMO_RECOVERY_EVALUATION,
        completedAt: new Date().toISOString(),
        elapsedSeconds: draft.elapsedSeconds ?? elapsed,
        bugs: [],
        source: "demo-recovery",
      });
      setResultId(draft.id);
    }
    setRecovery(null);
    setError("");
  }

  async function abandon() {
    if (!draft) return;
    try {
      await deletePhotos(mode, draft.id);
      saveDraft(null);
      setDiscard(false);
      setError("");
      setElapsed(0);
      setSlide(0);
      setOpened(false);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Your draft couldn’t be removed.");
    }
  }

  function resetView() {
    setResultId(null);
    setOpened(false);
    setError("");
    setElapsed(0);
    setSlide(0);
  }

  const previousLevel = result
    ? stats(state.missions.filter((item) => item.id !== result.id)).level
    : stats(state.missions).level;
  const currentLevel = stats(state.missions).level;
  const objectives = mission?.objectives ?? [];
  const taskIndex = Math.min(slide, Math.max(0, objectives.length - 1));
  const objective = objectives[taskIndex];
  const seconds = stage === "after" ? (draft?.elapsedSeconds ?? elapsed) : elapsed;
  const total = mission ? durationSeconds(mission.estimated_duration) : 0;
  const left = total - seconds;
  const absoluteTime = Math.abs(left);
  const time = mission
    ? `${left < 0 && stage === "active" ? "+" : ""}${String(Math.floor(absoluteTime / 60)).padStart(2, "0")}:${String(absoluteTime % 60).padStart(2, "0")}`
    : "--:--";

  if (!draft && !result && !opened) {
    return (
      <section className="mission-start" aria-label="Start a tidying mission">
        <BugSprite />
        <div className="mission-start-copy">
          <span className="eyebrow">A SMALL QUEST AWAITS</span>
          <h1>Ready to clear one space?</h1>
          <p>Take a photo and Clutterbug will turn it into a few simple steps.</p>
        </div>
        <Button variant="pixel" className="mission-start-button" onClick={() => setOpened(true)}>
          <Flag /> Start mission
        </Button>
      </section>
    );
  }

  const beforeStep = !loading && !result && (!before || !mission);
  return (
    <>
      <div
        className={
          beforeStep
            ? "mission-guide mission-before"
            : result
              ? "mission-guide mission-complete"
              : "mission-guide"
        }
      >
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          aria-label="Upload mission photograph"
          onChange={(event) => void choose(event.target.files?.[0])}
        />
        <header className={beforeStep ? "capture-header" : "guide-header"}>
          {beforeStep ? (
            <div className="capture-progress">
              <span>STEP 1 OF 4</span>
              <span className="capture-meter" aria-hidden="true">
                <i />
                <i />
                <i />
                <i />
              </span>
            </div>
          ) : (
            <div>
              <span className="eyebrow">
                {result ? "QUEST COMPLETE" : stepLabel(stage, loading)}
              </span>
              <h1>{result?.mission.mission_name ?? mission?.mission_name ?? "Your tidy quest"}</h1>
            </div>
          )}
          {draft && !result && (
            <button
              className="guide-discard"
              aria-label="Discard this quest"
              onClick={() => setDiscard(true)}
              disabled={!!loading || saving}
            >
              <Trash2 />
            </button>
          )}
        </header>

        {loading ? (
          <section className="guide-card guide-loading" role="status" aria-live="polite">
            <BugSprite />
            <span className="eyebrow">
              {loading === "generate" ? "READING THE ROOM" : "CHECKING THE GLOW-UP"}
            </span>
            <h2>
              {loading === "generate" ? "Finding your easiest wins…" : "Comparing your photos…"}
            </h2>
            <p>
              {loading === "generate"
                ? "Clutterbug is turning this space into a short, achievable quest."
                : "Clutterbug is checking the transformation and counting your rewards."}
            </p>
          </section>
        ) : result ? (
          <section className="guide-result">
            {discovery && (
              <Discovery
                key={result.id}
                bug={discovery}
                onReturn={() => resultTitle.current?.focus({ preventScroll: true })}
              />
            )}
            <div className="guide-result-photo">
              {(["before", "after"] as const).map((side) => (
                <figure key={side}>
                  <ResultPhoto id={result.id} side={side} />
                  <figcaption>{side}</figcaption>
                </figure>
              ))}
              <ArrowRight aria-hidden="true" />
            </div>
            <div className="quest-rewards">
              <h2 ref={resultTitle} tabIndex={-1}>
                <span>{result.evaluation.percentage_improvement}%</span> less clutter
              </h2>
              {result.source === "demo-recovery" && (
                <span className="recovery-badge">Previously analysed result</span>
              )}
              <div className="quest-awards">
                <strong>+{result.evaluation.total_xp_earned} XP</strong>
                <Stars value={result.evaluation.star_rating} />
                {currentLevel > previousLevel && (
                  <span className="level-badge">LEVEL UP! · LV. {currentLevel}</span>
                )}
              </div>
              <p>{result.evaluation.victory_message}</p>
            </div>
            {result.bugs.length > 0 && (
              <div className="quest-finds">
                <h3>
                  {result.bugs.length === 1
                    ? "New companion!"
                    : `${result.bugs.length} new companions!`}
                </h3>
                <div className="guide-discoveries">
                  {result.bugs.map((id) => (
                    <div key={id}>
                      <BugSprite id={id} />
                      <span>{BUGS.find((bug) => bug.id === id)?.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div className="quest-actions">
              <div className="guide-links">
                <Link to="/bug-dex">
                  <BookOpen /> Bug Dex
                </Link>
                <Link to="/tidy-album">
                  <Images /> Tidy Album
                </Link>
              </div>
              <Button variant="pixel" className="guide-primary" onClick={resetView}>
                <Flag /> Finish quest
              </Button>
            </div>
          </section>
        ) : !before || !mission ? (
          <>
            <div className="capture-copy">
              <h1>{before ? "Ready for inspection" : "Show us the space"}</h1>
              <p>
                {before
                  ? "Gemini will turn what it sees into a short tidying quest."
                  : "Choose one small area and fit it all in the frame."}
              </p>
            </div>
            <button
              className="capture-frame"
              aria-label={before ? "Replace before photo" : "Open camera for before photo"}
              title={before ? "Replace photo" : "Open camera"}
              disabled={saving}
              onClick={() => (before ? openPhoto("before") : openCamera("before"))}
            >
              {before ? (
                <img src={before} alt="Your space before tidying" />
              ) : (
                <MissionViewfinder />
              )}
            </button>
            <div className="capture-actions">
              <Button
                variant="pixel"
                className="guide-primary"
                onClick={() => (before ? void analyse() : openCamera("before"))}
                disabled={saving}
              >
                {before ? <ScanLine /> : <Camera />}
                {saving
                  ? "Saving photo…"
                  : !before
                    ? "Take before photo"
                    : error
                      ? "Retry analysis"
                      : "Analyse space"}
              </Button>
              <div className="capture-options">
                {before && (
                  <Button variant="outline" onClick={() => openCamera("before")} disabled={saving}>
                    <Camera /> Retake
                  </Button>
                )}
                <Button variant="outline" onClick={() => openPhoto("before")} disabled={saving}>
                  <Upload /> Upload photo
                </Button>
              </div>
              <PrivacyNote />
            </div>
          </>
        ) : stage === "briefing" ? (
          <section className="guide-card">
            <div className="guide-copy">
              <span className="eyebrow">STEP 2 OF 4</span>
              <h2>Your quest is ready</h2>
              {draft?.analysisSource === "demo-recovery" && (
                <span className="recovery-badge">Previously analysed mission</span>
              )}
              <p>{mission.motivational_message}</p>
            </div>
            <div className="guide-mission-stats" aria-label="Mission summary">
              <span>{durationLabel(mission.estimated_duration)}</span>
              <span>{mission.difficulty_rating}/5 difficulty</span>
              <span>{mission.total_xp} XP</span>
            </div>
            <ol className="guide-briefing-list">
              {objectives.map((item) => (
                <li key={item.id}>{item.description}</li>
              ))}
            </ol>
            <Button variant="pixel" className="guide-primary" onClick={startMission}>
              <Clock /> Start timer
            </Button>
          </section>
        ) : stage === "active" && objective && draft ? (
          <section className="guide-card guide-active">
            <div className={`guide-timer${left < 0 ? " overtime" : ""}`}>
              <span>{left < 0 ? "BONUS TIME" : "TIME LEFT"}</span>
              <strong role="timer">{time}</strong>
              <small>
                {draft.checked.length}/{objectives.length} steps done
              </small>
            </div>
            <div className="guide-task">
              <span className="eyebrow">
                STEP {taskIndex + 1} OF {objectives.length}
              </span>
              <label className={draft.checked.includes(objective.id) ? "done" : ""}>
                <input
                  type="checkbox"
                  checked={draft.checked.includes(objective.id)}
                  onChange={(event) => {
                    saveDraft({
                      ...draft,
                      checked: event.target.checked
                        ? [...draft.checked, objective.id]
                        : draft.checked.filter((id) => id !== objective.id),
                    });
                    if (event.target.checked && taskIndex < objectives.length - 1)
                      setSlide(taskIndex + 1);
                  }}
                />
                <span>{objective.description}</span>
              </label>
              <strong>+{objective.xp_reward} XP</strong>
            </div>
            <div className="guide-task-tabs" aria-label="Choose a mission step">
              {objectives.map((item, index) => (
                <button
                  key={item.id}
                  className={`${index === taskIndex ? "active " : ""}${draft.checked.includes(item.id) ? "done" : ""}`}
                  aria-label={`Show step ${index + 1}`}
                  aria-current={index === taskIndex ? "step" : undefined}
                  onClick={() => setSlide(index)}
                >
                  {draft.checked.includes(item.id) ? <CheckCircle2 /> : index + 1}
                </button>
              ))}
            </div>
            <Button variant="pixel" className="guide-primary" onClick={finishTidying}>
              <Camera /> Finish tidying
            </Button>
            <p className="guide-presenter-note">
              Ready early? This takes you straight to the after photo.
            </p>
          </section>
        ) : (
          <section className="guide-card">
            <div className="guide-copy">
              <span className="eyebrow">STEP 4 OF 4</span>
              <h2>{after ? "One last inspection" : "Capture the result"}</h2>
              <p>
                {after
                  ? "Compare your transformation and collect your score."
                  : "Take a photo from roughly the same angle as your before photo."}
              </p>
            </div>
            <PhotoBay
              side="after"
              src={after}
              id={undefined}
              disabled={saving}
              saving={saving}
              onUpload={() => openPhoto("after")}
              onCamera={() => openCamera("after")}
            />
            <PrivacyNote />
            {after ? (
              <Button
                variant="pixel"
                className="guide-primary"
                onClick={() => void inspect()}
                disabled={saving}
              >
                <CheckCircle2 /> {error ? "Retry scoring" : "Score transformation"}
              </Button>
            ) : (
              <div className="guide-photo-actions">
                <Button
                  variant="pixel"
                  className="guide-primary"
                  onClick={() => openCamera("after")}
                  disabled={saving}
                >
                  <Camera /> {saving ? "Saving photo…" : "Take after photo"}
                </Button>
                <Button variant="outline" onClick={() => openPhoto("after")} disabled={saving}>
                  <Upload /> Upload photo
                </Button>
              </div>
            )}
          </section>
        )}

        {error && (
          <div ref={errorRegion} className="guide-error" tabIndex={-1}>
            <ErrorBox message={error} />
            {recovery && (
              <div className="recovery-offer">
                <p>
                  {recovery === "mission"
                    ? "This exact photo has a previously analysed demo mission."
                    : "These exact photos have a previously analysed demo result."}
                </p>
                <Button variant="outline" onClick={useDemoRecovery}>
                  {recovery === "mission"
                    ? "Use pre-analysed demo mission"
                    : "Use pre-analysed demo result"}
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      <Dialog open={discard} onOpenChange={setDiscard}>
        <DialogContent className="retro-dialog">
          <DialogTitle className="font-pixel text-2xl">Start with a fresh page?</DialogTitle>
          <DialogDescription>
            This unfinished quest and its photos will be deleted. Your completed missions and XP
            stay safe.
          </DialogDescription>
          <div className="flex gap-3 flex-wrap">
            <Button variant="destructive" onClick={abandon}>
              <Trash2 /> Discard quest
            </Button>
            <Button variant="outline" onClick={() => setDiscard(false)}>
              Keep tidying
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <CameraCapture
        open={cameraOpen}
        side={photoTarget.current}
        onOpenChange={setCameraOpen}
        onCapture={(file) => {
          setCameraOpen(false);
          void choose(file);
        }}
        onUpload={() => {
          const side = photoTarget.current;
          setCameraOpen(false);
          window.setTimeout(() => openPhoto(side), 0);
        }}
      />
    </>
  );
}

function CameraCapture({
  open,
  side,
  onOpenChange,
  onCapture,
  onUpload,
}: {
  open: boolean;
  side: "before" | "after";
  onOpenChange: (open: boolean) => void;
  onCapture: (file: File) => void;
  onUpload: () => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const { state } = useGame();
  const visitors = open ? upcomingBugs(state.missions).slice(0, 2) : [];
  const [zoom, setZoom] = useState(1);
  const [showBugs, setShowBugs] = useState(true);
  const [ratio, setRatio] = useState(4 / 3);
  const [cameraError, setCameraError] = useState("");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!open) return;
    let cancelled = false;
    let stream: MediaStream | undefined;
    let preview: HTMLVideoElement | null = null;
    setCameraError("");
    setReady(false);
    setZoom(1);

    function releaseCamera() {
      stream?.getTracks().forEach((track) => track.stop());
      if (preview && preview.srcObject === stream) preview.srcObject = null;
      stream = undefined;
    }

    async function startCamera() {
      try {
        if (!navigator.mediaDevices?.getUserMedia) {
          throw new Error("Camera access is not supported by this browser.");
        }
        stream = await navigator.mediaDevices.getUserMedia({
          audio: false,
          video: {
            facingMode: { ideal: "environment" },
            width: { ideal: 1920 },
            height: { ideal: 1080 },
          },
        });
        if (cancelled) return releaseCamera();
        preview = video.current;
        if (!preview) throw new Error("The camera preview could not be opened.");
        preview.srcObject = stream;
        await preview.play();
      } catch (cause) {
        releaseCamera();
        if (!cancelled) {
          setCameraError(
            cause instanceof DOMException && cause.name === "NotAllowedError"
              ? "Camera permission was blocked. Allow camera access in your browser, or upload a photo instead."
              : cause instanceof Error
                ? cause.message
                : "This camera could not be opened.",
          );
        }
      }
    }

    void startCamera();
    return () => {
      cancelled = true;
      releaseCamera();
    };
  }, [open]);

  function takePhoto() {
    const source = video.current;
    const captureStream = source?.srcObject;
    if (!source || !captureStream || !source.videoWidth || !source.videoHeight) return;
    const canvas = document.createElement("canvas");
    // Match the centred preview scale. Only video pixels go into the JPEG.
    canvas.width = Math.round(source.videoWidth / zoom);
    canvas.height = Math.round(source.videoHeight / zoom);
    const context = canvas.getContext("2d");
    if (!context) {
      setCameraError("The photo could not be captured. Please try uploading instead.");
      return;
    }
    context.drawImage(
      source,
      (source.videoWidth - canvas.width) / 2,
      (source.videoHeight - canvas.height) / 2,
      canvas.width,
      canvas.height,
      0,
      0,
      canvas.width,
      canvas.height,
    );
    canvas.toBlob(
      (blob) => {
        // Encoding can finish after the player closes or reopens the camera.
        if (source.srcObject !== captureStream) return;
        if (!blob) {
          setCameraError("The photo could not be captured. Please try again.");
          return;
        }
        onCapture(new File([blob], `${side}-photo.jpg`, { type: "image/jpeg" }));
      },
      "image/jpeg",
      0.9,
    );
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="retro-dialog camera-dialog">
        <DialogTitle>
          <ScanLine aria-hidden="true" /> Bug Cam <span>{side}</span>
        </DialogTitle>
        <DialogDescription>
          {side === "before"
            ? "Frame the space you want to tidy."
            : "Match the angle of your before photo."}
        </DialogDescription>
        {!cameraError && (
          <div
            className="camera-preview"
            style={{
              aspectRatio: ratio,
              width: `min(100%, max(150px, 100dvh - var(--camera-controls)) * ${ratio})`,
            }}
          >
            {!ready && <span role="status">Opening camera…</span>}
            <video
              ref={video}
              muted
              playsInline
              style={{ transform: `scale(${zoom})` }}
              onResize={(event) => {
                const { videoWidth, videoHeight } = event.currentTarget;
                if (videoHeight) setRatio(videoWidth / videoHeight);
              }}
              onLoadedMetadata={(event) => {
                const { videoWidth, videoHeight } = event.currentTarget;
                if (videoHeight) setRatio(videoWidth / videoHeight);
                setReady(true);
              }}
              aria-label={`Live camera preview for ${side} photo`}
            />
            {ready && (
              <>
                <div className="camera-guides" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                  <i />
                  <Plus />
                </div>
                {showBugs &&
                  visitors.map((bug) => (
                    <div key={bug.id} className="camera-visitor" aria-hidden="true">
                      <BugSprite id={bug.id} />
                    </div>
                  ))}
              </>
            )}
          </div>
        )}
        {cameraError && <ErrorBox message={cameraError} />}
        {!cameraError && (
          <div className="camera-zoom">
            <button
              onClick={() => setZoom(Math.max(1, zoom - 0.5))}
              disabled={!ready || zoom === 1}
              aria-label="Zoom out"
            >
              <Minus />
            </button>
            <input
              aria-label="Camera zoom"
              type="range"
              min="1"
              max="3"
              step="0.1"
              value={zoom}
              disabled={!ready}
              onChange={(event) => setZoom(event.currentTarget.valueAsNumber)}
            />
            <button
              onClick={() => setZoom(Math.min(3, zoom + 0.5))}
              disabled={!ready || zoom === 3}
              aria-label="Zoom in"
            >
              <Plus />
            </button>
            <output>{zoom.toFixed(1)}×</output>
          </div>
        )}
        <div className="camera-actions">
          <button aria-label="Upload instead" onClick={onUpload}>
            <Upload />
            Upload
          </button>
          {!cameraError && (
            <>
              <button
                className="camera-shutter"
                aria-label="Capture photo"
                onClick={takePhoto}
                disabled={!ready}
              >
                <Camera />
              </button>
              {visitors.length > 0 && (
                <button
                  aria-label="Show upcoming bugs"
                  aria-pressed={showBugs}
                  onClick={() => setShowBugs(!showBugs)}
                >
                  <Bug />
                  Bugs
                </button>
              )}
            </>
          )}
        </div>
        {ready && !cameraError && visitors.length > 0 && (
          <p className="camera-hint" style={{ visibility: showBugs ? "visible" : "hidden" }}>
            Up next · {visitors.map((b) => b.name).join(" & ")}
            <br />
            Bugs stay out of your photo.
          </p>
        )}
      </DialogContent>
    </Dialog>
  );
}

function stepLabel(stage: Draft["stage"], loading: "generate" | "evaluate" | null) {
  if (loading === "generate") return "ANALYSING YOUR SPACE";
  if (loading === "evaluate") return "INSPECTING YOUR RESULT";
  if (stage === "briefing") return "QUEST BRIEFING";
  if (stage === "active") return "QUEST IN PROGRESS";
  if (stage === "after") return "FINAL INSPECTION";
  return "BEFORE PHOTO";
}

function PhotoBay({
  side,
  src,
  id,
  disabled,
  locked = false,
  saving,
  onUpload,
  onCamera,
}: {
  side: "before" | "after";
  src: string;
  id: string | undefined;
  disabled: boolean;
  locked?: boolean;
  saving: boolean;
  onUpload: () => void;
  onCamera: () => void;
}) {
  return (
    <section className={`photo-bay${locked ? " locked" : ""}`} aria-label={`${side} photograph`}>
      <div className="photo-bay-label">
        <span>{side === "before" ? "01 · BEFORE" : "02 · AFTER"}</span>
        <button aria-label={`Take ${side} photo`} onClick={onCamera} disabled={disabled || saving}>
          <Camera />
        </button>
      </div>
      {id && !src ? (
        <ResultPhoto id={id} side={side} />
      ) : src ? (
        <button className="photo-bay-shot" onClick={onUpload} disabled={disabled || saving}>
          <img src={src} alt={`Your space ${side} tidying`} />
          {!disabled && <span className="photo-bay-replace">Replace</span>}
        </button>
      ) : (
        <button className="photo-bay-empty" onClick={onUpload} disabled={disabled || saving}>
          <Upload />
          <span>
            {locked ? "Start your quest first" : saving ? "Saving…" : `Upload ${side} photo`}
          </span>
        </button>
      )}
    </section>
  );
}

function ResultPhoto({ id, side }: { id: string; side: "before" | "after" }) {
  const src = usePhoto(id, side);
  return src ? (
    <div className="photo-bay-shot">
      <img src={src} alt={`Your space ${side} tidying`} />
    </div>
  ) : (
    <div className="photo-bay-empty">
      <Images />
      <span>Photo unavailable</span>
    </div>
  );
}

function durationLabel(duration: string | number): string {
  return typeof duration === "number" ? `${duration} min` : duration;
}

function durationSeconds(duration: string | number): number {
  if (typeof duration === "number") return Math.max(60, Math.round(duration * 60));
  const values = duration.match(/\d+(\.\d+)?/g)?.map(Number) ?? [];
  if (!values.length) return 15 * 60;
  const minutes = Math.max(...values) * (/hour|hr/i.test(duration) ? 60 : 1);
  return Math.max(60, Math.round(minutes * 60));
}
