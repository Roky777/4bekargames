// Painted art layer for Sproutville.
// Every object the child touches (seeds, foods, tools, cards, signs, frames, buttons, map places)
// is a hand-painted gouache sprite from two texture atlases. Each helper returns null when the art
// is unavailable (atlas not loaded, or the Canvas renderer, which has no NineSlice), so callers keep
// their original vector drawing as a fallback and gameplay never depends on the art.
import { ITEM_FRAMES, UI_FRAMES, ITEM_ATLAS_SIZE, UI_ATLAS_SIZE, toPhaserAtlas } from './painted-atlas.js';
import { SPARKY_FRAMES, SPARKY_ATLAS_SIZE } from './sparky-frames.js';

export const ITEMS_KEY = 'sv_items';
export const UI_KEY = 'sv_ui';

/** Game ids that share one painting. Context-specific ids are resolved in resolveItemFrame. */
const ITEM_ALIASES = {
  seed: 'dry-seed',
  germination: 'swelling-seed',
  seedling: 'tiny-shoot',
  sprout: 'tiny-shoot',
  flowering: 'flowering-plant',
  fruit: 'fruit-with-seeds',
  root: 'carrot',
  leaf: 'spinach',
  corn: 'maize',
  pea: 'peas',
  lentil: 'lentils',
  pulse: 'lentils',
  grain: 'wheat',
  veg: 'carrot',
  plant: 'tiny-shoot',
  animal: 'egg',
  good: 'earthworms',
  bad: 'pests',
  sunlight: 'sun-face',
  sun: 'sun-face',
  weed: 'weeds',
  pest: 'pests',
  bug: 'pests',
  'sunflower-plant': 'sunflower-tall',
  'tomato-seed': 'seed-packet',
  stems: 'leaves',
  crop: 'harvest',
  seeds: 'dry-seed',
  basket: 'harvest',
  dig: 'prepare-soil',
  drop: 'sow-seeds',
  cover: 'soil',
  'no-water': 'drought',
  'no-sprout': 'dry-seed',
  'sprouted-green': 'tiny-shoot',
  'pale-tall': 'pale',
  'water-dark': 'pale',
  'water-light': 'young-plant',
};

/** Context-specific overrides: a farming-step card shows the action scene, not the raw object. */
const CONTEXT_ALIASES = {
  steps: { water: 'water-step', harvest: 'harvest-step', store: 'store' },
  grown: {
    sunflower: 'sunflower-tall',
    bean: 'bean-climb',
    tomato: 'tomato-plant',
    wheat: 'wheat-plant',
    lentil: 'lentil-plant',
    cotton: 'cotton-plant',
    maize: 'maize-plant',
  },
  market: { sunflower: 'sunflower-head' },
};

/** Nine-slice insets [left, right, top, bottom] in atlas pixels, and the default border scale. */
const NINE = {
  paper_tile: { inset: [64, 64, 62, 76], k: 0.42 },
  frame: { inset: [70, 70, 74, 60], k: 0.55 },
  wood_sign: { inset: [160, 160, 46, 46], k: null },
  button_pill: { inset: [92, 92, 0, 0], k: null },
  belt: { inset: [140, 140, 0, 0], k: null },
};

export function preloadPaintedAtlases(scene) {
  const items = window.lib?.getAsset?.(ITEMS_KEY);
  const ui = window.lib?.getAsset?.(UI_KEY);
  if (items?.url) scene.load.atlas(ITEMS_KEY, items.url, toPhaserAtlas(ITEM_FRAMES, ITEM_ATLAS_SIZE));
  if (ui?.url) scene.load.atlas(UI_KEY, ui.url, toPhaserAtlas(UI_FRAMES, UI_ATLAS_SIZE));
  const sparky = window.lib?.getAsset?.('sv_sparky');
  if (sparky?.url) scene.load.atlas('sv_sparky', sparky.url, toPhaserAtlas(SPARKY_FRAMES, SPARKY_ATLAS_SIZE));
}

export function resolveItemFrame(id, context) {
  if (!id) return null;
  const ctx = context && CONTEXT_ALIASES[context];
  const name = (ctx && ctx[id]) || (ITEM_FRAMES[id] ? id : ITEM_ALIASES[id]) || null;
  return name && ITEM_FRAMES[name] ? name : null;
}

function textureReady(scene, key) {
  return Boolean(scene?.textures?.exists(key));
}

export function hasUiArt(scene, frame) {
  return textureReady(scene, UI_KEY) && Boolean(UI_FRAMES[frame]);
}

export function hasItemArt(scene, id, context) {
  return textureReady(scene, ITEMS_KEY) && Boolean(resolveItemFrame(id, context));
}

/**
 * Painted item sprite fitted inside a maxW x maxH box, keeping its proportions.
 * Returns null when there is no painting for this id.
 */
export function addItemArt(scene, id, x, y, maxW, maxH = maxW, context = null) {
  if (!textureReady(scene, ITEMS_KEY)) return null;
  const frame = resolveItemFrame(id, context);
  if (!frame) return null;
  const [, , w, h] = ITEM_FRAMES[frame];
  const img = scene.add.image(x, y, ITEMS_KEY, frame);
  img.setScale(Math.min(maxW / w, maxH / h));
  return img;
}

/** Painted UI sprite (map place, basket, bucket, sack, cut-away bed) fitted inside a box. */
export function addUiArt(scene, frame, x, y, maxW, maxH = maxW) {
  if (!hasUiArt(scene, frame)) return null;
  const [, , w, h] = UI_FRAMES[frame];
  const img = scene.add.image(x, y, UI_KEY, frame);
  img.setScale(Math.min(maxW / w, maxH / h));
  return img;
}

/**
 * Stretchable painted panel (paper card, picture frame, wooden sign, bench board, glossy button).
 * The painted border keeps its look at any size; k scales the border thickness.
 * Returns null on the Canvas renderer (NineSlice is WebGL only) or when the atlas is missing.
 */
export function addPaintedPanel(scene, frame, x, y, width, height, options = {}) {
  if (!hasUiArt(scene, frame)) return null;
  if (scene.game?.renderer?.type !== Phaser.WEBGL) return null;
  const spec = NINE[frame];
  if (!spec) return null;
  const [l, r, t, b] = spec.inset;
  const [, , fw, fh] = UI_FRAMES[frame];
  const threeSlice = t === 0 && b === 0;

  let k;
  if (threeSlice) {
    k = height / fh;
  } else if (spec.k == null) {
    k = height / fh;
  } else {
    k = options.k ?? spec.k;
    k = Math.min(k, width / (l + r + 2), height / (t + b + 2));
  }
  k = Math.max(0.05, k);

  const panel = threeSlice
    ? scene.add.nineslice(x, y, UI_KEY, frame, Math.max(l + r + 2, width / k), undefined, l, r, 0, 0)
    : scene.add.nineslice(x, y, UI_KEY, frame, Math.max(l + r + 2, width / k), Math.max(t + b + 2, height / k), l, r, t, b);
  panel.setScale(k);
  if (options.tint != null) panel.setTint(options.tint);
  return panel;
}

/** Lighten a 0xRRGGBB colour toward white so tinted painted buttons stay bright and glossy. */
export function softenTint(color, amount = 0.18) {
  const r = (color >> 16) & 0xff;
  const g = (color >> 8) & 0xff;
  const b = color & 0xff;
  const mix = (c) => Math.round(c + (255 - c) * amount);
  return (mix(r) << 16) | (mix(g) << 8) | mix(b);
}
