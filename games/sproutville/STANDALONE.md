# Sproutville — the first connected farm section

Upload this folder to a static HTTP(S) host and open index.html. It is independent of the four-card launcher, Astrocade, shared folders, CDNs and backends. All artwork, audio, font and sprite metadata are local. The current review build focuses on the first connected section agreed in the design plan: house, first field, one helper, cow, visiting neighbour, delivery, return and adjoining field construction.

## One playable place

The neighbour walks into the farm holding an empty basket and shows the food needed in a thought bubble. Tap the neighbour, then the requested field. The first row is planted and watered directly on the farm. The helper continues tending it while the child feeds the cow. Ripe produce goes into the neighbour’s basket; collected milk completes the same request. Load that basket onto the tractor, drive through the gate, deliver it and return automatically to the same farm. Payment makes the adjoining field affordable. A worker clears and builds that field in view.

There is no activity catalogue, separate planting/care page, permanent task strip, grade selector, inventory dashboard or end-of-delivery menu in this public section. Only driving changes to landscape, continuing the same loaded tractor’s journey. The four-game launcher remains separate from the game.

## Playing without reading

Drag the seed packet onto the three planting spots. Selecting the packet and tapping each spot is also supported. Drag/hold the watering can over the sprouts, or drop it onto each spot. Watered seeds visibly become shoots. Plants remain rooted in the field as they grow through seedling, young and mature stages; the former automatic root cutaway has been removed. Later plantings can be assigned to the helper without repeating the first lesson.

Tap or sweep across ripe produce to pick it into the request. Bring hay to the cow or select it and tap her trough. The cow approaches and feeds; milk becomes collectible after her short production cycle. Tap the milk to collect it, or drag it towards the basket. Select/drag the completed basket to the trailer; tapping the tractor after selecting the basket is a forgiving alternative. Tap the loaded tractor to leave.

Characters, physical tools, actual food and short idle demonstrations explain actions. The only permanent utility controls are the quiet coin counter and sound toggle. Written words are optional exposure, never an answer gate. COW appears with the animal’s recorded call. Spoken English name/letter narration remains deferred.

## Purpose and progress

The initial helper and cow are supplied. Crops consume seed and water; harvests return seed for replanting. Water is available from the well. An empty seed stock can be replenished at the shed. Hay represents cow feed; a basic recovery supply prevents a required animal request from stranding the child. The cow has a visible barn and trough.

The adjoining carrot field costs 38 coins and takes a short visible building sequence. A second helper can subsequently be hired at the house for 35 coins. New requests alternate the owned crops, sometimes need milk, and later combine small batches. Helpers can work in parallel. Work pauses with the game; no offline decay, paid currency or loss of the harvest’s base payment is introduced.

## Driving

Hold GO to accelerate and BRAKE to slow. On desktop, Right arrow accelerates; Left arrow or Space brakes. Hills, mud, rocks, a narrow bridge, crossing ducks, coins and parking provide the delivery challenge. Unloading is followed by an automatic return to the farm rather than a separate reward/activity menu. Payment is made once per delivery, including across reloads.

## Scope and saves

This is the first complete connected section for review, not the full proposed grade 1–3 farm/nature world. It covers early seeds, water, visible leaves/growth, crop-to-food purpose, cow sounds, hay, barn and milk. The planned wheat/bean learning, birds/insects, nests, woodland and pond habitats, and deeper production/exploration still require subsequent work and child playtesting. Existing larger-world source remains reusable but is not presented as separate activities here.

Existing coins, owned land, stocks and workers are retained. On entering the new onboarding once, an older active customer order and worker jobs are archived in world.story.previousOrder/previousJobs, preserving their packed crops and elapsed work while the new neighbour request begins. That archived work is not part of this first-section review loop. The new seed/water interactions, harvest picks, basket loading and construction progress survive reloads. A reload after payment returns to the farm with its expansion available.

## Source and artwork

The public controller is src/connected-farm-game.js; connected-farm-state.js holds interactions/progression and connected-farm-view.js draws the scene. It builds on the existing farm economy and hill-driving modules. PNG objects share the farm ground and lighting. Precomputed local sprite regions avoid flood-filling large atlases on the phone at startup. ASSET_PROMPTS.md records generated/edit prompts and saved asset paths; assets/FONT-LICENSE.txt records the font licence. Private reference captures and rejected art are not shipped.

## Motion and touch polish

The neighbour uses separate eight-pose front/back PNG walk cycles, fixed ground anchors and distance-based footsteps. Paths take time proportional to their length. The helper approaches with a walk cycle and uses four raking or pouring poses beside the soil; the taught first row is not raked again. Milk rests on a stool, seeds sit at the shed entrance, and the can rests beside the well clear of the walking path. Invalid drops return to their home fixture.

Only one pointer owns a gesture. Cancellation, lost capture and app hiding release held tools. Watering uses elapsed time rather than move-event count; dropping the can onto a sprout also completes that spot. Invisible hay supplies have no hit target, and tapping the hay supply cannot feed the cow. Basket loading keeps the basket on the trailer while the neighbour walks to the gate. The existing production, delivery and expansion loop remains intact.

## Recorded audio and learning cues

The public section uses one locally packaged recorded farm instrumental and a short, balanced foley palette. Soil, water, harvest, loading and payment have distinct feedback. The former oscillator melody, buzzy engine and extra legacy UI beep are removed. At most three effect voices play; repeated pouring cannot stack; steps give way to farm actions. Animal calls take priority and lower the music. Sound begins after a gesture, mute persists, and hidden tabs suspend playback. `assets/audio/CREDITS.md` records the original exported recordings, CC0 foley sources and processing.

Learning remains in the farm actions: seeds must be planted and watered before growth, crop requests use one-to-one quantities, cow care leads to milk, and the cow name accompanies its call. SEED, WATER and crop names are optional short visual exposure attached to their actions. At most one such label appears, with the animal word taking priority. Reading never gates play; spoken name/letter narration remains deferred. This preserves the first section's learning rather than claiming the entire W06/W08 curriculum is complete.

## Joining helpers in the expanded farm

Tomatoes and carrots now have different work within their existing fields. Drag a stake from the shed to support a tomato, or select the bundle and tap the plant. Pull weeds upward beside carrot shoots. Each action helps that plant once and slightly advances its helper's work; helpers finish this care even if the child is busy elsewhere. Nothing expires or dies for a missed prompt.

Ripe tomatoes are tapped or swept to pick. Carrots stay rooted: pull their leaves upward to reveal the orange root and send it into the same order basket. The idle hand demonstrates this action. Keyboard/screen-reader activation has an equivalent direct harvest. Progress and completed assistance survive reloads. After expansion and three deliveries, a second helper can be hired at the farmhouse for parallel work. Requests picture the current crop batch and needed milk, showing the next crop when the previous batch is filled. No separate activity screen is introduced.
