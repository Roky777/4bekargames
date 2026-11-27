// Sproutville mini-game kit: reusable, juicy play mechanics for young children.
// Every mechanic follows the game's rules: no timers, no lives, no fail screens.
// A miss gets a soft "boing" and the item comes back; after 2 misses on the same thing
// the answer is shown with a gentle animation and play moves on (adaptive support).
import { WORLD_WIDTH, WORLD_HEIGHT } from './lab-state.js';
import { addItemArt, addUiArt, addPaintedPanel } from './painted-art.js';
import { sfx, playPopSound, playBoopSound, playHappySound, playTapSound, speak } from './sound.js';

export const KIT_FONT = '"Fredoka", "Arial Rounded MT Bold", Arial, sans-serif';
export const INK = '#3b2450';
export const INK_HEX = 0x3b2450;
const BALLOON_COLORS = [0xff5a6e, 0x4fb3ff, 0xffc93c, 0x7ed957, 0xb57bff, 0xff8f3c];

/** Big friendly cartoon text: white fill, thick dark outline, soft drop shadow. */
export function cartoonText(scene, x, y, text, size = 28, fill = '#ffffff', extra = {}) {
  return scene.add.text(x, y, text, {
    fontFamily: KIT_FONT,
    fontSize: `${size}px`,
    fontStyle: 'bold',
    color: fill,
    stroke: INK,
    strokeThickness: Math.max(4, Math.round(size * 0.22)),
    align: 'center',
    shadow: { offsetX: 0, offsetY: Math.max(2, size * 0.08), color: 'rgba(40,20,60,0.35)', blur: 0, fill: true, stroke: true },
    ...extra,
  }).setOrigin(0.5);
}

export function showLabels(scene) {
  return scene.__sproutShowLabels !== false;
}

/**
 * A cartoon sticker: the painted item with a soft shadow and (optionally) its name underneath.
 * Falls back to a coloured disc when there is no painting.
 */
export function createSticker(scene, x, y, id, size = 110, { label = '', context = null, shadow = true, labelSize = 20 } = {}) {
  const c = scene.add.container(x, y);
  if (shadow) c.add(scene.add.ellipse(0, size * 0.46, size * 0.72, size * 0.16, 0x2a1840, 0.18));
  const art = addItemArt(scene, id, 0, 0, size, size, context)
    || scene.add.circle(0, 0, size * 0.36, 0x7ed957).setStrokeStyle(5, INK_HEX);
  c.add(art);
  c.art = art;
  c.itemId = id;
  if (label && showLabels(scene)) {
    const t = cartoonText(scene, 0, size * 0.5 + 4, label, labelSize, '#ffffff', { wordWrap: { width: Math.max(90, size * 1.2) } });
    t.setOrigin(0.5, 0);
    fitText(t, Math.max(90, size * 1.2), labelSize * 2.6);
    c.add(t);
    c.labelText = t;
  }
  c.speakLabel = label;
  c.setSize(size, size);
  return c;
}

// ---------------------------------------------------------------- layout

/**
 * Screen zones shared by every mini-game, so screens are balanced top to bottom:
 * HUD (0-170), Sparky's question (180-270), the board (300-880), the tray of things
 * to drag (900-1170). Sparky stands in the bottom-left corner below the tray.
 */
export const BOARD_CY = 590;
export const TRAY_Y = 1010;

/** Evenly spaced tray spots: one row up to 4 items, two centred rows for 5+. */
export function trayLayout(n, { maxSize = 128, y = TRAY_Y } = {}) {
  if (n <= 4) {
    const size = Math.min(maxSize, (WORLD_WIDTH - 80) / n - 44);
    const gap = Math.min(size + 56, (WORLD_WIDTH - 60) / n);
    return Array.from({ length: n }, (_, i) => ({ x: WORLD_WIDTH / 2 + (i - (n - 1) / 2) * gap, y, size }));
  }
  const perRow = Math.ceil(n / 2);
  const size = Math.min(maxSize, 112, (WORLD_WIDTH - 100) / perRow - 60);
  const gap = Math.min(size + 72, (WORLD_WIDTH - 80) / perRow);
  return Array.from({ length: n }, (_, i) => {
    const row = i < perRow ? 0 : 1;
    const k = row ? i - perRow : i;
    const m = row ? n - perRow : perRow;
    return { x: WORLD_WIDTH / 2 + (k - (m - 1) / 2) * gap, y: y - 78 + row * 156, size };
  });
}

// ---------------------------------------------------------------- effects

export function burst(scene, x, y, { count = 12, spread = 110, colors = [0xffd23f, 0xff5a6e, 0x4fb3ff, 0x7ed957, 0xffffff], depth = 60 } = {}) {
  for (let i = 0; i < count; i++) {
    const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
    const d = spread * (0.55 + Math.random() * 0.6);
    const useStar = i % 3 === 0;
    const p = (useStar ? addItemArt(scene, 'star', x, y, 26, 26) : null)
      || scene.add.circle(x, y, 6 + (i % 3) * 2, colors[i % colors.length]).setStrokeStyle(2, INK_HEX);
    p.setDepth(depth);
    scene.tweens.add({
      targets: p,
      x: x + Math.cos(a) * d,
      y: y + Math.sin(a) * d - 20,
      angle: 240,
      scale: { from: p.scale, to: p.scale * 0.3 },
      alpha: { from: 1, to: 0 },
      duration: 520 + Math.random() * 220,
      ease: 'Cubic.Out',
      onComplete: () => p.destroy(),
    });
  }
}

export function popRing(scene, x, y, color = 0xffffff, radius = 70) {
  const ring = scene.add.circle(x, y, radius * 0.4).setStrokeStyle(8, color, 1).setDepth(59);
  ring.isFilled = false;
  scene.tweens.add({ targets: ring, scale: 2.4, alpha: 0, duration: 380, ease: 'Cubic.Out', onComplete: () => ring.destroy() });
}

export function puff(scene, x, y, size = 46, depth = 30) {
  const p = addItemArt(scene, 'puff', x, y, size, size) || scene.add.circle(x, y, size * 0.35, 0xffffff, 0.9);
  p.setDepth(depth).setAlpha(0.9);
  scene.tweens.add({ targets: p, y: y - 30, scale: p.scale * 1.6, alpha: 0, duration: 700, onComplete: () => p.destroy() });
}

export function squash(scene, obj, amount = 0.18) {
  if (!obj?.scene) return;
  const sx = obj.scaleX;
  const sy = obj.scaleY;
  scene.tweens.add({
    targets: obj,
    scaleX: sx * (1 + amount),
    scaleY: sy * (1 - amount),
    duration: 90,
    yoyo: true,
    ease: 'Sine.Out',
    onComplete: () => obj.setScale(sx, sy),
  });
}

export function wobble(scene, obj) {
  if (!obj?.scene) return;
  scene.tweens.add({ targets: obj, angle: { from: -12, to: 12 }, duration: 70, yoyo: true, repeat: 3, onComplete: () => obj.setAngle(0) });
}

/** Correct-answer juice: pop sound, sparkle burst, ring, small haptic. */
export function celebrateAt(scene, x, y) {
  sfx('sfx_chime', playHappySound);
  burst(scene, x, y);
  popRing(scene, x, y, 0xfff3a0);
  window.lib?.haptics?.play('tap');
}

/** Miss juice: soft boing, never harsh. */
export function softMiss(scene) {
  sfx('sfx_soft_bump', playBoopSound);
}

