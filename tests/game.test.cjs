const ts = require("typescript");
require.extensions[".ts"] = (module, filename) =>
  module._compile(
    ts.transpileModule(require("fs").readFileSync(filename, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        esModuleInterop: true,
      },
    }).outputText,
    filename,
  );
const { test } = require("node:test");
const assert = require("node:assert/strict");
const engine = require("../src/game/engine.ts");

test("round engine is available", () =>
  assert.equal(typeof engine.createRound, "function"));
test("reordering preserves every player and leaves the source unchanged", () => {
  const original = ["a", "b", "c", "d"];
  assert.deepEqual(engine.reorder(original, 0, 2), ["b", "c", "a", "d"]);
  assert.deepEqual(original, ["a", "b", "c", "d"]);
  assert.deepEqual(engine.reorder(original, 0, 99), ["b", "c", "d", "a"]);
});
test("a round uses only selected packs and preserves phone passing order", () => {
  const round = engine.createRound(players, ["food"], rules, [], () => 0.5);
  assert.equal(round.category.id, "food");
  assert.deepEqual(round.players, players);
  assert.equal(round.impostorIds.length, 1);
  assert.ok(round.players.some((p) => p.id === round.firstSpeakerId));
});
test("never-first always selects an innocent speaker, without changing passing order", () => {
  for (let i = 0; i < 100; i++) {
    const round = engine.createRound(
      players,
      ["animals"],
      { ...rules, neverFirst: true },
      [],
    );
    assert.ok(!round.impostorIds.includes(round.firstSpeakerId));
    assert.deepEqual(
      round.players.map((p) => p.id),
      players.map((p) => p.id),
    );
  }
});
test("random impostor count is bounded and can vary", () => {
  const counts = new Set();
  for (let i = 0; i < 100; i++) {
    const round = engine.createRound(
      players,
      ["food"],
      { ...rules, impostorCount: "random" },
      [],
    );
    counts.add(round.impostorIds.length);
    assert.ok(round.impostorIds.length >= 1 && round.impostorIds.length <= 2);
  }
  assert.equal(counts.size, 2);
});
test("invalid rounds are rejected", () => {
  assert.throws(() =>
    engine.createRound(players.slice(0, 2), ["food"], rules, []),
  );
  assert.throws(() => engine.createRound(players, [], rules, []));
  assert.throws(() => engine.createRound(players, ["missing"], rules, []));
});
test("too-large impostor counts are clamped for small groups", () => {
  const round = engine.createRound(
    players.slice(0, 3),
    ["food"],
    { ...rules, impostorCount: 8 },
    [],
  );
  assert.equal(round.impostorIds.length, 2);
});
test("recent words are avoided until a pack is exhausted", () => {
  const round = engine.createRound(players, ["food"], rules, [], () => 0);
  const next = engine.createRound(
    players,
    ["food"],
    rules,
    [round.word.word],
    () => 0,
  );
  assert.notEqual(next.word.word, round.word.word);
});
test("private roles never give impostors the secret word", () => {
  const round = engine.createRound(
    players,
    ["food"],
    {
      ...rules,
      showHint: true,
      oneWordHint: false,
      knowEachOther: true,
      impostorCount: 2,
    },
    [],
  );
  for (const player of players) {
    const role = engine.getRole(round, player.id);
    if (round.impostorIds.includes(player.id)) {
      assert.equal(role.word, null);
      assert.equal(role.hint, round.impostorHints[player.id].en);
      assert.equal(role.hintPhrase, round.word.hint);
      assert.equal(role.teammates.length, 1);
    } else {
      assert.equal(role.word, round.word.word);
      assert.deepEqual(role.teammates, []);
    }
  }
});
test("disabled hints, category, and teammates remain hidden", () => {
  const round = engine.createRound(
    players,
    ["food"],
    { ...rules, showCategory: false, showHint: false, knowEachOther: false },
    [],
  );
  const role = engine.getRole(round, round.impostorIds[0]);
  assert.equal(role.category, null);
  assert.equal(role.hint, null);
  assert.deepEqual(role.teammates, []);
});
test("voting eliminates a suspect and resolves both victory conditions", () => {
  const round = engine.createRound(
    players,
    ["food"],
    { ...rules, votingEnabled: true },
    [],
  );
  const caught = engine.eliminate(round, round.impostorIds[0]);
  assert.equal(caught.winner, "players");
  const innocent = round.players.filter(
    (p) => !round.impostorIds.includes(p.id),
  );
  let current = round;
  for (const p of innocent.slice(0, 4))
    current = engine.eliminate(current, p.id);
  assert.equal(current.winner, "impostors");
  assert.throws(() => engine.eliminate(caught, round.impostorIds[0]));
});
test("saved state validation rejects malformed groups and restores safe defaults", () => {
  const state = engine.restoreState({
    groups: [{ id: "x", name: "Bad", players: [] }],
    settings: { impostorCount: -2, showHint: "yes" },
    selectedCategories: ["missing"],
  });
  assert.ok(state.groups.length > 0);
  assert.equal(state.settings.impostorCount, 1);
  assert.equal(state.settings.showHint, true);
  assert.ok(state.selectedCategories.length > 0);
});
test("all 26 offline packs have unique IDs, words, and non-spoiling hints", () => {
  const packs = require("../src/data/words.json");
  assert.equal(packs.length, 26);
  assert.equal(new Set(packs.map((c) => c.id)).size, 26);
  for (const pack of packs) {
    assert.ok(pack.words.length >= 12, pack.name);
    assert.equal(
      new Set(pack.words.map((w) => w.word.toLowerCase())).size,
      pack.words.length,
    );
    for (const entry of pack.words) {
      assert.ok(entry.word.trim() && entry.hint.trim());
      assert.ok(
        !entry.hint.toLowerCase().includes(entry.word.toLowerCase()),
        entry.word,
      );
    }
  }
});
const players = ["Aayush", "Sujan", "Pratik", "Sneha", "Riya", "Bishal"].map(
  (name, i) => ({ id: String(i), name }),
);
const rules = {
  showCategory: true,
  showHint: false,
  knowEachOther: false,
  neverFirst: true,
  impostorCount: 1,
  showCount: true,
};

