import { GAMES } from './shared/catalog.js';
const game = GAMES.find(game => game.id === new URLSearchParams(location.search).get('game'));
const stage = document.getElementById('stage');
if (!game) {
  stage.innerHTML = '<div class="invalid-game"><p>Let’s choose a little adventure.</p><a href="./">Back to the games</a></div>';
  document.getElementById('sound').hidden = true;
} else {
  document.title = `${game.name} — Little World`;
  document.getElementById('game-title').textContent = game.name;
  if (game.id === 'animal-mayhem') stage.classList.add('wide-stage');
  let muted = false;
  try { muted = localStorage.getItem('little-world:muted') === 'true'; } catch {}
  const frame = document.createElement('iframe'); frame.src = `./games/${game.id}/index.html`; frame.title = game.name;
  frame.allow = 'autoplay; fullscreen';
  stage.append(frame);
  document.getElementById('game-menu').addEventListener('click',()=>frame.contentWindow?.postMessage({source:'little-world-hub',type:'menu'},location.origin));
  const button = document.getElementById('sound');
  const sendSound = () => {
    button.textContent = muted ? 'Sound off' : 'Sound on'; button.setAttribute('aria-pressed', String(muted));
    frame.contentWindow?.postMessage({source:'little-world-hub',type:'mute',muted},location.origin);
  };
  button.addEventListener('click', () => { muted = !muted; try {localStorage.setItem('little-world:muted',String(muted));}catch{} sendSound(); });
  window.addEventListener('message', event => {
    if (event.origin !== location.origin || event.source !== frame.contentWindow || event.data?.source !== 'little-world-game') return;
    if(event.data.type==='layout')stage.classList.toggle('wide-stage',Boolean(event.data.wide));
    if (event.data.type === 'ready' || event.data.type === 'error') { document.getElementById('loading').hidden = true; sendSound(); }
  });
  // The game's own loading screen supplies a retry button if loading fails.
  frame.addEventListener('load', () => { document.getElementById('loading').hidden = true; sendSound(); });
  sendSound();
}
