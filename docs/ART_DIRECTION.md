# Art direction and asset provenance

The existing Clock & Calendar Town and Sproutville artwork is the visual quality benchmark. The website launcher has four cards. Each in-game menu uses that game's own backgrounds and objects. The original garden background and Sproutville item/UI atlases are reused in Animal Park and Harvest Sorter so scene and object styles remain consistent.

New bitmap assets were generated using the built-in `image_gen` tool and copied into `assets/animal-park/`. The selected assets are:

| File | Use |
| --- | --- |
| `animals.png` | Nine animal sprites matching the original Sproutville atlas |
| `happy.png` | Alternate happy reaction frames for the same nine sprites |
| `jungle.png` | Jungle background matched to the original garden |
| `pond.png` | Pond background matched to the original garden |
| `props.png` | Additional transparent animal-play props |
| `decorations.png` | Six park decorations |
| `food.png` | Nine cooking ingredients matching the original atlas |
| `kitchen.png` | Pizza board, sandwich plate, bowl, ovens and picnic scene cutouts |

The farm background comes directly from the existing local asset `assets/generated/bb9a8e92c2c18d081d0c.webp`. Harvest Sorter and Animal Park reuse illustrated items from `assets/generated/75c097c8486dd4885535.webp`. The menus retain their original per-game assets. Unselected background/style experiments are not deployed.

## Selected prompt set

The animal, jungle, pond, ingredient and kitchen generation calls used the existing Sproutville atlas or garden background as reference images. These are the final generation/edit prompts (formatting only normalized):

**animals.png**

The reference is the EXISTING GAME'S sprite atlas and is the strict visual style guide. Create nine animal sprites that belong in that exact game. Match its clean dark brown/navy cartoon outlines, rounded appealing forms, medium rich cel-shaded colours, small bright highlights and simple warm friendly eyes. Craft quality equal to the reference's tomato, carrot, seed bag and pig. NOT crude flat geometry, NOT realistic fur, NOT glossy 3D, NOT elaborate painted storybook. Production transparent PNG atlas, STRICT 3x3 equal square cells with generous transparent gutters and full body animals centered in each. Row1 cow, pig, duck. Row2 elephant, monkey, frog. Row3 rabbit, fox, panda. Actual transparent alpha, no background, no labels or grid lines. Consistent size, baseline and lighting. Make them all feel like a coherent extension of this existing sprite pack.

**happy.png**

Make one alternate happy reaction animation frame for this exact sprite atlas. Keep identical canvas dimensions, exact equal 3x3 grid cell positions, same animal scale, baseline, identities, silhouettes, colours and polished cartoon art style. Only change eyes to happily closed and lift a paw/wing very slightly. Do not change bodies or heads into other designs. Preserve genuine transparent alpha, no background, no grid lines or text. This must alternate with original frame smoothly without a position jump.

**jungle.png**

Reference is an EXISTING GAME background and is the strict quality/style benchmark. Generate its matching jungle clearing background, landscape 1536x1024. Same polished cartoon shapes, clean outlines, soft simple colour shading, friendly saturated palette, same amount of detail and broad open play area. Two banana trees and a few broad leaves at the outer edges instead of the garden fence and flower bushes. Blue sky, 2-3 soft cartoon clouds, fresh green open ground. Keep the centre and most foreground as clear open space for game sprites. No treehouses, no waterfalls, no scenic complexity or fine foliage, no textures beyond the subtle illustration finish of the reference. No animals, text, UI or watermark. Not crude flat shapes, not realistic, not glossy 3D. It must belong to the same game as the reference.

**pond.png**

Reference is an EXISTING GAME background, strict style and quality benchmark. Make its matching pond environment landscape1536x1024. Same clean outlined cartoon art, soft simple colour shading, welcoming saturated palette, carefully drawn but sparse shapes. Upper third blue sky with two soft clouds, curved grassy banks and small reeds at extreme sides, a broad turquoise pond across the centre and foreground. Few simple ripple marks only. Large uncluttered open water area for separately rendered frog/duck gameplay. No elaborate landscape, no bridges or waterfalls, no fine plant detail, no realism, no 3D, no crude flat geometric placeholders. Same illustrative craft as original garden. No animals, text, UI or watermark.

**food.png**

