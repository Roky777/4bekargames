# Full connected farm PNG assets — 29 November 2026

Original generated artwork for Sproutville; existing project sprites were style references. No reference-app artwork was extracted or shipped. Generated with the imagegen skill and built-in image generation. All selected images are copied into `games/sproutville/assets/`.

## farm-meadow-ground.png

Reference: `connected-farm-ground.png`. Transparency: false.

Create a matching original extension tile to this farm background. PORTRAIT 1:2 game background, same bold brown outlines, simple cartoon cyan sky top 18%, distant green hills and cream fence only at far top horizon. Broad EMPTY sunny green meadow below. A winding honey-yellow footpath runs vertically near 62% width, branches gently to empty grassy clearings at left and right. At bottom 88% height the path joins a broad horizontal yellow village lane which exits both left and right edges. NO side fences at left or right, so the meadow continues seamlessly to neighboring farm land. No bottom fence across the lane. NO houses, soil plots, people, crops, animals, tools, interface, signs or text. Clean spacious map ground, simple grass tufts and a few border flowers only. Same viewing angle and scale as supplied farm, warm simple polished cartoon; this tile will sit directly to its right. Keep the central meadow empty for buildings and plant interactions.

## connected-farm-open-right.png

Reference: `connected-farm-ground.png`. Transparency: false.

Edit this exact portrait farm ground. Preserve every existing path, sky, soil bed, horizon, grass, colours and viewing perspective in its exact position. ONLY remove the vertical wooden fence along the RIGHT edge below the distant horizon fence, filling its former pixels with matching green grass. Keep the top horizon fence and left boundary fence and lower front fence intact. The existing village road at bottom right should flow out through the right edge. This is the same starter farm after buying land on its right, not a new scene. No buildings, characters, UI, text or new objects.

## life-crop-growth.png

Reference: `plant-growth.png`. Transparency: true.

Transparent PNG 3 columns by 3 rows game sprite atlas, NINE isolated plants. Match this farm reference: thick dark warm brown outlines, bright green clean rounded cartoon leaves, simple cel shading. Top row WHEAT: two slim fresh grass-like shoots; a clump of young green wheat stems; mature golden wheat with three plump grain heads. Middle row BEAN: two round cotyledon leaves on a tiny green shoot; a climbing green bean vine on one thin brown pole; mature same vine on pole with three large hanging GREEN BEAN PODS, no loose beans or mixed bean piles. Bottom row GRASS/HAY: short clump of green pasture grass; taller leafy grass tuft; neat dry golden hay bundle. Every plant bottom centre sits at same cell baseline. Large transparent gutters, no ground, roots, pots, glow, text or scenery. Exactly nine subjects, equal cells.

## life-props.png

Reference: `world-resources.png`. Transparency: true.

Transparent PNG sprite atlas exactly FOUR columns THREE rows, TWELVE isolated large game props, generous transparent gutters in equal cells. Cohesive 2D children's cartoon farm art like supplied reference, thick warm dark brown outlines, bright simple cel shading. Row1: bundle of harvested golden wheat; cream paper sack of white FLOUR with a small wheat picture on it and white powder at its open mouth; three green bean pods with pale beans inside one opened pod; small bowl of vegetable bean stew. Row2: friendly white chicken with red comb and orange feet; small bright blue garden songbird in side view with folded wings; gentle brown woodland deer in side view; honey bee in side view with two clear wings. Row3: green outdoor litter bin with open top, no text; small bundle of thin brown nesting twigs; a leafy young tree sapling with small moist soil rootball; a small round woven brown birds nest with three little cream eggs. NO faces on food or tools, animal faces friendly but natural. No background, ground shadows, glow, grid, writing or logos.

## life-roots.png

Reference: `crop-care.png`. Transparency: true.

Transparent PNG three equal columns in ONE row, THREE simple isolated cartoon underground plant-root cutaways, matching supplied farm art with warm brown outlines. Each sprite is a small low cross-section of rich brown soil, irregular natural edges, viewed straight on: surface line at its TOP, white branching roots grow DOWN inside soil. Left WHEAT: one germinating golden wheat seed at soil surface with fine pale roots downwards and TWO tiny green blades immediately above the surface. Middle BEAN: one pale bean seed just under surface, thicker branching pale root downward and two small round green seed leaves immediately above soil. Right VEGETABLE: thin green stem at soil surface with pale branching roots below and two tiny green leaves above. Compact, physically plausible, no tree, no giant roots, no diagram labels, no pots, no UI. Equal cells, large transparent padding around natural soil sections, no glow, no text.

## life-building.png

Reference: `world-places.png`. Transparency: true.

Transparent PNG sprite atlas 3 columns by 2 rows, SIX original farm construction/land props in the same thick warm brown outlined bright cartoon style. Top left: a natural untended grassy plot with two small shrubs and two modest grey rocks, viewed slightly from above. Top middle: same-sized plot cleared, moist bare soil with a shovel resting at side, no people. Top right: a short newly-built golden wooden fence with an OPEN gateway, strong simple posts and three rails, no sign. Bottom left: a small rustic arched wooden footbridge in three-quarter view. Bottom middle: an empty round pond depression with dry brown soil bed and four smooth grey rim rocks, no water, no plants or fish. Bottom right: a modest leafy oak tree with a strong low horizontal branch and space for a birds nest, no nest, no fruit. Full objects isolated with ample transparent gutters, no text, UI, shadows or glow.

## Cleanup and boundary

`life-crop-growth.png` and `life-building.png` received a background-extraction edit preserving subjects, cells and dimensions, removing coloured halos and retaining PNG transparency. Final tree sprite bounds extend slightly beyond the equal grid to include its complete canopy.

`farm-meadow-closed.png` edits the meadow ground only, adding a small perspective wooden fence along its right side above the bottom lane, using the starter ground's side fence as a reference. The public renderer uses this on the current outer tile and the open meadow on interior tiles, so expansion moves the owned boundary outward.

Selected generated originals remain in `/Users/rax/.codex/generated_images/01a21c64-7345-7fc1-a083-66f4d5d992c7/`.