test("empty and duplicate player names cannot start a round", () => {
  assert.throws(() =>
    engine.createRound(
      [{ id: "a", name: " " }, ...players.slice(1)],
      ["food"],
      rules,
      [],
    ),
  );
  assert.throws(() =>
    engine.createRound(
      [{ id: "a", name: " AAYUSH " }, ...players],
      ["food"],
      rules,
      [],
    ),
  );
});
test("adding a player finds an unused default name after removals", () => {
  assert.equal(
    engine.nextPlayerName([{ name: "Player 1" }, { name: "Player 3" }]),
    "Player 2",
  );
});
test("an intentionally empty category selection survives restore", () => {
  assert.deepEqual(
    engine.restoreState({ selectedCategories: [] }).selectedCategories,
    [],
  );
});

test("unfinished group and player name edits preserve the saved roster", () => {
  const group = {
    id: "draft",
    name: "",
    players: [
      { id: "one", name: "" },
      { id: "two", name: "Sneha" },
      { id: "three", name: "Riya" },
    ],
  };
  const restored = engine.restoreState({
    groups: [group],
    activeGroupId: "draft",
  });
  assert.deepEqual(restored.groups, [group]);
  assert.equal(restored.activeGroupId, "draft");
  assert.throws(() =>
    engine.createRound(restored.groups[0].players, ["food"], rules, []),
  );
});

test("a failed storage read cannot overwrite previously saved groups", async () => {
  const { createPersistence } = require("../src/game/persistence.ts");
  let value = JSON.stringify(engine.defaultState);
  let readable = false;
  let writes = 0;
  const disk = createPersistence({
    getItem: async () => {
      if (!readable) throw new Error("Temporary read failure");
      return value;
    },
    setItem: async (_, next) => {
      writes++;
      value = next;
    },
  });
  await assert.rejects(disk.load());
  await assert.rejects(
    disk.save({ ...engine.defaultState, selectedCategories: [] }),
  );
  assert.equal(writes, 0);
  readable = true;
  assert.deepEqual(await disk.load(), engine.defaultState);
  await disk.save({ ...engine.defaultState, selectedCategories: [] });
  assert.equal(writes, 1);
  assert.deepEqual(JSON.parse(value).selectedCategories, []);
});
test("persistence serializes edits and recovers after a failed write", async () => {
  const { createPersistence } = require("../src/game/persistence.ts");
  let value = null;
  let failWrite = true;
  const disk = createPersistence({
    getItem: async () => value,
    setItem: async (_, next) => {
      if (failWrite) throw new Error("Full disk");
      value = next;
    },
  });
  await disk.load();
  await assert.rejects(disk.save(engine.defaultState));
  failWrite = false;
  const first = disk.save({
    ...engine.defaultState,
    selectedCategories: ["food"],
  });
  const second = disk.save({
    ...engine.defaultState,
    selectedCategories: ["nepal"],
  });
  await Promise.all([first, second]);
  assert.deepEqual(JSON.parse(value).selectedCategories, ["nepal"]);
});

