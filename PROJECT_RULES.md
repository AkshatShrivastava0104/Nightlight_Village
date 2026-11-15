# Nightlight Village - Project Rules & Master Brief

You are my senior mobile game developer. I am a complete beginner and will vibe-code, so you write all code. Build "Nightlight Village" with Expo (latest SDK), React Native and TypeScript (strict), for Android and iOS, portrait only.

## GAME DEFINITION (single source of truth)
- **Board**: 5x5. Each cell has a value v in [0..K-1]. K-1 means "lit". Classic mode K=2. Colors mode K=3 (0 unlit, 1 coral, 2 warm/lit).
- **Tap(i)**: add 1 (mod K) to cell i and its up/down/left/right neighbors that exist (no wrapping).
- **Win**: every cell equals K-1.
- **Puzzle generation**: start with all cells lit. Choose m distinct cells with a seeded shuffle (m by difficulty: easy 3-5, medium 6-9, hard 10-14). For each chosen cell pick c[i] in 1..K-1 and apply c[i] taps there. Store c. Reject and regenerate if the result is already solved. This guarantees solvability.
- **Needed taps**: need[i] = (K - ((c[i] + t[i]) % K)) % K, where t[i] is the player's tap count on cell i. par = sum of need[i] at the start. Players may beat par (other solutions exist).
- **Invariant**: need all zero <=> board solved. Add a test for it.
- **Hint**: highlight the first cell with need > 0. 3 hints per puzzle. No undo in v1. Restart resets to the initial board and clears moves and hints.
- **Stars**: moves <= par = 3 stars, <= par+3 = 2 stars, otherwise 1. If any hint was used, cap at 2 stars.
- **Daily puzzle**: seed = hash("nlv-daily-" + localDate "YYYY-MM-DD" + "-" + mode), medium difficulty, same board for everyone. Use a deterministic PRNG (xmur3 string hash into mulberry32). Never use Math.random in generation.
- **Streak**: store lastCompletedDate and streak. Same day: no change. Yesterday: +1. Otherwise: reset to 1. Only the first completion of each day counts. Compute dates in local time with Date arithmetic at noon to avoid DST bugs.
- **Share text is spoiler-free**: "Nightlight Village #<dayNumber> <stars as star emojis> <moves> moves (par <par>) 🔥<streak>". dayNumber = days since the constant EPOCH 2026-12-01.

## ARCHITECTURE RULES
- Pure game logic lives in `src/game/` (types, rng, board, generator, daily, stars, streak, share) with ZERO React or Expo imports.
- State is one useReducer with a pure reducer in `src/state/gameReducer.ts`. Components only dispatch actions and render. No game logic inside components.
- Ignore taps while the puzzle is won or an animation lock is active.
- Persistence: AsyncStorage wrapper in `src/state/storage.ts` with try/catch, versioned schema, safe defaults if data is missing or corrupt. Never use localStorage.
- All colors in `src/theme/colors.ts`: bg #15173F, tileGlow #FFD98E, coral #FF8FA3, mint #8FE3C6, lavender #B79CED, indigo #3B3A8F, text #F6EEDC. All sizes in `src/theme/layout.ts`.
- Assets are in `assets/images/` with the exact names given. Never invent filenames; if an asset is missing, stop and tell me.
- Libraries allowed: expo-router, expo-image, react-native-reanimated, expo-haptics, expo-audio (not expo-av), @react-native-async-storage/async-storage, jest-expo. Ask before adding anything else. Check the docs for the installed SDK version and avoid deprecated APIs.

## WORKING RULES
- Do ONE phase at a time. At the end give me: files changed, how to run it, a test checklist for my phone, then STOP and wait for me to say "next".
- Show complete contents for every file you change. Do not rewrite files outside the phase. Do not refactor unasked.
- Run "npx tsc --noEmit" and "npx jest" yourself and fix errors before telling me it's done.
- If something is ambiguous, ask me one question instead of guessing.
- Explain each change in 2-3 simple sentences for a beginner.
