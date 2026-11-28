# Little World

Four independent browser games for children, hosted together on GitHub Pages.

- **Animal Mayhem / Little Wild World:** feeding, mud scrubbing, nest building, drumming, gardening, duck paddling, frog hopping, and pond cleanup.
- **Sproutville:** seeds, plant care, farming, and a growing garden.
- **Clock & Calendar Town:** picture sequences, clocks, weekdays, months, and train puzzles.
- **My Little World:** senses, handwashing, lunchbox puzzles, and healthy routines.

Open `index.html` through a web server. Pick a game to open its dedicated player page. All game source, art, audio, fonts, and the pinned Phaser engine are included. Players do not need Astrocade or an account. Progress is saved per game in the current browser; if storage is unavailable, games continue in memory.

## Local development

Requires Node 24 and Python 3. No npm installation is needed.

```sh
npm start
npm test
npm run check
```

Visit http://127.0.0.1:5173. Test changes on a touch device as well as desktop.

## Hosting

The GitHub Actions workflow tests the game logic, checks local assets/imports, and deploys the static site. In the repository’s **Settings → Pages**, select **GitHub Actions** as the source. Pushes to `main` publish the latest version. All URLs are relative, including when served under a repository path.

## Child-facing flow

The dark website is a four-game launcher. Each game has its own illustrated activity menu, built from that game's background, props, colours, and typography. The player header's **Menu** button opens the current game's menu; **Games** returns to the website.

- **Animal Mayhem:** Animal Safari, Animal Care, and My Animal Park. The campaign has 72 missions using nine hands-on mechanics across three areas, with two to five waves per mission, snack requests, rhythm sequences, growing plants, scrubbing, and pond routes. Earn coins to place decorations, collect nine animal friends, and improve medals. Balloon Buddies provides a separate replayable popping loop.
- **Sproutville:** Catch seeds, grow and care for plants, harvest, fill orders, or play Harvest Sorter. The new sorter shuffles balanced boards, gradually adds more objects, saves level progress and medals, and lets earned coins buy scene colours. Farming's existing garden, coins, decorations, and seed unlocks remain available.
- **Clock & Calendar Town:** The menu opens story, clock, calendar, bakery, and illustrated train activities. Track Builders uses the existing train game's rotating rails, stations, delivery runs, saved boards, and replay seeds. The guided activity path remains available through Continue.
- **My Little World:** Memory, handwashing, packing, routines, and the new Picnic Kitchen. In the kitchen, assemble food, bake pizza, slice it, and serve a party; levels unlock ingredients and cycle pizza, sandwich, and fruit-bowl play. The original adventure's replay path rotates through the least-played activities after its first completion.

All saves are browser-local. Missed drops do not remove earned progress. New mini-games support dragging and selecting an object followed by its destination. They offer replay, level selection, sound controls, and a pause/menu screen. Animal Park resumes its current mission and completed wave goals. Its new sprite artwork was matched to the original Sproutville atlas. See [art provenance and prompts](docs/ART_DIRECTION.md) and [design research](docs/DESIGN_NOTES.md).

Original games and generated assets were retrieved from the owner’s Astrocade projects. `shared/boot.js` provides local asset and save services for standalone hosting. No Astrocade account or navigation is required.

## Credits

Phaser 3.80.1 is distributed under the MIT license. Fredoka is distributed under the SIL Open Font License. Their license files are included in `assets/vendor/`.


### Latest gameplay follow-up

Animal Safari adds sound/food/behaviour clues, direct animal discovery, habitat delivery, animated arrival, saved trip progression and gradually larger search groups. Completed trips earn usable park coins and help unlock resident animals. Clock now offers a connected Plan my day journey and three-job clock practice with deliveries. My Little World offers a connected healthy-day journey. Sproutville puts growing first and gives harvest sorting a visible market delivery. Picnic recipes show and validate the required ingredients, keep additions visible, provide a draggable illustrated knife and separate the food at each guided cut. Serving carries the meal to a picnic scene, where children share with both friends before the reward. Clock story replays rotate between days, increase time precision and wait for the child to continue. All four games share Sproutville's established device-speech voice profile while retaining independent saves and menus. See docs/REQUIREMENTS_AND_REFERENCE_REVIEW.md for the supplied learning specification and the actual reference-app inspection coverage.

## Sproutville living farm

Sproutville opens directly from its card as an independent upright-phone game. Its persistent loop is farming → driving through village hazards → selling → buying resources and expanding the farm. Seed stocks, water, feed, coins, two field expansions, a well, cow barn, tractor upgrade and duck pond persist locally. Cow/duck care produces milk/eggs for delivery. Crops unlock gradually and routes vary; sound and music are synthesized locally. Legacy activity selectors, conveyor, elevator and theme shop are excluded from the public entry.

Run `npm run package:sproutville` for `dist/sproutville/` and `dist/sproutville.zip`. See [standalone instructions](games/sproutville/STANDALONE.md). Pages also publishes the ZIP under `/downloads/sproutville.zip`. Other three games remain independent projects and have not been merged into this farm.

Sproutville now begins with pictured customer orders, including mixed harvests. Tomato supports, carrot raking/thinning and sunflower bee visits give crops distinct care. Village supply/workshop buildings, persistent field experience and delivery bridge/crossing/parking challenges connect the progression.
