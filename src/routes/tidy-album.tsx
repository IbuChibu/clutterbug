import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Trash2, Images } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { useGame } from "@/components/clutterbug/game-provider";
import { AlbumCard } from "@/components/clutterbug/album-card";
import { BugSprite } from "@/components/clutterbug/sprites";
import { MissionDetails, PageHeading, ErrorBox, pageMeta } from "@/components/clutterbug/shared";
import type { CompletedMission } from "@/lib/clutterbug/game";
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
    if (!selected) return;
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
          if (!open) setSelected(null);
        }}
      >
        <DialogContent className="retro-dialog max-w-3xl">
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
              {confirm ? (
                <>
                  <p className="text-sm mb-4">
                    Delete this mission and both photographs? Its XP and associated discovery
                    progress will also be removed. This cannot be undone.
                  </p>
                  <div className="flex gap-3">
                    <Button variant="destructive" disabled={deleting} onClick={deleteRecord}>
                      <Trash2 />
                      {deleting ? "Deleting…" : "Delete permanently"}
                    </Button>
                    <Button variant="outline" disabled={deleting} onClick={() => setConfirm(false)}>
                      Keep this memory
                    </Button>
                  </div>
                </>
              ) : (
                <Button
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => setConfirm(true)}
                >
                  <Trash2 />
                  Delete mission & photos
                </Button>
              )}
            </div>
          )}
          {error && <ErrorBox message={error} />}
        </DialogContent>
      </Dialog>
    </>
  );
}
