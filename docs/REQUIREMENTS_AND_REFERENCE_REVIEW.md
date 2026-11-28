# Four independent games — implementation checklist

The supplied W05–W08 image is the product specification. The website is only a launcher; no shared currency, shared story, or cross-game unlocks.

| Game | Required play loop | Scene direction | Grade 1 | Grade 2 | Grade 3 |
| --- | --- | --- | --- | --- | --- |
| Clock & Calendar Town | Sequence routine → set clock → finish schedule | Homes, clock tower, school calendar | Morning/night, routine order, days | Days/months, hour/half-hour, dates | Five-minute times, duration, timetables |
| Animal Safari / Animal Mayhem | Hear clue → find animal → take it to its habitat | Farm, jungle, pond park | Farm/wild animals, sounds, homes, birds | Habitats, food, birds/insects | Behaviour, nests, simple food relationships |
| Body & Healthy Habits / My Little World | Identify body → choose healthy action → practise routine | Child, lunchbox, classroom/home | Body, senses, handwashing, safe choices | Food groups, hygiene, exercise, feelings, safety | Balanced meals, sleep/exercise, hygiene, personal safety |
| Plant & Farm Lab / Sproutville | Plant → nurture → observe → harvest | Seed tray, beds, crop field | Seeds, roots/leaves, water/light | Germination, grains/pulses, tools, crop sources | Growth, plant uses, farming/care |

## Acceptance conditions

- Child performs actions inside a scene. No question-and-answer screen as the main loop.
- One large immediate instruction, a picture/gesture demonstration, and replayable spoken help.
- Errors produce useful scene feedback and allow another attempt without losing earned progress.
- Every round has a visible purpose and outcome. Difficulty changes the action, rather than only increasing a counter.
- Menus use each game's own art; existing Clock and Sproutville drawing quality is the baseline.
- Objects share line weight, lighting, ground plane, scale, and colour treatment with their background.
- Portrait and landscape must be checked on actual devices. No stretched portrait background on a wide playfield.
- Clear completion and child-controlled continuation; saved progress and replay variation.
- Commercial reference-app quality is a comparison target, not a claim of parity before review and testing.

## Reference inspection status

REA 6.10.1 was installed under /private/tmp/rea-reference-tools using the official npm package, with a matching temporary Node runtime. No permanent Codex MCP configuration was changed.

REA's Android device guide requires a caller-supplied ADB connection. The phone was observed connected as a Vivo V2222. Package discovery found com.internetdesignzone.nurseryrhymes (KidloLand candidate) and com.uspdigital.applesbananas (Apples & Bananas). Package-name matching alone does not verify the displayed app identity.

The reconnected phone was used to inspect both installed apps. KidloLand's main cards and Animal Kingdom scene were observed: broad coloured areas, large outlined animal illustrations, illustrated scene choices, sparse labels and little background clutter. Its selected Animals content opened a subscription offer; deep gameplay in that branch remains unobserved.

Apples & Bananas was observed in its home library, Games library and Sorting filter. The featured Fruit Connect game was available and downloaded through its normal game launcher. Its first play screen showed an animated hand drawing a connection, a short instruction, a small fruit board and a pictured target. A direct swipe removed matching fruit; the move budget changed from 10 to 9. The next observed level used a larger five-by-five board with an additional food type and pictured collection targets. This establishes gesture demonstration, direct manipulation, board reaction and increasing search complexity. It does not establish its full progression, retention, child usability, audio timing or every locked activity's mechanics.

The installed reference APK sets were acquired into /private/tmp for private package inspection. No reference code or artwork is included in the repository or deployed site. The browser game changes use original/local assets. A temporary ADB reverse mapping for the local 5173 preview was created; it exposes only the development server to this USB-connected phone while active.

KidloLand’s available restaurant game was also played through pan preparation, cooking, collecting three vegetables into a basket, tool selection and the chopping-board scene. A wrong liquid choice returned to the same step; dragging the three ingredients filled visible stars and advanced to the next physical task. The pan showed changing food and a timer. The follow-up phone inspection confirmed the knife is a held draggable object: moving it onto a dotted guide and continuously down the guide separates a slice, exposes the ingredient interior and advances the guide. Four cuts completed the tomato, then the slices collected onto a plate. The same loop completed an onion with distinct ring illustrations. Merely tapping the guide or swiping without holding the knife did not complete these cuts. Cucumber preparation also completed. The next scene assembled those prepared ingredients into a layered burger: the next food had a white outline, incorrect-order drops left the stack unchanged, and valid drops emptied that source plate and visibly increased the stack. Sauce selection and closing the burger were observed next. Dragging the finished burger from the plate to an elephant customer's mouth produced an eating reaction and cleared the plate. The final replay screen remains unverified. These observations support contextual tool use, close-up work surfaces and visible state changes; they do not establish all of the reference’s mechanics.