test("four players can have two or three imposters", () => {
  assert.equal(engine.maxImpostors(4), 3);
  for (const count of [2, 3]) {
    const round = engine.createRound(
      players.slice(0, 4),
      ["food"],
      { ...rules, impostorCount: count },
      [],
    );
    assert.equal(round.impostorIds.length, count);
    assert.ok(!round.impostorIds.includes(round.firstSpeakerId));
  }
});
test("random count uses the chosen maximum and clamps it when a group shrinks", () => {
  const round = engine.createRound(
    players.slice(0, 4),
    ["food"],
    { ...rules, impostorCount: "random", randomMax: 3 },
    [],
    () => 0.999,
  );
  assert.equal(round.impostorIds.length, 3);
  const small = engine.createRound(
    players.slice(0, 3),
    ["food"],
    { ...rules, impostorCount: "random", randomMax: 19 },
    [],
    () => 0.999,
  );
  assert.equal(small.impostorIds.length, 2);
});
test("majority rounds remain playable after a correct vote", () => {
  const round = engine.createRound(
    players.slice(0, 4),
    ["food"],
    { ...rules, impostorCount: 3, votingEnabled: true },
    [],
  );
  const next = engine.eliminate(round, round.impostorIds[0]);
  assert.equal(next.winner, null);
  const caught = engine.eliminate(
    engine.eliminate(next, round.impostorIds[1]),
    round.impostorIds[2],
  );
  assert.equal(caught.winner, "players");
  const innocent = round.players.find((p) => !round.impostorIds.includes(p.id));
  assert.equal(engine.eliminate(round, innocent.id).winner, "impostors");
});
test("one-word hints and difficulty choose distinct, related clues", () => {
  const hints = [];
  for (const hintDifficulty of ["easy", "medium", "hard"]) {
    const round = engine.createRound(
      players,
      ["food"],
      { ...rules, showHint: true, oneWordHint: true, hintDifficulty },
      [],
      () => 0,
    );
    const role = engine.getRole(round, round.impostorIds[0]);
    assert.equal(role.hint.trim().split(/\s+/).length, 1);
    assert.notEqual(role.hint.toLowerCase(), round.word.word.toLowerCase());
    hints.push(role.hint);
  }
  assert.equal(new Set(hints).size, 3);
});
test("Nepali mode translates the secret word, category, and hint without revealing the word to imposters", () => {
  const round = engine.createRound(
    players,
    ["food"],
    { ...rules, showHint: true, nepaliMode: true, oneWordHint: true },
    [],
    () => 0,
  );
  const impostor = engine.getRole(round, round.impostorIds[0]);
  const innocent = engine.getRole(
    round,
    round.players.find((p) => !round.impostorIds.includes(p.id)).id,
  );
  assert.equal(impostor.word, null);
  assert.match(innocent.word, /[\u0900-\u097f]/);
  assert.match(impostor.hint, /[\u0900-\u097f]/);
  assert.match(innocent.category, /[\u0900-\u097f]/);
  assert.equal(impostor.hint.trim().split(/\s+/).length, 1);
});
test("new settings migrate from old saves and reject invalid values", () => {
  const old = engine.restoreState({ settings: rules });
  assert.equal(old.settings.randomMax, 2);
  assert.equal(old.settings.oneWordHint, true);
  assert.equal(old.settings.hintDifficulty, "medium");
  assert.equal(old.settings.nepaliMode, false);
  const saved = engine.restoreState({
    settings: {
      randomMax: 19,
      impostorCount: 18,
      oneWordHint: true,
      hintDifficulty: "hard",
      nepaliMode: true,
    },
  });
  assert.equal(saved.settings.impostorCount, 18);
  assert.equal(saved.settings.randomMax, 19);
  assert.equal(saved.settings.hintDifficulty, "hard");
  assert.equal(saved.settings.nepaliMode, true);
  assert.equal(
    engine.restoreState({
      settings: { hintDifficulty: "impossible", randomMax: -1 },
    }).settings.hintDifficulty,
    "medium",
  );
});
test("every offline word has three one-word clues in English and Nepali", () => {
  for (const category of engine.categories)
    for (const word of category.words) {
      assert.ok(category.nameNe && word.wordNe);
      for (const level of ["easy", "medium", "hard"]) {
        assert.equal(
          word.hints[level].trim().split(/\s+/).length,
          1,
          word.word,
        );
        assert.equal(
          word.hintsNe[level].trim().split(/\s+/).length,
          1,
          word.word,
        );
        assert.ok(
          !word.hints[level].toLowerCase().includes(word.word.toLowerCase()),
          word.word,
        );
        assert.notEqual(word.hintsNe[level], word.wordNe);
      }
    }
});

