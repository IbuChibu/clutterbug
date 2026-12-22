import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { ArrowRight, Camera, Flag, Bug, Sparkles, Sun } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useGame } from "@/components/clutterbug/game-context";
import { BugSprite, Garden } from "@/components/clutterbug/sprites";
import { XPBar, MissionDetails } from "@/components/clutterbug/shared";
import { AlbumCard } from "@/components/clutterbug/album-card";
import {
  BUGS,
  stats,
  discoveredBugs,
  unlockProgress,
  type CompletedMission,
} from "@/lib/clutterbug/game";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/")({
  head: () =>
    pageMeta(
      "Your little tidy adventure",
      "Snap a space, complete a real-world tidying quest, and discover your next pixel bug in Clutterbug.",
    ),
  component: Home,
});
function Home() {
  const { state } = useGame();
  const s = stats(state.missions);
  const bugs = discoveredBugs(state.missions);
  const [selected, setSelected] = useState<CompletedMission | null>(null);
  const closest = BUGS.filter(
    (b) => (b.id !== 20 || bugs.length === 19) && !bugs.some((x) => x.id === b.id),
  ).sort(
    (a, b) =>
      unlockProgress(b.id, state.missions) / b.target -
      unlockProgress(a.id, state.missions) / a.target,
  )[0];
  const daily = state.missions.some(
    (m) => new Date(m.completedAt).toDateString() === new Date().toDateString(),
  );
  const recent = state.missions.at(-1);
  return (
    <div className="home-feed">
      <section className="home-garden" aria-label="Your next adventure">
        <Garden />
        <div className="home-garden-copy">
          <h1>
            A little tidy.
            <br />A big discovery.
          </h1>
          <Button variant="pixel" className="pixel-button-small" asChild>
            <Link to="/missions">
              <Camera /> {state.draft ? "Continue Mission" : "Start Mission"} <ArrowRight />
            </Link>
          </Button>
        </div>
        <div className="home-garden-friend">
          <span className="home-friend-speech">Small steps count! ♡</span>
          <BugSprite />
        </div>
      </section>

      <section className="home-progress" aria-label="Your adventure">
        <div className="home-rank">
          <span className="level-badge">LEVEL {s.level}</span>
          <h2>
            {s.level === 1
              ? "Budding Tidy Explorer"
              : s.level < 5
                ? "Little Space Adventurer"
                : "Master of Little Victories"}
          </h2>
        </div>
        <XPBar fraction={s.fraction} />
        <div className="home-progress-caption">
          <span>{s.xp.toLocaleString()} XP</span>
          <span>
            {s.next === undefined
              ? "Top level reached!"
              : `${s.next - s.xp} to Level ${s.level + 1}`}
          </span>
        </div>
        <div className="home-mini-stats">
          <span>
            <Flag /> <strong>{s.count}</strong> missions
          </span>
          <span>
            <Bug /> <strong>{bugs.length}/20</strong> bugs
          </span>
          <span>
            <Sparkles /> <strong>{s.best}%</strong> best
          </span>
        </div>
      </section>

      <section className="home-daily" aria-label="Daily little quest">
        <Sun className="size-6 shrink-0 text-legendary" />
        <div>
          <span className="home-small-label">DAILY LITTLE QUEST</span>
          <h2>{daily ? "A little victory today." : "One small corner, one fresh start."}</h2>
        </div>
        <span className="font-pixel text-xl text-primary">{daily ? "1/1" : "0/1"}</span>
      </section>

      <section className="home-companions">
        <div className="home-section-heading">
          <h2>Your tiny companions</h2>
          <Button variant="link" size="sm" asChild>
            <Link to="/bug-dex">
              Bug Dex <ArrowRight className="size-3" />
            </Link>
          </Button>
        </div>
        <div className="home-companion-row">
          {bugs.slice(-3).map((b) => (
            <Button variant="ghost" className="home-companion" asChild key={b.id}>
              <Link to="/bug-dex">
                <BugSprite id={b.id} />
                <span>{b.name}</span>
              </Link>
            </Button>
          ))}
        </div>
        {closest && (
          <Button variant="ghost" className="home-next-friend" asChild>
            <Link to="/bug-dex">
              <div>
                <span className="home-small-label">NEXT LITTLE FRIEND</span>
                <p>
                  {unlockProgress(closest.id, state.missions) >= closest.target
                    ? "A friend is ready! Complete another verified task in your next mission."
                    : closest.condition}
                </p>
              </div>
              <ArrowRight className="size-4 shrink-0" />
            </Link>
          </Button>
        )}
      </section>

      <section className="home-snapshot">
        <div className="home-section-heading">
          <h2>Your latest little victory</h2>
          <Button variant="link" size="sm" asChild>
            <Link to="/tidy-album">
              Album <ArrowRight className="size-3" />
            </Link>
          </Button>
        </div>
        {recent ? (
          <AlbumCard record={recent} onOpen={setSelected} />
        ) : (
          <div className="home-snapshot-empty">
            <Camera className="size-7 shrink-0 text-leaf" />
            <div>
              <h3>Your first transformation belongs here.</h3>
              <p>A little space. A fresh start.</p>
            </div>
          </div>
        )}
      </section>
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="retro-dialog max-w-3xl">
          <DialogTitle className="font-pixel text-2xl">
            {selected?.mission.mission_name}
          </DialogTitle>
          <DialogDescription>Your real-world little victory.</DialogDescription>
          {selected && <MissionDetails record={selected} />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
