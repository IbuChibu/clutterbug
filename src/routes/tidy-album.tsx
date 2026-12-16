import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Trash2, Images } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useGame } from "@/components/clutterbug/game-context";
import { AlbumCard } from "@/components/clutterbug/album-card";
import { BugSprite } from "@/components/clutterbug/sprites";
import { MissionDetails, PageHeading, ErrorBox, Photo } from "@/components/clutterbug/shared";
import { previewDeletion, type CompletedMission } from "@/lib/clutterbug/game";
import { pageMeta } from "@/lib/page-meta";

export const Route = createFileRoute("/tidy-album")({
  head: () =>
    pageMeta(
      "Tidy Album",
      "Revisit before-and-after transformations and celebrate each little Clutterbug victory.",
    ),
  component: TidyAlbum,
});
function TidyAlbum() {
  const { state, remove } = useGame();
  const [space, setSpace] = useState("all");
  const [sort, setSort] = useState("date");
  const [selected, setSelected] = useState<CompletedMission | null>(null);
  const [confirm, setConfirm] = useState(false);
  const [error, setError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const preview = useMemo(
    () => (confirm && selected ? previewDeletion(state.missions, selected.id) : null),
    [confirm, selected, state.missions],
  );
  const heading = (
    <PageHeading
      title="Your Tidy Album"
      description="A collection of fresh starts, little victories, and spaces to be proud of."
    />
  );
  if (!state.missions.length) {
    return (
      <>
        {heading}
        <div className="album-empty min-h-80 my-8">
          <div className="size-20">
            <BugSprite />
          </div>
          <div>
            <h3>A fresh page for your first fresh start.</h3>
            <p>Your before-and-after moments will find a home here.</p>
            <Button variant="pixel" className="mt-6" asChild>
              <Link to="/missions">
                {state.draft ? "Continue mission" : "Start your first mission"}
              </Link>
            </Button>
          </div>
        </div>
      </>
    );
  }
  const sampleCount = state.missions.filter((m) => m.source === "sample").length;
  const spaces = [...new Set(state.missions.map((m) => m.mission.space_type))];
  const visible = state.missions
    .filter((m) => space === "all" || m.mission.space_type === space)
    .sort((a, b) =>
      sort === "xp"
        ? b.evaluation.total_xp_earned - a.evaluation.total_xp_earned
        : sort === "improvement"
          ? b.evaluation.percentage_improvement - a.evaluation.percentage_improvement
          : new Date(b.completedAt).getTime() - new Date(a.completedAt).getTime(),
    );
  async function deleteRecord() {
    if (!selected || !preview || deleting) return;
    setError("");
    setDeleting(true);
    try {
      await remove(selected.id);
      setSpace("all");
      setSelected(null);
      setConfirm(false);
    } catch (e) {
      setError(e instanceof Error ? e.message : "This mission couldn’t be removed.");
    } finally {
      setDeleting(false);
    }
  }
  return (
    <>
      {heading}
      <div className="flex items-center justify-between gap-3 text-sm">
        <span className="inline-flex items-center gap-2">
          <Images className="size-5 text-primary" />
          {state.missions.length - sampleCount} completed
          {sampleCount > 0 && ` · ${sampleCount} sample`}
        </span>
      </div>
      <div className="dex-toolbar">
        <label className="sr-only" htmlFor="album-space">
          Filter by space
        </label>
        <select
          id="album-space"
          className="filter-select"
          value={space}
          onChange={(e) => setSpace(e.target.value)}
        >
          <option value="all">All spaces</option>
          {spaces.map((s) => (
            <option key={s} value={s}>
              {s.replaceAll("_", " ")}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="album-sort">
          Sort transformations
        </label>
        <select
          id="album-sort"
          className="filter-select"
          value={sort}
          onChange={(e) => setSort(e.target.value)}
        >
          <option value="date">Newest first</option>
          <option value="xp">Most XP earned</option>
          <option value="improvement">Greatest transformation</option>
        </select>
      </div>
      <div className="album-grid">
        {visible.map((record) => (
          <AlbumCard
            key={record.id}
            record={record}
            onOpen={(r) => {
              setSelected(r);
              setConfirm(false);
              setError("");
            }}
          />
        ))}
      </div>
      <Dialog
        open={selected !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) setSelected(null);
        }}
      >
        {preview && selected ? (
          <DialogContent key="delete" className="retro-dialog">
            <DialogTitle className="font-pixel text-2xl pr-6">Delete this mission?</DialogTitle>
            <DialogDescription>
              You’ll permanently delete <strong>{selected.mission.mission_name}</strong> and both
              photos. This can’t be undone.
            </DialogDescription>
            <div className="grid grid-cols-2 gap-3">
              {(["before", "after"] as const).map((side) => (
                <figure key={side}>
                  <Photo
                    id={selected.id}
                    side={side}
                    className="w-full aspect-video object-cover border-2 border-foreground"
                  />
                  <figcaption className="font-pixel text-center capitalize">{side}</figcaption>
                </figure>
              ))}
            </div>
            <div className="grid gap-2 border-2 border-border bg-card p-3 text-sm">
              <div className="flex flex-wrap justify-between gap-1">
                <strong>−{(preview.before.xp - preview.after.xp).toLocaleString()} XP</strong>
                <span>
                  {preview.before.xp.toLocaleString()} → {preview.after.xp.toLocaleString()} XP
                </span>
              </div>
              <p>
                {preview.before.level === preview.after.level
                  ? `You’ll stay at level ${preview.after.level}.`
                  : `You’ll move from level ${preview.before.level} to level ${preview.after.level}.`}
              </p>
              {preview.relocked.length ? (
                <>
                  <strong>Bugs you’ll need to rediscover</strong>
                  <ul className="flex flex-wrap gap-x-3 gap-y-1">
                    {preview.relocked.map((bug) => (
                      <li className="flex items-center gap-1.5" key={bug.id}>
                        <span className="size-6">
                          <BugSprite id={bug.id} />
                        </span>
                        {bug.name}
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <p>You’ll keep all your bugs.</p>
              )}
            </div>
            {error && <ErrorBox message={error} />}
            <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
              <Button variant="outline" disabled={deleting} onClick={() => setConfirm(false)}>
                Keep this memory
              </Button>
              <Button variant="destructive" disabled={deleting} onClick={deleteRecord}>
                <Trash2 />
                {deleting ? "Deleting…" : "Delete permanently"}
              </Button>
            </div>
          </DialogContent>
        ) : (
          <DialogContent key="details" className="retro-dialog max-w-3xl">
            <DialogTitle className="font-pixel text-2xl">
              {selected?.mission.mission_name}
            </DialogTitle>
            <DialogDescription>
              {selected && new Date(selected.completedAt).toLocaleDateString()} ·{" "}
              {selected?.mission.space_type.replaceAll("_", " ")}
              {selected?.source === "sample" ? " · Sample adventure" : ""}
            </DialogDescription>
            {selected && <MissionDetails record={selected} />}
            {selected?.source !== "sample" && (
              <div className="border-t pt-4 mt-3">
                <Button
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => {
                    setError("");
                    setConfirm(true);
                  }}
                >
                  <Trash2 />
                  Delete mission & photos
                </Button>
              </div>
            )}
          </DialogContent>
        )}
      </Dialog>
    </>
  );
}
