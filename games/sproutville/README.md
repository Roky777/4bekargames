# Current public game

The public entry is now the independent persistent farming and village-driving game in `garden.js`, `garden.css` and `src/garden-state.js`. See [STANDALONE.md](STANDALONE.md) for gameplay and hosting. Run `npm run package:sproutville` from the repository root to build a separate upload folder and ZIP. The previous activity engine below is retained as development history and is not reachable from the public entry or included in the export.

---

> Current child flow: tap Play once; activities follow automatically. Pause holds the game. Normal play has no choosing menus or Next buttons. See [NAVIGATION_NOTES.md](NAVIGATION_NOTES.md).

# Sproutville: Plant & Farm Lab

A bright, tap-friendly 2D farming and plant-science adventure for Grades 1–3, starring Sprout the seedling.

## Flow & Features

1. Title: one Play button starts or resumes the game.
2. Activities arrive automatically through Seed Tray, Farm Beds, Crop Field, Market and Grow a Plant, followed by another farm cycle.
3. Pause, Sound and Show Me stay available. Pause has one large Play button to resume, and holds the transition as well as the activity.
4. A short celebration leads directly to the next activity without a Next or replay choice.
5. The learning mechanics, character, music and SDK progress are preserved. Visual gestures demonstrate actions.
6. Map layout and level selection source remain for authoring; normal child play does not show them.

## Code Structure

- `game.js` — platform entry point (`window.run`).
- `src/phaser-loader.js` — loads Phaser 3.80.1 once.
- `src/lab-state.js` — pure grade/star state, serialization, and tap-to-walk math.
- `src/plant-lab-data.js` — pure plant growth simulation and grade-adapted activity data.
- `src/sprout-character.js` — Sprout character renderer and `idle`/`wave`/`walk`/`happy` animations.
- `src/ui-components.js` — cartoon UI kit: background, top Home/Sound buttons, banners, candy buttons, cards, crates, star rows, map places and Sprout's read-aloud question bubble.
- `src/painted-art.js` — art layer: loads the `sv_items` and `sv_ui` texture atlases and draws painted items, places, cards, signs, frames and buttons (nine-slice). Every helper returns `null` when art is unavailable, so each caller falls back to its original vector drawing.
- `src/game-kit.js` — mini-game mechanics (conveyor, balloon/bubble pop, train, ferris wheel, tractor road, matching, round runner).
- `src/painted-atlas.js` — generated frame rectangles for the two atlases (do not edit by hand).

## Art & play (cartoon rebuild)

Bright cartoon style (thick outlines, faces on seeds and food), built for 6-7 year olds who cannot read yet:
every question is read aloud by Sprout (tap the speaker to repeat), items say their name when picked up,
and every choice is a picture. Home and Sound buttons sit at the top.

Mini-games (src/game-kit.js), all with no timers, lives or fail screens; after 2 misses the answer is shown:
- Seed Tray: seed conveyor belt (flick into basket/bucket) alternating with "catch only the seeds" (slide a basket), mystery plant, bubble pop, train ordering, life-cycle ferris wheel
- Farm Beds: plant jigsaw, balloon pop, picture matching, plant-care pots (tap clouds, sun, new day)
- Crop Field: draw a road for the tractor to the right sack, balloon pop, picture matching, farm train
- Market: queue of customers, fling the right produce, coins fly into the jar
- Grow a Plant!: farm train planting; shuffled care days (drag the can, swipe the cloud, pull weeds from the pot, tap the bug, catch the rain, scare the sneaky crow); a different harvest per crop (pick tomatoes/beans/cotton, swipe-cut wheat/lentil/maize, shake sunflower seeds); sort into baskets; food balloons
Grade-adapted content remains configurable for authoring; no level picker is shown during normal child play.

## Mascot, moods and rewards

- Mascot: Sparky, the final approved teardrop version, captured from the hand-off viewer into 2D frames (idle, wave, happy, excited, surprised, walk, hop, think) — `src/sparky-frames.js`, atlas `sv_sparky`.
- Moods: Seed Tray and Market are busy (conveyor speeds up on streaks, "speedy" bonus coin); Crop Field has a sneaky crow that tries to steal crops (tap it to scare it away, nothing is lost from the score); Farm Beds and Grow a Plant! are calm. Music tempo follows the mood.
- Streaks: x2, x3... combo badge for right answers in a row; Sparky cheers harder.
- Audio: calm looping background music (ducks while Sparky talks); only soft recorded sounds (no synth beeps, taps are silent, never two sounds at once).
- Items dropped into baskets/bins/sacks fall inside and peek out from behind the rim, so they never cover a sign.
