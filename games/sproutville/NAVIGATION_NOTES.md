# Automatic child play

Tap Play once to start or resume. Activities follow automatically: Seed Tray, Farm Beds, Crop Field, Market and Grow a Plant, then the next farm cycle. The farm map, level picker, replay buttons and Next choice are not part of normal play. They remain in source for authoring.

Pause, Sound and Show Me remain. Pause freezes the current scene, its actions, audio that was playing and the automatic transition. A single large Play button resumes; already-muted audio stays muted.

A short celebration automatically leads to the next activity. Visual gestures explain interactions and can be replayed with Show Me. The child still solves each task; progression advances after completion. Saved activity and ordinary question checkpoints remain available. The detailed Grow simulation still reopens from seed selection on a reload.

Validation: existing state/plant rules and navigation tests pass. `checks/autoplay-report.json` uses completion-screen fixtures across the five places and verifies automatic progression, the repeat cycle, absence of choosing scenes and Pause holding the transition. This isolates navigation and is not a full new playthrough of every mini-game. Tests use hidden muted browsers, not a physical device or children.
