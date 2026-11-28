# Sproutville — your little homestead

Upload this folder to a static HTTP(S) host and open index.html. The game is independent of the four-card launcher, Astrocade, shared folders, CDNs and backends. Artwork, audio and the font are local.

## The farm connects everything

A picture-led playable introduction welcomes the child to their farm, raises its flag, accepts a customer’s pictured request, grows food, delivers it and buys the adjacent carrot meadow. Existing saved work is preserved. Farming stays portrait; only delivery and its reward use landscape, with rotation/fullscreen support where the browser permits it.

The starting farm includes a farmhouse, seed/tool shed, free water well, tomato field, cow barn, Daisy, feed and a delivery tractor. Tap the order post to read a customer letter over the farm, then tap the requested field. Tomato vines need supports, carrot rows need raking/thinning and roots pulled out, and sunflowers need sunshine and bee visits. A farmhouse button returns directly from a growing field to the farm. Packed harvests appear at the delivery tractor. Tap it once the order’s crops and requested milk/eggs are ready.

Purchases happen at the actual places: carrot meadow 40 coins, sunflower meadow 95, duck pond 85, first helper 55, second helper 95, tractor upgrade 75. A pictured packet at the seed shed reveals its four-coin price before spending; a required empty packet shows its price immediately. Feed refills at the barn cost three coins for three feeds; a neighbour helps if required feed is unaffordable. Initial seed packets and animal feed are supplied, and the well makes water free. No shop catalogue or upgrade menu is needed.

Care for a cow or duck by bringing grain and water, rubbing it clean and collecting milk/eggs. Real project animal sounds can be heard. Goods join the delivery and some customer requests explicitly require them. Care renews after each completed delivery.

## Helpers and progress

Tap a hired helper, then a requested crop field. One seed packet is used. A helper walks to the field, tends it and packs a crate while the child plays other parts of the farm. Tap a finished crate to collect it. Tap a working field to join in without paying for another packet, so waiting is optional. Two helpers can tend two different crops of one mixed order. Work advances during active play and pauses with the game; no offline decay occurs.

Purchased land stays owned, adds visible planting spaces and unlocks its crop. Fields gain saved experience from delivered orders and improve crop value through five levels. Customer orders can combine two crops; packed batches remain while the next grows. There are three crops, two animal types and a finite set of upgrades. Orders/routes remain repeatable after upgrades; child playtesting is needed to tune progression and difficulty.

## Driving

Hold GO to accelerate, BRAKE to slow down. On desktop Right arrow accelerates; Left arrow or Space brakes. Cross hills, rocks and mud, wait for ducks, brake carefully on the narrow bridge, collect coins and brake to park at the customer. Skill stars reward bridge care, safe crossing and parking. Rough driving reduces bonuses but does not destroy the harvest. Unloading and payment follow a completed stop.

Music and action/engine/reward sounds start after user input. The farm sound button mutes them. Narration is deferred. Progress saves in this browser; a road reload restarts the route with the packed harvest retained.

## Source and assets

The public controller is src/homestead-game.js, with farm state/ownership/helpers in homestead-state.js and its coherent scene in homestead-view.js. It reuses the crop, animal-care, order, economy and hill-driving modules. garden.js supplies the base renderer/input and boot. Older catalogue/activity code in the development source is not reachable from the public farm.

Original generated asset prompts are included in ASSET_PROMPTS.md. Font license: assets/FONT-LICENSE.txt. Phone-reference captures and third-party app art/code are not included.

## Play without reading

Orders display the actual requested items rather than relying on written quantities. Crop and animal care use illustrated object-to-target diagrams, visible tools, forgiving interactions and demonstrations. Driving cues picture the pedal needed for the current situation; rotation help animates a phone outline. Prices retain numbers, while an affordable purchase has a green check and changes the actual place. Text labels are secondary.

When cows or ducks make their recorded sounds, COW or DUCK appears with the animal, with a brief letter emphasis. Crop-care pictures expose words such as SEED, WATER, SUN, BEE, TOMATO and CARROT in context. This is incidental vocabulary exposure, not a reading test or a claim of proven learning outcomes. No answer, spelling entry or reading check is required to continue. Spoken narration and letter-name audio are deferred.

## Gradual introduction

The first three deliveries present one customer at a time and provide the needed seed packet. Only the current farm task is actionable; sound/help remain available. Future buildings and purchase signs appear gradually: animal requests after two deliveries, sunflower land after four, mixed crops after five, helpers after six, pond after eight, stronger tractor after ten and second helper after twelve. The next affordable improvement can be deferred for another order. Owned plots stay visible. Existing mixed orders keep their progress and show the next crop rather than their whole manifest. Unlock timing is provisional pending child playtests.