test("swipes require upward intent and tolerate short quick flicks", () => {
  const { isRevealSwipe } = require("../src/game/reveal.ts");
  assert.equal(isRevealSwipe(2, -80, -100), true);
  assert.equal(isRevealSwipe(2, -20, -800), true);
  assert.equal(isRevealSwipe(80, -20, -800), false);
  assert.equal(isRevealSwipe(0, 60, 800), false);
  assert.equal(isRevealSwipe(0, -3, -1000), false);
});
test("reveal then pass always hides the next player and ends after the last card", () => {
  const { revealCard, passCard } = require("../src/game/reveal.ts");
  let card = { index: 0, revealed: false };
  for (let index = 0; index < 4; index++) {
    card = revealCard(card);
    assert.equal(card.index, index);
    const next = passCard(card, 4);
    assert.equal(next.card.revealed, false);
    assert.equal(next.done, index === 3);
    card = next.card;
  }
});

test("a gesture cannot reveal the next card after dismissal or another privacy reset", () => {
  const { createRevealGuard } = require("../src/game/reveal.ts");
  const guard = createRevealGuard();
  const current = guard.begin(false);
  assert.equal(guard.accepts(current), true);
  guard.invalidate(); // Button reveal, handoff, app background, or dialog.
  assert.equal(guard.accepts(current), false);
  const duringDismiss = guard.begin(true);
  guard.invalidate(); // Next card is now ready.
  assert.equal(guard.accepts(duringDismiss), false);
  assert.equal(guard.accepts(guard.begin(false)), true);
});

test("swiping reveals once and leaves an open card unchanged", () => {
  const { revealCard } = require("../src/game/reveal.ts");
  const opened = revealCard({ index: 1, revealed: false });
  assert.deepEqual(opened, { index: 1, revealed: true });
  assert.deepEqual(revealCard(opened), opened);
});
test("only Pass advances and it cannot skip an unopened card", () => {
  const { passCard } = require("../src/game/reveal.ts");
  assert.deepEqual(passCard({ index: 0, revealed: false }, 4), {
    card: { index: 0, revealed: false },
    done: false,
  });
  assert.deepEqual(passCard({ index: 0, revealed: true }, 4), {
    card: { index: 1, revealed: false },
    done: false,
  });
  assert.deepEqual(passCard({ index: 3, revealed: true }, 4), {
    card: { index: 0, revealed: false },
    done: true,
  });
});
test("appearance can be saved and older saves follow system appearance", () => {
  assert.equal(
    engine.restoreState({ settings: rules }).settings.appearance,
    "system",
  );
  for (const appearance of ["light", "dark", "system"]) {
    assert.equal(
      engine.restoreState({ settings: { appearance } }).settings.appearance,
      appearance,
    );
  }
  assert.equal(
    engine.restoreState({ settings: { appearance: "blue" } }).settings
      .appearance,
    "system",
  );
});
test("system appearance follows the device and explicit themes override it", () => {
  const { resolveAppearance } = require("../src/game/appearance.ts");
  assert.equal(resolveAppearance("system", "dark"), "dark");
  assert.equal(resolveAppearance("system", "light"), "light");
  assert.equal(resolveAppearance("system", null), "light");
  assert.equal(resolveAppearance("light", "dark"), "light");
  assert.equal(resolveAppearance("dark", "light"), "dark");
});

