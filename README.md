# Little World

Four independent browser games for children, hosted together on GitHub Pages.

- **Animal Mayhem / Little Wild World:** sounds, animal homes, feeding, and nature adventures.
- **Sproutville:** seeds, plant care, farming, and a growing garden.
- **Clock & Calendar Town:** picture sequences, clocks, weekdays, months, and train puzzles.
- **My Little World:** senses, handwashing, lunchbox puzzles, and healthy routines.

Open `index.html` through a web server. Pick a game to open its dedicated player page. All game source, art, audio, fonts, and the pinned Phaser engine are included. Players do not need Astrocade or an account. Progress is saved per game in the current browser; if storage is unavailable, games continue in memory.

## Local development

Requires Node 24 and Python 3. No npm installation is needed.

```sh
npm start
npm test
npm run check
```

Visit http://127.0.0.1:5173. Test changes on a touch device as well as desktop.

## Hosting

The GitHub Actions workflow tests the game logic, checks local assets/imports, and deploys the static site. In the repository’s **Settings → Pages**, select **GitHub Actions** as the source. Pushes to `main` publish the latest version. All URLs are relative, including when served under a repository path.

## Child-facing flow

One game card opens the activity directly. Activities use short instructions, picture examples, generous touch targets, encouraging retries, and progress feedback. Animal Mayhem uses a responsive landscape/portrait player with nine activities through Farm, Jungle, and Pond, with a single **Keep playing** action after each round. Its illustrated choices are native keyboard and touch buttons. Unnecessary guide mascots are removed from active play. Sound can be turned off from the player header.

Original games and generated assets were retrieved from the owner’s Astrocade projects. `shared/boot.js` supplies a small local asset/save adapter for standalone hosting; the original engine APIs remain compatible with Astrocade.

## Credits

Phaser 3.80.1 is distributed under the MIT license. Fredoka is distributed under the SIL Open Font License. Their license files are included in `assets/vendor/`.