/** Pulsing glow ring that marks where something should go (used after misses). */
export function glowAt(scene, x, y, r = 90, depth = 3) {
  const g = scene.add.circle(x, y, r, 0xfff27a, 0.35).setDepth(depth);
  g.setStrokeStyle(6, 0xffffff, 0.9);
  scene.tweens.add({ targets: g, scale: { from: 0.9, to: 1.12 }, alpha: { from: 0.35, to: 0.75 }, yoyo: true, repeat: -1, duration: 520 });
  return g;
}

/** A cartoon pointing hand that shows the move once (no words). */
export function ghostHand(scene, fromX, fromY, toX, toY, { tap = false, depth = 70, delay = 400 } = {}) {
  scene.__lastGesture=[fromX,fromY,toX,toY,{tap,depth,delay:0}];if(scene.__hintHand?.active){scene.tweens.killTweensOf(scene.__hintHand);scene.__hintHand.destroy();}
  const hand = addItemArt(scene, 'hand', fromX + 26, fromY + 36, 92, 92)
    || scene.add.circle(fromX, fromY, 24, 0xffffff).setStrokeStyle(4, INK_HEX);
  scene.__hintHand=hand;hand.setDepth(depth).setAlpha(0);
  scene.tweens.chain({
    targets: hand,
    tweens: [
      { alpha: 1, duration: 200, delay },
      tap
        ? { scale: hand.scale * 0.85, duration: 180, yoyo: true, repeat: 1 }
        : { x: toX + 26, y: toY + 36, duration: 900, ease: 'Sine.InOut' },
      { alpha: 0, duration: 260, onComplete: () => hand.destroy() },
    ],
  });
  return hand;
}

/** Fly an object into place with an arc, then a squash. */
/**
 * Put a flung item INTO a basket/bin/sack: it hops to the rim, its label hides, it shrinks and
 * drops inside, then a small copy peeks out from behind the rim (so nothing ever covers a sign).
 */
export function dropInto(scene, obj, view, { onDone, peek = true } = {}) {
  obj.labelText?.setVisible(false);
  const art = (view.list || []).filter((o) => o.displayHeight && o.type === 'Image').sort((a, b) => b.displayHeight - a.displayHeight)[0];
  const h = art ? art.displayHeight : 160;
  const rimLocal = (art ? art.y : 0) - h * 0.3;
  const rimX = view.x;
  const rimY = view.y + rimLocal;
  flyTo(scene, obj, rimX, rimY - 30, {
    scale: obj.scale * 0.55,
    duration: 320,
    onDone: () => {
      scene.tweens.add({
        targets: obj, y: rimY + 40, scale: obj.scale * 0.5, alpha: 0, duration: 260, ease: 'Cubic.In',
        onComplete: () => {
          obj.destroy();
          if (peek && obj.itemId) {
            const n = view.__peek || 0;
            view.__peek = n + 1;
            const sz = Math.min(64, h * 0.32);
            const icon = addItemArt(scene, obj.itemId, ((n % 3) - 1) * sz * 0.55, rimLocal + sz * 0.12 - Math.floor(n / 3) * 12, sz, sz);
            if (icon) {
              const artIdx = art ? view.getIndex(art) : 0;
              view.addAt(icon, Math.max(0, artIdx)); // behind the basket art: only the top peeks out
              icon.setScale(icon.scale * 0.2);
              scene.tweens.add({ targets: icon, scale: icon.scale * 5, duration: 260, ease: 'Back.Out' });
            }
          }
          onDone?.();
        },
      });
    },
  });
}

export function flyTo(scene, obj, x, y, { scale = obj.scale, duration = 360, onDone } = {}) {
  const midY = Math.min(obj.y, y) - 90;
  const startX = obj.x;
  const startY = obj.y;
  const state = { t: 0 };
  scene.tweens.add({
    targets: state,
    t: 1,
    duration,
    ease: 'Sine.InOut',
    onUpdate: () => {
      const t = state.t;
      obj.x = startX + (x - startX) * t;
      obj.y = (1 - t) * (1 - t) * startY + 2 * (1 - t) * t * midY + t * t * y;
    },
    onComplete: () => {
      squash(scene, obj);
      onDone?.();
    },
  });
  scene.tweens.add({ targets: obj, scale, duration });
}

// ---------------------------------------------------------------- input

/**
 * Drag-or-flick. Tracks release velocity so a quick flick toward a target counts.
 * onDrop(x, y, vx, vy) returns true when the object was accepted (it then stays put).
 */
export function enableFlick(scene, obj, { onPick, onDrop, liftScale = 1.12 } = {}) {
  obj.setInteractive({ draggable: true, useHandCursor: true });
  scene.input.setDraggable(obj);
  let last = null;
  let vx = 0;
  let vy = 0;
  let baseScale = obj.scale;
  obj.on('dragstart', (pointer) => {
    baseScale = obj.scale;
    obj.setDepth(55);
    scene.tweens.killTweensOf(obj);
    scene.tweens.add({ targets: obj, scale: baseScale * liftScale, angle: -6, duration: 100 });
    last = { x: pointer.x, y: pointer.y, t: performance.now() };
    vx = 0;
    vy = 0;
    sfx('sfx_tap', playTapSound);
    if (obj.speakLabel) speak(obj.speakLabel);
    onPick?.();
  });
  obj.on('drag', (pointer, dragX, dragY) => {
    obj.x = dragX;
    obj.y = dragY;
    const now = performance.now();
    const dt = Math.max(1, now - last.t) / 1000;
    vx = vx * 0.5 + ((pointer.x - last.x) / dt) * 0.5;
    vy = vy * 0.5 + ((pointer.y - last.y) / dt) * 0.5;
    last = { x: pointer.x, y: pointer.y, t: now };
  });
  obj.on('dragend', () => {
    obj.setAngle(0);
    obj.setScale(baseScale);
    onDrop?.(obj.x, obj.y, vx, vy);
  });
}

/** Pick the target under the release point, or the one a flick is heading for. */
export function findTarget(targets, x, y, vx = 0, vy = 0) {
  const live = targets.filter((t) => !t.disabled);
  const hit = live.find((t) => Math.hypot(x - t.x, y - t.y) <= t.r);
  if (hit) return hit;
  const speed = Math.hypot(vx, vy);
  if (speed < 380) return null;
  const px = x + vx * 0.22;
  const py = y + vy * 0.22;
  let best = null;
  let bestD = Infinity;
  live.forEach((t) => {
    const d = Math.hypot(px - t.x, py - t.y);
    if (d < t.r * 1.6 && d < bestD) { best = t; bestD = d; }
  });
  return best;
}

// Run fn every frame until the layer is destroyed.
function onEveryFrame(scene, layer, fn) {
  const handler = (time, delta) => {
    if (!layer.scene) return;
    fn(time, Math.min(delta, 110) / 1000);
  };
  scene.events.on('update', handler);
  layer.once('destroy', () => scene.events.off('update', handler));
}

// ---------------------------------------------------------------- balloon / bubble pop

/**
 * Pictures float up inside balloons (or soap bubbles). Tap the right one(s) to pop.
 * choices: [{ id, label, art?, context? }]; isCorrect(id); needed = how many to find.
 */