test("imposter descriptions and category icons follow separate settings", () => {
  const round = engine.createRound(
    players,
    ["food"],
    { ...rules, showHint: true, showDescription: true },
    [],
    () => 0,
  );
  const role = engine.getRole(round, round.impostorIds[0]);
  assert.equal(role.categoryIcon, "pizza");
  assert.equal(typeof role.description, "string");
  assert.ok(role.description.length > 15);
  assert.equal(
    engine.getRole(
      round,
      round.players.find((p) => !round.impostorIds.includes(p.id)).id,
    ).description,
    null,
  );
  const hidden = {
    ...round,
    settings: {
      ...round.settings,
      showCategory: false,
      showDescription: false,
    },
  };
  assert.equal(engine.getRole(hidden, round.impostorIds[0]).category, null);
  assert.equal(engine.getRole(hidden, round.impostorIds[0]).categoryIcon, null);
  assert.equal(engine.getRole(hidden, round.impostorIds[0]).description, null);
});
test("Nepali descriptions are localized and voting can be disabled", () => {
  const round = engine.createRound(
    players,
    ["food"],
    { ...rules, showDescription: true, nepaliMode: true, votingEnabled: false },
    [],
    () => 0,
  );
  assert.match(
    engine.getRole(round, round.impostorIds[0]).description,
    /[\u0900-\u097f]/,
  );
  assert.equal(round.settings.votingEnabled, false);
  assert.throws(() => engine.eliminate(round, players[0].id), /voting/i);
});
test("description and voting settings migrate and persist", () => {
  const old = engine.restoreState({ settings: rules }).settings;
  assert.equal(old.showDescription, false);
  assert.equal(old.votingEnabled, false);
  const saved = engine.restoreState({
    settings: { showDescription: true, votingEnabled: true },
  }).settings;
  assert.equal(saved.showDescription, true);
  assert.equal(saved.votingEnabled, true);
});
test("default settings match expected initial rules", () => {
  assert.equal(engine.defaultSettings.votingEnabled, false);
  assert.equal(engine.defaultSettings.showHint, true);
  assert.equal(engine.defaultSettings.oneWordHint, true);
  assert.equal(engine.defaultSettings.showDescription, false);
  assert.equal(engine.defaultSettings.showCategory, true);
});
test("all words include concrete bilingual descriptions without giving the answer", () => {
  for (const category of engine.categories)
    for (const word of category.words) {
      assert.ok(word.description && word.descriptionNe, word.word);
      assert.ok(
        !word.description.toLowerCase().includes(word.word.toLowerCase()),
        word.word,
      );
      assert.ok(!word.descriptionNe.includes(word.wordNe), word.wordNe);
    }
});

test("word difficulty is saved separately from clue difficulty", () => {
  assert.equal(
    engine.restoreState({ settings: rules }).settings.wordDifficulty,
    "easy",
  );
  for (const wordDifficulty of ["easy", "medium", "hard"]) {
    const settings = engine.restoreState({
      settings: { wordDifficulty, hintDifficulty: "hard" },
    }).settings;
    assert.equal(settings.wordDifficulty, wordDifficulty);
    assert.equal(settings.hintDifficulty, "hard");
  }
  assert.equal(
    engine.restoreState({ settings: { wordDifficulty: "unknown" } }).settings
      .wordDifficulty,
    "easy",
  );
});

test("every selected pack respects word difficulty, including recent-word fallback", () => {
  for (const category of engine.categories)
    for (const wordDifficulty of ["easy", "medium", "hard"]) {
      for (const random of [() => 0, () => 0.999]) {
        const round = engine.createRound(
          players,
          [category.id],
          { ...rules, wordDifficulty },
          [],
          random,
        );
        assert.equal(round.word.difficulty, wordDifficulty, category.id);
        const exhausted = engine.createRound(
          players,
          [category.id],
          { ...rules, wordDifficulty },
          category.words.map((w) => w.word),
          random,
        );
        assert.equal(exhausted.word.difficulty, wordDifficulty, category.id);
      }
    }
});

test("each imposter gets a different stable related word in both languages", () => {
  for (const hintDifficulty of ["easy", "medium", "hard"])
    for (const nepaliMode of [false, true])
      for (const oneWordHint of [false, true]) {
        const round = engine.createRound(
          players,
          ["food"],
          {
            ...rules,
            showHint: true,
            impostorCount: 3,
            hintDifficulty,
            nepaliMode,
            oneWordHint,
          },
          [],
          () => 0.4,
        );
        const hints = round.impostorIds.map(
          (id) => engine.getRole(round, id).hint,
        );
        assert.equal(new Set(hints).size, 3);
        for (const id of round.impostorIds) {
          const role = engine.getRole(round, id);
          assert.equal(role.hint.trim().split(/\s+/u).length, 1);
          assert.equal(engine.getRole(round, id).hint, role.hint);
          assert.equal(role.word, null);
          assert.notEqual(
            role.hint,
            nepaliMode ? round.word.wordNe : round.word.word,
          );
          assert.equal(
            role.hintPhrase,
            oneWordHint
              ? null
              : nepaliMode
                ? round.word.hintNe
                : round.word.hint,
          );
        }
      }
});

