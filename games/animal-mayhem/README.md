# Little Wild World

A portrait-first, touch-friendly animal safari for children ages 3–6. No tutorial text, timers, or failure states: every screen shows what to do through glowing targets, a gentle ghost hand, and animals peeking out.

## Flow & Features
- **Title Screen:** `PLAY` and `SCRAPBOOK` buttons with the cow, horse, and pig.
- **Grade Picker:** 3 big picture buttons (`Grade 1`, `Grade 2`, `Grade 3`). The choice is remembered and scales goal size, hit targets, and pacing.
- **Safari Map:** Illustrated map with a driving safari jeep that drives to whichever place the child taps (`Farm`, `Jungle`, `Pond Park`), showing `0–3` stars per place, plus a big `Safari Adventure` button that tours all three worlds.
- **Home Button:** A rounded house button in the bottom-left corner of every play screen always returns to the Safari Map.
- **Scrapbook:** Tracks total animals found (`0–18`). Every discovered animal gets its own page with its picture, tap-to-play sound, home, and food.
- **Adaptive Retry:** Re-entering an unfinished round gently lowers the goal, widens drop/tap targets, and restores ghost-hand cues.

## Code Structure
- `index.html` — loads Phaser 3.80 from CDN, then `game.js`.
- `game.js` — `run(mode)`, settings registration, and Phaser boot.
- `asset_map.json` — 70 generated assets: backgrounds, Safari Map, jeep, 18 animal sprites & calls, props, ghost hand, and 3 looping music tracks.
- `game_config.json` — `soundVolume`, `musicVolume`, and farm object positions.
- `src/config.js` — defaults and deep config merge.
- `src/logic/feeding.js` — pure farm feeding/tree rules.
- `src/logic/adventures.js` — 3 worlds, 18 animal profiles (home, food, sound), 9 star adventures, and `SAFARI_TOUR`.
- `src/logic/progress.js` — pure grade, discovery, star, and adaptive-retry rules.
- `src/progressStore.js` — Astrocade saved state with `localStorage` fallback.
- `src/scenes/uiHelpers.js` — bottom-left Home button, pulsing glow rings, and ghost hand tap/drag cues.
- `src/scenes/MenuScene.js` — Title, Grade Picker, Safari Map (with driving jeep), and Scrapbook grid + animal pages.
- `src/scenes/FarmScene.js` — Happy Farm Apple Party + edit-mode object positioning.
- `src/scenes/AdventureScene.js` — Farm, Jungle, and Pond Park adventures (feed, wash, pond, splash, bubbles, bush peek-a-boo).
- `src/scenes/animals.js` — farm character sprite puppets and expressive overlays.
- `src/audio/sfx.js` — small Web Audio interaction accents.
- `tests/` — `feeding.test.mjs`, `progress.test.mjs`, `adventures.test.mjs`.
