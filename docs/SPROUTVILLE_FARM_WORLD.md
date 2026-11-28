# Sproutville: connected farm work with a simpler owned-land view

## User correction and final direction

The user requested a farm that expands and gives purpose to workers, supplies, orders and deliveries, with incidental learning rather than a sequence of short educational activities. The first attempt at a wide corridor of isolated locations was rejected as complex and lacking a sense of farm ownership. That version is not the selected public scene.

The selected presentation is one fenced, illustrated plot with planted rows and paths connecting house, seed shed, well and delivery gate. Future land has a physical PNG price sign. The main view shows one next task, rather than a permanent navigation/resource dashboard. Workers grow and harvest in this view; entering a manual gardening activity is no longer necessary. Additional neighbouring farm areas become navigable only after the starter area has grown.

## Research applied, without copying

- [Supercell’s expansion guide](https://support.supercell.com/hay-day/en/articles/expanding-your-farm.html) describes purchasing/unlocking additional farm areas using expansion materials. We use the structural connection between deliveries and meaningful new land. The selected child-facing purchase has one coin price; construction materials are applied automatically.
- [Supercell’s farm helper guide](https://support.supercell.com/hay-day/en/articles/farm-helpers.html) describes assigning work to helpers. Our first helper is available at the start rather than requiring a long unlock, and up to four permanent workers support parallel jobs.
- [Supercell’s production guide](https://support.supercell.com/hay-day/en/articles/products.html) describes production buildings unlocked through progression. Our small dependency chains connect field crops to feed and soup, then to animal goods and customer orders.
- [Sago Mini’s designer letter](https://sagomini.com/article/farm-letter-to-parents/) describes tactile, physical-playset-inspired farm interactions. That supports keeping actions at recognisable places. This is a practitioner reference, not experimental evidence of our game’s usability.
- [NN/g’s child cognition research](https://www.nngroup.com/articles/kids-cognition/) reports children performing actions without understanding how those actions connect to the goal. Our order → worker → harvest → tractor → payment → adjoining land loop keeps those consequences visible.

These references support design choices; they do not prove this build is understood or enjoyed by children. Exact job durations, rewards and purchase pacing are provisional. No reference-app assets or implementation were copied.

## Implemented systems and practical limits

The first helper can grow warehouse stock before or during an order. Crops consume water and seed; a harvest returns a seed packet. The well, shed and feed supply are physical destinations. Food allocated to an order is removed from free stock exactly once. Additional workers enable concurrent jobs. Later land introduces animal production, sunflower-to-feed processing, vegetable soup and an orchard. Customer requests only include products from owned facilities. Extra products are reserved across driving reloads and paid/consumed after a completed delivery.

Eleven land/production parcels, four workers, three crop species, two animal species and two additional products are implemented. This is finite progression with repeatable orders/routes, not a claim of unlimited content. Learning is incidental: animal sound-to-word pairing and plant/resource pictures; no answer gate is added. Narration remains deferred.

## Verification

Automated tests cover stock-based orders, resource use, repeat-safe collection/payment, neighbour purchases, parallel worker assignment, feed/animal/soup production, extra-product delivery requirements, recoverable shortages, old-save migration and the full real-controller first helper → harvest → hill-drive completion → land purchase path. Native Chrome verified the selected composition, pictured request acceptance and direct helper dispatch. Renderer snapshots inspect starter, growing, adjoining land, animal area and production areas. These checks do not substitute for child playtesting or the final physical Android check; the phone was disconnected during this revision.
