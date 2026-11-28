# Sproutville — my living farm

Upload this folder's contents to a static HTTP(S) host and open `index.html`. It is a separate game: no four-card launcher, Astrocade, Phaser, shared repository folder, CDN, server account or backend is required. All artwork, audio and the Fredoka font are local. Designed for upright farming with landscape side-view delivery, as requested. Driving has a Start delivery button, a sideways reminder and fullscreen/orientation support where the browser permits it. Returning to the farm restores the upright playfield.

## The persistent game

Choose a pictured village customer order, then grow the requested crops and quantities. Later orders combine two crops: the first harvest stays packed while the second grows, and both travel in the same trailer. Customers include a café, school picnic and flower stall. Orders pay a customer bonus after every requested crop has been delivered.

Tomatoes need supports for their vines before sunshine and picking. Carrots need rows raked with a sideways gesture, watering, crowded seedlings thinned upward and roots pulled from the soil. Sunflowers need sunshine and a bee guided across all flower heads. Tools, local reactions and a demonstrating hand explain the current action.

Drive a side-view tractor and loaded trailer over rolling village roads. Hold GO to accelerate, brake across the narrow bridge, wait for crossing ducks, collect road coins and brake to park by the customer. Three skill stars reward bridge care, a safe crossing and accurate parking. Unloading follows the stop. Coins buy supplies and permanent improvements in two village shops: the seed/supply shop and farm workshop.
Carrots unlock after two deliveries and sunflowers after four. The building path is a water well (24), more land (40), a cow barn (65), a stronger tractor (75), a bigger field (95), and a duck pond (110). Land increases harvest capacity; the well supplies free water; tractor upgrades affect handling. Care for cows and ducks by feeding, watering and cleaning them, listen to their sounds, then collect milk or eggs for the next delivery. Animal care renews after a delivery.

Progress, stock, coins, buildings and active planting save in this browser. Driving restarts its route if the page reloads; it retains the harvest. No offline decay, real-money payments, external services or login. A neighbour supplies basic seeds and water if spending leaves the player unable to grow another crop. Rolling terrain and hazards vary between deliveries. Each crop field gains experience after delivery, reaching five field levels and increasing its crop value. Farm expansions visibly add planting spaces. The six-building path and field levels are finite; customer orders and routes remain repeatable afterward; child playtesting is still needed to tune enjoyment and difficulty.

## Controls

A hand demonstrates the current farming action; ? repeats it. Drag tools or select a tool and apply it. Pull carrots upward before packing them. Hold GO to accelerate; hold BRAKE to slow down. Right arrow accelerates; Left arrow or Space brakes on desktop. At the destination, hold BRAKE to park and deliver. The farm remains portrait; only delivery and its reward use landscape. Animal cleaning requires rubbing. Labelled controls support keyboard use. Pause offers Keep playing and My farm.

Original synthesized music, engine, action sounds and reward effects start after the first user input. The music button on the farm mutes sound. Narration remains deferred. Cow and duck sounds use original project audio assets.

## Source and assets

`garden.js` supplies the farming renderer and interactions. `src/farm-game.js` connects orders, fields, shops, animal care and driving. `farm-orders.js` holds customer contracts and field levels; `farm-scenes.js` draws the village and order screens; `crop-care.js` supplies distinct growing interactions. Pure rules live in `garden-state.js`, `farm-economy.js` and `hill-drive.js`; `hill-view.js` draws the delivery scene. `farm-audio.js` synthesizes the score and effects.

The old activity engine is retained only in the development repository. Its conveyor, elevator, grade selectors, unrelated sorting and theme shop are not included here. Font license: `assets/FONT-LICENSE.txt`. Artwork: original project atlases and original generated assets; reference-app art and code are not included.
