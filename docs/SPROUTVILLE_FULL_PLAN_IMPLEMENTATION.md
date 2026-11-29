# Connected farm — implementation and acceptance

This release extends the agreed first section into the full connected progression in the supplied plan. It does not route the child through separate farming or animal activities. The four-game launcher is still just a separate access page; Sproutville exports as its own static game.

| Plan requirement | Implemented behaviour | Verification |
| --- | --- | --- |
| Owned, persistent land | House, first field, well, barn and delivery gate retain fixed coordinates. Meadow and nature land extend the map to the right. The outer PNG fence moves outward; existing work stays in place. | Farm width, one-at-a-time construction, camera and save tests; rendered starter, meadow and reserve scenes. |
| One useful loop | A pictured neighbour request consumes crops, animal goods and later prepared food. Picked goods enter the same basket. Helpers carry new harvests home before loading is allowed. The same tractor drives out and returns to the farm for payment and improvements. | Actual controller test completes 32 deliveries, funds all expansions from earnings and completes every product request. Payment and migration regressions remain in the suite. |
| Child and helpers cooperate | First seed/water actions are taught in the scene. New grain/bean/flower planting is tried once. Helpers handle later sowing/care. All field, production, construction and carrying assignments share the limited worker pool. New tools shorten production; helpers visibly work and carry crates. | Worker reservation, first-versus-repeat planting, bounded assistance, carrying/reload and busy-worker recovery tests. |
| Navigation through the scene | Actual fields, animals, seed packets, can, well, sickle, support poles, food and buildings are touch targets. A short hand demonstration appears after inactivity. Missing ingredients lead to their producer. Physical path gates and ground dragging move through the same farm. Only the next purchase appears at its site. | World-to-screen input projection and real screen-coordinate drags; production renderer; Chrome boot and controls observed. |
| Animal learning | Cow + hay + trough + barn + milk; chicken + grain + coop + eggs; duck + cleaned water habitat + grain; deer return to restored woodland. Animal names accompany recorded calls. Bees visit flowering plants; twigs become a nest on an actual branch and birds return. | Food-specific recipes, habitat ordering and nesting tests; local animal recordings and foreground audio mixer tests. |
| Plant learning | Seeds become shoots and mature crops; brief underground views appear beneath the actual plant. Seed, water, root, stem, grain and bean words are optional exposure. Water is consumed and refilled at the well. Clouds interrupt light, with child or helper recovery. | Manual planting, correct-tool assistance, roots, weather and save tests. |
| Useful production | Pasture provides hay. Wheat becomes flour and bran feed. Beans, flour and carrots become a vegetable meal. Different crop actions include carrot pulling, tomato supports, wheat cutting, bean supports and flower pollination. | Ingredient consumption, bounded crop care, one-time collection and complete request-chain tests. |
| Meaningful expansion | Adjoining carrot field → another helper → wheat/pasture meadow → mill → beans → coop → kitchen → flower/nature land → pond → woodland → nest → tool station → another helper. No grade selection or question/answer gate. | Every expansion reached with earned money during the end-to-end simulation. |
| Independent mobile game | Farming stays portrait. Delivery stays landscape with hills, mud, rocks, bridge, crossing ducks and parking. All art, music, effects and modules are local to the standalone export. | Site/module checks, standalone package validation and existing drive tests. |

## What the child sees as the farm grows

The starting farm remains the familiar home. After early deliveries the adjoining carrot field and a second helper become available. The meadow path then opens into grain and hay growing. Only after that does the mill site appear. Later beans, a chicken shelter and a kitchen add ingredient decisions. The far meadow introduces flowering plants and bees, then pond cleanup and water, woodland planting/watering, and nest building. Finished habitats remain restored. No crops or animals die because a child misses a prompt.

The game never presents all future buildings as a purchase catalogue. Recipes are pictured only beside the selected building. The next missing item and the current useful action are demonstrated; already learned planting is delegated. Workers must finish or bring their crate home before being available for another job. Save/reload retains buildings, stocks, assignments, harvest picks, restoration and transport progress.

## Research applied

The production structure follows the plan's [Hay Day production reference](https://support.supercell.com/hay-day/en/articles/products.html). The specific child-facing approach—show the goal and the action, use familiar physical objects, prevent errors and reduce competing information—follows [NN/g's child cognition usability findings](https://www.nngroup.com/articles/kids-cognition/), rechecked on 29 November 2026. These informed the design; they do not establish that this implementation is understood by every six-year-old.

## Acceptance and remaining empirical validation

Automated coverage checks mechanics and reachability, not enjoyment or reading independence. The expanded map was rendered with the production renderer and inspected; the browser successfully booted the review scene and exposed its farm controls. Further browser interaction was interrupted by the computer-use service losing its window connection. The Android test phone was disconnected during this release's final check, so a complete hands-on phone playtest of this expanded build is still needed.

During the child playtest, observe whether the child recognises the request, follows the planting demonstration, understands a worker carrying a crate, follows the path into purchased land, supplies a recipe, and notices the lasting habitat reward. Record hesitation and simplify that exact step. Do not describe replay motivation, child comprehension or educational effectiveness as proven by unit tests. Spoken name/letter narration remains deferred as requested; recorded animal sounds and word cues are included.

New PNG provenance and prompts: [FULL_FARM_ASSET_PROMPTS.md](FULL_FARM_ASSET_PROMPTS.md). The existing first-section document remains a historical scope record; this document describes the expanded release.

## Restoration story extension

The requested earlier beginning is now playable: clear the first plot, rebuild the seed shop and barn, purchase Daisy, and lead her home with hay. The neighbour's first crop/milk request follows that restoration, rather than arriving to an already finished farm. Each step is shown by the actual object and a short drag/tap demonstration. Only one purchase is available at a time. A four-pose builder repairs the building; a four-pose cow walk follows the real gate path. Neither a pre-owned cow nor its care targets appear before the purchase and arrival.

The opening budget is explicit: 10 initial coins + three 4-coin discoveries − 6 shop − 6 barn − 8 cow = 2 coins remaining. The first real delivery still pays for the adjoining field. Automated tests exercise the complete restoration through planting, milk, loading, driving, payment and that expansion; also cancellation, misplaced drops, reloading during construction, one-time charges, and legacy-farm preservation.

Existing farms do not lose progress. The `?story=restore` entry uses a separate stable save namespace for reviewing the new beginning; it resumes on reload. The normal entry still starts restoration for genuinely new players. Existing crop-care and later-world fixtures explicitly begin after restoration so their test scope remains unchanged.

Restoration browser review: the actual Chrome game booted with only the sound, three clearing targets and wheelbarrow exposed. All three native drag gestures cleared the field and brought the coin balance to 22. Repairing the seed shop charged 6, displayed its animated worker/scaffold and then exposed only the barn repair. This supplements the automated state and touch tests; it is not a child-comprehension study.

The browser review then completed the barn repair and cow purchase, reloaded at the hay-leading step with the balance still at 2, and successfully dragged hay into the trough. The recorded cow call and walking sequence started in the actual game. Animal word placement follows the moving cow during arrival, clear of the well.
