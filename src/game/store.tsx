import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { createRound, defaultState, Group, Round, SavedState } from "./engine";

import { createPersistence } from "./persistence";
type GameContext = {
  state: SavedState;
  setState: React.Dispatch<React.SetStateAction<SavedState>>;
  group: Group;
  ready: boolean;
  storageError: string | null;
  retryStorage: () => void;
  round: Round | null;
  setRound: React.Dispatch<React.SetStateAction<Round | null>>;
  startRound: () => void;
};
const Context = createContext<GameContext | null>(null);
export function GameProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState(defaultState);
  const [ready, setReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [round, setRound] = useState<Round | null>(null);
  const recent = useRef<string[]>([]);
  const [persistence] = useState(() => createPersistence(AsyncStorage));
  const [hydrated, setHydrated] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  useEffect(() => {
    let mounted = true;
    persistence
      .load()
      .then((saved) => {
        if (mounted) {
          setState(saved);
          setHydrated(true);
          setStorageError(null);
        }
      })
      .catch(() => {
        if (mounted)
          setStorageError(
            "Saved groups couldn’t load. You can play, but changes won’t be saved until loading succeeds.",
          );
      })
      .finally(() => {
        if (mounted) setReady(true);
      });
    return () => {
      mounted = false;
    };
  }, [persistence, loadAttempt]);
  useEffect(() => {
    if (!ready || !hydrated) return;
    persistence
      .save(state)
      .then(() => setStorageError(null))
      .catch(() =>
        setStorageError(
          "Changes could not be saved on this device. Please try again.",
        ),
      );
  }, [state, ready, hydrated, persistence]);
  const retryStorage = () => {
    if (hydrated) setState((prev) => ({ ...prev }));
    else setLoadAttempt((attempt) => attempt + 1);
  };
  const group =
    state.groups.find((g) => g.id === state.activeGroupId) ?? state.groups[0];
  const startRound = () => {
    const next = createRound(
      group.players,
      state.selectedCategories,
      state.settings,
      recent.current,
    );
    recent.current = [...recent.current, next.word.word].slice(-250);
    setRound(next);
  };
  return (
    <Context.Provider
      value={{
        state,
        setState,
        group,
        ready,
        storageError,
        retryStorage,
        round,
        setRound,
        startRound,
      }}
    >
      {children}
    </Context.Provider>
  );
}
export function useGame() {
  const context = useContext(Context);
  if (!context) throw new Error("GameProvider is missing");
  return context;
}
export const newId = () =>
  `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
