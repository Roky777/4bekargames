# Sproutville — my living farm

Upload this folder's contents to a static HTTP(S) host and open `index.html`. It is a separate game: no four-card launcher, Astrocade, Phaser, shared repository folder, CDN, server account or backend is required. All artwork, audio and the Fredoka font are local. Designed for upright farming with landscape side-view delivery, as requested. Driving has a Start delivery button, a sideways reminder and fullscreen/orientation support where the browser permits it. Returning to the farm restores the upright playfield.

## The persistent game

Plant seeds, water sprouts, pull weeds, uncover sunshine and harvest. Drive a side-view tractor and trailer across rolling village roads. Hold GO to accelerate, brake for bumps, spin working wheels, cross a bridge, collect road coins and unload at the destination. Delivery pays virtual farm coins; clean driving earns a bonus. Coins buy seed packets, water, animal feed and permanent improvements. A single next building is shown on the farm.

Carrots unlock after two deliveries and sunflowers after four. The building path is a water well (24), more land (40), a cow barn (65), a stronger tractor (75), a bigger field (95), and a duck pond (110). Land increases harvest capacity; the well supplies free water; tractor upgrades affect handling. Care for cows and ducks by feeding, watering and cleaning them, listen to their sounds, then collect milk or eggs for the next delivery. Animal care renews after a delivery.

Progress, stock, coins, buildings and active planting save in this browser. Driving restarts its route if the page reloads; it retains the harvest. No offline decay, real-money payments, external services or login. A neighbour supplies basic seeds and water if spending leaves the player unable to grow another crop. Rolling terrain and hazards vary between deliveries. This is a finite six-building progression with repeatable farm and driving play afterward; child playtesting is still needed to tune enjoyment and difficulty.

## Controls

A hand demonstrates the current farming action; ? repeats it. Drag tools or select a tool and apply it. Pull carrots upward before packing them. Hold GO to accelerate; hold BRAKE to slow down. Right arrow accelerates; Left arrow or Space brakes on desktop. The farm remains portrait; only delivery and its reward use landscape. Animal cleaning requires rubbing. Labelled controls support keyboard use. Pause offers Keep playing and My farm.

Original synthesized music, engine, action sounds and reward effects start after the first user input. The music button on the farm mutes sound. Narration remains deferred. Cow and duck sounds use original project audio assets.

## Source and assets

`garden.js` supplies the farming renderer and interactions. `src/farm-game.js` connects the farm, shop, animal care and driving. Pure rules live in `garden-state.js`, `farm-economy.js` and `hill-drive.js`; `hill-view.js` draws the delivery scene. `farm-audio.js` synthesizes the score and effects.

The old activity engine is retained only in the development repository. Its conveyor, elevator, grade selectors, unrelated sorting and theme shop are not included here. Font license: `assets/FONT-LICENSE.txt`. Artwork: original project atlases and original generated assets; reference-app art and code are not included.
