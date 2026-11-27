// Farm Beds as real mini-games:
//  - parts-drag       -> Plant Jigsaw: snap roots, stem, leaves, flower, fruit and seed into the plant shape
//  - part-quiz        -> Balloon Pop: pop the part that does the job
//  - part-jobs        -> Match: drag each part to its job
//  - simulate-compare -> Plant Care: tap rain clouds to water, tap the sun to move the shade,
//                        tap the big sun to start a new day; then tap the happy plant (or pop what went wrong)
import { WORLD_WIDTH } from './lab-state.js';
import {
  computeStarsFromMistakes,
  getFarmBedsRound,
  createPotSimState,
  getPotHealth,
  stepPotSimDay,
} from './plant-lab-data.js';
import { playCelebrationSound } from './sound.js';
import { createSproutQuestionBubble } from './ui-components.js';
import { addItemArt } from './painted-art.js';
import {
  runRound,
  createPopGame,
  createMatchGame,
  createSticker,
  enableFlick,
  findTarget,
  celebrateAt,
  softMiss,
  squash,
  wobble,
  flyTo,
  glowAt,
  ghostHand,
  cartoonText,
  createPottedPlant,
  INK_HEX,
  trayLayout,
  TRAY_Y,
} from './game-kit.js';

// Where each piece of the jigsaw plant sits, and which painting it uses.
const PLANT_LAYOUT = {
  roots: { x: 360, y: 790, w: 250, h: 190, art: 'roots', depth: 0 },
  stem: { x: 360, y: 550, w: 90, h: 340, art: 'stem', depth: 1 },
  leaves: { x: 360, y: 560, w: 300, h: 190, art: 'leaves', depth: 2 },
  fruit: { x: 478, y: 650, w: 112, h: 112, art: 'tomato', depth: 3 },
  seed: { x: 238, y: 670, w: 90, h: 90, art: 'dry-seed', depth: 3 },
  flower: { x: 360, y: 370, w: 180, h: 180, art: 'flower', depth: 4 },
};
const JOB_ART = { roots: 'water', leaves: 'sun-face', flower: 'dry-seed', stem: 'water-step' };

export function buildFarmBedsLab(scene, root, grade, subText, callbacks) {
  const { questionsPerRound = 5, growDays = 5, showLabels = true, difficulty = 'normal' } = callbacks;
  scene.__sproutShowLabels = showLabels;
  subText.setText('');
  const questions = getFarmBedsRound(grade, questionsPerRound, growDays);

  runRound(scene, root, questions, {
    ...callbacks,
    onComplete: (stars, mistakes) => { playCelebrationSound(); callbacks.onComplete(stars, mistakes); },
  }, (q, layer, api) => {
    const hooks = { onCorrect: () => api.correct(), onMiss: () => api.miss(), onDone: () => api.done() };
    if (q.type === 'parts-drag') return plantJigsaw(scene, layer, q, hooks, api.index === 0);
    if (q.type === 'part-quiz') {
      return createPopGame(scene, layer, { choices: q.choices, isCorrect: (id) => id === q.correctId, top: 340, ...hooks });
    }
    if (q.type === 'part-jobs') {
      return createMatchGame(scene, layer, {
        pairs: q.pairs.map((p) => ({ id: p.id, art: p.id, label: p.partLabel, targetLabel: p.jobLabel, targetArt: JOB_ART[p.id] })),
        top: 350,
        ...hooks,
      });
    }
    if (q.type === 'simulate-compare') return plantCare(scene, layer, q, hooks, difficulty === 'easy');
    return api.done();
  }, {
    computeStars: computeStarsFromMistakes,
    bubble: createSproutQuestionBubble,
    promptFor: (q) => (q.type === 'part-quiz' || q.type === 'part-jobs' ? q.prompt : null),
  });
}

// ------------------------------------------------------------ plant jigsaw