export function createPopGame(scene, layer, {
  choices,
  isCorrect,
  needed = 1,
  kind = 'balloon',
  top = 300,
  bottom = 1120,
  speed = 46,
  onCorrect,
  onMiss,
  onDone,
}) {
  const items = [];
  const n = choices.length;
  speed *= 0.85 + 0.15 * (scene.__sproutGrade || 1); // higher levels float a little faster
  const laneW = (WORLD_WIDTH - 200) / n;
  const bodySize = n >= 5 ? 150 : 176;
  let found = 0;
  let misses = 0;
  let finished = false;
  const order = choices.map((_, i) => i).sort(() => Math.random() - 0.5);

  choices.forEach((choice, i) => {
    const lane = order[i];
    const x = 100 + laneW * (lane + 0.5);
    const startY = bottom - ((i * 230) % (bottom - top));
    const c = scene.add.container(x, startY);
    let body;
    if (kind === 'bubble') {
      body = addItemArt(scene, 'bubble', 0, 0, bodySize, bodySize) || scene.add.circle(0, 0, 80, 0xcfefff, 0.45).setStrokeStyle(4, 0xffffff);
    } else {
      body = addItemArt(scene, 'balloon', 0, 6, 170, 230)
        || scene.add.ellipse(0, 0, 150, 180, BALLOON_COLORS[i % BALLOON_COLORS.length]).setStrokeStyle(5, INK_HEX);
      if (body.setTint && body.type === 'Image') body.setTint(BALLOON_COLORS[(lane + i) % BALLOON_COLORS.length]);
    }
    const win = kind === 'bubble' ? null : scene.add.circle(0, -18, 54, 0xffffff, 0.92).setStrokeStyle(4, INK_HEX);
    const art = addItemArt(scene, choice.art || choice.id, 0, kind === 'bubble' ? -4 : -18, 92, 92, choice.context)
      || cartoonText(scene, 0, -18, '?', 40);
    c.add(win ? [body, win, art] : [body, art]);
    if (choice.label && showLabels(scene)) c.add(fitText(cartoonText(scene, 0, kind === 'bubble' ? 74 : 64, choice.label, 20), 150, 54));
    c.setSize(170, 200);
    c.setInteractive({ useHandCursor: true });
    layer.add(c);
    const item = { c, choice, x, phase: Math.random() * Math.PI * 2, speed: speed * (0.85 + Math.random() * 0.3), popped: false, misses: 0 };
    items.push(item);
    c.on('pointerdown', () => tap(item));
  });

  const showTap=()=>{const target=items.find(it=>!it.popped&&isCorrect(it.choice.id));if(target)ghostHand(scene,target.c.x,target.c.y,target.c.x,target.c.y,{tap:true,delay:0});};scene.__helpFn=showTap;layer.once('destroy',()=>{if(scene.__helpFn===showTap)scene.__helpFn=null;});scene.time.delayedCall(1100,()=>{if(layer.scene&&scene.__helpFn===showTap)showTap();});
  function popItem(item) {
    item.popped = true;
    if (item.choice.label) speak(item.choice.label);
    item.c.disableInteractive();
    celebrateAt(scene, item.c.x, item.c.y - 10);
    const artOnly = item.c.list.find((o) => o.type === 'Image' && o.frame?.name === (item.choice.art || item.choice.id)) || null;
    scene.tweens.add({
      targets: item.c,
      scale: 1.25,
      alpha: 0,
      duration: 220,
      onComplete: () => {
        onCorrect?.(item.choice, { x: item.c.x, y: item.c.y, art: artOnly });
        item.c.destroy();
      },
    });
    found += 1;
    if (found >= needed && !finished) {
      finished = true;
      scene.time.delayedCall(700, () => onDone?.());
    }
  }

  function tap(item) {
    if (item.popped || finished) return;
    if (isCorrect(item.choice.id)) {
      popItem(item);
      return;
    }
    misses += 1;
    item.misses += 1;
    softMiss(scene);
    wobble(scene, item.c);
    item.boost = 1.6;
    onMiss?.(item.choice);
    if (misses >= 2) {
      // Gentle reveal: the right balloons glow and pop themselves.
      items.filter((it) => !it.popped && isCorrect(it.choice.id)).forEach((it, k) => {
        const g = glowAt(scene, 0, -10, 95, 0);
        it.c.addAt(g, 0);
        scene.time.delayedCall(900 + k * 450, () => { if (!it.popped) popItem(it); });
      });
    }
  }

  onEveryFrame(scene, layer, (time, dt) => {
    items.forEach((it) => {
      if (it.popped) return;
      const boost = it.boost || 1;
      it.boost = Math.max(1, boost - dt);
      it.c.y -= it.speed * boost * dt;
      it.c.x = it.x + Math.sin(time / 700 + it.phase) * 16;
      it.c.angle = Math.sin(time / 600 + it.phase) * 5;
      if (it.c.y < top - 40) it.c.y = bottom + 60;
    });
  });

  return { items };
}

// ---------------------------------------------------------------- conveyor belt

/**
 * Items with faces ride a conveyor belt. Drag or flick each one into the right target.
 * Anything not picked up rides round again. targets: [{ x, y, r, accepts(item), onAccept? }]
 */
export function createConveyor(scene, layer, { items, beltY = 860, speed = 72, targets, onCorrect, onMiss, onDone, itemSize = 128 }) {
  const beltPanel = addPaintedPanel(scene, 'belt', WORLD_WIDTH / 2, beltY + 46, WORLD_WIDTH + 40, 120);
  if (beltPanel) layer.add(beltPanel);
  else {
    const g = scene.add.graphics();
    g.fillStyle(0x58607a, 1).fillRoundedRect(-20, beltY + 4, WORLD_WIDTH + 40, 84, 30);
    g.lineStyle(6, INK_HEX, 1).strokeRoundedRect(-20, beltY + 4, WORLD_WIDTH + 40, 84, 30);
    layer.add(g);
  }
  // Moving tread marks so the belt reads as moving
  const treads = [];
  for (let i = 0; i < 12; i++) {
    const t = scene.add.rectangle(i * 66, beltY + 26, 26, 8, 0xffffff, 0.35).setOrigin(0.5);
    treads.push(t);
    layer.add(t);
  }

  // Spread the items evenly round the loop so there is always something to grab.
  const loop = Math.max(WORLD_WIDTH + 200, items.length * 190);
  const spacing = loop / items.length;
  let beltSpeed = speed * (0.85 + 0.15 * (scene.__sproutGrade || 1));
  let remaining = items.length;
  const riders = items.map((item, i) => {
    const s = createSticker(scene, -120 - i * spacing, beltY - 18, item.id, itemSize, { label: item.label });
    layer.add(s);
    const rider = { s, item, onBelt: true, misses: 0, done: false, bx: 120 + WORLD_WIDTH * 0.25 - i * spacing };
    s.x = rider.bx;
    enableFlick(scene, s, {
      onPick: () => { rider.onBelt = false; },
      onDrop: (x, y, vx, vy) => drop(rider, x, y, vx, vy),
    });
    return rider;
  });

  function backToBelt(rider) {
    rider.bx = Math.min(rider.s.x, WORLD_WIDTH - 60);
    scene.tweens.add({ targets: rider.s, y: beltY - 18, x: rider.bx, duration: 300, ease: 'Back.Out', onComplete: () => { rider.onBelt = true; } });
  }

  function accept(rider, target) {
    rider.done = true;
    rider.s.disableInteractive();
    const landed = () => {
      celebrateAt(scene, target.x, target.y - 30);
      if (target.view) squash(scene, target.view, 0.12);
      target.onAccept?.(rider.item, rider.s);
      onCorrect?.(rider.item, target);
      beltSpeed = Math.min(beltSpeed * 1.1, speed * 1.8); // streak: the belt speeds up
      remaining -= 1;
      if (remaining === 0) scene.time.delayedCall(650, () => onDone?.());
    };
    if (target.view && !target.keepItems) dropInto(scene, rider.s, target.view, { peek: target.peek !== false, onDone: landed });
    else flyTo(scene, rider.s, target.x, target.y - 10, { scale: 0.62, onDone: landed });
  }

  function drop(rider, x, y, vx, vy) {
    const target = findTarget(targets, x, y, vx, vy);
    if (!target) { backToBelt(rider); return; }
    if (target.accepts(rider.item)) { accept(rider, target); return; }
    rider.misses += 1;
    softMiss(scene);
    if (target.view) wobble(scene, target.view);
    onMiss?.(rider.item, target);
    if (rider.misses >= 2) {
      const right = targets.find((t) => t.accepts(rider.item));
      if (right) {
        const g = glowAt(scene, right.x, right.y, right.r * 0.8, 2);
        layer.add(g);
        scene.time.delayedCall(700, () => { g.destroy(); accept(rider, right); });
        return;
      }
    }
    flyTo(scene, rider.s, Math.min(Math.max(x, 80), WORLD_WIDTH - 80), beltY - 18, { duration: 420, onDone: () => { rider.bx = rider.s.x; rider.onBelt = true; } });
  }

  onEveryFrame(scene, layer, (time, dt) => {
    treads.forEach((t) => {
      t.x += beltSpeed * dt;
      if (t.x > WORLD_WIDTH + 30) t.x -= 12 * 66;
    });
    riders.forEach((r) => {
      if (!r.onBelt || r.done) return;
      r.bx += beltSpeed * dt;
      if (r.bx > WORLD_WIDTH + 110) r.bx -= loop;
      r.s.x = r.bx;
      r.s.y = beltY - 18 + Math.abs(Math.sin(time / 180 + r.bx / 60)) * -4;
    });
  });

  return { riders };
}