Apples & Bananas’ later featured shelf offered Time of the Day. Its opening activity used four large illustrated day-part pictures and matching outlines on a fridge inside a kitchen scene. A subsequent connected session completed all four matches: a wrong morning-to-night drop returned to the source, matching cards snapped into the fridge outlines, and brief coloured stars marked successful placements. Completed cards stayed visible. The top-right arrow opened the next featured activity, Find It Fun, a shop scene with pictured objects to find. This does not establish a multi-stage routine campaign or replay variation within Time of the Day.

Package inspection is separate static evidence: KidloLand’s GeneralGamesData contains named clock, animal-food, animal-home and plant-growth entries, and its level XML contains multiple layout records. These are configuration observations, not proof that all entries are available or playable. The REA package inventory is retained locally under parent evidence ev_548fe9eee1a5c6b3eb1714b8438385c6760db1bb9095516f48d26cfd617b1865. No package assets were reused.

### Confirmed knife interaction evidence

- Held knife over the ingredient: `ev_ac9f0801781a7523016777a66af97069ed3c67bee26988c32fa0ee1c1da8b02a`.
- Completed first physical cut: `ev_d2bea595a12a492b5a44e0c05fe1a94fa123605368af6ee24863e85f8ad64016`.
- Tomato preparation collected onto a plate: `ev_bd3ff36cd2df69022a2a3c2711c5e8c506af479d4ce3bc9464479ccbec74acad`.
- Onion preparation collected onto a plate: `ev_a02780f6d47c1c7de2d3c0fc0f1335a22cc8b80caedcf05d2e8c994814b195fd`.

Applied design choices: show a physical knife on the counter, demonstrate pickup, retain the child's grip while dragging, show the food separating at each successful cut, and deliver the prepared meal into a coherent picnic scene. The new cooking wall/worktop and tool share the same outlined cartoon treatment. These are implementation choices informed by the observations, not copies of the reference code or art.

### Local evidence ledger

- rea-kidlo-restaurant-cut-input: `ev_a474a5c179d597fb8370ce596cb5405b4529f1ce195328a008f00cc48a742c0c` (local chopping-board capture).
- rea-kidlo-onion-cut: `ev_37f8bb019e599ef65b72a14485fcc20d3eb9727e43626ee5fc6b181f3549b605` (local follow-up; does not establish gesture acceptance).
- rea-apples-time-entry: `ev_949237477b563f69a717de401fa967ddc086cc278952a6ab31ab2b4abc7e7960` (local day-part scene).
- rea-kidloland-animals: `ev_dc4c3b9e954606a1a21a095239e13986a7ae83eeeb41806c2214303d8be88891` (local capture; not shipped with the games).
- rea-kidloland-sounds: `ev_d097c2a097711c5e28ed6600262c6081e2561ab4edfe56dd43704208adab25df` (local capture; not shipped with the games).
- rea-apples-games-loaded: `ev_d5555f05dcd5761d8be33b3be011ae6c4972a6d3049354fe47ea4eaede81c560` (local capture; not shipped with the games).
- rea-apples-sorting: `ev_0f2b7880078e6cd2c3b6f3745520e2564c8fd30e9b134f9e0aa4f5366d53e1f7` (local capture; not shipped with the games).
- rea-apples-fruit-ready: `ev_be2d98450fe75113107b42e5c6270b4d945972bfd308212360984cd5be69f924` (local capture; not shipped with the games).
- rea-apples-fruit-move: `ev_d9546512ae26a436eb83372f770b0cf6bef77292c96725b0d7b6a918afffe1e1` (local capture; not shipped with the games).
- rea-apples-fruit-chain: `ev_5162c8314e871016f8ded56b94eb561bb1bc32d51bd61f69f387d7d1281b02fd` (local capture; not shipped with the games).

Source: https://github.com/morluto/rea/blob/main/docs/guides/android/adb-device-analysis.md

## Remaining comparison coverage

For each app, confirm its displayed identity; inspect the first menu, an animal activity, a growing/sorting activity, and a routine/clock activity when available. Record entry steps, visible objectives, touch target scale, demonstration, wrong-action feedback, animation/reaction timing, round variation, completion, and replay. Separate observed facts from proposed design changes. Do not infer runtime behaviour from filenames or package inventory.