function plantJigsaw(scene, layer, q, hooks, firstQuestion) {
  const soil = addItemArt(scene, 'soil', 360, 730, 470, 150) || scene.add.ellipse(360, 730, 440, 110, 0x7a4b2a).setStrokeStyle(6, INK_HEX);
  layer.add(soil);
  const parts = q.parts.filter((p) => PLANT_LAYOUT[p.id]);
  const order = [...parts].sort((a, b) => PLANT_LAYOUT[a.id].depth - PLANT_LAYOUT[b.id].depth);
  const plant = scene.add.container(0, 0);
  layer.add(plant);
  const depthLayers = [0, 1, 2, 3, 4].map(() => scene.add.container(0, 0));
  plant.add(depthLayers);

  const targets = order.map((p) => {
    const L = PLANT_LAYOUT[p.id];
    const ghost = addItemArt(scene, L.art, L.x, L.y, L.w, L.h);
    if (ghost) {
      ghost.setTintFill(0x3b2450).setAlpha(0.42);
      depthLayers[L.depth].add(ghost);
      scene.tweens.add({ targets: ghost, alpha: { from: 0.32, to: 0.55 }, yoyo: true, repeat: -1, duration: 750 });
    }
    const ring = scene.add.circle(L.x, L.y, Math.min(L.w, L.h) * 0.32 + 18, 0xffffff, 0).setStrokeStyle(5, 0xffffff, 0.9);
    layer.add(ring);
    scene.tweens.add({ targets: ring, scale: { from: 0.9, to: 1.1 }, alpha: { from: 0.4, to: 1 }, yoyo: true, repeat: -1, duration: 650 });
    return { id: p.id, x: L.x, y: L.y, r: Math.max(L.w, L.h) * 0.55, ghost, ring, label: p.label };
  });

  let remaining = parts.length;
  const n = parts.length;
  const spots = trayLayout(n, { maxSize: 120, y: TRAY_Y + 20 });
  const size = spots[0].size;
  const shuffled = [...parts].sort(() => Math.random() - 0.5);
  shuffled.forEach((p, i) => {
    const L = PLANT_LAYOUT[p.id];
    const hx = spots[i].x;
    const hy = spots[i].y;
    const s = createSticker(scene, hx, hy, L.art, size, { label: p.label, labelSize: 18 });
    layer.add(s);
    let misses = 0;
    const place = (t) => {
      t.done = true;
      s.disableInteractive();
      flyTo(scene, s, t.x, t.y, {
        duration: 320,
        onDone: () => {
          s.destroy();
          const real = addItemArt(scene, L.art, t.x, t.y, L.w, L.h);
          if (t.ghost) t.ghost.destroy();
          if (t.ring) t.ring.destroy();
          if (real) {
            depthLayers[L.depth].add(real);
            const sc = real.scale;
            real.setScale(sc * 0.4);
            scene.tweens.add({ targets: real, scale: sc, duration: 380, ease: 'Back.Out' });
          }
          if (scene.__sproutShowLabels !== false) {
            const tagX = t.x < 360 ? t.x - L.w * 0.5 - 10 : t.x + L.w * 0.5 + 10;
            const tag = cartoonText(scene, Math.max(80, Math.min(640, tagX)), t.y, p.label, 22);
            layer.add(tag);
            tag.setScale(0);
            scene.tweens.add({ targets: tag, scale: 1, duration: 300, ease: 'Back.Out' });
          }
          celebrateAt(scene, t.x, t.y);
          hooks.onCorrect();
          remaining -= 1;
          if (remaining === 0) {
            scene.tweens.add({ targets: plant, angle: { from: -3, to: 3 }, yoyo: true, repeat: 3, duration: 160 });
            scene.time.delayedCall(900, hooks.onDone);
          }
        },
      });
    };
    enableFlick(scene, s, {
      onDrop: (x, y, vx, vy) => {
        const t = findTarget(targets.filter((tt) => !tt.done), x, y, vx, vy);
        if (!t) { scene.tweens.add({ targets: s, x: hx, y: hy, duration: 260, ease: 'Back.Out' }); return; }
        if (t.id === p.id) { place(t); return; }
        misses += 1;
        softMiss(scene);
        hooks.onMiss();
        if (misses >= 2) { place(targets.find((tt) => tt.id === p.id)); return; }
        flyTo(scene, s, hx, hy, { duration: 380 });
      },
    });
  });
  if (firstQuestion) {
    const first = shuffled[0];
    const i = 0;
    const L = PLANT_LAYOUT[first.id];
    ghostHand(scene, spots[i].x, spots[i].y, L.x, L.y, { delay: 900 });
  }
}

// ------------------------------------------------------------ plant care

function plantArtFor(health, day, lastDay) {
  if (health === 'droopy') return 'droopy';
  if (health === 'pale') return 'pale';
  if (health === 'soggy') return 'soggy';
  if (health === 'crowded') return 'crowded';
  if (health === 'no-soil') return 'dry-seed';
  if (day <= 1) return 'tiny-shoot';
  return day >= lastDay ? 'flowering-plant' : 'young-plant';
}

