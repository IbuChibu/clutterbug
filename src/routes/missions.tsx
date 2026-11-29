import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Upload,
  ArrowRight,
  ArrowLeft,
  Clock,
  Flag,
  CheckCircle2,
  BookOpen,
  Images,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { BugSprite } from "@/components/clutterbug/sprites";
import { useGame } from "@/components/clutterbug/game-provider";
import { ErrorBox, PrivacyNote, Stars, usePhoto, pageMeta } from "@/components/clutterbug/shared";
import { generateMission, evaluateMission } from "@/lib/clutterbug/api";
import { generateMissionFn, evaluateMissionFn } from "@/lib/clutterbug/inspection.functions";
import { getPhoto, savePhoto, deletePhotos } from "@/lib/clutterbug/photos";
import { BUGS, stats, type Draft } from "@/lib/clutterbug/game";

export const Route = createFileRoute("/missions")({
  head: () =>
    pageMeta(
      "Tidying Missions",
      "Photograph a cluttered space, receive personalised tidying objectives, and earn verified rewards with Clutterbug.",
    ),
  component: Missions,
});

function Missions() {
  const { state, saveDraft, finish } = useGame();
  const draft = state.draft;
  const input = useRef<HTMLInputElement>(null);
  const camera = useRef<HTMLInputElement>(null);
  const photoTarget = useRef<"before" | "after">("before");
  const requestMission = useServerFn(generateMissionFn);
  const requestEvaluation = useServerFn(evaluateMissionFn);
  const [loading, setLoading] = useState<"generate" | "evaluate" | null>(null);
  const [error, setError] = useState("");
  const [revision, setRevision] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [slide, setSlide] = useState(0);
  const touchX = useRef(0);
  const [resultId, setResultId] = useState<string | null>(null);
  const [discard, setDiscard] = useState(false);
  const [saving, setSaving] = useState(false);
  const [opened, setOpened] = useState(false);
  const before = usePhoto(draft?.id ?? "", "before", revision);
  const after = usePhoto(draft?.id ?? "", "after", revision);
  const stage = draft?.stage ?? "upload";
  const mission = draft?.mission;
  const result = state.missions.find((m) => m.id === resultId);
  const active = stage === "active" || stage === "after";

  useEffect(() => {
    if (stage !== "active" || !draft?.startedAt) return;
    const start = draft.startedAt;
    const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - start) / 1000)));
    tick();
    const timer = setInterval(tick, 1000);
    return () => clearInterval(timer);
  }, [stage, draft?.startedAt]);

  function openPhoto(side: "before" | "after", useCamera = false) {
    if (loading || saving) return;
    photoTarget.current = side;
    setError("");
    (useCamera ? camera : input).current?.click();
  }

  async function choose(file: File | undefined) {
    if (!file) return;
    const side = photoTarget.current;
    setError("");
    if (
      !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
      file.size > 6 * 1024 * 1024
    ) {
      setError("Choose a JPEG, PNG, or WebP photograph smaller than 6 MB.");
      return;
    }
    setSaving(true);
    try {
      const current: Draft = draft ?? { id: crypto.randomUUID(), stage: "upload", checked: [] };
      await savePhoto(current.id, side, file);
      if (!draft) saveDraft(current);
      setRevision((v) => v + 1);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Your photo couldn’t be saved.");
    } finally {
      setSaving(false);
      if (input.current) input.current.value = "";
      if (camera.current) camera.current.value = "";
    }
  }

  async function analyse() {
    if (!draft || loading) return;
    setError("");
    setLoading("generate");
    try {
      const photo = await getPhoto(draft.id, "before");
      if (!photo) throw new Error("Choose a before photograph first.");
      const generated = await generateMission(photo, requestMission);
      setSlide(0);
      saveDraft({ ...draft, mission: generated, stage: "briefing" });
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "The inspector couldn’t analyse your space. Please try again.",
      );
    } finally {
      setLoading(null);
    }
  }

  async function inspect() {
    if (!draft || !mission || loading) return;
    setError("");
    setLoading("evaluate");
    try {
      const [b, a] = await Promise.all([getPhoto(draft.id, "before"), getPhoto(draft.id, "after")]);
      if (!b || !a) throw new Error("Both photographs are needed for inspection.");
      const evaluation = await evaluateMission(mission, b, a, requestEvaluation);
      finish({
        id: draft.id,
        mission,
        evaluation,
        completedAt: new Date().toISOString(),
        elapsedSeconds: draft.elapsedSeconds ?? elapsed,
        bugs: [],
      });
      setResultId(draft.id);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "The inspector couldn’t compare your photos. Please try again.",
      );
    } finally {
      setLoading(null);
    }
  }

  async function abandon() {
    if (!draft) return;
    try {
      await deletePhotos(draft.id);
      saveDraft(null);
      setDiscard(false);
      setError("");
      setElapsed(0);
      setSlide(0);
      setOpened(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Your draft couldn’t be removed.");
    }
  }

  const previousLevel = result
    ? stats(state.missions.filter((m) => m.id !== result.id)).level
    : stats(state.missions).level;
  const currentLevel = stats(state.missions).level;
  const objectives = mission?.objectives ?? [];
  const taskIndex = Math.min(slide, Math.max(0, objectives.length - 1));
  const objective = objectives[taskIndex];
  const go = (n: number) => {
    if (objectives.length) setSlide((n + objectives.length) % objectives.length);
  };
  const seconds = stage === "after" ? (draft?.elapsedSeconds ?? elapsed) : elapsed;
  const total = mission ? durationSeconds(mission.estimated_duration) : 0;
  const left = total - seconds;
  const abs = Math.abs(left);
  const time = mission
    ? `${left < 0 && active ? "+" : ""}${String(Math.floor(abs / 60)).padStart(2, "0")}:${String(abs % 60).padStart(2, "0")}`
    : "--:--";

  let dockLabel = "Add before photo";
  if (loading === "generate") dockLabel = "Analysing your space…";
  else if (loading === "evaluate") dockLabel = "Inspecting your transformation…";
  else if (result) dockLabel = "Another little adventure";
  else if (before && !mission) dockLabel = "Analyse Space";
  else if (mission && stage === "briefing") dockLabel = "Start Mission";
  else if (mission && active && !after) dockLabel = "Add after photo";
  else if (mission && active && after) dockLabel = "Inspect Transformation";

  function primaryAction() {
    if (result) {
      setResultId(null);
      setOpened(false);
      setError("");
      setElapsed(0);
      setSlide(0);
    } else if (!before) openPhoto("before");
    else if (!mission) void analyse();
    else if (stage === "briefing" && draft) {
      saveDraft({ ...draft, stage: "active", startedAt: Date.now() });
      setElapsed(0);
      setError("");
    } else if (active && !after) openPhoto("after");
    else if (active && after) void inspect();
  }

  if (!draft && !result && !opened) {
    return (
      <section className="mission-start" aria-label="Start a tidying mission">
        <BugSprite />
        <Button variant="pixel" className="mission-start-button" onClick={() => setOpened(true)}>
          <Flag /> Start Mission <ArrowRight />
        </Button>
      </section>
    );
  }

  return (
    <>
      <div className="mission-console">
        <input
          ref={input}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          aria-label="Upload mission photograph"
          onChange={(e) => void choose(e.target.files?.[0])}
        />
        <input
          ref={camera}
          type="file"
          accept="image/*"
          capture="environment"
          className="hidden"
          aria-label="Take mission photograph"
          onChange={(e) => void choose(e.target.files?.[0])}
        />

        <header className="console-header">
          <div className="console-heading">
            <span className="eyebrow">{result ? "QUEST COMPLETE" : "TIDY CONSOLE"}</span>
            <h1>
              {result?.mission.mission_name ?? mission?.mission_name ?? "Your next tidy quest"}
            </h1>
          </div>
          <div className="console-status">
            {mission && !result && (
              <>
                <span className="console-stat">{mission.clutter_score} clutter</span>
                <span className="console-stat console-difficulty">
                  ★ {mission.difficulty_rating}/5
                </span>
                <span className="console-stat">{durationLabel(mission.estimated_duration)}</span>
              </>
            )}
            {draft && !result && (
              <button
                className="console-icon-button"
                aria-label="Discard this quest"
                onClick={() => setDiscard(true)}
                disabled={!!loading}
              >
                <Trash2 />
              </button>
            )}
          </div>
        </header>

        <div className="console-photos">
          <PhotoBay
            side="before"
            src={result ? "" : before}
            id={result?.id}
            disabled={!!mission || !!loading || saving}
            saving={saving}
            onUpload={() => openPhoto("before")}
            onCamera={() => openPhoto("before", true)}
          />
          <PhotoBay
            side="after"
            src={result ? "" : after}
            id={result?.id}
            disabled={!active || !!loading || saving}
            locked={!active}
            saving={saving}
            onUpload={() => openPhoto("after")}
            onCamera={() => openPhoto("after", true)}
          />
        </div>

        <section className="console-hud" aria-label="Tidy timer and mission tasks">
          {loading ? (
            <div className="console-loading" role="status" aria-live="polite">
              <BugSprite />
              <div>
                <h2>
                  {loading === "generate"
                    ? "A tiny detective is on the case…"
                    : "Inspecting your little victories…"}
                </h2>
                <p>
                  {loading === "generate"
                    ? "Finding a few small steps with a big difference."
                    : "Comparing your before and after photos."}
                </p>
              </div>
            </div>
          ) : result ? (
            <div className="console-victory">
              <div className="console-result-score">
                <span className="eyebrow">MISSION COMPLETE!</span>
                <strong>+{result.evaluation.total_xp_earned} XP</strong>
                <span>{result.evaluation.percentage_improvement}% less clutter</span>
                <Stars value={result.evaluation.star_rating} />
                {currentLevel > previousLevel && (
                  <span className="level-badge">LEVEL UP! · LV. {currentLevel}</span>
                )}
              </div>
              <div className="console-result-copy">
                <p>{result.evaluation.victory_message}</p>
                {result.bugs.length > 0 && (
                  <div className="console-discoveries">
                    {result.bugs.map((id) => (
                      <div key={id} title={BUGS.find((b) => b.id === id)?.name}>
                        <BugSprite id={id} />
                        <span>{BUGS.find((b) => b.id === id)?.name}</span>
                      </div>
                    ))}
                  </div>
                )}
                <div className="console-result-links">
                  <Link to="/bug-dex">
                    <BookOpen /> Bug Dex
                  </Link>
                  <Link to="/tidy-album">
                    <Images /> Tidy Album
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <>
              <div className={`console-timer${left < 0 && active ? " overtime" : ""}`}>
                <span className="console-timer-label">
                  <Clock />{" "}
                  {stage === "briefing"
                    ? "Estimated time"
                    : left < 0 && active
                      ? "Bonus time"
                      : "Time left"}
                </span>
                <div className="console-timer-digits" role="timer">
                  {time}
                </div>
                <span className="console-timer-note">
                  {mission
                    ? stage === "briefing"
                      ? "Starts with your quest"
                      : `${draft?.checked.length ?? 0}/${objectives.length} tasks done`
                    : "Ready when you are"}
                </span>
              </div>

              {mission && objective && draft ? (
                <div
                  className="console-tasks"
                  onTouchStart={(e) => (touchX.current = e.touches[0]!.clientX)}
                  onTouchEnd={(e) => {
                    const dx = e.changedTouches[0]!.clientX - touchX.current;
                    if (Math.abs(dx) > 40) go(taskIndex + (dx < 0 ? 1 : -1));
                  }}
                >
                  <div className="console-task-meta">
                    <span>
                      Task {taskIndex + 1} of {objectives.length}
                    </span>
                    <span>Swipe or tap the arrows</span>
                  </div>
                  <div className="console-task-body">
                    <button
                      className="console-task-arrow"
                      aria-label="Previous task"
                      onClick={() => go(taskIndex - 1)}
                    >
                      <ArrowLeft />
                    </button>
                    <label
                      className={`console-objective${draft.checked.includes(objective.id) ? " done" : ""}`}
                    >
                      <input
                        type="checkbox"
                        checked={draft.checked.includes(objective.id)}
                        disabled={!active}
                        onChange={(e) => {
                          saveDraft({
                            ...draft,
                            checked: e.target.checked
                              ? [...draft.checked, objective.id]
                              : draft.checked.filter((id) => id !== objective.id),
                          });
                          if (e.target.checked && taskIndex < objectives.length - 1)
                            go(taskIndex + 1);
                        }}
                      />
                      <p>{objective.description}</p>
                      <span className="reward">+{objective.xp_reward} XP</span>
                    </label>
                    <button
                      className="console-task-arrow"
                      aria-label="Next task"
                      onClick={() => go(taskIndex + 1)}
                    >
                      <ArrowRight />
                    </button>
                  </div>
                  <div className="console-dots">
                    {objectives.map((item, index) => (
                      <button
                        key={item.id}
                        aria-label={`Go to task ${index + 1}`}
                        className={`task-dot${index === taskIndex ? " active" : ""}${draft.checked.includes(item.id) ? " done" : ""}`}
                        onClick={() => go(index)}
                      />
                    ))}
                  </div>
                </div>
              ) : (
                <div className="console-empty">
                  <BugSprite />
                  <div>
                    <h2>Your tasks appear here.</h2>
                    <p>Add a before photo, then analyse your space to reveal your quest.</p>
                    <PrivacyNote />
                  </div>
                </div>
              )}
            </>
          )}
        </section>

        {error && (
          <div className="console-error">
            <ErrorBox message={error} />
          </div>
        )}

        <div className="console-dock">
          <Button variant="pixel" onClick={primaryAction} disabled={saving || !!loading}>
            {result || (mission && active && after) ? (
              <CheckCircle2 />
            ) : before && !mission ? (
              <Flag />
            ) : (
              <Upload />
            )}
            {dockLabel}
            {!loading && <ArrowRight />}
          </Button>
        </div>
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
    </>
  );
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

function durationLabel(d: string | number): string {
  return typeof d === "number" ? `${d} min` : d;
}

function durationSeconds(d: string | number): number {
  if (typeof d === "number") return Math.max(60, Math.round(d * 60));
  const n = d.match(/\d+(\.\d+)?/g)?.map(Number) ?? [];
  if (!n.length) return 15 * 60;
  const m = Math.max(...n) * (/hour|hr/i.test(d) ? 60 : 1);
  return Math.max(60, Math.round(m * 60));
}
