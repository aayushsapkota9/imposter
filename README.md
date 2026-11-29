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

- 26 unique categories and 312 word/hint pairs, including Nepal and Chitwan/Gaindakot.
- Optional Voting mode (or first speaker → reveal → next round), category name/icon visibility, optional descriptions, optional one-word hints, Easy/Medium/Hard hint difficulty, Nepali words and hints, teammate visibility, an innocent first speaker, count visibility, fixed counts up to all but one player, and random counts with a chosen maximum.
- Multiple saved groups with up to 20 players each; order, settings, and category selection persist locally with AsyncStorage.
- Animated private cards with swipe gestures and button alternatives. Private cards hide when the app goes into the background. Active rounds are intentionally kept in memory.
- Multiple-imposter voting, continued clue rounds, early reveal, results, and replay.
- Saved Light / Dark / System appearance, matching setup and game surfaces, bundled DM Sans fonts, and custom vector artwork. System mode follows device changes.

## Word packs

Edit `src/data/words.json`. Each category has a unique `id`, a `name`, a `nameNe`, an `icon`, a `color`, a `description`, and a `words` array:

```json
{
  "word": "Momo",
  "wordNe": "मोमो",
  "hint": "A steamed little parcel",
  "hintNe": "बाफमा पकाइने परिकार",
  "description": "Small filled dumplings cooked with steam.",
  "descriptionNe": "भित्र पुरण राखेर बाफमा पकाइने सानो परिकार।",
  "hints": { "easy": "Dumpling", "medium": "Steamed", "hard": "Filling" },
  "hintsNe": { "easy": "डम्प्लिङ", "medium": "बाफ", "hard": "पुरण" }
}
```

Hints are shown only to imposters when enabled. Optional `description` and `descriptionNe` sentences provide a clearer clue without naming the answer. Other imposters appear directly in the open card when enabled. Avoid placing the answer in its hint. Previously used words are avoided during a session until the selected pack is exhausted.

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
