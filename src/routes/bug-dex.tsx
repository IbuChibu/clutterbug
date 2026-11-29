import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Bug, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { HoverCard, HoverCardTrigger, HoverCardContent } from "@/components/ui/hover-card";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useGame } from "@/components/clutterbug/game-provider";
import { BugSprite } from "@/components/clutterbug/sprites";
import { PageHeading, XPBar, pageMeta } from "@/components/clutterbug/shared";
import { BUGS, discoveredBugs, unlockProgress } from "@/lib/clutterbug/game";
export const Route = createFileRoute("/bug-dex")({
  head: () =>
    pageMeta(
      "Bug Dex",
      "Meet all 20 pixel companions, explore their personalities, and see your next Clutterbug discovery.",
    ),
  component: BugDex,
});
function BugDex() {
  const { state } = useGame();
  const discovered = discoveredBugs(state.missions);
  const ids = new Set(discovered.map((b) => b.id));
  const [rarity, setRarity] = useState("all");
  const [status, setStatus] = useState("all");
  const [sort, setSort] = useState("number");
  const [selected, setSelected] = useState<number | null>(null);
  const visible = BUGS.filter(
    (b) =>
      (rarity === "all" || b.rarity === rarity) &&
      (status === "all" || (status === "discovered" ? ids.has(b.id) : !ids.has(b.id))),
  ).sort((a, b) =>
    sort === "closest"
      ? Number(ids.has(a.id)) - Number(ids.has(b.id)) ||
        unlockProgress(b.id, state.missions) / b.target -
          unlockProgress(a.id, state.missions) / a.target
      : a.id - b.id,
  );
  const bug = BUGS.find((b) => b.id === selected);
  const progress = bug ? Math.min(bug.target, unlockProgress(bug.id, state.missions)) : 0;
  const mission = bug ? state.missions.find((m) => m.bugs.includes(bug.id)) : undefined;
  return (
    <>
      <PageHeading
        title="The Bug Dex"
        description="A tiny world of friends. Every discovery starts with a little tidy."
      />
      <div className="progress-tool">
        <div className="flex justify-between items-center gap-3">
          <h2 className="font-pixel text-2xl m-0 flex gap-2 items-center">
            <Bug className="size-5 text-primary" />
            Your collection
          </h2>
          <span className="font-pixel text-xl">
            {discovered.length} <span className="text-muted-foreground">/ 20 discovered</span>
          </span>
        </div>
        <XPBar fraction={discovered.length / 20} />
      </div>
      <div className="dex-toolbar">
        <label className="sr-only" htmlFor="rarity">
          Filter by rarity
        </label>
        <select
          id="rarity"
          className="filter-select"
          value={rarity}
          onChange={(e) => setRarity(e.target.value)}
        >
          <option value="all">All rarities</option>
          {["common", "uncommon", "rare", "epic", "legendary"].map((r) => (
            <option key={r} value={r}>
              {r.charAt(0).toUpperCase() + r.slice(1)}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="discovery">
          Discovery status
        </label>
        <select
          id="discovery"
          className="filter-select"
          value={status}
          onChange={(e) => setStatus(e.target.value)}
        >
          <option value="all">All discoveries</option>
          <option value="discovered">Discovered</option>
          <option value="undiscovered">Undiscovered</option>
        </select>
        <label className="sr-only" htmlFor="dex-sort">
          Sort bugs
        </label>
        <select
          id="dex-sort"
          className="filter-select sm:ml-auto"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="number">Entry number</option>
          <option value="closest">Closest to unlocking</option>
        </select>
      </div>
      <div className="dex-grid">
        {visible.map((b) => (
          <HoverCard key={b.id} openDelay={300}>
            <HoverCardTrigger asChild>
              <Button
                variant="ghost"
                className="dex-entry"
                onClick={() => setSelected(b.id)}
                title={`${b.condition} Progress: ${Math.min(unlockProgress(b.id, state.missions), b.target)}/${b.target}`}
                aria-label={`Entry ${String(b.id).padStart(3, "0")}, ${ids.has(b.id) ? b.name : "undiscovered"}, ${b.rarity}. ${b.condition}`}
              >
                <span className="dex-number">#{String(b.id).padStart(3, "0")}</span>
                <BugSprite id={b.id} silhouette={!ids.has(b.id)} />
                <span className="dex-entry-name">{ids.has(b.id) ? b.name : "???"}</span>
                <span className={`rarity rarity-${b.rarity}`}>{b.rarity}</span>
              </Button>
            </HoverCardTrigger>
            <HoverCardContent className="dex-hover" side="top">
              <h3 className="text-lg m-0">
                ENTRY #{String(b.id).padStart(3, "0")} — {ids.has(b.id) ? b.name : "UNDISCOVERED"}
              </h3>
              <p className="text-xs text-muted-foreground mt-2">
                {ids.has(b.id) ? b.personality : b.condition}
              </p>
              {!ids.has(b.id) && (
                <>
                  <XPBar fraction={Math.min(1, unlockProgress(b.id, state.missions) / b.target)} />
                  <p className="text-xs">
                    Progress: {Math.min(b.target, unlockProgress(b.id, state.missions))}/{b.target}
                  </p>
                  <p className="font-pixel text-base mt-2">
                    {Math.max(0, b.target - unlockProgress(b.id, state.missions))}{" "}
                    {b.id === 19
                      ? "XP"
                      : b.id === 12
                        ? "percentage points"
                        : b.id === 20
                          ? "discoveries"
                          : "little steps"}{" "}
                    to go!
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">Keep going, little explorer.</p>
                </>
              )}
            </HoverCardContent>
          </HoverCard>
        ))}
      </div>
      {visible.length === 0 && (
        <div className="album-empty mb-8">
          <div className="size-20">
            <BugSprite silhouette />
          </div>
          <div>
            <h3>No little friends here yet.</h3>
            <p>Your next mission might change that.</p>
          </div>
        </div>
      )}
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="retro-dialog bug-info">
          <DialogTitle className="font-pixel text-xl">
            ENTRY #{String(selected ?? 0).padStart(3, "0")} —{" "}
            {ids.has(selected ?? 0) ? "DISCOVERED" : "UNDISCOVERED"}
          </DialogTitle>
          <DialogDescription>{bug?.condition}</DialogDescription>
          {bug && (
            <>
              <BugSprite id={bug.id} silhouette={!ids.has(bug.id)} />
              <h2 className="m-0">{ids.has(bug.id) ? bug.name : "A mysterious little friend"}</h2>
              <span className={`rarity rarity-${bug.rarity} justify-center`}>{bug.rarity}</span>
              {ids.has(bug.id) ? (
                <>
                  <p className="text-muted-foreground leading-relaxed">{bug.personality}</p>
                  <p className="text-xs">
                    Discovered{" "}
                    {mission
                      ? new Date(mission.completedAt).toLocaleDateString()
                      : "on your tidy adventures"}
                    <br />
                    {mission?.mission.mission_name}
                  </p>
                </>
              ) : (
                <>
                  <XPBar fraction={progress / bug.target} />
                  <div className="flex justify-between text-sm">
                    <span>Unlock progress</span>
                    <strong>
                      {progress} / {bug.target}
                      {bug.id === 12 ? "%" : bug.id === 19 ? " XP" : ""}
                    </strong>
                  </div>
                  <p className="font-pixel text-xl my-2">
                    {bug.target - progress}{" "}
                    {bug.id === 12
                      ? "percentage points"
                      : bug.id === 19
                        ? "XP"
                        : bug.id === 20
                          ? "discoveries"
                          : bug.target > 1
                            ? "little victories"
                            : "little victory"}{" "}
                    to go!
                  </p>
                  <p className="text-sm text-muted-foreground">
                    No rush, explorer. Every little step brings you closer.
                  </p>
                </>
              )}
              <Button variant="pixelSecondary" onClick={() => setSelected(null)}>
                Back to the Dex <ChevronRight />
              </Button>
            </>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
