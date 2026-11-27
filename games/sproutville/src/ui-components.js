// Cartoon UI kit for Sproutville: thick outlines, candy colours, chunky pressable buttons.
// Built for 6-7 year olds who cannot read yet: every control is a picture first, words are
// small helpers, and every question is read aloud by Sprout (tap the speaker to hear it again).
import { WORLD_WIDTH, WORLD_HEIGHT } from './lab-state.js';
import { playPopSound, speak, sfx, playTapSound } from './sound.js';
import { addItemArt, addUiArt, addPaintedPanel, softenTint } from './painted-art.js';
import { cartoonText, ghostHand, burst, fitText, INK, INK_HEX, KIT_FONT } from './game-kit.js';
import { addSparkyFace } from './sprout-character.js';

export const UI_FONT = KIT_FONT;
export const HUD_Y = 66;

// ------------------------------------------------------------ background

export function createSunnyFarmBackground(scene, options = {}) {
  const bgKey = options.bgKey || 'title_farm_bg';
  scene.cameras.main.setBackgroundColor('#8fd3ff');
  if (scene.textures.exists(bgKey)) {
    const bg = scene.add.image(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, bgKey).setDepth(0);
    bg.setScale(Math.max(WORLD_WIDTH / bg.width, WORLD_HEIGHT / bg.height));
  } else {
    scene.add.rectangle(WORLD_WIDTH / 2, 300, WORLD_WIDTH, 600, 0x8fd3ff).setDepth(0);
    scene.add.rectangle(WORLD_WIDTH / 2, 940, WORLD_WIDTH, 680, 0x8ee04f).setDepth(0);
  }
  scene.cameras.main.setZoom(0.97);
  scene.tweens.add({ targets: scene.cameras.main, zoom: 1, duration: 450, ease: 'Sine.Out' });

  // A friendly bee buzzing across the sky
  const bee = addItemArt(scene, 'bee', -60, 250, 58, 58);
  if (bee) {
    bee.setDepth(2);
    scene.tweens.add({ targets: bee, x: WORLD_WIDTH + 60, duration: 14000, repeat: -1, delay: 1500 });
    scene.tweens.add({ targets: bee, y: 220, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.InOut' });
  }
}

// ------------------------------------------------------------ panels

/** Cartoon wooden board (vector). Kept for callers that draw into a Graphics object. */
export function drawWoodPanel(graphics, x, y, width, height, radius = 28) {
  graphics.fillStyle(INK_HEX, 1).fillRoundedRect(x, y + 6, width, height, radius);
  graphics.fillStyle(0xc7773a, 1).fillRoundedRect(x + 6, y + 6, width - 12, height - 6, radius - 4);
  graphics.fillStyle(INK_HEX, 1).fillRoundedRect(x, y, width, height - 8, radius);
  graphics.fillStyle(0xe8954d, 1).fillRoundedRect(x + 6, y + 6, width - 12, height - 20, radius - 4);
  graphics.fillStyle(0xf6b26b, 1).fillRoundedRect(x + 18, y + 12, width - 36, 14, 7);
}

/** White cartoon card (vector) with thick outline and a chunky bottom lip. */
export function drawParchmentCard(graphics, x, y, width, height, radius = 26) {
  graphics.fillStyle(INK_HEX, 1).fillRoundedRect(x, y + 8, width, height, radius);
  graphics.fillStyle(0xd6d0ea, 1).fillRoundedRect(x + 6, y + 8, width - 12, height - 6, radius - 4);
  graphics.fillStyle(INK_HEX, 1).fillRoundedRect(x, y, width, height - 8, radius);
  graphics.fillStyle(0xffffff, 1).fillRoundedRect(x + 6, y + 6, width - 12, height - 20, radius - 4);
}

export function createPaperPanel(scene, x, y, width, height) {
  const painted = addPaintedPanel(scene, 'paper_tile', x, y, width, height);
  if (painted) return painted;
  const g = scene.add.graphics();
  drawParchmentCard(g, x - width / 2, y - height / 2, width, height, 26);
  return g;
}

export function createWoodTray(scene, x, y, width, height) {
  const g = scene.add.graphics();
  drawWoodPanel(g, x, y, width, height, 26);
  return g;
}

/** Green leafy title banner with an optional picture on the left. */
export function createWoodenSignBanner(scene, x, y, width, height, titleText, iconId = null) {
  const banner = scene.add.container(x, y).setDepth(6);
  const panel = addPaintedPanel(scene, 'wood_sign', 0, 0, width, height);
  if (panel) banner.add(panel);
  else {
    const g = scene.add.graphics();
    g.fillStyle(INK_HEX, 1).fillRoundedRect(-width / 2, -height / 2, width, height, 26);
    g.fillStyle(0x6fd13a, 1).fillRoundedRect(-width / 2 + 6, -height / 2 + 6, width - 12, height - 14, 22);
    banner.add(g);
  }
  const icon = iconId ? addUiArt(scene, iconId, -width / 2 + height * 0.95, -4, height * 1.2, height * 1.05) || addItemArt(scene, iconId, -width / 2 + height * 0.95, -4, height * 0.9, height * 0.9) : null;
  if (icon) banner.add(icon);
  const text = cartoonText(scene, icon ? height * 0.45 : 0, -4, titleText, Math.round(height * 0.36));
  fitText(text, width - (icon ? height * 1.9 : 120) - 40, height * 0.6);
  banner.add(text);
  banner.titleText = text;
  return banner;
}

// ------------------------------------------------------------ cards, slots, targets

export function createBoardGameTile(scene, x, y, width, height) {
  const card = scene.add.container(x, y);
  card.width = width;
  card.height = height;
  const shadow = scene.add.ellipse(0, height / 2 + 4, width * 0.8, 16, 0x2a1840, 0.15);
  const paper = createPaperPanel(scene, 0, 0, width, height);
  card.add([shadow, paper]);
  card.tileShadow = shadow;
  return card;
}

export function enableBoardTileDrag(scene, card, homeX, homeY, onDrop) {
  card.setSize(card.width, card.height);
  card.setInteractive({ draggable: true, useHandCursor: true });
  scene.input.setDraggable(card);
  card.on('dragstart', () => {
    card.setDepth(24);
    scene.tweens.killTweensOf(card);
    scene.tweens.add({ targets: card, scale: 1.1, angle: -5, duration: 100 });
    sfx('sfx_tap', playTapSound);
    if (card.speakLabel) speak(card.speakLabel);
  });
  card.on('drag', (_p, dragX, dragY) => { card.x = dragX; card.y = dragY; });
  card.on('dragend', () => {
    card.setDepth(5);
    scene.tweens.add({ targets: card, scale: 1, angle: 0, duration: 120 });
    const outcome = onDrop(card.x, card.y);
    if (outcome === 'return') {
      scene.tweens.add({ targets: card, x: homeX, y: homeY, duration: 240, ease: 'Back.Out' });
    } else if (outcome === 'wiggle') {
      sfx('sfx_boing', () => {});
      scene.tweens.add({
        targets: card, angle: { from: -10, to: 10 }, yoyo: true, repeat: 2, duration: 70,
        onComplete: () => scene.tweens.add({ targets: card, x: homeX, y: homeY, angle: 0, duration: 280, ease: 'Back.Out' }),
      });
    } else if (outcome === 'locked') {
      squashSnapObject(scene, card);
    }
  });
}

/** Glowing toy crate that things are dropped into. */
export function createDropSlotContainer(scene, x, y, width, height) {
  const slot = scene.add.container(x, y);
  const glow = scene.add.graphics();
  glow.fillStyle(0xfff27a, 0.45).fillRoundedRect(-width / 2 - 10, -height / 2 - 10, width + 20, height + 20, 28);
  const crate = addPaintedPanel(scene, 'frame', 0, 0, width, height);
  slot.add(crate ? [glow, crate] : [glow]);
  if (!crate) {
    const g = scene.add.graphics();
    drawParchmentCard(g, -width / 2, -height / 2, width, height, 22);
    slot.add(g);
  }
  scene.tweens.add({ targets: glow, alpha: { from: 0.3, to: 1 }, yoyo: true, repeat: -1, duration: 800 });
  return slot;
}

export function createWovenBasketTarget(scene, x, y, width, height, label, _rim, _icon, artId = null) {
  const b = scene.add.container(x, y);
  const art = artId === 'seeds'
    ? addUiArt(scene, 'seed_basket', 0, -6, width * 1.05, height * 1.15)
    : addItemArt(scene, artId === 'compost' ? 'compost' : 'harvest', 0, -6, width, height * 1.1);
  b.add(scene.add.ellipse(0, height / 2 + 6, width * 0.85, 22, 0x2a1840, 0.15));
  if (art) b.add(art);
  else b.add(scene.add.ellipse(0, 0, width * 0.9, height * 0.8, 0xd29a4f).setStrokeStyle(6, INK_HEX));
  if (label && scene.__sproutShowLabels !== false) b.add(cartoonText(scene, 0, height / 2 + 12, label, 20));
  return b;
}

// ------------------------------------------------------------ talking

function speakerBadge(scene, x, y, text) {
  const s = scene.add.container(x, y);
  const disc = scene.add.circle(0, 0, 26, 0x4fb3ff).setStrokeStyle(5, INK_HEX);
  const icon = addItemArt(scene, 'speaker', 1, 0, 36, 36);
  s.add(icon ? [disc, icon] : [disc]);
  s.setSize(64, 64).setInteractive({ useHandCursor: true });
  s.on('pointerdown', () => { squashSnapObject(scene, s); speak(text, { force: true }); });
  scene.tweens.add({ targets: s, scale: 1.12, yoyo: true, repeat: -1, duration: 700 });
  return s;
}

/** Speech bubble for a character (customer requests). Reads itself aloud. */
export function createPaintedSpeechBubble(scene, x, y, width, height, lineText) {
  const bubble = scene.add.container(x, y);
  const tail = scene.add.graphics();
  tail.fillStyle(INK_HEX, 1).fillTriangle(-22, height / 2 - 14, 22, height / 2 - 14, 0, height / 2 + 26);
  tail.fillStyle(0xffffff, 1).fillTriangle(-13, height / 2 - 18, 13, height / 2 - 18, 0, height / 2 + 14);
  const panel = createPaperPanel(scene, 0, 0, width, height);
  const txt = scene.add.text(-18, -4, lineText, {
    fontFamily: UI_FONT, fontSize: '25px', fontStyle: 'bold', color: INK, align: 'center', wordWrap: { width: width - 120 },
  }).setOrigin(0.5);
  while (txt.height > height - 18 && parseInt(txt.style.fontSize, 10) > 14) txt.setFontSize(parseInt(txt.style.fontSize, 10) - 1);
  bubble.add([tail, panel, txt, speakerBadge(scene, width / 2 - 46, -4, lineText)]);
  bubble.setSize(width, height).setInteractive();
  bubble.on('pointerdown', () => speak(lineText, { force: true }));
  speak(lineText);
  return bubble;
}

/** Sprout asks the question: face + bubble + speaker. The line is read aloud straight away. */
export function createSproutQuestionBubble(scene, y, lineText, width = 540, height = 92) {
  const c = scene.add.container(WORLD_WIDTH / 2, y);
  const bx = window.__STANDALONE ? 0 : 44;
  const tail = scene.add.graphics();
  tail.fillStyle(INK_HEX, 1).fillTriangle(bx - width / 2 + 10, -18, bx - width / 2 + 10, 18, bx - width / 2 - 26, 4);
  tail.fillStyle(0xffffff, 1).fillTriangle(bx - width / 2 + 16, -11, bx - width / 2 + 16, 11, bx - width / 2 - 12, 4);
  const panel = createPaperPanel(scene, bx, 0, width, height);
  const txt = scene.add.text(bx - 26, -4, lineText, {
    fontFamily: UI_FONT, fontSize: '24px', fontStyle: 'bold', color: INK, align: 'center', wordWrap: { width: width - 110 },
  }).setOrigin(0.5);
  while (txt.height > height - 16 && parseInt(txt.style.fontSize, 10) > 14) txt.setFontSize(parseInt(txt.style.fontSize, 10) - 1);
  if (!window.__STANDALONE) c.add(tail);
  c.add([panel, txt, speakerBadge(scene, bx + width / 2 - 46, -4, lineText)]);
  const face = !window.__STANDALONE && (addSparkyFace(scene, bx - width / 2 - 60, 4, 104)
    || (scene.textures.exists('sprout_hero') ? scene.add.image(bx - width / 2 - 62, 6, 'sprout_hero').setScale(0.1) : null));
  if (face) {
    if (face.texture.key === 'sprout_hero') face.setScale(96 / face.height);
    c.add(face);
    scene.tweens.add({ targets: face, angle: { from: -6, to: 6 }, yoyo: true, repeat: -1, duration: 900, ease: 'Sine.InOut' });
  }
  c.setSize(width + 100, height).setInteractive();
  c.on('pointerdown', () => speak(lineText, { force: true }));
  c.setScale(0.6).setAlpha(0);
  scene.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 260, ease: 'Back.Out' });
  speak(lineText);
  return c;
}

