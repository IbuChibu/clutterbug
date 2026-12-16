import { useState } from "react";
import { History, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { BugSprite } from "./sprites";
import { Stars } from "./shared";
import { usePhoto } from "@/components/clutterbug/use-photo";
import type { CompletedMission } from "@/lib/clutterbug/game";
export function AlbumCard({
  record,
  onOpen,
}: {
  record: CompletedMission;
  onOpen: (record: CompletedMission) => void;
}) {
  const beforePhoto = usePhoto(record.id, "before");
  const afterPhoto = usePhoto(record.id, "after");
  const sample = record.source === "sample";
  const [past, setPast] = useState(false);
  return (
    <article className="photo-card">
      <div className="photo-frame">
        <Button
          variant="ghost"
          className={`photo-button ${past ? "show-before" : ""}`}
          onClick={() => onOpen(record)}
          aria-label={`View ${record.mission.mission_name} details`}
        >
          {afterPhoto ? (
            <img
              src={afterPhoto}
              alt={sample ? `Sample ${record.mission.space_type} after tidying` : "After tidying"}
            />
          ) : (
            <span className="text-muted-foreground">Photo unavailable</span>
          )}
          {beforePhoto && (
            <img
              src={beforePhoto}
              className="album-before"
              alt={sample ? `Sample ${record.mission.space_type} before tidying` : "Before tidying"}
            />
          )}
          {sample && <span className="sample-badge">Sample adventure</span>}
        </Button>
        {beforePhoto && (
          <Button
            variant="ghost"
            size="icon"
            className="photo-compare-button"
            aria-label={past ? "Show after photo" : "Show before photo"}
            aria-pressed={past}
            title={past ? "Show after photo" : "Show before photo"}
            onClick={() => setPast((value) => !value)}
          >
            {past ? <Sparkles /> : <History />}
          </Button>
        )}
      </div>
      <span className="mt-2 block text-xs text-muted-foreground">
        {sample
          ? "Starter story"
          : record.source === "demo-recovery"
            ? "Previously analysed result"
            : "Before & after"}
      </span>
      <h3>
        <Button
          variant="link"
          className="font-pixel text-xl p-0 h-auto whitespace-normal text-left justify-start"
          onClick={() => onOpen(record)}
        >
          {record.mission.mission_name}
        </Button>
      </h3>
      <div className="photo-meta">
        <span>
          {new Date(record.completedAt).toLocaleDateString(undefined, {
            month: "short",
            day: "numeric",
            year: "numeric",
          })}
        </span>
        <span>+{record.evaluation.total_xp_earned} XP</span>
      </div>
      <div className="flex justify-between items-center mt-2">
        <Stars value={record.evaluation.star_rating} />
        <span className="text-xs text-primary font-bold">
          {record.evaluation.percentage_improvement}% less clutter
        </span>
      </div>
      <div className="album-bugs">
        {record.bugs.map((id) => (
          <BugSprite key={id} id={id} />
        ))}
      </div>
    </article>
  );
}