// ---------------------------------------------------------------- order: train

/**
 * Load the pictures into the train carriages in order (first carriage is right behind the
 * engine). When all are loaded the train whistles and chugs away.
 */
export function createTrainOrder(scene, layer, { cards, y = BOARD_CY, onCorrect, onMiss, onDone, context = null }) {
  const n = cards.length;
  const engineW = 170;
  const carW = Math.min(150, (WORLD_WIDTH - 40 - engineW) / n);
  const train = scene.add.container(0, 0);
  layer.add(train);
  const engineX = 24 + engineW / 2;
  const engine = addItemArt(scene, 'engine', engineX, y - 18, engineW, 160) || scene.add.rectangle(engineX, y, engineW, 110, 0xe64b4b).setStrokeStyle(5, INK_HEX);
  if (engine.setFlipX) engine.setFlipX(true);
  train.add(engine);
  const tints = [0xffd23f, 0x4fb3ff, 0x7ed957, 0xff8fb1, 0xb57bff, 0xff9f43, 0x5ad1c4];
  const slots = [];
  for (let i = 0; i < n; i++) {
    const cx = engineX + engineW / 2 + carW * (i + 0.5) + 4;
    const car = addItemArt(scene, 'carriage', cx, y + 10, carW + 8, 120)
      || scene.add.rectangle(cx, y + 10, carW - 8, 70, 0xffffff).setStrokeStyle(5, INK_HEX);
    if (car.setTint && car.type === 'Image') car.setTint(tints[i % tints.length]);
    train.add(car);
    slots.push({ x: cx, y: y - 34, r: carW * 0.62, order: i, filled: false, car });
  }
  const glows = slots.map((s) => {
    const g = scene.add.circle(s.x, s.y, carW * 0.42, 0xfff27a, 0.55).setStrokeStyle(6, 0xffffff, 1);
    scene.tweens.add({ targets: g, alpha: { from: 0.45, to: 1 }, scale: { from: 0.92, to: 1.06 }, yoyo: true, repeat: -1, duration: 700 });
    train.addAt(g, 0);
    return g;
  });

  const shuffled = [...cards].sort((a, b) => ((a.order + 2) % n) - ((b.order + 2) % n));
  let remaining = n;
  const spots = trayLayout(n, { maxSize: 124 });
  const size = spots[0].size;
  shuffled.forEach((card, i) => {
    const hx = spots[i].x;
    const hy = spots[i].y;
    const s = createSticker(scene, hx, hy, card.id, size, { label: card.label, context, labelSize: 18 });
    layer.add(s);
    let misses = 0;
    const place = (slot) => {
      slot.filled = true;
      s.disableInteractive();
      glows[slot.order].destroy();
      flyTo(scene, s, slot.x, slot.y, {
        scale: 0.78,
        onDone: () => {
          train.add(s);
          celebrateAt(scene, slot.x, slot.y);
          squash(scene, slot.car, 0.1);
          onCorrect?.(card);
          remaining -= 1;
          if (remaining === 0) chugAway();
        },
      });
    };
    enableFlick(scene, s, {
      onDrop: (x, yy, vx, vy) => {
        const slot = findTarget(slots.filter((sl) => !sl.filled), x, yy, vx, vy);
        if (!slot) { scene.tweens.add({ targets: s, x: hx, y: hy, duration: 260, ease: 'Back.Out' }); return; }
        if (slot.order === card.order) { place(slot); return; }
        misses += 1;
        softMiss(scene);
        wobble(scene, slot.car);
        onMiss?.(card);
        if (misses >= 2) { place(slots[card.order]); return; }
        flyTo(scene, s, hx, hy, { duration: 380 });
      },
    });
  });

  function chugAway() {
    sfx('sfx_whistle', playHappySound);
    let puffTimer = scene.time.addEvent({ delay: 140, loop: true, callback: () => puff(scene, train.x + engineX - 30, y - 110, 54, 40) });
    scene.tweens.add({ targets: train, y: train.y - 4, yoyo: true, repeat: 8, duration: 90 });
    scene.tweens.add({
      targets: train,
      x: -WORLD_WIDTH - 200,
      duration: 1700,
      delay: 350,
      ease: 'Sine.In',
      onComplete: () => { puffTimer.remove(); puffTimer = null; onDone?.(); },
    });
  }
  ghostHint(scene, layer, shuffled, cards, slots, size);
  return { train, slots };
}

function ghostHint(scene, layer, shuffled, cards, slots, size) {
  const first = cards.find((c) => c.order === 0);
  const idx = shuffled.indexOf(first);
  const spot = trayLayout(shuffled.length, { maxSize: 124 })[idx];
  if (scene.__sproutHintShown) return;
  scene.__sproutHintShown = true;
  ghostHand(scene, spot.x, spot.y, slots[0].x, slots[0].y, { delay: 700 });
}

// ---------------------------------------------------------------- cycle: ferris wheel