function createCarePot(scene, layer, x, initial, targetDays, controls = []) {
  let pot = createPotSimState(initial);
  const c = createPottedPlant(scene, x, 680, 180, null);
  layer.add(c);
  const potArt = c.potArt;
  const potBase = potArt.scale;

  // Rain cloud: tap to water (cycles dry -> watered -> soggy when there is room for more)
  const cloud = scene.add.container(x - 56, 330);
  const cloudArt = addItemArt(scene, 'cloud-rain', 0, 0, 120, 120) || scene.add.ellipse(0, 0, 110, 70, 0xffffff).setStrokeStyle(5, INK_HEX);
  cloud.add(cloudArt);
  cloud.setSize(130, 130).setInteractive({ useHandCursor: true });
  // Sun: tap to toggle sun / shade
  const sun = scene.add.container(x + 64, 330);
  const sunArt = addItemArt(scene, 'sun-face', 0, 0, 110, 110) || scene.add.circle(0, 0, 50, 0xffd23f).setStrokeStyle(5, INK_HEX);
  const shade = addItemArt(scene, 'cloud-shade', 6, 14, 110, 90) || scene.add.ellipse(6, 14, 100, 60, 0x9aa3b5).setStrokeStyle(5, INK_HEX);
  sun.add([sunArt, shade]);
  sun.setSize(130, 130).setInteractive({ useHandCursor: true });
  layer.add([cloud, sun]);
  scene.tweens.add({ targets: [cloud, sun], y: '-=8', yoyo: true, repeat: -1, duration: 1100, ease: 'Sine.InOut' });

  // Little icons under the pot: water level and light
  const status = scene.add.container(x, 808);
  layer.add(status);

  const refresh = (grow = false) => {
    const health = getPotHealth(pot);
    const art = plantArtFor(health, pot.day, targetDays);
    const size = 120 + (pot.day - 1) * 22;
    // A cramped pot is drawn smaller; the crowded seedlings already come in their own little pot.
    c.setScale(pot.space ? 1 : 0.78);
    if (art === 'crowded') {
      c.setPlant(null);
      potArt.setVisible(false);
      c.list.forEach((o) => { if (o.type === 'Ellipse') o.setVisible(false); });
      const cr = addItemArt(scene, 'crowded', 0, 0, 180, 190);
      if (cr) { c.holder.add(cr); cr.setY(40); }
    } else {
      potArt.setVisible(true);
      c.list.forEach((o) => { if (o.type === 'Ellipse') o.setVisible(true); });
      c.setPlant(art, size, { grow });
    }
    void potBase;
    shade.setVisible(!pot.light);
    status.removeAll(true);
    for (let i = 0; i < 2; i++) {
      const drop = addItemArt(scene, 'water', -40 + i * 40, 0, 36, 36);
      if (drop) {
        if (i >= pot.water) drop.setTintFill(0xd9d4e8).setAlpha(0.6);
        status.add(drop);
      }
    }
    const light = addItemArt(scene, pot.light ? 'sun-face' : 'cloud-shade', 46, 0, 40, 40);
    if (light) status.add(light);
    return health;
  };

  cloud.on('pointerdown', () => {
    if (c.locked) return;
    const maxWater = controls.includes('space') ? 2 : 1;
    pot = { ...pot, water: (pot.water + 1) % (maxWater + 1) };
    squash(scene, cloud, 0.15);
    rainOn(scene, layer, x, 360);
    refresh();
  });
  sun.on('pointerdown', () => {
    if (c.locked) return;
    pot = { ...pot, light: !pot.light };
    squash(scene, sun, 0.15);
    refresh();
  });

  refresh();
  return {
    container: c,
    get pot() { return pot; },
    nextDay() { pot = stepPotSimDay(pot, targetDays); return refresh(true); },
    lock() { c.locked = true; cloud.disableInteractive(); sun.disableInteractive(); scene.tweens.add({ targets: [cloud, sun, status], alpha: 0, duration: 300 }); },
  };
}

function rainOn(scene, layer, x, y) {
  for (let i = 0; i < 9; i++) {
    const d = addItemArt(scene, 'water', x - 50 + (i % 5) * 25, y + (i % 3) * 14, 22, 22) || scene.add.circle(x, y, 6, 0x4fb3ff);
    layer.add(d);
    scene.tweens.add({ targets: d, y: 560 + (i % 3) * 10, alpha: { from: 1, to: 0.2 }, duration: 520 + i * 30, delay: i * 40, onComplete: () => d.destroy() });
  }
}