// ------------------------------------------------------------ buttons

function roundIconButton(scene, x, y, radius, iconId, fill, onTap) {
  const c = scene.add.container(x, y).setDepth(32);
  const lip = scene.add.circle(0, 6, radius, INK_HEX);
  const base = scene.add.circle(0, 0, radius, INK_HEX);
  const face = scene.add.circle(0, -1, radius - 6, fill);
  const shine = scene.add.ellipse(0, -radius * 0.45, radius * 1.1, radius * 0.38, 0xffffff, 0.45);
  const icon = addItemArt(scene, iconId, 0, 2, radius * 1.3, radius * 1.3);
  c.add(icon ? [lip, base, face, shine, icon] : [lip, base, face, shine]);
  c.icon = icon;
  c.setSize(radius * 2 + 20, radius * 2 + 20).setInteractive({ useHandCursor: true });
  c.on('pointerdown', () => { c.y = y + 4; c.setScale(0.94); window.lib?.haptics?.play('tap'); sfx('sfx_tap', playTapSound); });
  c.on('pointerup', () => { c.y = y; c.setScale(1); onTap?.(); });
  c.on('pointerout', () => { c.y = y; c.setScale(1); });
  return c;
}

/** Home button: always top-left. */
export function createHomeButton(scene, onHome) {
  const btn=roundIconButton(scene,66,HUD_Y,44,'house',0xffffff,()=>{scene.scene.launch('auto-pause',{resumeKey:scene.scene.key});scene.scene.pause();});btn.icon?.setVisible(false);btn.setName('pause-game');const ink=scene.add.graphics();ink.fillStyle(0x349ba7).fillRoundedRect(-18,-23,12,46,3).fillRoundedRect(6,-23,12,46,3);btn.add(ink);return btn;
}

