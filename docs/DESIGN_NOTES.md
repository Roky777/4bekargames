# Design decisions and research

## Sources consulted

- [Sesame Workshop: Designing Touch Tablet Experiences for Preschoolers](https://joanganzcooneycenter.org/publication/best-practices-designing-touch-tablet-experiences-for-preschoolers/) summarizes findings from more than 50 studies. It recommends visual and spoken reinforcement, simple tapping, and care with controls along edges. It reports that preschoolers tend to hold tablets in landscape orientation.
- [Microsoft Xbox Accessibility Guideline 109: Objective clarity](https://learn.microsoft.com/en-us/xbox/accessibility/xbox-accessibility-guidelines/109) recommends clear objectives and replayable demonstrations of mechanics.
- [UNICEF RITEC Design Toolbox](https://www.unicef.org/childrightsandbusiness/workstreams/responsible-technology/online-gaming/ritec-design-toolbox) addresses competence, autonomy, and other dimensions of children's well-being. Its underlying research primarily concerns ages 8–12; it informs the broad design principles here, rather than serving as evidence of preschool usability.

## Applied choices

Animal Mayhem uses a responsive DOM player: a clue and picture choices sit beside each other on wide screens and stack on phones. It uses native buttons with keyboard activation and accessible names. It loads only the images needed for the current question, rather than booting a portrait canvas and preloading every animal sound.

The loop is a clear prompt → a tap → specific feedback → another question. Three questions end a round. The child chooses **Keep playing** to begin the next activity. Nine activities vary sounds, homes, food matching, and life cycles across three environments. Earned animals accumulate in a collection. There are no penalties, streaks, countdowns, or purchases.

Wrong answers remain retries. After repeated errors, or when **Show me** is tapped, a visible highlight identifies the next useful action. A quiet automatic hint is available after inactivity. Audio questions switch to picture matching when muted, so sound is optional. Food rounds show the requested snack explicitly: several foods can be valid in an animal's real diet, so other edible choices should not be presented as biologically wrong.

Decorative guide mascots are removed from active play. Animals, plants, hands, clocks, and foods remain where they are the subject of an activity. The dark hub and player frame surround bright, high-contrast play areas.

The other three games retain their established educational mechanics and illustrated assets. Their standalone entry skips title/menu screens, uses local browser saves, removes duplicate sound controls and decorative guides, and loads all dependencies from this repository. Clock sorting cards use clean vector frames to avoid artifacts from stretched atlas borders.

## Verification and limits

Automated checks cover question generation, progression, persistence logic, game imports, JavaScript syntax, and all local asset references. Regression tests cover the feeding crash, incorrect-answer rewards, replay progression, and music cleanup. Browser checks cover actual page loading, animal choices, wrong-answer feedback, and question advancement. These checks do not substitute for supervised testing with children across target ages and physical touch devices, which remains the next step for validating enjoyment and comprehension.