The picnic follow-up requires sharing with both guests before rewards. A portion follows the drag, each recipient reacts, and duplicate deliveries cannot finish the round. Portrait cooking reserves separate recipe, dish, tray and action zones.

### Follow-up day-part evidence

The matching board, wrong drop, accepted morning card, completed four-card board and next featured activity are retained privately as `rea-apples-day-first2`, `rea-apples-day-wrong`, `rea-apples-day-valid`, `rea-apples-day-board-done` and `rea-apples-day-stage2`. These support clear outlined targets, persistent completed work and brief local feedback. They are observations from the phone, separate from our original game art.

### Physical Android preview follow-up

The local portrait picnic was exercised on the connected Vivo phone through three ingredient drags, baking, knife pickup, all four cutting guides and the picnic transition (`rea-preview24-ready`, `rea-preview24-baking`, `rea-preview24-cut1`, `rea-preview24-cut-all`, `rea-preview24-picnic`). The phone exposed an oven overlapping the dish and handwashing progress icons crossing the instruction panel. The oven now uses the lower counter in portrait; the handwashing strip and turn-hand control have separate vertical space. The following captures showed the next recipe and earned coins, but did not isolate both sharing deliveries, so that gesture gate is covered by runtime tests rather than claimed as a fully captured phone sequence.

## Persistent Sproutville rebuild, replacing the short activity sequence

The user's playthrough feedback showed that the disconnected rounds and three-minute repetition did not meet the intended game. The current Sproutville entry now runs an independent persistent farm: crop stocks and care, village driving, resource purchases, land expansion, cow/duck care and goods delivery. This direction comes from the user's explicit farm-management request. It is not a claim that the reference apps contain the same farm economy.

The original project cartoon atlases are retained. New plant bases, natural soil/empty-crate props, a separate side-view tractor/trailer/wheel kit, well/barn and a village panorama were generated originally in the same visual family. Carrot roots stay hidden until lifted; produce is composited behind the crate rim. Driving uses side-view acceleration/braking, rolling terrain, separate spinning wheels, suspension, a loaded trailer, village hazards, a bridge, road coins and an unload/arrival sequence. Original Web Audio music and effects add action feedback; voice work remains deferred.

The exported folder has no dependency on the four-game page, the other games or shared boot code. The old conveyor/elevator and sorting activities are not reachable or exported. Pure and runtime tests cover complete crop loops, purchases, unlocks, payouts, animal-care gates, resource recovery and multiple driving routes. Production renderer snapshots cover the initial/expanded farm, shop, all harvest types, animal care, driving and rewards. Earlier phone checks exercised the farming interactions and portrait layout; the expanded sound/driving build still needs subjective review and child playtesting. No claim of perfection or measured retention is made.


## Customer orders and crop-specific progression follow-up

Following user feedback that choosing any crop felt repetitive, the public farm now starts from pictured customer orders. Requests vary with unlocked crops and can contain two crops. Packed batch progress is saved, premature payouts are rejected, and the final trailer carries the combined manifest. Distinct care stages add tomato supports, carrot row raking/thinning, and sunflower bee visits. Saved field experience increases crop value; the farm map shows crop fields, field levels and extra planting spaces after expansion. Supplies and upgrades have separate shop buildings and screens.

Delivery now includes a temporary duck crossing, a speed-sensitive bridge, three skill stars and an explicit braking/parking finish. Automated runtime checks cover mixed batches, reloads, gestures, payout gates, field value, crossing release, bridge care, parking and 20 complete driving routes. Production drawing snapshots inspect the customer board, crop care, shop, farm and delivery screens. The exported game booted and village-shop navigation was checked in native Chrome; the Android phone was disconnected during this revision, so its new interactions are not claimed as physically verified. Child playtesting remains necessary for difficulty and enjoyment.


## Owned, picture-led homestead

The latest Sproutville revision connects its activities through a fixed farm scene with a starter home, well, cow barn, supplies and tractor. A playable introduction leads to the first land purchase. Price signs replace catalogue navigation, bought fields unlock crops, and up to two helpers tend requested crops with optional child participation. The scene was recomposed after feedback about catalogue-like rows: it now uses a common yard, pasture, grouped garden, shed, pond and loading drive, without a page title or labels under possessions.

The user specified non-readers and incidental learning. Pictured quantities, action diagrams, demonstrations, pedal cues and an animated phone rotation hint carry navigation. Animal audio and large printed animal words appear together, without spelling questions or an answer gate. Full research rationale, exact verification coverage and limitations are in [SPROUTVILLE_HOMESTEAD_RESEARCH.md](SPROUTVILLE_HOMESTEAD_RESEARCH.md).
