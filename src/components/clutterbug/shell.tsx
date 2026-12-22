import { Link, useLocation } from "@tanstack/react-router";
import { useEffect, useState, type ReactNode } from "react";
import { MonitorSmartphone, Pencil, Star, Settings, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { BugSprite } from "./sprites";
import { useGame } from "./game-context";
import { stats } from "@/lib/clutterbug/game";
import { ErrorBox, PrivacyNote } from "./shared";
const tabs = [
  { to: "/", label: "Home", icon: 0 },
  { to: "/missions", label: "Missions", icon: 1 },
  { to: "/bug-dex", label: "Bug Dex", icon: 2 },
  { to: "/tidy-album", label: "Tidy Album", icon: 3 },
] as const;
function NavIcon({ type }: { type: number }) {
  const paths = [
    "M2 9h3V6h3V3h4v3h3v3h3v9h-6v-6H8v6H2Z",
    "M4 2h11v16H4ZM7 6h5M7 10h5M7 14h3M2 4h2",
    "M6 3h2v2h4V3h2M5 8h10v8H5ZM3 9h2M15 9h2M3 14h2M15 14h2M10 8v8",
    "M2 4h16v13H2ZM5 8h3v3H5ZM3 15l4-4 3 2 4-5 4 7",
  ];
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinejoin="miter"
      aria-hidden="true"
    >
      <path d={paths[type]} />
    </svg>
  );
}
export function GameShell({ children }: { children: ReactNode }) {
  const { state, mode, ready, loadFailed, storageError, setName, clearLocalData } = useGame();
  const demo = mode === "demo";
  const location = useLocation();
  const [editing, setEditing] = useState(false);
  const [name, setDraftName] = useState("");
  const [clearingDialog, setClearingDialog] = useState(false);
  const [clearing, setClearing] = useState(false);
  const [clearError, setClearError] = useState("");
  const [phonePreview, setPhonePreview] = useState(false);
  const [welcome, setWelcome] = useState<"checking" | "show" | "hidden">(() =>
    location.pathname === "/" ? "checking" : "hidden",
  );
  const s = stats(state.missions);
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0 });
  }, [location.pathname]);
  useEffect(() => {
    if (!ready || welcome !== "checking") return;
    setWelcome(location.pathname === "/" ? "show" : "hidden");
  }, [location.pathname, ready, welcome]);

  if (location.pathname === "/" && welcome === "checking") {
    return (
      <main className="welcome-screen welcome-screen-checking" aria-label="Opening Clutterbug" />
    );
  }

  if (ready && welcome === "show") {
    return <WelcomeScreen onEnter={() => setWelcome("hidden")} />;
  }

  return (
    <div className={phonePreview ? "app-shell phone-preview-mode" : "app-shell"}>
      <header className="brand-header">
        <Link to="/" aria-label="Clutterbug home" className="flex items-center gap-3">
          <div className="brand-icon size-12">
            <BugSprite />
          </div>
          <div>
            <div className="wordmark">
              clutterbug<span className="text-ochre">.</span>
            </div>
            <div className="brand-tagline">
              {demo ? (
                <span className="bg-ochre px-1 text-foreground">DEMO</span>
              ) : (
                "SNAP. TIDY. SCORE. COLLECT."
              )}
            </div>
          </div>
        </Link>
        <div className="flex items-center gap-1">
          {demo && (
            <Button
              variant="ghost"
              size="icon"
              aria-label={phonePreview ? "Exit phone preview" : "Show phone preview"}
              aria-pressed={phonePreview}
              title={phonePreview ? "Exit phone preview" : "Show phone preview"}
              onClick={() => setPhonePreview((shown) => !shown)}
            >
              <MonitorSmartphone />
            </Button>
          )}
          <Button
            variant="ghost"
            className="h-auto px-1 gap-2"
            onClick={() => {
              setDraftName(state.name);
              setEditing(true);
            }}
            aria-label="Edit player name"
            disabled={!ready || loadFailed}
          >
            <span className="level-badge">
              <Star className="size-3" />
              LV. {s.level}
            </span>
            <span className="player-label text-xs font-bold">{state.name}</span>
            <Pencil className="size-3 text-muted-foreground" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            aria-label="Local data settings"
            title="Local data settings"
            disabled={!ready}
            onClick={() => {
              setClearError("");
              setClearingDialog(true);
            }}
          >
            <Settings />
          </Button>
        </div>
      </header>
      <nav className="main-nav" aria-label="Main navigation">
        {tabs.map((tab) => (
          <Button
            key={tab.to}
            variant="ghost"
            asChild
            className={`nav-tab ${location.pathname === tab.to ? "active" : ""}`}
          >
            <Link to={tab.to} aria-current={location.pathname === tab.to ? "page" : undefined}>
              <NavIcon type={tab.icon} />
              {tab.label}
            </Link>
          </Button>
        ))}
      </nav>
      {storageError && <ErrorBox message={storageError} />}
      <main className={location.pathname === "/missions" ? "mission-main" : undefined}>
        {loadFailed ? (
          <Button variant="pixel" onClick={() => window.location.reload()}>
            Retry
          </Button>
        ) : ready ? (
          children
        ) : (
          <div className="loading-scene">
            <BugSprite />
            <h2>Opening your game…</h2>
          </div>
        )}
      </main>
      <Dialog open={editing} onOpenChange={setEditing}>
        <DialogContent className="retro-dialog">
          <DialogTitle className="font-pixel text-2xl">What should we call you?</DialogTitle>
          <DialogDescription>Every great adventure starts with a name.</DialogDescription>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setName(name);
              setEditing(false);
            }}
            className="space-y-5"
          >
            <label className="block text-sm">
              Player name
              <input
                className="name-input mt-2"
                value={name}
                onChange={(e) => setDraftName(e.target.value)}
                maxLength={24}
                autoFocus
                required
              />
            </label>
            <Button type="submit" variant="pixel">
              Save name <Star />
            </Button>
          </form>
        </DialogContent>
      </Dialog>
      <Dialog
        open={clearingDialog}
        onOpenChange={(open) => {
          if (!clearing) setClearingDialog(open);
        }}
      >
        <DialogContent
          className="retro-dialog"
          onEscapeKeyDown={(event) => {
            if (clearing) event.preventDefault();
          }}
          onPointerDownOutside={(event) => {
            if (clearing) event.preventDefault();
          }}
        >
          <DialogTitle className="font-pixel text-2xl">
            {demo ? "Demo settings" : "Clear local data?"}
          </DialogTitle>
          <DialogDescription>
            {demo
              ? "Exit to your personal game or reset this demo to the two sample missions. Resetting permanently deletes your demo name, progress, draft and photos. Your personal game stays safe."
              : "Permanently delete your personal game, including your name, progress, current quest and saved photos. You’ll start again with Lady Tidy at level 1. Your demo stays safe. This cannot be undone."}
          </DialogDescription>
          <PrivacyNote />
          {clearError && <ErrorBox message={clearError} />}
          <div className="flex flex-wrap justify-end gap-3">
            {demo && (
              <Button
                variant="pixel"
                disabled={clearing}
                onClick={() => window.location.assign("/")}
              >
                Exit Demo
              </Button>
            )}
            <Button
              variant="pixelOutline"
              disabled={clearing}
              onClick={() => setClearingDialog(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              disabled={clearing}
              onClick={async () => {
                setClearing(true);
                setClearError("");
                try {
                  await clearLocalData();
                  window.location.assign(demo ? "/?demo=true" : "/");
                } catch {
                  setClearError("Your local data couldn’t be fully cleared. Please try again.");
                  setClearing(false);
                }
              }}
            >
              <Trash2 /> {clearing ? "Clearing…" : demo ? "Reset Demo" : "Clear Local Data"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function WelcomeScreen({ onEnter }: { onEnter: () => void }) {
  return (
    <main className="welcome-screen" aria-labelledby="welcome-title">
      <div className="welcome-stars" aria-hidden="true">
        <span>✦</span>
        <span>·</span>
        <span>✦</span>
      </div>
      <div className="welcome-bug" aria-hidden="true">
        <BugSprite id={1} />
      </div>
      <div className="welcome-lockup">
        <h1 id="welcome-title">
          clutterbug<span>.</span>
        </h1>
        <p>Small spaces. Big victories.</p>
      </div>
      <p className="welcome-intro">
        Turn one overwhelming corner into a small, achievable adventure.
      </p>
      <Button variant="pixel" className="welcome-enter" onClick={onEnter}>
        Enter Clutterbug
      </Button>
      <span className="welcome-hint">SNAP · TIDY · SCORE · COLLECT</span>
    </main>
  );
}
