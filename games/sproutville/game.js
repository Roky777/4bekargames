import { startGame } from './src/game-runtime.js';
import { loadPhaser } from './src/phaser-loader.js';

let launchToken = 0;
let activeGame = null;

/** Platform entry point. Phaser is loaded once; a token prevents an older async boot
 * from winning if the host switches modes while the library is loading. */
async function run(mode) {
  const token = ++launchToken;
  if (activeGame) {
    activeGame.destroy(true);
    activeGame = null;
  }

  try {
    const Phaser = await loadPhaser();
    if (token !== launchToken) return;
    activeGame = startGame(Phaser, mode === 'edit' ? 'edit' : 'play');
  } catch (error) {
    console.error('Sproutville could not start:', error);
    if (window.lib?.log) window.lib.log(`Sproutville boot error: ${error.message}`);
    const root = document.getElementById('sproutville-root');
    if (root) root.textContent = 'Sprouty is taking a tiny break. Please try again.';
  }
}

window.run = run;
