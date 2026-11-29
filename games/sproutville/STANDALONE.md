# Sproutville — one growing farm

Upload this folder to a static HTTP(S) host and open index.html. This is an independent game: the launcher, Astrocade, shared folders, external CDNs and backends are not required. Artwork, audio, fonts and sprite metadata are packaged locally.

## Play

A neighbour arrives with a basket and pictures the needed food. Touch the person, then the requested field. The first planting shows how to drop seeds and water; a helper continues the growing work. Later plantings can be assigned directly to a helper. Tap ripe tomatoes, pull carrots upward, carry hay to Daisy's trough, and collect milk. Short idle demonstrations show the next useful gesture. Words provide optional exposure; reading is never an answer gate.

As crops and animal goods become ready they fill the same request. Carry the finished basket to the tractor, then touch the loaded tractor to leave. Delivery alone switches to landscape. Hold GO to accelerate and BRAKE to slow; desktop Right arrow accelerates and Left arrow or Space brakes. Hills, mud, rocks, a bridge, crossing ducks, coins and parking vary the route. The game returns automatically to the same farm and pays once.

## Grow the land

Deliveries fund a carrot field, another helper, a wheat/pasture meadow, mill, beans, chicken shelter, kitchen and nature meadow. The later pond, woodland and nesting branch must be restored through real actions before their animals settle in. Better tools and another helper improve the farm's capacity. Only the next site is offered, with its price on the land. Purchased areas share the same map and paths; follow an open path gate or drag empty ground to look around. The outer boundary moves outward when land is added.

Wheat is cut with the sickle and becomes flour and bran feed. Pasture provides hay for the cow. Grain feeds chickens and ducks. Beans need supports; flowering plants attract bees. Beans, flour and carrots make a meal. Requests use the unlocked resources, sometimes combining several ingredients. Missing ingredients lead back to their actual producer. The well refills water and the shed supplies the starter crop seeds. Harvests return planting seed. There is one currency and no paid items or offline decay.

A newly introduced field teaches seed placement once; helpers handle repeated care after that. Every growing, production, construction and carrying assignment uses the limited worker pool. Joining crop care gives a small bounded benefit rather than letting repeated taps instantly complete a crop. Ripe wheat uses a cutting sweep, carrots use a pull, and direct accessible activation provides equivalent actions. Helpers carry completed harvests home before the required goods can be loaded. In-progress work and carrying trips survive a reload.

## Learning through useful work

The cow's call, barn, hay and milk belong together. Chickens eat grain at their shelter. Ducks use a cleaned, filled pond. Trees need planting and water; deer return to the restored woodland. Nesting twigs become a nest on a real tree branch and a bird returns. Bees visit the flowers. Animal names appear with recorded calls.

The child sees seed, shoot, leaves and mature crop stages; brief root views remain beneath the actual growing plant. Water and light have visible effects, and helpers recover a passing cloud if the child is occupied. Short seed/water/root/stem/grain/bean words are exposure rather than tasks. Optional English name/letter narration remains deferred.

## Sound and touch

One local recorded instrumental bed accompanies restrained soil, water, harvest, loading, construction and payment effects. Animal calls take priority and lower the music. Sound starts after a gesture; mute persists and background tabs suspend playback. A single pointer owns each interaction. Cancelled or misplaced gestures cannot collect goods; tools have both drag and tap-to-place paths. Physical controls follow the panned camera while hit testing retains world coordinates.

## Saves and scope

Existing coins, land, stocks and workers are retained. Older pre-connected orders/jobs are archived in world.story.previousOrder/previousJobs when the connected introduction is first adopted. The expanded release persists its new jobs, learned actions, construction, habitat changes, supplies and helper carrying trips under world.life. Payment remains guarded against duplicate reload rewards.

The complete connected progression is implemented; hands-on child playtesting is still needed to validate comprehension and enjoyment. This is not a claim that the game is perfect or that educational outcomes have been measured. This release's automated simulation completes 32 deliveries and purchases all planned expansions using earned money without injected supplies.

The public controller is src/connected-farm-game.js. Connected-farm modules hold the starter loop; farm-life modules extend it with production, expansion, habitats and interactions. PNG art shares the same map. ASSET_PROMPTS.md records artwork provenance, assets/audio/CREDITS.md records music/effects sources, and assets/FONT-LICENSE.txt records the font licence.

## New restoration story opening

New farms begin with a neglected first plot, closed seed shop and damaged barn. Drag branches, stones and weeds into the wheelbarrow; the revealed coins fund rebuilding. Only the next useful action is active. Repair the seed shop (6 coins), then the barn (6 coins), then buy Daisy (8 coins). A real four-pose repair animation works at the building while it changes from damaged to scaffolding to complete. Put hay in the trough and Daisy walks through the gate to her new barn using a four-pose cow walk. That feeding starts her first milk cycle. The visiting neighbour then begins the existing grow–prepare–deliver–expand loop on the same land.

The three clearings reveal 4 coins each. With the initial 10 coins this pays for all opening purchases; the first delivery still funds the adjoining field. Each cleared object, paid repair and cow arrival survives reloading. Previously saved connected farms retain their progress and do not replay the opening.

Open `index.html?story=restore` to play a separate persistent new-story save while keeping the earlier default farm intact. Reloading this link continues that story, rather than restarting it each time. Farming stays portrait; only delivery uses landscape.