test("a room of twenty can give nineteen imposters distinct clues without changing the secret", () => {
  const room = Array.from({ length: 20 }, (_, i) => ({
    id: `large-${i}`,
    name: `Guest ${i + 1}`,
  }));
  for (const nepaliMode of [false, true]) {
    const round = engine.createRound(
      room,
      ["animals"],
      {
        ...rules,
        showHint: true,
        impostorCount: 19,
        oneWordHint: true,
        nepaliMode,
        votingEnabled: true,
      },
      [],
      () => 0.6,
    );
    const hints = round.impostorIds.map((id) => engine.getRole(round, id).hint);
    assert.equal(new Set(hints).size, 19);
    const innocent = round.players.find(
      (p) => !round.impostorIds.includes(p.id),
    );
    assert.equal(
      engine.getRole(round, innocent.id).word,
      nepaliMode ? round.word.wordNe : round.word.word,
    );
    const voted = engine.eliminate(round, round.impostorIds[0]);
    for (const id of round.impostorIds)
      assert.equal(
        engine.getRole(voted, id).hint,
        engine.getRole(round, id).hint,
      );
  }
});

test("hiding hints also hides the extra phrase", () => {
  const round = engine.createRound(
    players,
    ["food"],
    { ...rules, showHint: false, oneWordHint: false },
    [],
    () => 0,
  );
  const role = engine.getRole(round, round.impostorIds[0]);
  assert.equal(role.hint, null);
  assert.equal(role.hintPhrase, null);
});

test("every word has difficulty and nineteen bilingual non-spoiling single-word associations", () => {
  for (const category of engine.categories) {
    for (const level of ["easy", "medium", "hard"])
      assert.ok(
        category.words.filter((w) => w.difficulty === level).length >= 2,
        `${category.id}: ${level}`,
      );
    for (const word of category.words) {
      assert.ok(
        ["easy", "medium", "hard"].includes(word.difficulty),
        word.word,
      );
      const allEn = [],
        allNe = [];
      for (const level of ["easy", "medium", "hard"]) {
        const pool = word.cluePool[level];
        assert.equal(pool.en.length, level === "easy" ? 7 : 6, word.word);
        assert.equal(pool.en.length, pool.ne.length, word.word);
        for (const clue of pool.en) {
          assert.equal(
            clue.trim().split(/\s+/u).length,
            1,
            `${word.word}: ${clue}`,
          );
          assert.ok(
            !clue.toLowerCase().includes(word.word.toLowerCase()),
            `${word.word}: ${clue}`,
          );
          allEn.push(clue.toLowerCase());
        }
        for (const clue of pool.ne) {
          assert.equal(
            clue.trim().split(/\s+/u).length,
            1,
            `${word.wordNe}: ${clue}`,
          );
          assert.match(clue, /[\u0900-\u097f]/u);
          assert.ok(!clue.includes(word.wordNe), `${word.wordNe}: ${clue}`);
          allNe.push(clue);
        }
      }
      assert.equal(new Set(allEn).size, 19, word.word);
      assert.equal(new Set(allNe).size, 19, word.wordNe);
    }
  }
});

test("small groups draw each imposter's word from the selected clue tier", () => {
  for (const hintDifficulty of ["easy", "medium", "hard"]) {
    const round = engine.createRound(
      players,
      ["food"],
      { ...rules, showHint: true, impostorCount: 3, hintDifficulty },
      [],
      () => 0.3,
    );
    const pool = round.word.cluePool[hintDifficulty];
    for (const id of round.impostorIds) {
      const en = engine.getRole(round, id).hint;
      const index = pool.en.indexOf(en);
      assert.ok(index >= 0);
      const translated = {
        ...round,
        settings: { ...round.settings, nepaliMode: true },
      };
      assert.equal(engine.getRole(translated, id).hint, pool.ne[index]);
    }
  }
});