/** Put each life-cycle stage into its gondola around the wheel; the full wheel spins. */
export function createFerrisWheel(scene, layer, { cards, cx = WORLD_WIDTH / 2, cy = BOARD_CY - 20, radius = 200, onCorrect, onMiss, onDone }) {
  const n = cards.length;
  const wheel = addUiArt(scene, 'wheel', cx, cy, radius * 2.35, radius * 2.35)
    || scene.add.circle(cx, cy, radius, 0xffffff, 0).setStrokeStyle(10, 0xff5a6e);
  layer.add(wheel);
  const gondolas = [];
  const tints = [0xffd23f, 0x4fb3ff, 0x7ed957, 0xff8fb1, 0xb57bff, 0xff9f43];
  for (let i = 0; i < n; i++) {
    const a = -Math.PI / 2 + (i * Math.PI * 2) / n;
    const gx = cx + Math.cos(a) * radius;
    const gy = cy + Math.sin(a) * radius;
    const g = scene.add.container(gx, gy);
    const cup = addItemArt(scene, 'carriage', 0, 30, 118, 84) || scene.add.rectangle(0, 30, 96, 52, 0xffffff).setStrokeStyle(5, INK_HEX);
    if (cup.setTint && cup.type === 'Image') cup.setTint(tints[i % tints.length]);
    const glow = scene.add.circle(0, 0, 48, 0xfff27a, 0.35).setStrokeStyle(4, 0xffffff, 0.8);
    scene.tweens.add({ targets: glow, alpha: { from: 0.2, to: 0.6 }, yoyo: true, repeat: -1, duration: 700 });
    g.add([glow, cup]);
    layer.add(g);
    gondolas.push({ g, a, x: gx, y: gy, r: 70, order: i, filled: false, glow, cup });
  }
  const shuffled = [...cards].sort((a, b) => ((a.order * 5 + 1) % n) - ((b.order * 5 + 1) % n));
  let remaining = n;
  const spots = trayLayout(n, { maxSize: 112, y: TRAY_Y + 20 });
  const size = spots[0].size;
  shuffled.forEach((card, i) => {
    const hx = spots[i].x;
    const hy = spots[i].y;
    const s = createSticker(scene, hx, hy, card.id, size, { label: card.label, labelSize: 17 });
    layer.add(s);
    let misses = 0;
    const place = (slot) => {
      slot.filled = true;
      s.disableInteractive();
      slot.glow.destroy();
      flyTo(scene, s, slot.x, slot.y + 4, {
        scale: 0.7,
        onDone: () => {
          layer.remove(s);
          s.setPosition(0, 4);
          slot.g.add(s);
          celebrateAt(scene, slot.x, slot.y);
          onCorrect?.(card);
          remaining -= 1;
          if (remaining === 0) spin();
        },
      });
    };
    enableFlick(scene, s, {
      onDrop: (x, y, vx, vy) => {
        const slot = findTarget(gondolas.filter((gg) => !gg.filled), x, y, vx, vy);
        if (!slot) { scene.tweens.add({ targets: s, x: hx, y: hy, duration: 260, ease: 'Back.Out' }); return; }
        if (slot.order === card.order) { place(slot); return; }
        misses += 1;
        softMiss(scene);
        wobble(scene, slot.g);
        onMiss?.(card);
        if (misses >= 2) { place(gondolas[card.order]); return; }
        flyTo(scene, s, hx, hy, { duration: 380 });
      },
    });
  });
  if (!scene.__sproutHintShown) {
    scene.__sproutHintShown = true;
    const idx = shuffled.findIndex((c) => c.order === 0);
    ghostHand(scene, WORLD_WIDTH / 2 + (idx - (n - 1) / 2) * (size + 16), 880, gondolas[0].x, gondolas[0].y, { delay: 700 });
  }

  function spin() {
    sfx('sfx_cheer', playHappySound);
    const st = { a: 0 };
    scene.tweens.add({
      targets: st,
      a: Math.PI * 2,
      duration: 2200,
      ease: 'Sine.InOut',
      onUpdate: () => {
        if (wheel.setRotation) wheel.setRotation(st.a);
        gondolas.forEach((gg) => gg.g.setPosition(cx + Math.cos(gg.a + st.a) * radius, cy + Math.sin(gg.a + st.a) * radius));
      },
      onComplete: () => onDone?.(),
    });
  }
}

// ---------------------------------------------------------------- tractor road

const BIN_ICON = { grain: 'wheat', pulse: 'lentils', veg: 'carrot', plant: 'tiny-shoot', animal: 'egg', good: 'earthworms', bad: 'pests' };

/**
 * Draw a road from the tractor to a sack; the tractor drives the crop along it.
 * Tapping a sack also works (the road draws itself), so every child can play.
 */
