import { AlertTriangle, Check, ChevronDown, ShieldCheck } from "lucide-react";
import { BugSprite } from "./sprites";
import { usePhoto } from "./use-photo";
import { BUGS, type CompletedMission } from "@/lib/clutterbug/game";
export function XPBar({ fraction }: { fraction: number }) {
  return (
    <div
      className="xp-track"
      role="progressbar"
      aria-label="Experience progress"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(fraction * 100)}
    >
      {Array.from({ length: 24 }, (_, i) => (
        <span key={i} className={`xp-segment ${i < Math.floor(fraction * 24) ? "filled" : ""}`} />
      ))}
    </div>
  );
}
export function Dialogue({ children }: { children: React.ReactNode }) {
  return (
    <div className="dialogue-box">
      <BugSprite />
      <p>{children}</p>
    </div>
  );
}
export function ErrorBox({ message }: { message: string }) {
  return (
    <div className="error-box" role="alert">
      <AlertTriangle className="size-5 shrink-0 mt-1" />
      <p>{message}</p>
    </div>
  );
}
export function Photo({
  id,
  side,
  className = "photo-preview",
}: {
  id: string;
  side: "before" | "after";
  className?: string;
}) {
  const url = usePhoto(id, side);
  return url ? (
    <img
      src={url}
      alt={`${side === "before" ? "Before tidying" : "After tidying"} photograph`}
      className={className}
    />
  ) : (
    <div className="bg-muted text-muted-foreground p-6 text-center">
      Photograph not available on this device.
    </div>
  );
}
export function Stars({ value }: { value: number }) {
  return (
    <span className="stars" aria-label={`${value} out of 5 stars`}>
      {"★".repeat(value)}
      {"☆".repeat(5 - value)}
    </span>
  );
}
export function PageHeading({ title, description }: { title: string; description: string }) {
  return (
    <div className="page-heading">
      <h1>{title}</h1>
      <p>{description}</p>
    </div>
  );
}
export function MissionDetails({ record }: { record: CompletedMission }) {
  const e = record.evaluation;
  return (
    <>
      <div className="comparison">
        <figure>
          <Photo id={record.id} side="before" />
          <figcaption>Before · {e.original_clutter_score}/100 clutter</figcaption>
        </figure>
        <figure>
          <Photo id={record.id} side="after" />
          <figcaption>After · {e.new_clutter_score}/100 clutter</figcaption>
        </figure>
      </div>
      <div className="mission-summary">
        <div>
          <strong>+{e.total_xp_earned} XP</strong>
          <span>Experience earned</span>
        </div>
        <div>
          <strong>{e.percentage_improvement}%</strong>
          <span>Clutter reduction</span>
        </div>
        <div>
          <Stars value={e.star_rating} />
          <br />
          <span>Transformation rating</span>
        </div>
      </div>
      <h3 className="text-2xl">Your little victories</h3>
      <div className="objectives">
        {record.mission.objectives.map((o) => {
          const result = e.objectives_evaluation.find((v) => v.id === o.id);
          return (
            <div className="objective" key={o.id}>
              <Check
                className={`size-5 shrink-0 ${result?.status === "completed" ? "text-primary" : "text-muted-foreground"}`}
              />
              <p>
                {o.description}
                <span className="block text-xs text-muted-foreground mt-1 capitalize">
                  {result?.status.replaceAll("_", " ") ?? "Unverifiable"} · {result?.notes}
                </span>
              </p>
              <span className="reward">
                {result?.xp_awarded ?? 0}/{o.xp_reward} XP
              </span>
            </div>
          );
        })}
      </div>
      {record.bugs.length > 0 && (
        <div className="discovery">
          <h3>NEW BUG DISCOVERED!</h3>
          <div className="flex flex-wrap justify-center gap-6">
            {record.bugs.map((id) => (
              <div key={id}>
                <BugSprite id={id} />
                <p className="font-pixel text-lg mt-2">{BUGS.find((b) => b.id === id)?.name}</p>
              </div>
            ))}
          </div>
          <p className="text-xs mt-3 text-muted-foreground">NEW ENTRY ADDED TO BUG DEX!</p>
        </div>
      )}
      <Dialogue>{e.victory_message}</Dialogue>
    </>
  );
}
export function PrivacyNote() {
  return (
    <details className="privacy-note group text-sm">
      <summary className="flex cursor-pointer items-center gap-2 py-2 font-bold">
        <ShieldCheck aria-hidden="true" className="size-4 shrink-0" />
        Google Gemini checks photos on request
        <ChevronDown aria-hidden="true" className="ml-auto size-4 shrink-0 group-open:rotate-180" />
      </summary>
      <div className="space-y-2">
        <p>
          This browser saves your photos and progress. Analysis sends your before photo through
          Clutterbug to Google Gemini. Scoring sends both photos and the mission. Keep people,
          addresses and private documents out of frame.
        </p>
        <p>
          Delete a mission in Tidy Album or reset the current game in settings. This removes browser
          copies only. For{" "}
          <a
            className="underline"
            href="https://ai.google.dev/gemini-api/docs/usage-policies"
            target="_blank"
            rel="noopener noreferrer"
          >
            abuse monitoring
          </a>
          , Google may keep inputs and responses for 55 days.
        </p>
      </div>
    </details>
  );
}