/** Sound on/off: always top-right. */
export function createSoundToggleButton(scene, _x, _y, initialEnabled, onToggle) {
  const btn = roundIconButton(scene, WORLD_WIDTH - 66, HUD_Y, 44, 'speaker', 0xffffff, () => {
    const on = onToggle();
    draw(on);
  });
  const cross = scene.add.graphics();
  btn.add(cross);
  const draw = (on) => {
    cross.clear();
    btn.icon?.setAlpha(on ? 1 : 0.45);
    if (!on) {
      cross.lineStyle(8, 0xff5a6e, 1).lineBetween(-24, -24, 24, 24);
    }
  };
  draw(initialEnabled);
  return btn;
}

export function createStarRow(scene, x, y, count = 0, scale = 1) {
  const row = scene.add.container(x, y).setScale(scale);
  for (let i = 0; i < 3; i++) {
    const sx = (i - 1) * 40;
    const star = addItemArt(scene, 'star', sx, 0, 40, 40) || scene.add.star(sx, 0, 5, 9, 18, 0xffd23f).setStrokeStyle(4, INK_HEX);
    if (i >= count) star.setTint?.(0x8f86ad);
    if (i >= count) star.setAlpha(0.55);
    row.add(star);
  }
  return row;
}

/**
 * Chunky glossy candy button. Pass label '' for a picture-only button and add an icon with
 * opts.icon (item id). The icon sits on the left when there is a label, in the middle when not.
 */
