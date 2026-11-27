# Design decisions and research

## Sources consulted

- [Sesame Workshop: Designing Touch Tablet Experiences for Preschoolers](https://joanganzcooneycenter.org/publication/best-practices-designing-touch-tablet-experiences-for-preschoolers/) summarizes findings from more than 50 studies. It recommends visual and spoken reinforcement, simple tapping, and care with controls along edges. It reports that preschoolers tend to hold tablets in landscape orientation.
- [Microsoft Xbox Accessibility Guideline 109: Objective clarity](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/109) recommends clear objectives and replayable demonstrations of mechanics.
- [UNICEF RITEC Design Toolbox](https://www.unicef.org/childrightsandbusiness/workstreams/responsible-technology/online-gaming/ritec-design-toolbox) addresses competence, autonomy, and other dimensions of children's well-being. Its underlying research primarily concerns ages 8–12; it informs the broad design principles here, rather than serving as evidence of preschool usability.

## Applied choices

Animal Mayhem is a responsive animal park with a 72-mission campaign, a replayable popping activity, and a saved park-building loop. Its art uses bold outlines and bright flat colors. Children act on animals and objects inside a continuous scene; there are no answer-card grids or question counters. The nine campaign mechanics cover feeding, washing, nest building, drumming, watering, paddling, hopping, and pond cleanup. Dragging has a tap-then-target alternative, and semantic buttons provide keyboard activation over the illustrated objects. An animated hand demonstrates the next useful action.

The loop is a physical action → an immediate reaction in the world → visible progress. Campaign missions contain two to five waves; finishing a mission earns coins and a medal, and unlocks the next mission. Coins buy park decorations that the child places, and completed missions unlock animal friends. The child can replay for a better medal or return to the park. Nothing is lost for a missed drop, and repeated actions remain playful without double counting progress. The playground works in landscape and portrait with repositioned scene objects.

Decorative guide mascots are removed from active play. Animals, plants, hands, clocks, and foods remain where they are the subject of an activity. The website is only four illustrated cards on a dark background. Inside each game, an activity menu uses that game's existing scene and artwork. The global launcher and the in-game menus serve separate purposes.

The other three games retain their established educational mechanics and illustrated assets. Their standalone entry skips title/menu screens, uses local browser saves, removes duplicate sound controls and decorative guides, and loads all dependencies from this repository. Clock sorting tiles use clean vector frames to avoid artifacts from stretched atlas borders. Missing routine pictures are placed into the story itself, and baking timers are operated by turning hands instead of choosing an answer card. Sproutville retains conveyors, seed catchers, growing plants, and harvest activities; the child chooses when to continue after a celebration. My Little World retains flip-and-match play, handwashing, packing, and routine simulations.

## Verification and limits

Automated checks cover question generation, progression, persistence logic, game imports, JavaScript syntax, and all local asset references. Regression tests cover the feeding crash, incorrect-answer rewards, replay progression, and music cleanup. Runtime regression tests exercise actual pointer feeding and missed drops, mud scrubbing, nest building, jungle interactions, pond movement completion, and cleanup rewards. Browser checks cover page loading, responsive layouts, and direct entry to activities. These checks do not substitute for supervised testing with children across target ages and physical touch devices, which remains the next step for validating enjoyment and comprehension.

## Additional play loops and art consistency

[KidloLand Baby World](https://www.kidloland.com/app/baby-world/) supplies a direct example of simple tap-and-pop interaction with animated characters. Its publisher's [app listing](https://apps.apple.com/us/app/kidloland-kids-toddler-games/id533412119) describes cooking, sorting, coding, matching, and related mini-game categories. These establish interaction references; they do not establish that this implementation has been validated with children or is addictive.

Balloon Buddies uses pop → reaction → goal → new wave/level. Harvest Sorter uses pick → drag to a matching basket → fill all baskets → earn a medal → shuffled, gradually larger boards. Picnic Kitchen uses assemble → bake → slice → serve → unlock ingredients and another recipe. Earned mini-game coins buy optional scene colours. Clock Track Builders retains the original illustrated rail construction and delivery mechanics rather than replacing them with basic shapes.

The original Clock and Sproutville artwork is the visual baseline. Menus use their respective existing assets, not one generic skin. Newly generated animal and cooking assets reference the original Sproutville atlas for outline, colour, shading, and drawing quality. Existing illustrations, native controls, sprite positions, and background composition are arranged as one play scene. Busy fantasy scenery and crude flat replacement art are not included in the final assets.

The automated suite additionally checks 72 mission runs through the actual runtime methods, wave completion gates, snack requests, rhythm retries, pond ordering, purchases, saves, sorting, cooking phases, rail connectivity, replay rotation, and theme purchases. Browser checks cover themed menu loading, activity entry, sorting input, cooking assembly/baking, and rendered scenes. Supervised playtesting with children is still needed to assess enjoyment and target-age difficulty.