export function createTractorRoad(scene, layer, { bins, cards, onCorrect, onMiss, onDone, crow = false }) {
  const home = { x: 470, y: 1000 };
  const sackY = 360;
  const sackW = bins.length === 2 ? 220 : 186;
  const sacks = bins.map((b, i) => {
    const x = WORLD_WIDTH / 2 + (i - (bins.length - 1) / 2) * (bins.length === 2 ? 300 : 222);
    const c = scene.add.container(x, sackY);
    const art = addUiArt(scene, 'burlap_sack', 0, 0, sackW, sackW * 1.15)
      || scene.add.ellipse(0, 0, sackW * 0.8, sackW, 0xd2ad76).setStrokeStyle(5, INK_HEX);
    const icon = addItemArt(scene, BIN_ICON[b.id] || 'tiny-shoot', 0, 22, sackW * 0.42, sackW * 0.42);
    c.add(icon ? [art, icon] : [art]);
    if (showLabels(scene)) c.add(cartoonText(scene, 0, sackW * 0.6 + 2, b.label, 22));
    c.setSize(sackW, sackW * 1.15).setInteractive({ useHandCursor: true });
    layer.add(c);
    const t = { x, y: sackY + 30, r: sackW * 0.6, bin: b, view: c, fill: [] };
    c.on('pointerdown', () => { if (!busy && !drawing) autoRoute(t); });
    return t;
  });

  const road = scene.add.graphics();
  layer.addAt(road, 0);
  const tractor = scene.add.container(home.x, home.y);
  const tArt = addItemArt(scene, 'tractor', 0, 0, 250, 170) || scene.add.rectangle(0, 0, 200, 110, 0xe64b4b).setStrokeStyle(5, INK_HEX);
  tractor.add(tArt);
  tractor.setSize(260, 180).setInteractive({ useHandCursor: true });
  layer.add(tractor);

  const queue = [...cards];
  let current = null;
  let busy = false;
  let drawing = false;
  let points = [];
  let misses = 0;

  function loadNext() {
    current = queue.shift();
    misses = 0;
    if (!current) { scene.time.delayedCall(500, () => onDone?.()); return; }
    const s = createSticker(scene, -62, -70, current.id, 104, { label: current.label, shadow: false, labelSize: 18 });
    s.setScale(0.1);
    tractor.add(s);
    tractor.cargo = s;
    scene.tweens.add({ targets: s, scale: 1, duration: 360, ease: 'Back.Out' });
    sfx('sfx_pop', playPopSound);
  }

  function drawRoad(pts, alpha = 1) {
    road.clear();
    if (pts.length < 2) return;
    road.lineStyle(60, INK_HEX, alpha).beginPath();
    pts.forEach((p, i) => (i ? road.lineTo(p.x, p.y) : road.moveTo(p.x, p.y)));
    road.strokePath();
    road.lineStyle(48, 0x8a8f9e, alpha).beginPath();
    pts.forEach((p, i) => (i ? road.lineTo(p.x, p.y) : road.moveTo(p.x, p.y)));
    road.strokePath();
    road.fillStyle(0xffffff, alpha);
    let acc = 0;
    for (let i = 1; i < pts.length; i++) {
      const d = Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y);
      acc += d;
      if (acc > 34) { acc = 0; road.fillCircle(pts[i].x, pts[i].y, 5); }
    }
  }

  tractor.on('pointerdown', (p) => {
    if (busy || !current) return;
    drawing = true;
    points = [{ x: home.x, y: home.y - 10 }, { x: p.x, y: p.y }];
  });
  const onMove = (p) => {
    if (!drawing || !layer.scene) return;
    const last = points[points.length - 1];
    if (Math.hypot(p.x - last.x, p.y - last.y) > 14) {
      points.push({ x: p.x, y: p.y });
      drawRoad(points, 0.95);
    }
  };
  const onUp = () => {
    if (!drawing || !layer.scene) return;
    drawing = false;
    const end = points[points.length - 1];
    const sack = sacks.find((s) => Math.hypot(end.x - s.x, end.y - s.y) < s.r + 20);
    if (!sack) { fadeRoad(); return; }
    points.push({ x: sack.x, y: sack.y + 40 });
    drawRoad(points);
    drive(points, sack);
  };
  scene.input.on('pointermove', onMove);
  scene.input.on('pointerup', onUp);
  layer.once('destroy', () => {
    scene.input.off('pointermove', onMove);
    scene.input.off('pointerup', onUp);
  });

  function autoRoute(sack) {
    if (!current) return;
    const mid = { x: (home.x + sack.x) / 2 + 60, y: (home.y + sack.y) / 2 + 40 };
    const pts = [];
    for (let t = 0; t <= 1.001; t += 0.05) {
      pts.push({
        x: (1 - t) * (1 - t) * home.x + 2 * (1 - t) * t * mid.x + t * t * sack.x,
        y: (1 - t) * (1 - t) * (home.y - 10) + 2 * (1 - t) * t * mid.y + t * t * (sack.y + 40),
      });
    }
    const st = { k: 1 };
    busy = true;
    scene.tweens.add({ targets: st, k: pts.length, duration: 450, onUpdate: () => drawRoad(pts.slice(0, Math.floor(st.k))), onComplete: () => { drawRoad(pts); busy = false; drive(pts, sack); } });
  }

  function fadeRoad() {
    scene.tweens.addCounter({ from: 1, to: 0, duration: 300, onUpdate: (tw) => drawRoad(points, tw.getValue()), onComplete: () => road.clear() });
  }

  function travel(pts, onArrive) {
    const lens = [0];
    for (let i = 1; i < pts.length; i++) lens.push(lens[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y));
    const total = lens[lens.length - 1] || 1;
    const st = { d: 0 };
    let lastPuff = 0;
    sfx('sfx_tractor', playTapSound);
    scene.tweens.add({
      targets: st,
      d: total,
      duration: Math.max(600, total / 0.42),
      ease: 'Sine.InOut',
      onUpdate: () => {
        let i = 1;
        while (i < lens.length - 1 && lens[i] < st.d) i++;
        const a = pts[i - 1];
        const b = pts[i];
        const f = (st.d - lens[i - 1]) / Math.max(1, lens[i] - lens[i - 1]);
        tractor.x = a.x + (b.x - a.x) * f;
        tractor.y = a.y + (b.y - a.y) * f + 10;
        const dx = b.x - a.x;
        if (Math.abs(dx) > 2 && tArt.setFlipX) tArt.setFlipX(dx < 0);
        tractor.angle = Math.max(-12, Math.min(12, ((b.y - a.y) / Math.max(1, Math.abs(dx) + 20)) * 10));
        if (scene.time.now - lastPuff > 150) { lastPuff = scene.time.now; puff(scene, tractor.x + (tArt.flipX ? 90 : -90), tractor.y - 40, 40, 4); }
      },
      onComplete: () => { tractor.angle = 0; onArrive(); },
    });
  }

  function drive(pts, sack) {
    busy = true;
    travel(pts, () => {
      const correct = current.binId === sack.bin.id;
      if (correct) {
        const s = tractor.cargo;
        const wx = tractor.x + s.x;
        const wy = tractor.y + s.y;
        tractor.remove(s);
        s.setPosition(wx, wy);
        layer.add(s);
        flyTo(scene, s, sack.x, sack.y - 30, {
          scale: 0.5,
          onDone: () => {
            celebrateAt(scene, sack.x, sack.y - 20);
            squash(scene, sack.view, 0.12);
            scene.tweens.add({ targets: s, alpha: 0, duration: 300, onComplete: () => s.destroy() });
            // the delivered crop peeks out of the sack (the crow would love to steal it!)
            const icon = addItemArt(scene, s.itemId, (sack.fill.length % 3 - 1) * 34, -sackW * 0.42 - Math.floor(sack.fill.length / 3) * 16, 52, 52);
            if (icon) { sack.view.add(icon); sack.fill.push(icon); }
            onCorrect?.(current);
          },
        });
      } else {
        misses += 1;
        softMiss(scene);
        wobble(scene, sack.view);
        onMiss?.(current);
      }
      const back = [...pts].reverse();
      scene.time.delayedCall(correct ? 450 : 350, () => {
        travel(back, () => {
          tArt.setFlipX?.(false);
          road.clear();
          busy = false;
          if (correct) loadNext();
          else if (misses >= 2) {
            const right = sacks.find((s) => s.bin.id === current.binId);
            const g = glowAt(scene, right.x, right.y, right.r, 1);
            layer.addAt(g, 0);
            scene.time.delayedCall(700, () => { g.destroy(); autoRoute(right); });
          }
        });
      });
    });
  }

  loadNext();
  if (!scene.__sproutHintShown) {
    scene.__sproutHintShown = true;
    const right = sacks.find((s) => s.bin.id === cards[0].binId);
    if (right) ghostHand(scene, home.x, home.y - 20, right.x, right.y, { delay: 900 });
  }
  if (crow) startCrows();
  return { sacks, tractor };

  // A sneaky crow creeps in to steal from the sacks; tap it to scare it away.
  function startCrows() {
    const grade = scene.__sproutGrade || 1;
    const gap = { 1: 9000, 2: 7000, 3: 5500 }[grade] || 8000;
    const flight = { 1: 6500, 2: 5200, 3: 4200 }[grade] || 6000;
    let active = null;
    const spawn = () => {
      if (!layer.scene || active || !current) return;
      const targets = sacks.filter((s) => s.fill.length);
      if (!targets.length) return;
      const sack = targets[Math.floor(Math.random() * targets.length)];
      const fromLeft = sack.x > WORLD_WIDTH / 2;
      const crowObj = scene.add.container(fromLeft ? -90 : WORLD_WIDTH + 90, 170).setDepth(40);
      const art = addItemArt(scene, 'crow-fly', 0, 0, 130, 130) || scene.add.circle(0, 0, 40, 0x24243a);
      if (art.setFlipX) art.setFlipX(!fromLeft);
      crowObj.add(art);
      crowObj.setSize(170, 170).setInteractive({ useHandCursor: true });
      layer.add(crowObj);
      sfx('sfx_caw', playBoopSound);
      scene.tweens.add({ targets: art, y: -10, yoyo: true, repeat: -1, duration: 220 });
      active = crowObj;
      const fly = scene.tweens.add({
        targets: crowObj, x: sack.x + (fromLeft ? -40 : 40), y: sack.y - sackW * 0.55, duration: flight, ease: 'Sine.InOut',
        onComplete: () => {
          // landed: peck and pinch one crop, then flap away (no score lost)
          if (!crowObj.scene) return;
          crowObj.disableInteractive();
          art.setFrame?.('crow-walk');
          scene.tweens.add({ targets: crowObj, angle: { from: -10, to: 10 }, yoyo: true, repeat: 3, duration: 110, onComplete: () => {
            const stolen = sack.fill.pop();
            if (stolen) { sack.view.remove(stolen); stolen.setPosition(30, 30); crowObj.add(stolen); }
            wobble(scene, sack.view);
            sfx('sfx_caw', playBoopSound);
            art.setFrame?.('crow-fly');
            scene.tweens.add({ targets: crowObj, x: fromLeft ? -150 : WORLD_WIDTH + 150, y: 80, duration: 900, onComplete: () => { crowObj.destroy(); active = null; } });
          } });
        },
      });
      crowObj.on('pointerdown', () => {
        fly.stop();
        crowObj.disableInteractive();
        art.setFrame?.('crow-scared');
        speak('Shoo!');
        sfx('sfx_caw', playBoopSound);
        burst(scene, crowObj.x, crowObj.y, { count: 8, spread: 80, colors: [0x2b2b45, 0x3e3e62, 0xffffff] });
        bumpStreak(scene);
        scene.tweens.add({ targets: crowObj, x: fromLeft ? -200 : WORLD_WIDTH + 200, y: -120, angle: fromLeft ? -30 : 30, duration: 650, ease: 'Cubic.In', onComplete: () => { crowObj.destroy(); active = null; } });
      });
    };
    const timer = scene.time.addEvent({ delay: gap, loop: true, callback: spawn });
    layer.once('destroy', () => timer.remove());
  }
}

