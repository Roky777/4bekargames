> Current child flow: tap Play once; activities follow automatically. Pause holds the game. Normal play has no choosing menus or Next buttons. See [NAVIGATION_NOTES.md](NAVIGATION_NOTES.md).

# My Little World: Body & Healthy Habits

A portrait 720 x 1280 illustrated game for children aged 6-7 who are emerging readers. Four places, thirteen open challenges and one connected Healthy Day story. No grade picker, countdown, lost lives or reward-grind system. A gentle instrumental adventure theme accompanies play.

## Gameplay

| Place | Challenges | What the child does | Learning |
| --- | --- | --- | --- |
| Sense explorers | 3 | Remember and match related body-part/object cards, from 3 to 6 pairs | Eyes/seeing, ears/hearing, nose/smell, tongue/taste, hands/touch, feet/shoes |
| Soap splash | 3 | Wet, add soap, rub all eight hand areas for 20 seconds, rinse, dry | Washing sequence; palms, backs, fingers and nails; sustained coverage |
| Picnic packers | 3 | Fit five different food-group mats into a lunchbox, rotating and repositioning them; bring water | Food variety, group recognition, hydration and spatial planning |
| Ready, set, go! | 4 | Arrange and test an action plan for a picnic, bicycle trip, bedtime or a worried day | Hygiene before eating, helmet before riding, activity/rest, bedtime routine, calm breathing and trusted adult support |

Memory cards preview their faces before play. A mismatch turns back without advancing; a cue helps with a related pair. The first washing challenge turns the hands over automatically once one side is fully scrubbed; later challenges allow the child to switch sides. Every washing challenge includes both sides and the full scrub interval.

Lunchbox food mats have different shapes, with more blocked cells in later layouts. Foods can be dragged, or selected and placed with taps. The rotate control changes the selected mat. Drag an existing mat out to remove it. Packing hints show one possible placement, or demonstrate moving a blocking mat back. A food from each of five picture groups and water are needed before the picnic is ready. This is a variety/group-recognition puzzle, not a serving-size or nutrition prescription.

Routine plans are acted out. An incorrect preparation step pauses the plan, highlights a local correction, and preserves the child's work. Plans can be stopped and edited. Sensible alternative orders are accepted: water can come at different points in the picnic, rest and water can swap after riding, and the bedtime preparations can vary before sleep. A worried child can ask a trusted adult before or after calming down. Repeated plays shuffle card positions; all challenges remain open.

The large Play button starts or resumes the easiest unfinished game. Completion automatically leads across the four places before introducing harder variants. Pause holds the activity; normal play presents no game-selection or Next controls.

## Character and art

The geometric articulated placeholder has been replaced in every active scene by a consistent illustrated child. Four eight-frame sheets provide idle/blink, greeting wave, walking and a small celebration hop. These animations play within the activities; the old character-preview view is not shown in normal play. Whole frames share fixed cell framing; limbs are not assembled from rectangles. The previous avatar data is preserved in the platform save, while the active character uses the new consistent illustrated design.

New room, food, prop, action and character atlases share a warm mint/coral cartoon palette. Only the eight active WebP atlases load; their combined transfer size is about 2.74 MB. Original asset records remain in asset_map.json. Runtime sprite crops are cached once, and the phone canvas keeps its aspect ratio and safe-area margins.

Words are supplemental headings. Goals, body associations, food groups, tool steps and action plans use pictures. Optional spoken help respects mute; there is no microphone or generated dialogue. The instrumental music starts after the first tap, follows the sound button, lowers under spoken help and pauses when the page is hidden.

## Playful guidance and music

Idle moments show a short pictorial gesture for the first action: a related-card tap, the correct washing tool, a scrubbing stroke, a food drag or a routine-card placement. These demonstrations do not solve the task. Dragged food mats show green/red fit previews and stay within the playfield; the launch control highlights when the meal is ready.

Washing bubbles follow real pointer strokes, sense matches trigger a little object reaction, and the garden buddy and butterfly respond to taps. A completed lunchbox unfolds into an interactive garden picnic: tap the packed foods to see the child react.

The generated instrumental theme uses light marimba, plucked strings and flute. Its actual duration is 43.189 seconds and it loops at a default volume of 0.13. Playback requires a player gesture, respects the saved sound preference, lowers under spoken help, pauses on page hiding and releases its audio element on teardown. Music failure or a browser autoplay denial does not block gameplay. Music volume is adjustable in the creator settings. `src/gameMusic.js` owns playback; `src/playFeel.js` draws the lightweight gesture and bubble feedback. A source copy is saved under `assets/audio/healthy-world-theme-v3.mp3`.

## Runtime and persistence

- game.js defines window.run using src/playAdventure.js.
- src/playLogic.js contains deterministic game rules and solvable packing logic.
- src/playArt.js and src/heroAnimation.js load and render the illustrated art and animation frames.
- src/playStore.js persists through lib.getUserGameState / lib.saveUserGameState, handles the SDK state envelope, and serializes writes. No browser storage is required.
- src/canvasEngine.js handles fitted portrait drawing, pointer capture, cancellation and frame-delta clamping.
- Existing logic/view modules are retained as legacy source; the new entry does not execute their grade-based screens.

The platform save retains previous fields alongside adventureV2. One current challenge, its edits and partial washing/packing/matching progress can be resumed. Completion, mute and replay counts persist. In edit mode gameplay is disabled; dragging the cover character updates editorPipPosition and does not write player progress.

## Content references and validation

Handwashing uses the [CDC five steps and 20-second scrub guidance](https://www.cdc.gov/clean-hands/about/index.html). The food puzzle teaches variety across familiar groups, consistent with the [USDA children's food-group activity](https://aglab.ars.usda.gov/the-nutrition-corner/build-your-own-healthy-plate). Action previews illustrate sequence and are sped up; they are not duration training for brushing or exercise.

See POLISH_NOTES.md for the actual validation scope. This is an unpublished owner draft. Local hidden-browser and touch-emulation checks do not establish enjoyment or learning effectiveness with children, or verify the signed-in Astrocade host runtime.
