import { GAMES, gameAssets } from './shared/catalog.js';

const grid = document.getElementById('games');
for (const game of GAMES) {
  const link = document.createElement('a');
  link.className = `game-card ${game.color}`;
  link.href = `./play.html?game=${game.id}`;
  link.setAttribute('aria-label', `Play ${game.name}`);
  const art = document.createElement('div'); art.className = 'card-art'; art.setAttribute('aria-hidden','true');
  const tag = document.createElement('span'); tag.className = 'card-tag'; tag.textContent = game.tag;
  art.append(tag);
  const copy = document.createElement('div'); copy.className = 'card-content';
  const title = document.createElement('h3'); title.textContent = game.name;
  const subtitle = document.createElement('p'); subtitle.textContent = game.subtitle;
  const arrow = document.createElement('span'); arrow.className = 'play-arrow'; arrow.textContent = '↗'; arrow.setAttribute('aria-hidden','true');
  copy.append(title, subtitle, arrow); link.append(art, copy); grid.append(link);
  gameAssets(game).then(asset => {
    const images = [[game.background,'landscape'], ...game.characters.map(id => [id,'character'])];
    for (const [id, cls] of images) {
      const src = asset(id); if (!src) continue;
      const image = document.createElement('img'); image.src = src; image.alt = ''; image.className = cls; image.decoding = 'async';
      image.loading = game.id === 'animal-mayhem' ? 'eager' : 'lazy';
      art.append(image);
    }
  }).catch(error => console.warn('Artwork unavailable', game.id, error));
}
