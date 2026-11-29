import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import {
  FRESH_GAME,
  addMissingStarterMissions,
  addCompleted,
  type GameState,
  type Draft,
  type CompletedMission,
} from "@/lib/clutterbug/game";
import { clearPhotos, deletePhotos } from "@/lib/clutterbug/photos";
const KEY = "clutterbug-save-v1";
interface GameContextValue {
  state: GameState;
  ready: boolean;
  storageError: string;
  setName: (name: string) => void;
  saveDraft: (draft: Draft | null) => void;
  finish: (record: CompletedMission) => void;
  remove: (id: string) => Promise<void>;
  clearLocalData: () => Promise<void>;
}
const GameContext = createContext<GameContextValue | null>(null);
export function GameProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<GameState>(FRESH_GAME);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  useEffect(() => {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const saved = JSON.parse(raw) as GameState;
        if (typeof saved.name !== "string" || !Array.isArray(saved.missions)) throw new Error();
        const hydrated = addMissingStarterMissions(saved);
        setState(hydrated);
        if (hydrated !== saved) localStorage.setItem(KEY, JSON.stringify(hydrated));
      }
    } catch {
      setStorageError(
        "Your saved game couldn’t be opened. Please check that this browser allows local storage.",
      );
    }
    setReady(true);
  }, []);
  const update = (fn: (current: GameState) => GameState) => {
    setState((current) => {
      const next = fn(current);
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
        setStorageError("");
        return next;
      } catch {
        setStorageError(
          "Your game couldn’t be saved. Your device storage may be full. Free some space and try again.",
        );
        return current;
      }
    });
  };
  return (
    <GameContext.Provider
      value={{
        state,
        ready,
        storageError,
        setName: (name) =>
          update((s) => ({ ...s, name: name.trim().slice(0, 24) || "Tidy Explorer" })),
        saveDraft: (draft) => update((s) => ({ ...s, draft })),
        finish: (record) => update((s) => addCompleted(s, record)),
        remove: async (id) => {
          await deletePhotos(id);
          update((s) => ({ ...s, missions: s.missions.filter((m) => m.id !== id) }));
        },
        clearLocalData: async () => {
          await clearPhotos();
          localStorage.removeItem(KEY);
          setState({ ...FRESH_GAME, missions: [...FRESH_GAME.missions] });
          setStorageError("");
        },
      }}
    >
      {children}
    </GameContext.Provider>
  );
}
export function useGame() {
  const value = useContext(GameContext);
  if (!value) throw new Error("Game provider is required");
  return value;
}