export function createPrimaryButton(scene, x, y, width, height, label, fillColor, _stroke, onClick, opts = {}) {
  const btn = scene.add.container(x, y).setDepth(12);
  const shadow = scene.add.ellipse(0, height / 2 + 4, width * 0.86, 18, 0x2a1840, 0.18);
  const pill = addPaintedPanel(scene, 'button_pill', 0, 0, width, height, { tint: softenTint(fillColor, 0.05) });
  btn.add(shadow);
  if (pill) btn.add(pill);
  else {
    const g = scene.add.graphics();
    g.fillStyle(INK_HEX, 1).fillRoundedRect(-width / 2, -height / 2 + 6, width, height, height / 2);
    g.fillStyle(fillColor, 1).fillRoundedRect(-width / 2 + 6, -height / 2 + 6, width - 12, height - 14, height / 2 - 6);
    btn.add(g);
  }
  let icon = null;
  if (opts.icon) {
    const sz = opts.iconSize || height * 0.82;
    icon = addItemArt(scene, opts.icon, label ? -width / 2 + sz * 0.62 + 10 : 0, -3, sz, sz, opts.iconContext);
    if (icon) btn.add(icon);
  }
  if (label) {
    const size = opts.fontSize || (height >= 96 ? 34 : 26);
    const iconW = icon ? (opts.iconSize || height * 0.82) + 18 : 0;
    // Label sits in the space to the right of the icon and always fits inside the pill.
    const text = cartoonText(scene, iconW / 2, -3, label, size);
    fitText(text, width - iconW - 44, height - 18, 12);
    btn.add(text);
  }
  const hit = scene.add.zone(0, 0, width, height).setInteractive({ useHandCursor: true });
  btn.add(hit);
  hit.on('pointerdown', () => { btn.setScale(0.95); btn.y = y + 4; window.lib?.haptics?.play('tap'); sfx('sfx_tap', playTapSound); });
  hit.on('pointerup', () => { btn.setScale(1); btn.y = y; onClick?.(); });
  hit.on('pointerout', () => { btn.setScale(1); btn.y = y; });
  return btn;
}