function plantCare(scene, layer, q, hooks, easy) {
  const left = createCarePot(scene, layer, 190, q.leftInitial, q.targetDays, q.controls);
  const right = createCarePot(scene, layer, 530, q.rightInitial, q.targetDays, q.controls);
  let day = 1;

  // Day counter: a row of little suns that light up (no numbers needed)
  const suns = [];
  for (let i = 0; i < q.targetDays; i++) {
    const s = addItemArt(scene, 'sun-face', WORLD_WIDTH / 2 + (i - (q.targetDays - 1) / 2) * 52, 228, 44, 44);
    if (s) {
      if (i >= day) s.setTintFill(0xe2dcef).setAlpha(0.7);
      suns.push(s);
      layer.add(s);
    }
  }

  // Big "new day" sun button
  const dayBtn = scene.add.container(WORLD_WIDTH / 2, 960);
  const bigSun = addItemArt(scene, 'sun-face', 0, 0, 170, 170) || scene.add.circle(0, 0, 80, 0xffd23f).setStrokeStyle(6, INK_HEX);
  dayBtn.add(bigSun);
  dayBtn.setSize(180, 180).setInteractive({ useHandCursor: true });
  layer.add(dayBtn);
  scene.tweens.add({ targets: dayBtn, angle: { from: -6, to: 6 }, yoyo: true, repeat: -1, duration: 900 });
  ghostHand(scene, WORLD_WIDTH / 2, 960, WORLD_WIDTH / 2, 960, { tap: true, delay: 1400 });

  const night = scene.add.rectangle(WORLD_WIDTH / 2, 640, WORLD_WIDTH, 1280, 0x1d1745, 0).setDepth(45);
  layer.add(night);

  dayBtn.on('pointerdown', () => {
    if (day >= q.targetDays) return;
    squash(scene, dayBtn, 0.18);
    scene.tweens.add({ targets: night, fillAlpha: 0.45, duration: 220, yoyo: true, hold: 120 });
    scene.time.delayedCall(260, () => {
      left.nextDay();
      right.nextDay();
      day += 1;
      suns[day - 1]?.clearTint().setAlpha(1);
      if (suns[day - 1]) squash(scene, suns[day - 1], 0.3);
      if (day >= q.targetDays) finishDays();
    });
  });

  function finishDays() {
    dayBtn.disableInteractive();
    scene.tweens.add({ targets: dayBtn, alpha: 0, scale: 0.5, duration: 300 });
    left.lock();
    right.lock();
    if (q.questionMode === 'what-went-wrong') {
      layer.add(createSproutQuestionBubble(scene, 214, 'What went wrong?'));
      scene.tweens.add({ targets: [left.container, right.container], y: 520, scale: 0.78, duration: 400 });
      createPopGame(scene, layer, {
        choices: q.wrongChoices.map((c) => ({ ...c, art: c.id })),
        isCorrect: (id) => id === q.wrongProblemId,
        top: 700,
        bottom: 1060,
        speed: 30,
        onCorrect: hooks.onCorrect,
        onMiss: hooks.onMiss,
        onDone: hooks.onDone,
      });
      return;
    }
    // pick-happy: tap the plant that is thriving
    layer.add(createSproutQuestionBubble(scene, 214, 'Which plant is happy?'));
    const pots = [left, right];
    let misses = 0;
    let solved = false;
    pots.forEach((p) => {
      const happy = getPotHealth(p.pot) === 'happy';
      const hit = scene.add.zone(0, -60, 230, 340).setInteractive({ useHandCursor: true });
      p.container.add(hit);
      hit.on('pointerdown', () => {
        if (solved) return;
        if (happy) {
          solved = true;
          celebrateAt(scene, p.container.x, 520);
          squash(scene, p.container, 0.12);
          hooks.onCorrect();
          scene.time.delayedCall(700, hooks.onDone);
          return;
        }
        misses += 1;
        softMiss(scene);
        wobble(scene, p.container);
        hooks.onMiss();
        if (misses >= 2 || easy) {
          const good = pots.find((pp) => getPotHealth(pp.pot) === 'happy');
          if (good) {
            const g = glowAt(scene, good.container.x, 560, 140, 1);
            layer.addAt(g, 0);
            if (misses >= 2) {
              solved = true;
              scene.time.delayedCall(900, () => { celebrateAt(scene, good.container.x, 520); hooks.onDone(); });
            }
          }
        }
      });
    });
  }
}
