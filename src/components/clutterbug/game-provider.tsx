import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  freshGame,
  type GameMode,
  addCompleted,
  previewDeletion,
  type GameState,
  type Draft,
  type CompletedMission,
} from "@/lib/clutterbug/game";
import { clearPhotos, deletePhotos } from "@/lib/clutterbug/photos";
import { clearGame, loadGame, saveGame } from "@/lib/clutterbug/saves";
interface GameContextValue {
  mode: GameMode;
  loadFailed: boolean;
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
export function GameProvider({ mode, children }: { mode: GameMode; children: ReactNode }) {
  const [state, setState] = useState<GameState>(() => freshGame(mode));
  const current = useRef(state);
  const removing = useRef(false);
  const [loadFailed, setLoadFailed] = useState(false);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState("");
  useEffect(() => {
    try {
      current.current = loadGame(mode);
      setState(current.current);
      setLoadFailed(false);
      setStorageError("");
    } catch {
      setLoadFailed(true);
      setStorageError(
        "Your saved game couldn’t be opened. Your data has been kept. Check browser storage and reload to try again.",
      );
    }
    setReady(true);
  }, [mode]);
  const update = (fn: (current: GameState) => GameState) => {
    if (!ready || loadFailed || removing.current) return;
    const next = fn(current.current);
    try {
      saveGame(mode, next);
      current.current = next;
      setState(next);
      setStorageError("");
    } catch {
      setStorageError(
        "Your game couldn’t be saved. Your device storage may be full. Free some space and try again.",
      );
    }
  };
  return (
    <GameContext.Provider
      value={{
        mode,
        loadFailed,
        state,
        ready,
        storageError,
        setName: (name) =>
          update((s) => ({ ...s, name: name.trim().slice(0, 24) || "Tidy Explorer" })),
        saveDraft: (draft) => update((s) => ({ ...s, draft })),
        finish: (record) => update((s) => addCompleted(s, record)),
        remove: async (id) => {
          const previous = current.current;
          const deletion = previewDeletion(previous.missions, id);
          if (!ready || loadFailed || removing.current || !deletion) {
            throw new Error("This mission can’t be deleted.");
          }
          const next = { ...previous, missions: deletion.missions };
          // A failed metadata write must never leave a saved mission without its photos.
          try {
            saveGame(mode, next);
          } catch {
            throw new Error(
              "Couldn’t update your saved game. Your mission and photos are unchanged.",
            );
          }
          removing.current = true;
          try {
            await deletePhotos(mode, id);
            current.current = next;
            setState(next);
            setStorageError("");
          } catch (error) {
            try {
              saveGame(mode, previous);
            } catch {
              setLoadFailed(true);
              setStorageError(
                "Couldn’t restore your saved game. Check browser storage and reload.",
              );
            }
            throw error;
          } finally {
            removing.current = false;
          }
        },
        clearLocalData: async () => {
          if (removing.current) throw new Error("Wait for the mission to finish deleting.");
          await clearPhotos(mode);
          clearGame(mode);
          current.current = freshGame(mode);
          setState(current.current);
          setLoadFailed(false);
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
