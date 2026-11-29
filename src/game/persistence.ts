import { defaultState, restoreState, SavedState } from "./engine";

type Storage = {
  getItem: (key: string) => Promise<string | null>;
  setItem: (key: string, value: string) => Promise<void>;
};
const STORAGE_KEY = "imposter.offline.v1";

export function createPersistence(storage: Storage) {
  let hydrated = false;
  let pending = Promise.resolve();
  return {
    async load(): Promise<SavedState> {
      hydrated = false;
      const raw = await storage.getItem(STORAGE_KEY);
      const state = raw === null ? defaultState : restoreState(JSON.parse(raw));
      hydrated = true;
      return state;
    },
    save(state: SavedState): Promise<void> {
      if (!hydrated)
        return Promise.reject(
          new Error("Load saved data before writing changes."),
        );
      const snapshot = JSON.stringify(state);
      const task = pending.then(() => storage.setItem(STORAGE_KEY, snapshot));
      // A failed write must not prevent the next edit or retry from being saved.
      pending = task.catch(() => {});
      return task;
    },
  };
}
