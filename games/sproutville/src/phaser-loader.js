// Phaser 3 is the shared engine foundation for the step-by-step game build.
// Load the pinned browser build only once; all game-specific code lives in modules.
let phaserLoadPromise;

export function loadPhaser() {
  if (window.Phaser) return Promise.resolve(window.Phaser);
  if (phaserLoadPromise) return phaserLoadPromise;

  phaserLoadPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = new URL('../../../assets/vendor/phaser.min.js', import.meta.url).href;
    script.async = true;
    script.onload = () => window.Phaser
      ? resolve(window.Phaser)
      : reject(new Error('Phaser loaded without its engine object.'));
    script.onerror = () => reject(new Error('Could not load Phaser 3.'));
    document.head.appendChild(script);
  });
  return phaserLoadPromise;
}