Strict style reference: existing polished cartoon game sprite atlas. Create a matching transparent cooking ingredient PNG atlas, 3x3 equal cells: row1 tomato slice, mushroom slice, cheese slice; row2 green pepper ring, three olive rings, strawberry; row3 bread slice, lettuce leaf, burger patty. Match the reference's rounded well-drawn silhouettes, clean dark outlines, rich simple cel shading and small bright highlights, cheerful professional cartoon game craft. Food has no faces. No crude flat geometric placeholders, no realistic textures, no 3D. Generous transparent padding around every individual object, equal cell sizes, no grid lines, no text, no background.

**kitchen.png — generation**

Use the existing polished cartoon game sprite atlas as strict style reference. Create a matching production transparent PNG atlas, exactly 3 columns by 2 rows equal cells, landscape canvas. Row1: top-down round untopped cheese-and-tomato pizza base on a wooden pizza paddle; top-down open empty sandwich bread slice on a cream plate; top-down empty sky-blue fruit bowl. Row2: small front view red toy-like kitchen oven with closed glass door; same oven with open door and warm glowing interior; a checkered picnic blanket with basket. Rounded professionally drawn shapes, clean dark outlines, soft rich cel shading and small highlights matching reference craft. Objects must be roomy for gameplay ingredients overlaid on top. Full objects separate with generous transparent padding. No text or UI, no background, no crude flat geometry, no realistic texture, no glossy 3D.

**kitchen.png — alpha cleanup**

Background extraction only. Remove ALL coloured background and glow from this 3x2 sprite atlas, making every area outside the six objects truly transparent alpha. Preserve exactly the six object designs, their colours, outlines, position, size and equal 3x2 grid. Keep the original canvas dimensions. No new background, no grid lines, no text. Individual game cutouts with clean transparent gutters.

**props.png**

Production 2D children's game props PNG atlas with a truly transparent background. Strict 3 by 3 equally sized grid, one complete centered object per cell, generous transparent padding, none touching. Row1 red apple with leaf, bunch of yellow bananas, orange carrot with green leaves. Row2 leafy green twig, turquoise watering can, yellow bubbly bath sponge. Row3 cozy woven bird nest with three pastel eggs, pink daisy flower with green stem and leaves, small bright green recycling bin with yellow rim and recycling symbol. Consistent polished children's mobile game cartoon art, clean thick dark navy outlines, rounded shapes, saturated joyful colors, subtle cel shading and bright highlights. Clearly readable silhouettes. No text, labels, cell borders, ground or background, no watermark.

**decorations.png**

Production 2D children's animal-park game decoration sprite atlas. Landscape canvas, strict 3 columns by 2 rows, six equally sized cells with generous transparent padding and each complete object centered separately. Actual transparent alpha. Row1: colourful flower garden bed in a wooden planter; round leafy apple tree with trunk and grass base; playful turquoise stone fountain with splashing water. Row2: lovely picnic blanket with wicker basket and fruit; magical pastel rainbow garden arch with fluffy clouds; cute colourful small wooden playground castle with slide. Polished children's cartoon mobile game art, clean bold dark navy outlines, rounded friendly shapes, saturated warm colours, cel shading and soft highlights. No characters, no background scene, no text or labels, no grid lines, no watermark. Each sprite is separate and does not overlap cell boundaries.


## Scene consistency follow-up

`assets/animal-park/garden-wide.png` adapts the established garden to a wide camera with open lawn, low fence and sparse edge foliage. `habitats.png` contains matching outlined farm/jungle/pond props on true alpha; these replace the realistic barn, log placeholder and primitive pond in the Safari scene. Generated through the built-in image tool using the garden as style reference; original outputs retained in the Codex generated-images directory. Assets are copied into this repository and loaded locally. No reference-app artwork is shipped.

The cooking follow-up adds a mint-handled transparent knife and a quieter mint-wall/honey-worktop kitchen. Full generation prompts and final file paths are recorded in [COOKING_ASSET_PROMPTS.md](COOKING_ASSET_PROMPTS.md). The food is clipped into moving pieces at runtime rather than replacing it with a flat success icon.

The user approved the mint-wall, honey-worktop picnic kitchen direction. Preserve that palette, outlined props and quiet wall area. Portrait cooking allocates separate vertical zones for the recipe, dish, ingredient tray and main action; the dish scales to available height instead of overlapping neighbouring objects.
