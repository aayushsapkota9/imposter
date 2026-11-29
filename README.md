# Imposter

A phone-passing party game for 3–20 people, built with Expo SDK 58, React Native, and Expo Router. The native app works entirely offline: words, hints, fonts, and illustrations are bundled, and groups and preferences stay on the device. No account or backend is required.

## Run

```sh
npm install
npm start
```

Open the project in a compatible Expo Go app or a development build. Use `npm run web` for the responsive browser preview. Development mode needs Metro; install a release build for standalone offline use. The web preview is not an offline-installable PWA.

## Play

1. Use the shared **Lobby / Players / Packs / Rules** setup. Changes save automatically, and **Start game** is available from every setup screen. Create a group, rename players, and drag the handles to set the passing order. Arrow controls and accessibility actions also support reordering.
2. Select one or more categories and customize the game rules.
3. Pass the phone in the saved order. Swipe up to reveal your card. It stays open until you tap **Pass to [next player]**; another swipe does not hide it or advance. The Pass button is disabled until the card is open. After the last card, pass to the announced first speaker.
4. Give clues starting with the announced player, then continue in the displayed order. With Voting mode enabled, discuss and record the group’s vote. With it disabled, tap **Reveal imposters** to see the word and imposters, then **Play next round**.
5. Innocent players win when every imposter is eliminated. Usually, imposters win when they equal or outnumber the remaining innocent players. Rounds that start with half or more imposters continue until one team is eliminated.

## Included

- 26 categories and 312 bilingual words, including Nepal and Chitwan/Gaindakot. Each word has 19 related clue words in English and Nepali.
- Optional Voting mode (or first speaker → reveal → next round), category name/icon visibility, optional descriptions, optional one-word hints, separate Easy/Medium/Hard word and clue difficulty, Nepali words and hints, teammate visibility, an innocent first speaker, count visibility, fixed counts up to all but one player, and random counts with a chosen maximum.
- Multiple saved groups with up to 20 players each; order, settings, and category selection persist locally with AsyncStorage.
- Animated private cards with swipe gestures and button alternatives. Private cards hide when the app goes into the background. Active rounds are intentionally kept in memory.
- Multiple-imposter voting, continued clue rounds, early reveal, results, and replay.
- Saved Light / Dark / System appearance, matching setup and game surfaces, bundled DM Sans fonts, and custom vector artwork. System mode follows device changes.

## Word packs

Edit `src/data/words.json`. Each category keeps a stable ID and contains 12 words: six easy, four medium, and two hard. Word difficulty is saved separately from clue difficulty. English difficulty follows a broad B1/B2 → C1 → C2 progression; these are editorial groupings, not certified CEFR ratings. Movie titles, brands, people, countries, and local places are grouped by familiarity rather than language level.

Each word stores:

- `word`, `wordNe`, and `difficulty` for the secret and its Nepali translation.
- `hint` / `hintNe`: a short extra clue phrase, shown when One-word hint is off.
- `description` / `descriptionNe`: a separate optional explanation.
- `cluePool`: easy, medium, and hard pools, each containing aligned `en` and `ne` arrays. The pool sizes are 7, 6, and 6; each word has 19 distinct single-word associations per language.
- `hints` / `hintsNe`: the first association in each tier, retained as concise editorial reference values.

When hints are enabled, each imposter receives a different related word. For example, the group can see **Chicken** while two imposters see **Egg** and **Protein**. These assignments are shuffled once at round creation and stay the same through passing, voting, and language display. Innocent players always share the same secret. The selected clue tier is used first; rooms with more imposters than that tier contains draw from the other tiers so clues never repeat, even with 19 imposters.

Nepali clue arrays must preserve the same meaning and index as their English counterparts. Borrowed words and proper names use familiar Nepali spellings. Avoid fabricated compounds, dictionary-style giveaways, or the full answer anywhere in clues or descriptions. Previously used words are avoided within the selected word difficulty until its pool is exhausted. Other imposters appear directly in the open card when enabled.

## Code

- `src/app/`: Expo Router screens.
- `src/game/engine.ts`: Pure round generation, private roles, voting, reordering, and saved-state validation.
- `src/game/store.tsx`: Local persistence and in-memory rounds.
- `src/components/game/`: Shared components, artwork, and gestures.
- `tests/game.test.cjs`: Node tests that compile the TypeScript engine in memory without a separate test framework.

## Verify

```sh
npm test
npm run typecheck
npm run lint
npx expo export --platform all
```

Browser interactions have been checked for player editing, persistent settings, drag reordering, category selection, swipe reveal/pass, and a complete round through voting and victory. Native device gesture and safe-area testing should also be performed before store release.