export function createPlaceIllustration(scene, placeId, x, y, maxW = 250, maxH = 210) {
  const g = scene.add.container(x, y);
  const art = addUiArt(scene, `place_${placeId.replace(/-/g, '_')}`, 0, 0, maxW, maxH);
  if (art) g.add(art);
  else g.add(scene.add.circle(0, 0, 70, 0x7ed957).setStrokeStyle(6, INK_HEX));
  return g;
}

export function createProgressDots(scene, x, y, currentStep, totalSteps = 5) {
  const row = scene.add.container(x, y);
  const spacing = totalSteps > 6 ? 34 : 42;
  for (let i = 0; i < totalSteps; i++) {
    const dx = (i - (totalSteps - 1) / 2) * spacing;
    const isDone = i < currentStep;
    const isCurrent = i === currentStep;
    const star = addItemArt(scene, 'star', dx, 0, isCurrent ? 40 : 32, isCurrent ? 40 : 32)
      || scene.add.star(dx, 0, 5, 7, 14, 0xffd23f).setStrokeStyle(3, INK_HEX);
    if (!isDone && !isCurrent) star.setTint?.(0x8f86ad), star.setAlpha(0.6);
    if (isCurrent) scene.tweens.add({ targets: star, scale: star.scale * 1.18, yoyo: true, repeat: -1, duration: 500 });
    row.add(star);
  }
  return row;
}

