import type { Appearance } from "./appearance";
import wordData from "../data/words.json";

export type Player = { id: string; name: string };
export type Group = { id: string; name: string; players: Player[] };
export type Settings = {
  showCategory: boolean;
  showHint: boolean;
  knowEachOther: boolean;
  neverFirst: boolean;
  impostorCount: number | "random";
  showCount: boolean;
  randomMax: number;
  oneWordHint: boolean;
  hintDifficulty: "easy" | "medium" | "hard";
  nepaliMode: boolean;
  appearance: Appearance;
  showDescription: boolean;
  votingEnabled: boolean;
};
export type Category = {
  id: string;
  name: string;
  nameNe: string;
  icon: string;
  color: string;
  description: string;
  words: {
    word: string;
    wordNe: string;
    hint: string;
    hintNe: string;
    description: string;
    descriptionNe: string;
    hints: Record<Settings["hintDifficulty"], string>;
    hintsNe: Record<Settings["hintDifficulty"], string>;
  }[];
};
export type SavedState = {
  groups: Group[];
  activeGroupId: string;
  settings: Settings;
  selectedCategories: string[];
};
export type Round = {
  players: Player[];
  category: Category;
  word: Category["words"][number];
  impostorIds: string[];
  firstSpeakerId: string;
  settings: Settings;
  eliminatedIds: string[];
  winner: "players" | "impostors" | null;
};
export const categories = wordData as Category[];
export const defaultSettings: Settings = {
  showCategory: true,
  showHint: false,
  knowEachOther: false,
  neverFirst: true,
  impostorCount: 1,
  showCount: true,
  randomMax: 2,
  oneWordHint: false,
  hintDifficulty: "medium",
  nepaliMode: false,
  appearance: "system",
  showDescription: false,
  votingEnabled: true,
};
export const defaultState: SavedState = {
  groups: [
    {
      id: "friends",
      name: "The usual suspects",
      players: ["Player 1", "Player 2", "Player 3", "Player 4"].map(
        (name, i) => ({ id: `player-${i}`, name }),
      ),
    },
  ],
  activeGroupId: "friends",
  settings: defaultSettings,
  selectedCategories: ["animals", "food", "objects"],
};
export const maxImpostors = (count: number) => Math.max(1, count - 1);
export function nextPlayerName(players: { name: string }[]): string {
  const used = new Set(players.map((p) => p.name.trim().toLowerCase()));
  let number = 1;
  while (used.has(`player ${number}`)) number++;
  return `Player ${number}`;
}
export function reorder<T>(items: T[], from: number, to: number): T[] {
  if (from < 0 || from >= items.length) return [...items];
  const result = [...items];
  const [item] = result.splice(from, 1);
  result.splice(Math.max(0, Math.min(items.length - 1, to)), 0, item);
  return result;
}
export function createRound(
  players: Player[],
  selected: string[],
  settings: Settings,
  recent: string[],
  random = Math.random,
): Round {
  if (
    players.length < 3 ||
    players.length > 20 ||
    new Set(players.map((p) => p.id)).size !== players.length
  )
    throw new Error("Choose 3–20 different players to start.");
  if (
    players.some((p) => !p.name.trim()) ||
    new Set(players.map((p) => p.name.trim().toLowerCase())).size !==
      players.length
  )
    throw new Error("Give every player a different, non-empty name in Groups.");
  settings = { ...defaultSettings, ...settings };
  const packs = categories.filter((c) => selected.includes(c.id));
  if (!packs.length) throw new Error("Choose at least one category.");
  const pick = <T>(items: T[]): T => items[Math.floor(random() * items.length)];
  const category = pick(packs);
  const unseen = category.words.filter((w) => !recent.includes(w.word));
  const word = pick(unseen.length ? unseen : category.words);
  const limit = maxImpostors(players.length);
  const count =
    settings.impostorCount === "random"
      ? 1 +
        Math.floor(random() * Math.max(1, Math.min(limit, settings.randomMax)))
      : Math.max(1, Math.min(limit, settings.impostorCount));
  const shuffled = [...players];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  const impostorIds = shuffled.slice(0, count).map((p) => p.id);
  const speakers = settings.neverFirst
    ? players.filter((p) => !impostorIds.includes(p.id))
    : players;
  return {
    players: players.map((p) => ({ ...p })),
    category,
    word,
    impostorIds,
    firstSpeakerId: pick(speakers).id,
    settings: { ...settings },
    eliminatedIds: [],
    winner: null,
  };
}
export function getRoundText(round: Round) {
  return {
    word: round.settings.nepaliMode ? round.word.wordNe : round.word.word,
    category: round.settings.nepaliMode
      ? round.category.nameNe
      : round.category.name,
  };
}
export function getHint(round: Round): string {
  const { hintDifficulty, oneWordHint, nepaliMode } = round.settings;
  const short = (nepaliMode ? round.word.hintsNe : round.word.hints)[
    hintDifficulty
  ];
  if (oneWordHint) return short;
  if (hintDifficulty === "medium")
    return nepaliMode ? round.word.hintNe : round.word.hint;
  return nepaliMode
    ? `“${short}” सम्झनुहोस्।`
    : `Think about “${short.toLowerCase()}”.`;
}
export function getRole(round: Round, playerId: string) {
  const isImpostor = round.impostorIds.includes(playerId);
  return {
    isImpostor,
    word: isImpostor ? null : getRoundText(round).word,
    category: round.settings.showCategory ? getRoundText(round).category : null,
    hint: isImpostor && round.settings.showHint ? getHint(round) : null,
    categoryIcon: round.settings.showCategory ? round.category.icon : null,
    description:
      isImpostor && round.settings.showDescription
        ? round.settings.nepaliMode
          ? round.word.descriptionNe
          : round.word.description
        : null,
    teammates:
      isImpostor && round.settings.knowEachOther
        ? round.players.filter(
            (p) => p.id !== playerId && round.impostorIds.includes(p.id),
          )
        : [],
  };
}
export function eliminate(round: Round, playerId: string): Round {
  if (!round.settings.votingEnabled)
    throw new Error("Voting is turned off for this round.");
  if (
    round.winner ||
    round.eliminatedIds.includes(playerId) ||
    !round.players.some((p) => p.id === playerId)
  )
    throw new Error("That vote is no longer available.");
  const eliminatedIds = [...round.eliminatedIds, playerId];
  const remaining = round.players.filter((p) => !eliminatedIds.includes(p.id));
  const impostors = remaining.filter((p) =>
    round.impostorIds.includes(p.id),
  ).length;
  const innocentCount = remaining.length - impostors;
  const startedWithMajority =
    round.impostorIds.length >= round.players.length / 2;
  const impostorsWin = startedWithMajority
    ? innocentCount === 0
    : impostors >= innocentCount;
  const winner =
    impostors === 0 ? "players" : impostorsWin ? "impostors" : null;
  return { ...round, eliminatedIds, winner };
}
export function restoreState(value: unknown): SavedState {
  if (!value || typeof value !== "object") return defaultState;
  const data = value as Partial<SavedState>;
  const groups = Array.isArray(data.groups)
    ? data.groups.filter(
        (g) =>
          g &&
          typeof g.id === "string" &&
          typeof g.name === "string" &&
          Array.isArray(g.players) &&
          g.players.length >= 1 &&
          g.players.length <= 20 &&
          g.players.every(
            (p) => p && typeof p.id === "string" && typeof p.name === "string",
          ) &&
          new Set(g.players.map((p) => p.id)).size === g.players.length,
      )
    : [];
  const safeGroups = groups.length ? groups : defaultState.groups;
  const settings = { ...defaultSettings };
  for (const key of [
    "showCategory",
    "showHint",
    "knowEachOther",
    "neverFirst",
    "showCount",
    "oneWordHint",
    "nepaliMode",
    "showDescription",
    "votingEnabled",
  ] as const) {
    if (typeof data.settings?.[key] === "boolean")
      settings[key] = data.settings[key];
  }
  const count = data.settings?.impostorCount;
  if (
    count === "random" ||
    (typeof count === "number" &&
      Number.isInteger(count) &&
      count >= 1 &&
      count <= 19)
  )
    settings.impostorCount = count;
  const randomMax = data.settings?.randomMax;
  if (
    typeof randomMax === "number" &&
    Number.isInteger(randomMax) &&
    randomMax >= 1 &&
    randomMax <= 19
  )
    settings.randomMax = randomMax;
  const difficulty = data.settings?.hintDifficulty;
  if (difficulty === "easy" || difficulty === "medium" || difficulty === "hard")
    settings.hintDifficulty = difficulty;
  const appearance = data.settings?.appearance;
  if (
    appearance === "light" ||
    appearance === "dark" ||
    appearance === "system"
  )
    settings.appearance = appearance;
  const selectedCategories = Array.isArray(data.selectedCategories)
    ? data.selectedCategories.filter((id) =>
        categories.some((c) => c.id === id),
      )
    : [];
  return {
    groups: safeGroups,
    activeGroupId: safeGroups.some((g) => g.id === data.activeGroupId)
      ? data.activeGroupId!
      : safeGroups[0].id,
    settings,
    selectedCategories:
      selectedCategories.length ||
      (Array.isArray(data.selectedCategories) &&
        data.selectedCategories.length === 0)
        ? selectedCategories
        : defaultState.selectedCategories,
  };
}