// ---------------------------------------------------------------- match pairs

/** Drag each picture onto the card it belongs with. pairs: [{ id, art, label, targetLabel, targetArt }] */
export function createMatchGame(scene, layer, { pairs, onCorrect, onMiss, onDone, top = 350 }) {
  const n = pairs.length;
  const rowH = Math.min(170, (1150 - top) / n);
  const targets = [...pairs].sort((a, b) => String(a.targetLabel).localeCompare(String(b.targetLabel))).map((p, i) => {
    const ty = top + i * rowH;
    const c = scene.add.container(500, ty);
    const card = addPaintedPanel(scene, 'frame', 0, 0, 320, rowH - 22) || scene.add.rectangle(0, 0, 290, rowH - 26, 0xffffff).setStrokeStyle(5, INK_HEX);
    c.add(card);
    const tArt = p.targetArt ? addItemArt(scene, p.targetArt, -62, 4, rowH - 34, rowH - 40) : null;
    if (tArt) c.add(tArt);
    c.add(fitText(cartoonText(scene, tArt ? 76 : 0, 6, p.targetLabel, 19, '#ffffff', { wordWrap: { width: tArt ? 120 : 260 } }), tArt ? 120 : 260, rowH - 40));
    c.speakLabel = p.targetLabel;
    layer.add(c);
    return { x: 500, y: ty, r: 150, id: p.id, view: c, filled: false };
  });
  let remaining = n;
  pairs.forEach((p, i) => {
    const hx = 180;
    const hy = top + i * rowH;
    const s = createSticker(scene, hx, hy - 10, p.art || p.id, Math.min(110, rowH - 50), { label: p.label, labelSize: 18 });
    layer.add(s);
    let misses = 0;
    const place = (t) => {
      t.filled = true;
      s.disableInteractive();
      flyTo(scene, s, t.x - 205, t.y, {
        scale: 0.85,
        onDone: () => {
          celebrateAt(scene, t.x, t.y);
          squash(scene, t.view, 0.08);
          onCorrect?.(p);
          remaining -= 1;
          if (remaining === 0) scene.time.delayedCall(600, () => onDone?.());
        },
      });
    };
    enableFlick(scene, s, {
      onDrop: (x, y, vx, vy) => {
        const t = findTarget(targets.filter((tt) => !tt.filled), x, y, vx, vy);
        if (!t) { scene.tweens.add({ targets: s, x: hx, y: hy, duration: 260, ease: 'Back.Out' }); return; }
        if (t.id === p.id) { place(t); return; }
        misses += 1;
        softMiss(scene);
        wobble(scene, t.view);
        onMiss?.(p);
        if (misses >= 2) { place(targets.find((tt) => tt.id === p.id)); return; }
        flyTo(scene, s, hx, hy, { duration: 380 });
      },
    });
  });
}

// ---------------------------------------------------------------- round runner

/**
 * Runs a round of questions. render(q, layer, api) builds one mini-game;
 * api.correct() cheers Sprout, api.miss() counts a mistake, api.done() moves on.
 * Prompts are only shown (in Sprout's speech bubble) when promptFor(q) returns text.
 */
export function runRound(scene, root, questions, callbacks, render, { promptFor = () => null, computeStars, bubble } = {}) {
  const { onProgress, onSproutCheer, onComplete } = callbacks;
  const stage = scene.add.container(0, 0);
  root.add(stage);
  if (window.__forceType) questions = [...questions].sort((a, b) => (b.type === window.__forceType) - (a.type === window.__forceType)); // test hook
  let qIndex = Math.max(0,Math.min(questions.length-1,scene.__resumeRound||0));scene.__resumeRound=0;
  let mistakes = 0;
  const show = () => {
    scene.__lastGesture=null;scene.__helpFn=null;scene.__hintHand?.destroy();stage.removeAll(true);
    if (qIndex >= questions.length) {
      onProgress?.(questions.length, questions.length);
      onComplete(computeStars(mistakes), mistakes);
      return;
    }
    const q = questions[qIndex];
    onProgress?.(qIndex, questions.length);
    const layer = scene.add.container(0, 0);
    stage.add(layer);
    const text = promptFor(q);
    if (text && bubble) layer.add(bubble(scene, 214, text));
    let finished = false;
    render(q, layer, {
      correct: () => { onSproutCheer?.(); bumpStreak(scene); },
      miss: () => { mistakes += 1; resetStreak(scene); },
      done: () => {
        if (finished) return;
        finished = true;
        qIndex += 1;
        scene.time.delayedCall(650, show);
      },
      index: qIndex,
    });
  };
  show();
}

// ---------------------------------------------------------------- layout helpers

/** Shrink a text object until it fits inside maxW x maxH (wrapping first). */
export function fitText(text, maxW, maxH = Infinity, minSize = 12) {
  if (!text?.style) return text;
  let size = parseInt(text.style.fontSize, 10) || 20;
  text.setWordWrapWidth(maxW, true);
  while ((text.width > maxW || text.height > maxH) && size > minSize) {
    size -= 1;
    text.setFontSize(size);
    text.setStroke(INK, Math.max(3, Math.round(size * 0.22)));
  }
  return text;
}

/**
 * A terracotta pot with soil and a plant growing out of the soil.
 * (x, y) is the centre of the pot; potW its width. Returns { container, setPlant(id, height, opts) }.
 */
export function createPottedPlant(scene, x, y, potW, plantId = null, plantH = 140, { context = null } = {}) {
  const c = scene.add.container(x, y);
  const potH = potW * 0.97;
  const pot = addItemArt(scene, 'pot', 0, 0, potW, potH) || scene.add.rectangle(0, 0, potW * 0.8, potH * 0.8, 0xe0773f).setStrokeStyle(6, INK_HEX);
  const rimY = -potH / 2 + potH * 0.16;
  const soil = scene.add.ellipse(0, rimY, potW * 0.74, potH * 0.13, 0x6b3f1f);
  const soilHi = scene.add.ellipse(-potW * 0.08, rimY - 2, potW * 0.34, potH * 0.05, 0x8a5530);
  const holder = scene.add.container(0, rimY + potH * 0.03);
  c.add([pot, soil, soilHi, holder]);
  c.potW = potW;
  c.potH = potH;
  c.rimY = rimY;
  c.potArt = pot;
  const setPlant = (id, h = plantH, opts = {}) => {
    holder.removeAll(true);
    if (!id) return null;
    const p = addItemArt(scene, id, 0, 0, h * 1.05, h, opts.context ?? context);
    if (!p) return null;
    p.setOrigin(0.5, 0.97);
    holder.add(p);
    if (opts.grow) {
      const sc = p.scale;
      p.setScale(sc * 0.3);
      scene.tweens.add({ targets: p, scale: sc, duration: 520, ease: 'Back.Out' });
    }
    if (opts.tint != null) p.setTint(opts.tint);
    c.plant = p;
    return p;
  };
  setPlant(plantId, plantH);
  c.setPlant = setPlant;
  c.holder = holder;
  return c;
}