// ------------------------------------------------------------ effects

export function spawnLeafConfetti(scene, x, y) {
  burst(scene, x, y, { count: 10, spread: 90 });
}

export function createGhostHandHint(scene, fromX, fromY, toX, toY) {
  return ghostHand(scene, fromX, fromY, toX, toY, { delay: 300 });
}

export function popInObject(scene, target, delay = 0) {
  if (!target) return target;
  const sx = target.scaleX || 1;
  const sy = target.scaleY || 1;
  target.setScale(sx * 0.6, sy * 0.6).setAlpha(0);
  scene.tweens.add({ targets: target, scaleX: sx, scaleY: sy, alpha: 1, duration: 340, delay, ease: 'Back.Out' });
  return target;
}

export function squashSnapObject(scene, target) {
  if (!target) return;
  playPopSound();
  const sx = target.scaleX;
  const sy = target.scaleY;
  scene.tweens.add({ targets: target, scaleX: sx * 1.12, scaleY: sy * 0.88, duration: 90, yoyo: true, onComplete: () => target.setScale(sx, sy) });
}

export function spawnCelebrationConfetti(scene) {
  const ids = ['star', 'flower', 'leaves', 'sparkle'];
  for (let i = 0; i < 26; i++) {
    const cx = 40 + (i * 61) % (WORLD_WIDTH - 80);
    const p = addItemArt(scene, ids[i % ids.length], cx, -40 - (i % 5) * 40, 44, 44)
      || scene.add.star(cx, -40, 5, 6, 12, 0xffd23f);
    p.setDepth(45);
    scene.tweens.add({
      targets: p, y: WORLD_HEIGHT + 60, x: cx + (i % 2 ? 80 : -80), angle: 360 + i * 30,
      duration: 1800 + (i % 5) * 250, delay: (i % 7) * 70, ease: 'Sine.In', onComplete: () => p.destroy(),
    });
  }
}

/** Puffy cloud wipe between screens. */
export function transitionToScene(scene, targetKey, data = undefined) {
  if (scene.__transitioning) return;
  scene.__transitioning = true;
  const clouds = [];
  for (let i = 0; i < 7; i++) {
    const fromLeft = i % 2 === 0;
    const y = 120 + i * 175;
    const c = addItemArt(scene, 'puff', fromLeft ? -300 : WORLD_WIDTH + 300, y, 520, 470)
      || scene.add.circle(fromLeft ? -300 : WORLD_WIDTH + 300, y, 240, 0xffffff);
    c.setDepth(101);
    clouds.push(c);
    scene.tweens.add({ targets: c, x: fromLeft ? 230 : WORLD_WIDTH - 230, duration: 300, ease: 'Sine.Out' });
  }
  const veil = scene.add.rectangle(WORLD_WIDTH / 2, WORLD_HEIGHT / 2, WORLD_WIDTH, WORLD_HEIGHT, 0xffffff, 0).setDepth(100);
  scene.tweens.add({ targets: veil, fillAlpha: 1, duration: 300, delay: 60, onComplete: () => {scene.__transitioning=false;scene.scene.start(targetKey, data);} });
}
