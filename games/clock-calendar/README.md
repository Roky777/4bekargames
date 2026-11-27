> Current child flow: tap Play once; activities follow automatically. Pause holds the game. Normal play has no choosing menus or Next buttons. See [NAVIGATION_NOTES.md](NAVIGATION_NOTES.md).

# Clock & Calendar Town - Day Train Adventure

Portrait 720 x 1280 learning game for emerging readers aged 6-7. The existing activities, six train missions and three story days are supplied automatically. Pause, Sound and Show Me stay at the top. Level postcards show the actual activity, rather than repeating the same building icon.

## What is in each level

| Place | Level 1 | Level 2 | Level 3 |
| --- | --- | --- | --- |
| Home | Day & night: picture-to-basket sorting | Little stories: order 2-3 pictures against a visual sequence | Before & after: fill a gap using the preceding/following picture |
| Clock Tower | Clock pairs: match 2-3 clocks | Move the hands: hours and half-hours with a model clock | Minute steps: five-minute clock positions |
| School | Day Train Adventure: six open route-planning missions | My calendar: month order, finding a date, next day | Picture timetable: match illustrated activities to their clocks |
| Bakery | Oven clock: match whole-hour baking times | Baking time: count 1-3 five-minute intervals | Ready, set, bake: advance the minute hand, including across an hour |

Correct bakery answers lead to optional cupcake decoration. The eleven picture activities have three short rounds. Day Train Adventure has six open missions. Neither mode has a time limit or lost lives. After two mistakes or a demonstration request, the game provides a cue; the child still completes the action rather than being automatically advanced.

School Day, Weekend Day and Birthday Day connect a picture routine, setting a clock and sorting the parts of the day, with map travel between places. Birthday pictures depict a party, not school. Routine tasks use explicit story references and avoid ambiguous day/night judgements.

## Day Train Adventure

The town's train button and School's first postcard open a playable railway puzzle. Children turn track pieces and junctions, choose the station for the next or previous weekday, then launch a train that follows the connected rails. A broken connection or wrong station returns the train for another attempt while preserving edits. The stop button also brings the train back. A one-piece ghost-track hint demonstrates a local correction without solving the route.

The first mission uses a short straight route; subsequent missions introduce bends, branches, previous-day reasoning and three deliveries. All six are immediately available through the grid beside the title. Higher missions retain the route between deliveries, so the child must change its junctions for the new destination. Completing a mission offers the next one; replaying changes the initial track rotations and weekday. There is no reward economy or streak requirement added to this update.

Rail edits, the active mission and completed deliveries are saved locally and synchronized through the existing game-state bridge. Leaving or reloading resumes an unfinished route. The train stops naturally after each mission. This creates a plan-test-adjust loop; actual enjoyment and age suitability still need observation with children.

`src/trainLogic.js` contains deterministic board generation and bounded route tracing; `src/trainArt.js` draws accurate curved rails; `src/TrainRouteScene.js` handles animated trains and interaction. New illustrated train, station and meadow assets are retained in `assets/train-adventure/` and served from Astrocade's CDN.

## Playing without reading

Words are supplemental captions. Main goals use pictures, matching clock hands, numbered/colored tokens, calendar numerals, arrows and demonstrated gestures. Optional short spoken help and day/month names use the browser's available English speech voice; the game remains operable with narration and captions off. The saved mute preference persists, muting cancels speech, and leaving the game stops narration. Spoken voice quality depends on the browser/platform; no microphone or AI service is required.

The calendar still teaches number recognition and next-day sequence. Number symbols are part of the learning content, rather than sentence-reading instructions. Automated checks of operability do not establish learning effectiveness with children.

## Implementation and artwork

`src/PicturePlayScene.js` provides a consistent play area. `src/pictureLogic.js` defines explicit age-appropriate tasks, `src/pictureArt.js` draws accurate functional diagrams using matching illustrated assets, and `src/levelCatalog.js` exposes the open activity library. Legacy source files and saved reward data are preserved, but reading-heavy legacy scenes are no longer loaded into the active game.

The room atlas is cleared of windows and shelves that could overlap game pieces. Illustrated postcards, learning symbols, clocks, props and frames share the existing cartoon palette. Source PNG and optimized WebP files are retained under `assets/illustrated-v2/`, `assets/illustrated-v3/` and `assets/illustrated-v4/`. Asset URLs in `asset_map.json` point to Astrocade's CDN. Duplicate map textures, unused legacy image requests and unnecessary fallback allocations were removed. Original atlas textures are released after independent game sprites are cached, reducing retained texture storage. Phone safe-area insets are respected.

## Validation and release status

See `POLISH_NOTES.md` for the validation scope. The update is saved as an unpublished owner draft for review. These local browser checks do not verify the signed-in Astrocade host runtime or constitute a physical-device or child usability study. Public publishing is a separate release action.