// ---------------------------------------------------------------- catch game

/**
 * Falling-catch action game: slide the catcher (drag anywhere on the screen) to catch the good
 * things falling from the sky. Catching a wrong one is just a soft bump. Missed good ones fall
 * again later, so there is no way to lose. A row of slots at the top fills as you catch.
 */
export function createCatchGame(scene, layer, {
  catcher = 'harvest', catcherSize = 170, items, isGood, needed = 5, y = 985, speed = 190,
  slotTop = 330, spawnY = null, onCorrect, onMiss, onDone, hint = true,
} = {}) {
  // own container, so the game cleans up even when the caller only empties its parent
  const parent = layer;
  layer = scene.add.container(0, 0);
  parent.add(layer);
  const grade = scene.__sproutGrade || 1;
  let fall = speed * (0.85 + grade * 0.12);
  let gap = 1050 - grade * 90;
  let goodChance = 0.6;
  let caught = 0;
  let bad = 0;
  let finished = false;
  const falling = [];

  const goodItems = items.filter((it) => isGood(it));
  const slots = [];
  for (let i = 0; i < needed; i++) {
    const sx = WORLD_WIDTH / 2 + (i - (needed - 1) / 2) * 76;
    const ring = scene.add.circle(sx, slotTop, 32, 0xffffff, 0.55).setStrokeStyle(5, INK_HEX, 0.5);
    layer.add(ring);
    slots.push({ x: sx, ring });
  }

  const c = createSticker(scene, WORLD_WIDTH / 2, y, catcher, catcherSize, { shadow: true });
  layer.add(c);
  const move = (p) => {
    if (finished || !p.isDown) return;
    c.x = Math.min(WORLD_WIDTH - 90, Math.max(180, p.x));
  };
  scene.input.on('pointermove', move);
  scene.input.on('pointerdown', move);

  const spawn = () => {
    if (finished || !layer.scene) return;
    const wantGood = Math.random() < goodChance;
    const pool = wantGood ? goodItems : items.filter((it) => !isGood(it));
    const it = (pool.length ? pool : items)[Math.floor(Math.random() * (pool.length ? pool.length : items.length))];
    const s = createSticker(scene, 190 + Math.random() * (WORLD_WIDTH - 290), spawnY ?? slotTop + 60, it.art || it.id, 96, { shadow: false });
    s.item = it;
    s.vy = fall * (0.85 + Math.random() * 0.3);
    s.spin = (Math.random() - 0.5) * 90;
    s.setScale(0.2);
    scene.tweens.add({ targets: s, scale: 1, duration: 220, ease: 'Back.Out' });
    layer.add(s);
    falling.push(s);
  };
  const timer = scene.time.addEvent({ delay: gap, loop: true, callback: spawn });
  scene.time.delayedCall(250, spawn);

  const fillSlot = (s) => {
    const slot = slots[caught - 1];
    if (!slot) return;
    const icon = addItemArt(scene, s.item.art || s.item.id, slot.x, slotTop, 54, 54);
    if (icon) {
      layer.add(icon);
      icon.setScale(icon.scale * 0.2);
      scene.tweens.add({ targets: icon, scale: icon.scale * 5, duration: 260, ease: 'Back.Out' });
    }
    slot.ring.setFillStyle(0xfff27a, 0.9);
  };

  const tick = (_t, dtMs) => {
    if (!layer.scene) return;
    const dt = Math.min(dtMs, 60) / 1000;
    for (let i = falling.length - 1; i >= 0; i--) {
      const s = falling[i];
      if (!s || !s.scene) { if (s) falling.splice(i, 1); continue; }
      s.y += s.vy * dt;
      s.angle += s.spin * dt;
      const inCatcher = Math.abs(s.x - c.x) < catcherSize * 0.5 && s.y > y - catcherSize * 0.55 && s.y < y - 5;
      if (inCatcher && !finished) {
        falling.splice(i, 1);
        if (isGood(s.item)) {
          caught += 1;
          sfx('sfx_pop', null);
          burst(scene, s.x, y - 60, { count: 6, spread: 60 });
          squash(scene, c, 0.12);
          fillSlot(s);
          s.destroy();
          onCorrect?.(s.item);
          if (caught >= needed) { win(); return; }
        } else {
          bad += 1;
          softMiss(scene);
          wobble(scene, c);
          scene.tweens.add({ targets: s, y: s.y - 160, x: s.x + (s.x > c.x ? 120 : -120), alpha: 0, angle: 200, duration: 450, onComplete: () => s.destroy() });
          onMiss?.(s.item);
          // adaptive: after a couple of wrong catches it gets gentler
          if (bad >= 2) { goodChance = 0.8; fall *= 0.85; }
        }
        continue;
      }
      if (s.y > WORLD_HEIGHT + 60) { falling.splice(i, 1); s.destroy(); }
    }
  };
  scene.events.on('update', tick);

  function win() {
    finished = true;
    timer.remove();
    falling.forEach((s) => scene.tweens.add({ targets: s, alpha: 0, duration: 250, onComplete: () => s.destroy() }));
    falling.length = 0;
    celebrateAt(scene, c.x, y - 80);
    scene.time.delayedCall(700, () => onDone?.());
  }

  layer.once('destroy', () => {
    finished = true;
    timer.remove();
    scene.events.off('update', tick);
    scene.input.off('pointermove', move);
    scene.input.off('pointerdown', move);
  });

  if (hint) ghostHand(scene, WORLD_WIDTH / 2 - 150, y, WORLD_WIDTH / 2 + 150, y, { delay: 900 });
  return { catcher: c };
}

// ---------------------------------------------------------------- streak / combo

/** Count right answers in a row; from 2 in a row show a big combo badge. */
export function bumpStreak(scene) {
  scene.__streak = (scene.__streak || 0) + 1;
  const n = scene.__streak;
  if (n < 2) return n;
  if (n === 3 || n === 5 || n % 5 === 0) sfx('sfx_combo', null);
  // Sits up in the top bar beside the progress stars, so it never covers a basket or a crate.
  const BX = WORLD_WIDTH - 150;
  const BY = 142;
  const c = scene.add.container(BX, BY).setDepth(70);
  const glow = addItemArt(scene, 'sparkle', 0, 0, 92, 92);
  const t = cartoonText(scene, 0, 0, `x${n}`, 40, n >= 4 ? '#ffd23f' : '#ffffff');
  if (glow) c.add(glow);
  c.add(t);
  c.setScale(0.2);
  scene.tweens.add({ targets: c, scale: 1, angle: { from: -20, to: 0 }, duration: 260, ease: 'Back.Out' });
  if (glow) scene.tweens.add({ targets: glow, angle: 120, duration: 900 });
  scene.tweens.add({ targets: c, alpha: 0, y: BY - 30, delay: 750, duration: 350, onComplete: () => c.destroy() });
  if (n >= 3) burst(scene, BX, BY, { count: 8, spread: 70 });
  return n;
}

export function resetStreak(scene) {
  scene.__streak = 0;
}
