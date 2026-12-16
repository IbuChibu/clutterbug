import { createContext, useContext } from "react";
import type { GameMode, GameState, Draft, CompletedMission } from "@/lib/clutterbug/game";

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
export const GameContext = createContext<GameContextValue | null>(null);

export function useGame() {
  const value = useContext(GameContext);
  if (!value) throw new Error("Game provider is required");
  return value;
}
