import { useState } from "react";
import { Button } from "@/components/ui/button";
import { BugSprite } from "./sprites";
import { Stars, usePhoto } from "./shared";
import type { CompletedMission } from "@/lib/clutterbug/game";
export function AlbumCard({
  record,
  onOpen,
}: {
  record: CompletedMission;
  onOpen: (record: CompletedMission) => void;
}) {
  const before = usePhoto(record.id, "before");
  const after = usePhoto(record.id, "after");
  const beforePhoto = record.samplePhotos?.before ?? before;
  const afterPhoto = record.samplePhotos?.after ?? after;
  const sample = record.source === "sample";
  const [past, setPast] = useState(false);
  return (
    <article className="photo-card">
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
      <div className="flex items-center justify-between mt-2 gap-2">
        <span className="text-xs text-muted-foreground">
          {sample ? "Starter story" : "Hover to revisit the past"}
        </span>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 px-2 text-xs"
          aria-pressed={past}
          onClick={() => setPast((v) => !v)}
        >
          {past ? "Show after" : "Show before"}
        </Button>
      </div>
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
