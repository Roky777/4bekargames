# Sproutville — a growing little farm

Upload this folder to a static HTTP(S) host and open index.html. The game is independent of the four-card launcher, Astrocade, shared folders, CDNs and backends. Artwork, audio and the font are local. Farming stays portrait; only driving and its reward use landscape.

## The playable loop

A short pictured introduction leads to a customer request. One helper is available immediately. Tap the tomato field to send the helper to work; crops grow visibly in the same farm. Tap again to lend a little help, or let the worker finish. Tap the finished harvest to collect it. Requested crops load the order automatically; spare produce remains stored in a crate beside the shed. Tap that crate to inspect stock. Tap the packed tractor to drive to the customer, park and receive payment. Tap the next adjoining land's physical price sign to buy it when affordable.

The starting view is one fenced piece of land: house, shed, growing rows, helper, well and delivery gate. There is no always-visible inventory dashboard, currency table or activity catalogue. Only the current task has a pictured guide. Additional camera navigation appears once the farm reaches adjoining areas. Owned land and jobs persist.

## Growing, resources and workers

The first helper grows tomatoes without repeated manual activity screens. Crops use one seed packet and one water; harvesting returns a packet for replanting. Water refills freely at the well. The shed sells three seed packets for four coins. A neighbour supplies a recovery packet if an empty seed stock and insufficient coins would block progress. Feed refills cost three coins; a basic recovery portion prevents a dead end.

The farmhouse offers additional permanent workers for 35, 80 and 125 coins, up to four total. Each job reserves one free worker until its harvest is collected. Multiple fields and production buildings can work together. Jobs progress during active play, including deliveries, and pause when the game is paused. There is no offline decay or real-money spending.

## Land and production

The first tomato garden is free. Further land adds, in sequence: carrot meadow (38), cow pasture (55), feed mill (65), sunflower hill (80), duck pond (90), kitchen (110), orchard (130), larger tomato garden (145), larger carrot meadow (160), larger sunflower garden (180). The single displayed purchase currency is coins; earned timber is applied automatically rather than adding another purchase decision.

Tomatoes, carrots and sunflowers have different growth durations and worker poses; sunflowers receive bee visits. Harvest sizes increase on larger fields. Feed production consumes two sunflowers and supplies four feeds. Feed animals to start their short production cycle, then collect milk or eggs. A real animal call is paired with its printed name without requiring an answer. The kitchen uses two tomatoes and one carrot to make two soups. The orchard uses water to grow four apples. Later customer orders can require those products as well as crops and animal goods. Stored food therefore has a purpose beyond a single request.

This is a finite progression build: eleven growing/production parcels including the starter field, three field crops, two animal types, soup, apples and four workers. Orders and routes remain repeatable after all land is owned. It is not an unlimited sandbox. Pacing and non-reader comprehension still require child playtesting.

## Driving and learning

Hold GO to accelerate and BRAKE to slow. Desktop Right arrow accelerates; Left arrow or Space brakes. Hills, mud, rocks, a narrow bridge, crossing ducks, coins and parking provide the delivery challenge. Rough driving reduces bonuses without destroying the crop payment. Music, engine, action, animal and reward audio start after user input. Narration remains deferred.

Pictures and physical consequences carry the flow. Cow/duck calls show COW/DUCK in context; no quiz, spelling-entry screen or reading check blocks progress. Printed words offer incidental exposure, not a claim of measured learning outcomes.

## Saves, source and artwork

Progress saves in this browser under the existing living-farm v2 key. Existing owned crops and animal goods are retained. Partly completed older gardening sessions become visible worker progress; old helper work is carried forward. Reloading a delivery retains its packed order and product reservations.

The public controller is src/farm-world-game.js, with state/economy in farm-world-state.js and drawing in farm-world-view.js. The existing crop, animal, order and hill-driving modules remain reusable. The main farm uses local PNG scene/object art; canvas code positions and animates the raster artwork and draws interface controls. ASSET_PROMPTS.md records selected asset paths and generation/edit prompts. Font license: assets/FONT-LICENSE.txt. Private reference-app captures and rejected art are not included.
