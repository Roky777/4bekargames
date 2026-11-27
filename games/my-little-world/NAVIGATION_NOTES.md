# Automatic child play

Tap Play once to start or resume. The game then supplies the next unfinished activity automatically, visiting the four places before introducing the next variants. No choosing garden, level grid, replay or Next controls are presented in normal play. Legacy selection views remain in source for authoring.

Pause, Sound and Show Me remain. Pause freezes game time and the automatic transition, with one large Play button to continue. Music pauses with the game.

Completed games celebrate briefly before moving on. The picnic stays for a few seconds so the child can play with the packed foods, then continues on its own. A small non-interactive next-picture preview shows what is coming. Visual demonstrations and tap-only actions remain; answers are not supplied by the progression system.

Validation: existing pure suites pass. `checks/autoplay-report.json` completes a real sense-memory game, holds its completion transition through Pause, then uses completion fixtures to verify every one of the thirteen automatic routes and the repeat cycle. No garden, level chooser or Next button appears. This is hidden, muted local-browser validation, not a physical-device or child test.
