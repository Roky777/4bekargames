// "Grow a Plant!" adventure, played as a chain of little games (no question buttons):
// 1. PLANT  - tap a seed to drop it in the pot, then load the planting steps onto the farm train
// 2. CARE   - each day the plant shows what it needs: drag the watering can, swipe the shade cloud away,
//             pull the weeds out, or squash the bug. Wrong tool = soft bump and the real problem glows.
// 3. DIARY  - put the photos of the plant growing into the album in order (Level 3 also measures it)
// 4. HARVEST- tug the plant out of the soil, flick each part into the right basket, pop the food balloon
import { WORLD_WIDTH } from './lab-state.js';
import {
  GROW_SEED_CATALOG,
  PLANT_DIARY_STAGES,
  computeStarsFromMistakes,
  getSeedChoicesForGrade,
  getNurtureDays,
} from './plant-lab-data.js';
import { playCelebrationSound, sfx, playPopSound, speak } from './sound.js';
import { createDropSlotContainer, createWovenBasketTarget, createSproutQuestionBubble } from './ui-components.js';
import { addItemArt } from './painted-art.js';
import {
  createTrainOrder,
  createPopGame,
  createCatchGame,
  createSticker,
  createPottedPlant,
  enableFlick,
  findTarget,
  celebrateAt,
  softMiss,
  burst,
  puff,
  squash,
  wobble,
  flyTo,
  dropInto,
  glowAt,
  ghostHand,
  cartoonText,
  fitText,
  bumpStreak,
  resetStreak,
  INK_HEX,
} from './game-kit.js';

const FOOD_ART = {
  'Sunflower Oil': 'sunflower-head', Bread: 'bread', Dal: 'dal', 'Bean Soup': 'beans',
  Popcorn: 'popcorn', Clothes: 'shirt', 'Tomato Sauce': 'tomato',
};
const HARVEST_STYLE = { tomato: 'pick', bean: 'pick', cotton: 'pick', wheat: 'cut', lentil: 'cut', maize: 'cut', sunflower: 'shake' };
const CROP_ART = { tomato: 'tomato', bean: 'beans', cotton: 'cotton', wheat: 'wheat', lentil: 'lentils', maize: 'maize', sunflower: 'sunflower-seed' };
const STEP_ART = { dig: 'prepare-soil', drop: 'sow-seeds', cover: 'soil', water: 'water-step' };
const STAGE_ART = { seed: 'dry-seed', sprout: 'tiny-shoot', 'young-plant': 'young-plant', flowering: 'flowering-plant' };

export function buildGrowPlantStory(scene, root, grade, unlockedSeeds, subText, callbacks) {
  const { growDays = 5, onProgress, onSproutCheer, onComplete } = callbacks;
  let species = GROW_SEED_CATALOG.sunflower;
  let mistakes = 0;
  scene.__sproutShowLabels = callbacks.showLabels !== false;
  subText.setText('');

  const stage = scene.add.container(0, 0);
  root.add(stage);
  const fresh = () => {
    stage.removeAll(true);
    const layer = scene.add.container(0, 0);
    stage.add(layer);
    return layer;
  };
  const good = () => { bumpStreak(scene); onSproutCheer?.(); };
  const miss = () => { mistakes += 1; resetStreak(scene); };

  // ---------------------------------------------------------------- 1. plant
  function pickSeed() {
    const layer = fresh();
    onProgress?.(0, 4);
    layer.add(createSproutQuestionBubble(scene, 214, 'Pick a seed to grow!'));
    const pot = createPottedPlant(scene, WORLD_WIDTH / 2, 960, 230);
    layer.add(pot);
    const choices = getSeedChoicesForGrade(grade, unlockedSeeds);
    const perRow = choices.length <= 3 ? choices.length : 4;
    const tile = choices.length <= 3 ? 190 : 150;
    choices.forEach((sp, i) => {
      const row = Math.floor(i / perRow);
      const inRow = Math.min(perRow, choices.length - row * perRow);
      const col = i % perRow;
      const x = WORLD_WIDTH / 2 + (col - (inRow - 1) / 2) * (tile + 14);
      const y = (choices.length <= 3 ? 560 : 440) + row * (tile + 60);
      const s = createSticker(scene, x, y, sp.id, tile, { label: sp.name, context: 'grown', labelSize: 22 });
      layer.add(s);
      scene.tweens.add({ targets: s, y: y - 8, yoyo: true, repeat: -1, duration: 700 + i * 90, ease: 'Sine.InOut' });
      s.setInteractive({ useHandCursor: true });
      s.on('pointerdown', () => {
        species = sp;
        speak(sp.name);
        layer.list.forEach((o) => o.disableInteractive?.());
        const packet = addItemArt(scene, 'dry-seed', x, y, 70, 70);
        if (packet) layer.add(packet);
        scene.tweens.add({ targets: s, scale: 1.2, alpha: 0.2, duration: 300 });
        if (packet) {
          flyTo(scene, packet, WORLD_WIDTH / 2, 960 + pot.rimY, {
            duration: 520,
            onDone: () => {
              packet.destroy();
              squash(scene, pot, 0.12);
              celebrateAt(scene, WORLD_WIDTH / 2, 900);
              good();
              scene.time.delayedCall(700, plantSteps);
            },
          });
        } else scene.time.delayedCall(400, plantSteps);
      });
    });
  }

  function plantSteps() {
    const layer = fresh();
    const steps = [
      { id: 'dig', label: 'Dig', order: 0 },
      { id: 'drop', label: 'Drop seed', order: 1 },
      { id: 'cover', label: 'Cover', order: 2 },
      { id: 'water', label: 'Water', order: 3 },
    ];
    createTrainOrder(scene, layer, {
      cards: steps.map((st) => ({ id: STEP_ART[st.id], label: st.label, order: st.order })),
      onCorrect: good,
      onMiss: miss,
      onDone: () => scene.time.delayedCall(300, care),
    });
  }

  // ---------------------------------------------------------------- 2. care
  function care() {
    const layer = fresh();
    onProgress?.(1, 4);
    const days = scene.__forceDays || getNurtureDays(grade, growDays);
    let dayIdx = 0;
    const POT = { x: WORLD_WIDTH / 2, y: 780 };
    const stageFor = (i) => (i <= 0 ? 'tiny-shoot' : i >= days.length - 1 ? 'flowering-plant' : 'young-plant');
    const heightFor = (i) => Math.min(310, 170 + i * 36);

    // Day counter: a row of suns
    const suns = days.map((_, i) => {
      const s = addItemArt(scene, 'sun-face', WORLD_WIDTH / 2 + (i - (days.length - 1) / 2) * 56, 320, 48, 48);
      if (s) { s.setTintFill(0xe2dcef).setAlpha(0.7); layer.add(s); }
      return s;
    });

    const pot = createPottedPlant(scene, POT.x, POT.y, 230, stageFor(0), heightFor(0));
    const soilDisc = pot.list.find((o) => o.type === 'Ellipse');
    layer.add(pot);
    const plantTop = () => POT.y + pot.rimY - heightFor(dayIdx) * 0.7;

    // The watering can always waits in its spot: it is the tool for dry days.
    const CAN_HOME = { x: 170, y: 1040 };
    const can = createSticker(scene, CAN_HOME.x, CAN_HOME.y, 'can', 130, { label: 'Water' });
    layer.add(can);

    const dayLayer = scene.add.container(0, 0);
    layer.add(dayLayer);
    let bubble = null;
    let problem = null; // { need, glowTarget, solve() }
    let dayMisses = 0;

    const solveDay = () => {
      if (!problem || problem.solved) return;
      problem.solved = true;
      celebrateAt(scene, POT.x, plantTop());
      good();
      if (suns[dayIdx]) { suns[dayIdx].clearTint().setAlpha(1); squash(scene, suns[dayIdx], 0.3); }
      dayIdx += 1;
      scene.time.delayedCall(700, () => {
        if (dayIdx >= days.length) { scene.time.delayedCall(300, diary); return; }
        // night passes, plant grows
        const night = scene.add.rectangle(WORLD_WIDTH / 2, 640, WORLD_WIDTH, 1280, 0x1d1745, 0).setDepth(45);
        layer.add(night);
        scene.tweens.add({
          targets: night, fillAlpha: 0.45, duration: 250, yoyo: true, hold: 150,
          onYoyo: () => pot.setPlant(stageFor(dayIdx), heightFor(dayIdx), { grow: true }),
          onComplete: () => { night.destroy(); setupDay(); },
        });
      });
    };

    const wrong = () => {
      miss();
      dayMisses += 1;
      softMiss(scene);
      if (problem?.glowTarget) {
        const g = glowAt(scene, problem.glowTarget.x, problem.glowTarget.y, 90, 0);
        dayLayer.addAt(g, 0);
        scene.time.delayedCall(1400, () => g.destroy());
      }
      speak(days[dayIdx]?.hint || '');
      if (dayMisses >= 2) scene.time.delayedCall(900, () => problem?.solve());
    };

    function setupDay() {
      dayLayer.removeAll(true);
      dayMisses = 0;
      can.setVisible(true);
      const day = days[dayIdx];
      if (bubble) bubble.destroy();
      bubble = createSproutQuestionBubble(scene, 214, day.ask);
      layer.add(bubble);
      pot.setPlant(stageFor(dayIdx), heightFor(dayIdx));
      soilDisc?.setFillStyle(0x6b3f1f);
      problem = { need: day.need, solved: false };

      if (day.need === 'water') {
        // Dry, cracked soil and a droopy plant: drag the can to it.
        pot.setPlant('droopy', heightFor(dayIdx) * 0.9);
        soilDisc?.setFillStyle(0xc9a57a); // pale, dry soil
        const dry = null;
        problem.glowTarget = { x: CAN_HOME.x, y: CAN_HOME.y };
        problem.solve = () => {
          sfx('sfx_water', playPopSound);
          for (let k = 0; k < 10; k++) {
            const d = addItemArt(scene, 'water', POT.x - 60 + (k % 5) * 30, plantTop() - 60 + (k % 3) * 16, 26, 26);
            if (!d) continue;
            dayLayer.add(d);
            scene.tweens.add({ targets: d, y: POT.y + pot.rimY, alpha: 0.2, duration: 500 + k * 25, delay: k * 35, onComplete: () => d.destroy() });
          }
          soilDisc?.setFillStyle(0x4a2a12); // dark, wet soil
          pot.setPlant(stageFor(dayIdx), heightFor(dayIdx), { grow: true });
          solveDay();
        };
        if (dayIdx === 0) ghostHand(scene, CAN_HOME.x, CAN_HOME.y, POT.x, plantTop(), { delay: 1500 });
      } else if (day.need === 'sun') {
        // A grey cloud hides the sun: swipe it away.
        pot.setPlant('pale', heightFor(dayIdx));
        const cloud = createSticker(scene, POT.x, plantTop() - 110, 'cloud-shade', 210, { shadow: false });
        dayLayer.add(cloud);
        scene.tweens.add({ targets: cloud, x: cloud.x + 12, yoyo: true, repeat: -1, duration: 900 });
        problem.glowTarget = { x: cloud.x, y: cloud.y };
        problem.solve = () => {
          cloud.disableInteractive();
          scene.tweens.killTweensOf(cloud);
          scene.tweens.add({ targets: cloud, x: WORLD_WIDTH + 250, duration: 500, ease: 'Sine.In', onComplete: () => cloud.destroy() });
          const sun = addItemArt(scene, 'sun-face', POT.x + 150, plantTop() - 140, 130, 130);
          if (sun) {
            dayLayer.add(sun);
            sun.setScale(0.05);
            scene.tweens.add({ targets: sun, scale: 0.75, angle: 60, duration: 450, ease: 'Back.Out' });
          }
          pot.setPlant(stageFor(dayIdx), heightFor(dayIdx), { grow: true });
          solveDay();
        };
        const startX = cloud.x;
        enableFlick(scene, cloud, {
          onDrop: (x) => {
            if (Math.abs(x - startX) > 140) problem.solve();
            else scene.tweens.add({ targets: cloud, x: startX, y: plantTop() - 110, duration: 250 });
          },
        });
        if (dayIdx <= 1) ghostHand(scene, POT.x, plantTop() - 110, POT.x + 260, plantTop() - 110, { delay: 1500 });
      } else if (day.need === 'weed') {
        // Weeds sprout from the pot soil on both sides of the plant: pull each one out.
        const soilY = POT.y + pot.rimY;
        const spots = [[POT.x - 64, soilY - 30], [POT.x + 66, soilY - 26]];
        let left = spots.length;
        problem.glowTarget = { x: spots[0][0], y: spots[0][1] };
        problem.solve = () => {
          dayLayer.list.filter((o) => o.itemId === 'weeds').forEach((w) => scene.tweens.add({ targets: w, y: w.y - 300, alpha: 0, angle: 200, duration: 500 }));
          solveDay();
        };
        spots.forEach(([wx, wy]) => {
          const w = createSticker(scene, wx, wy, 'weeds', 78, { shadow: false });
          dayLayer.add(w);
          w.setScale(0.1);
          scene.tweens.add({ targets: w, scale: 1, duration: 380, ease: 'Back.Out' }); // they pop up out of the soil
          scene.tweens.add({ targets: w, angle: { from: -6, to: 6 }, yoyo: true, repeat: -1, duration: 500 });
          enableFlick(scene, w, {
            onDrop: (x, y) => {
              if (Math.hypot(x - wx, y - wy) > 90) {
                sfx('sfx_pluck', playPopSound);
                w.disableInteractive();
                burst(scene, wx, wy, { count: 6, spread: 50, colors: [0x7a4b2a, 0x9c6b3e] });
                scene.tweens.add({ targets: w, y: w.y - 200, alpha: 0, angle: 180, duration: 450, onComplete: () => w.destroy() });
                left -= 1;
                if (left === 0) solveDay();
              } else scene.tweens.add({ targets: w, x: wx, y: wy, duration: 200 });
            },
          });
        });
        ghostHand(scene, spots[0][0], spots[0][1], spots[0][0] - 60, spots[0][1] - 200, { delay: 1500 });
      } else if (day.need === 'rain') {
        // A rain cloud drifts over: slide the can to catch the falling drops (dodge the leaves).
        pot.setPlant('droopy', heightFor(dayIdx) * 0.9);
        soilDisc?.setFillStyle(0xc9a57a);
        can.setVisible(false);
        const cloud = addItemArt(scene, 'cloud-rain', POT.x, 430, 300, 190);
        if (cloud) {
          dayLayer.add(cloud);
          scene.tweens.add({ targets: cloud, x: { from: POT.x - 120, to: POT.x + 120 }, yoyo: true, repeat: -1, duration: 2600, ease: 'Sine.InOut' });
        }
        problem.glowTarget = null;
        problem.solve = () => {
          sfx('sfx_water', null);
          soilDisc?.setFillStyle(0x4a2a12);
          pot.setPlant(stageFor(dayIdx), heightFor(dayIdx), { grow: true });
          solveDay();
        };
        createCatchGame(scene, dayLayer, {
          catcher: 'can',
          catcherSize: 150,
          items: [{ id: 'water', good: true }, { id: 'leaves', good: false }],
          isGood: (it) => it.good,
          needed: grade >= 2 ? 5 : 4,
          slotTop: 1130,
          spawnY: 480,
          speed: 210,
          onMiss: () => miss(),
          onDone: () => problem.solve(),
          hint: true,
        });
      } else if (day.need === 'crow') {
        // A sneaky crow hops in to peck the plant: tap it to scare it off. It never takes anything.
        const fromLeft = Math.random() < 0.5;
        const groundY = POT.y + 70;
        const crow = scene.add.container(fromLeft ? -90 : WORLD_WIDTH + 90, groundY);
        const art = addItemArt(scene, 'crow-walk', 0, 0, 140, 140) || scene.add.circle(0, 0, 44, 0x24243a);
        if (art.setFlipX) art.setFlipX(!fromLeft);
        crow.add(art);
        crow.setSize(180, 180).setInteractive({ useHandCursor: true });
        dayLayer.add(crow);
        sfx('sfx_caw', null);
        scene.tweens.add({ targets: art, y: -14, yoyo: true, repeat: -1, duration: 200 });
        const stopX = POT.x + (fromLeft ? -185 : 185);
        const walk = scene.tweens.add({
          targets: crow, x: stopX, duration: { 1: 5200, 2: 4200, 3: 3400 }[grade] || 4200, ease: 'Linear',
          onComplete: () => {
            // reached the pot: it pecks at the leaves until shooed (nothing is lost)
            scene.tweens.add({ targets: crow, angle: fromLeft ? 14 : -14, yoyo: true, repeat: -1, duration: 160 });
            wobble(scene, pot);
          },
        });
        problem.glowTarget = null;
        problem.solve = () => {
          if (!crow.scene) return;
          walk.stop();
          scene.tweens.killTweensOf(crow);
          crow.disableInteractive();
          art.setFrame?.('crow-scared');
          speak('Shoo!');
          burst(scene, crow.x, crow.y, { count: 8, spread: 80, colors: [0x2b2b45, 0x3e3e62, 0xffffff] });
          scene.tweens.add({ targets: crow, x: fromLeft ? -220 : WORLD_WIDTH + 220, y: -140, angle: fromLeft ? -30 : 30, duration: 700, ease: 'Cubic.In', onComplete: () => crow.destroy() });
          solveDay();
        };
        crow.on('pointerdown', () => problem.solve());
        scene.time.delayedCall(1700, () => { if (crow.scene && crow.input?.enabled) ghostHand(scene, crow.x, crow.y, crow.x, crow.y, { tap: true, delay: 0 }); });
      } else if (day.need === 'pest') {
        // A hungry bug lands on a leaf: tap it to shoo it away.
        const bug = createSticker(scene, POT.x + 50, plantTop() + 30, 'pests', 96, { shadow: false });
        dayLayer.add(bug);
        scene.tweens.add({ targets: bug, x: bug.x + 18, yoyo: true, repeat: -1, duration: 380 });
        problem.glowTarget = { x: bug.x, y: bug.y };
        problem.solve = () => {
          puff(scene, bug.x, bug.y, 110, 40);
          burst(scene, bug.x, bug.y, { count: 8, spread: 70 });
          bug.destroy();
          solveDay();
        };
        bug.setInteractive({ useHandCursor: true });
        bug.on('pointerdown', () => { sfx('sfx_pop', playPopSound); problem.solve(); });
        ghostHand(scene, bug.x, bug.y, bug.x, bug.y, { tap: true, delay: 1600 });
      }
    }

    // The watering can: right on dry days, a soft bump on other days.
    enableFlick(scene, can, {
      onDrop: (x, y) => {
        const overPlant = Math.abs(x - POT.x) < 170 && y > plantTop() - 150 && y < POT.y + 140;
        if (overPlant && problem && !problem.solved) {
          if (problem.need === 'water') problem.solve();
          else wrong();
        }
        scene.tweens.add({ targets: can, x: CAN_HOME.x, y: CAN_HOME.y, duration: 300, ease: 'Back.Out' });
      },
    });

    setupDay();
  }

  // ---------------------------------------------------------------- 3. diary
  function diary() {
    const layer = fresh();
    onProgress?.(2, 4);
    layer.add(createSproutQuestionBubble(scene, 214, 'How did my plant grow?'));
    const slots = PLANT_DIARY_STAGES.map((st, i) => {
      const x = 120 + i * 160;
      const y = 560;
      const slot = createDropSlotContainer(scene, x, y, 146, 150);
      layer.add(slot);
      // little arrow between photos shows the order
      if (i < PLANT_DIARY_STAGES.length - 1) {
        const ar = scene.add.graphics();
        ar.fillStyle(0xffffff, 1).fillTriangle(x + 78, y - 14, x + 78, y + 14, x + 96, y);
        layer.add(ar);
      }
      return { x, y, r: 92, order: st.order, filled: false };
    });
    let remaining = PLANT_DIARY_STAGES.length;
    const shuffled = [...PLANT_DIARY_STAGES].sort((a, b) => ((a.order + 2) % 4) - ((b.order + 2) % 4));
    shuffled.forEach((st, i) => {
      const hx = 120 + i * 160;
      const hy = 960;
      const s = createSticker(scene, hx, hy, STAGE_ART[st.id] || st.id, 118, { label: st.label, labelSize: 18 });
      layer.add(s);
      let misses = 0;
      const place = (slot) => {
        slot.filled = true;
        s.disableInteractive();
        flyTo(scene, s, slot.x, slot.y - 6, {
          scale: 0.82,
          onDone: () => {
            celebrateAt(scene, slot.x, slot.y);
            good();
            remaining -= 1;
            if (remaining === 0) scene.time.delayedCall(700, grade === 3 ? measure : harvest);
          },
        });
      };
      enableFlick(scene, s, {
        onDrop: (x, y, vx, vy) => {
          const t = findTarget(slots.filter((sl) => !sl.filled), x, y, vx, vy);
          if (!t) { scene.tweens.add({ targets: s, x: hx, y: hy, duration: 260, ease: 'Back.Out' }); return; }
          if (t.order === st.order) { place(t); return; }
          misses += 1;
          miss();
          softMiss(scene);
          if (misses >= 2) { place(slots[st.order]); return; }
          flyTo(scene, s, hx, hy, { duration: 380 });
        },
      });
    });
  }

  // Level 3: measure the grown plant against a big ruler.
  function measure() {
    const layer = fresh();
    layer.add(createSproutQuestionBubble(scene, 214, 'How tall is my plant now?'));
    const baseY = 1000;
    const cmPx = 26; // 20 cm = 520 px
    const pot = createPottedPlant(scene, 250, baseY - 90, 220, 'flowering-plant', 20 * cmPx - 120);
    layer.add(pot);
    const groundY = baseY - 90 + pot.rimY;
    const top = groundY - (20 * cmPx - 120) * 0.97;
    // wooden ruler standing next to the plant
    const rx = 430;
    const ruler = scene.add.graphics();
    ruler.fillStyle(INK_HEX, 1).fillRoundedRect(rx - 34, top - 30, 68, groundY - top + 60, 14);
    ruler.fillStyle(0xffd27a, 1).fillRoundedRect(rx - 28, top - 24, 56, groundY - top + 48, 10);
    for (let cm = 0; cm <= 20; cm += 1) {
      const y = groundY - ((groundY - top) / 20) * cm;
      ruler.fillStyle(INK_HEX, 1).fillRect(rx - 28, y - 1.5, cm % 5 === 0 ? 30 : 14, 3);
    }
    layer.add(ruler);
    const guide = scene.add.graphics();
    guide.lineStyle(5, 0xffffff, 0.9);
    for (let gx = 300; gx < rx - 34; gx += 22) guide.lineBetween(gx, top, gx + 10, top);
    layer.add(guide);
    let misses = 0;
    let done = false;
    [2, 5, 10, 20].forEach((cm, k) => {
      const y = groundY - ((groundY - top) / 20) * cm;
      const tx = rx + (k % 2 === 0 ? 100 : 200);
      const pointer = scene.add.graphics();
      pointer.lineStyle(5, 0xffffff, 0.9).lineBetween(rx + 30, y, tx - 38, y);
      layer.add(pointer);
      const tag = scene.add.container(tx, y);
      tag.add([scene.add.circle(0, 0, 40, INK_HEX), scene.add.circle(0, -2, 35, 0x6cc6ff), cartoonText(scene, 0, -4, String(cm), 30)]);
      tag.setSize(90, 90).setInteractive({ useHandCursor: true });
      layer.add(tag);
      tag.on('pointerdown', () => {
        if (done) return;
        speak(`${cm} centimetres`);
        if (cm === 20) {
          done = true;
          celebrateAt(scene, tag.x, tag.y);
          good();
          scene.time.delayedCall(800, harvest);
          return;
        }
        misses += 1;
        miss();
        softMiss(scene);
        wobble(scene, tag);
        if (misses >= 2) {
          done = true;
          const g = glowAt(scene, rx + 200, top, 56, 0);
          layer.addAt(g, 0);
          scene.time.delayedCall(1100, harvest);
        }
      });
    });
  }

  // ---------------------------------------------------------------- 4. harvest
  function harvest() {
    const layer = fresh();
    onProgress?.(3, 4);
    // Every crop is harvested its own way, so each seed feels like a new game.
    const style = HARVEST_STYLE[species.id] || 'tug';
    if (style === 'pick') { harvestPick(layer); return; }
    if (style === 'cut') { harvestCut(layer); return; }
    if (style === 'shake') { harvestShake(layer); return; }
    layer.add(createSproutQuestionBubble(scene, 214, 'Pull it out of the ground!'));
    const ground = addItemArt(scene, 'soil', WORLD_WIDTH / 2, 760, 400, 130);
    if (ground) layer.add(ground);
    const ripe = addItemArt(scene, species.id, WORLD_WIDTH / 2, 750, 300, 380, 'grown');
    if (!ripe) { sortParts(); return; }
    ripe.setOrigin(0.5, 1);
    layer.add(ripe);
    const base = ripe.scale;
    let tugs = 0;
    ripe.setInteractive({ useHandCursor: true });
    scene.tweens.add({ targets: ripe, angle: { from: -3, to: 3 }, yoyo: true, repeat: -1, duration: 700 });
    ghostHand(scene, WORLD_WIDTH / 2, 560, WORLD_WIDTH / 2, 560, { tap: true, delay: 900 });
    ripe.on('pointerdown', () => {
      tugs += 1;
      window.lib?.haptics?.play('tap');
      if (tugs < 3) {
        squash(scene, ripe, 0.2);
        sfx('sfx_tap', playPopSound);
        scene.tweens.add({ targets: ripe, y: 750 - tugs * 22, duration: 120 });
        burst(scene, WORLD_WIDTH / 2, 760, { count: 6, spread: 60, colors: [0x7a4b2a, 0x9c6b3e] });
        return;
      }
      ripe.disableInteractive();
      sfx('sfx_pluck', playPopSound);
      celebrateAt(scene, WORLD_WIDTH / 2, 520);
      good();
      scene.tweens.add({ targets: ripe, y: 600, scale: base * 1.1, angle: 0, duration: 400, ease: 'Back.Out', onComplete: () => scene.time.delayedCall(500, sortParts) });
    });
  }

  function harvestBasket(layer, x = 560, y = 1050) {
    const basket = createWovenBasketTarget(scene, x, y, 210, 170, null, 0, 0, 'basket');
    layer.add(basket);
    return basket;
  }

  function harvestDone() {
    celebrateAt(scene, WORLD_WIDTH / 2, 520);
    scene.time.delayedCall(900, sortParts);
  }

  // Tomato, bean, cotton: tap each one on the plant and it drops into the basket.
  function harvestPick(layer) {
    layer.add(createSproutQuestionBubble(scene, 214, 'Pick them all!'));
    const ground = addItemArt(scene, 'soil', 290, 970, 360, 110);
    if (ground) layer.add(ground);
    const plant = addItemArt(scene, species.id, 290, 970, 380, 540, 'grown');
    if (plant) { plant.setOrigin(0.5, 1); layer.add(plant); }
    const basket = harvestBasket(layer);
    const h = plant ? plant.displayHeight : 500;
    const w = plant ? plant.displayWidth : 340;
    const n = grade >= 2 ? 6 : 4;
    let left = n;
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + (i - (n - 1) / 2) * 0.62;
      const fx = 290 + Math.cos(a) * w * 0.32 + (i % 2 ? 18 : -18);
      const fy = 970 - h * 0.55 + Math.sin(a) * h * 0.22 + (i % 2) * 40;
      const s = createSticker(scene, fx, fy, CROP_ART[species.id] || species.id, 86, { shadow: false });
      layer.add(s);
      scene.tweens.add({ targets: s, angle: { from: -5, to: 5 }, scale: { from: 1, to: 1.12 }, yoyo: true, repeat: -1, duration: 600 + i * 70, ease: 'Sine.InOut' });
      s.setInteractive({ useHandCursor: true });
      s.once('pointerdown', () => {
        scene.tweens.killTweensOf(s);
        sfx('sfx_pluck', null);
        burst(scene, s.x, s.y, { count: 5, spread: 50 });
        good();
        dropInto(scene, s, basket, {
          peek: i < 3,
          onDone: () => {
            squash(scene, basket, 0.1);
            left -= 1;
            if (left === 0) harvestDone();
          },
        });
      });
    }
    ghostHand(scene, 290, 970 - h * 0.6, 290, 970 - h * 0.6, { tap: true, delay: 1200 });
  }

  // Wheat, lentil, maize: swipe across the stalks to cut them; bundles hop into the basket.
  function harvestCut(layer) {
    layer.add(createSproutQuestionBubble(scene, 214, 'Swipe to cut the crop!'));
    const groundY = 900;
    layer.add(scene.add.ellipse(WORLD_WIDTH / 2, groundY - 4, 640, 60, 0x7a4b2a).setStrokeStyle(5, INK_HEX, 0.6));
    const basket = harvestBasket(layer, WORLD_WIDTH / 2 + 150, 1070);
    const n = grade >= 2 ? 6 : 4;
    const span = 520;
    const stalks = [];
    for (let i = 0; i < n; i++) {
      const x = WORLD_WIDTH / 2 - span / 2 + (span / (n - 1)) * i;
      const img = addItemArt(scene, species.id, x, groundY, 150, 330, 'grown');
      if (!img) continue;
      img.setOrigin(0.5, 1);
      layer.add(img);
      scene.tweens.add({ targets: img, angle: { from: -3, to: 3 }, yoyo: true, repeat: -1, duration: 900 + i * 90, ease: 'Sine.InOut' });
      stalks.push({ img, x, cut: false });
    }
    if (!stalks.length) { sortParts(); return; }
    const sickle = createSticker(scene, 110, groundY - 150, 'sickle', 110, { shadow: false });
    layer.add(sickle);
    let left = stalks.length;
    const cutAt = (px, py) => {
      stalks.forEach((st, idx) => {
        if (st.cut || Math.abs(px - st.x) > 55 || py < groundY - 330 || py > groundY + 20) return;
        st.cut = true;
        scene.tweens.killTweensOf(st.img);
        sfx('sfx_pluck', null);
        burst(scene, st.x, groundY - 120, { count: 5, spread: 50, colors: [0xf2c23d, 0x9ccc65, 0xffffff] });
        scene.tweens.add({ targets: st.img, angle: px > st.x ? -80 : 80, alpha: 0, duration: 380, onComplete: () => st.img.destroy() });
        const bundle = createSticker(scene, st.x, groundY - 90, CROP_ART[species.id] || species.id, 80, { shadow: false });
        layer.add(bundle);
        good();
        dropInto(scene, bundle, basket, {
          peek: idx % 2 === 0,
          onDone: () => {
            left -= 1;
            if (left === 0) harvestDone();
          },
        });
      });
    };
    const move = (p) => {
      if (!p.isDown || !layer.scene) return;
      sickle.setPosition(p.x + 30, p.y - 30);
      cutAt(p.x, p.y);
    };
    scene.input.on('pointermove', move);
    scene.input.on('pointerdown', move);
    layer.once('destroy', () => { scene.input.off('pointermove', move); scene.input.off('pointerdown', move); });
    ghostHand(scene, WORLD_WIDTH / 2 - span / 2, groundY - 140, WORLD_WIDTH / 2 + span / 2, groundY - 140, { delay: 1000 });
  }

  // Sunflower: tap the big flower to shake out its seeds into the basket.
  function harvestShake(layer) {
    layer.add(createSproutQuestionBubble(scene, 214, 'Shake out the seeds!'));
    const baseY = 1000;
    const ground = addItemArt(scene, 'soil', 300, baseY, 340, 100);
    if (ground) layer.add(ground);
    const flower = addItemArt(scene, species.id, 300, baseY, 380, 620, 'grown');
    if (!flower) { sortParts(); return; }
    flower.setOrigin(0.5, 1);
    layer.add(flower);
    const basket = harvestBasket(layer, 575, 1060);
    const headY = baseY - flower.displayHeight * 0.8;
    const zone = scene.add.zone(300, headY, 300, 300).setInteractive({ useHandCursor: true });
    layer.add(zone);
    const need = grade >= 2 ? 5 : 4;
    let shakes = 0;
    let landed = 0;
    zone.on('pointerdown', () => {
      if (shakes >= need) return;
      shakes += 1;
      sfx('sfx_pluck', null);
      scene.tweens.add({ targets: flower, angle: { from: -7, to: 7 }, yoyo: true, repeat: 1, duration: 90, onComplete: () => flower.setAngle(0) });
      good();
      const shakeNo = shakes;
      for (let k = 0; k < 3; k++) {
        const seed = createSticker(scene, 300 + (k - 1) * 50, headY + 20, 'sunflower-seed', 54, { shadow: false });
        layer.add(seed);
        scene.tweens.add({
          targets: seed, y: baseY - 30 - k * 12, x: seed.x + (k - 1) * 40, angle: 160, duration: 420, delay: k * 60, ease: 'Bounce.Out',
          onComplete: () => dropInto(scene, seed, basket, {
            peek: shakeNo <= 3 && k === 1,
            onDone: () => {
              landed += 1;
              if (landed === need * 3) harvestDone();
            },
          }),
        });
      }
    });
    ghostHand(scene, 300, headY, 300, headY, { tap: true, delay: 1000 });
  }

  function sortParts() {
    const layer = fresh();
    const bins = [
      { id: 'basket', label: 'Eat', x: 140 },
      { id: 'seeds', label: 'Plant again', x: 360 },
      { id: 'compost', label: 'Compost', x: 580 },
    ];
    const targets = bins.map((b) => {
      const v = createWovenBasketTarget(scene, b.x, 560, 190, 160, b.label, 0, 0, b.id);
      layer.add(v);
      return { id: b.id, x: b.x, y: 560, r: 120, view: v };
    });
    const items = [
      { art: species.id, ctx: 'grown', label: species.name, bin: 'basket' },
      { art: 'dry-seed', label: 'Seeds', bin: 'seeds' },
      { art: 'leaves', label: 'Leaves', bin: 'compost' },
    ].sort(() => Math.random() - 0.5);
    let remaining = items.length;
    items.forEach((it, i) => {
      const hx = 140 + i * 220;
      const hy = 990;
      const s = createSticker(scene, hx, hy, it.art, 140, { label: it.label, context: it.ctx || null, labelSize: 20 });
      layer.add(s);
      let misses = 0;
      const place = (t) => {
        s.disableInteractive();
        dropInto(scene, s, t.view, {
          onDone: () => {
            celebrateAt(scene, t.x, t.y - 40);
            squash(scene, t.view, 0.1);
            good();
            remaining -= 1;
            if (remaining === 0) scene.time.delayedCall(600, grade >= 2 ? foodPop : finish);
          },
        });
      };
      enableFlick(scene, s, {
        onDrop: (x, y, vx, vy) => {
          const t = findTarget(targets, x, y, vx, vy);
          if (!t) { scene.tweens.add({ targets: s, x: hx, y: hy, duration: 260, ease: 'Back.Out' }); return; }
          if (t.id === it.bin) { place(t); return; }
          misses += 1;
          miss();
          softMiss(scene);
          wobble(scene, t.view);
          if (misses >= 2) { place(targets.find((tt) => tt.id === it.bin)); return; }
          flyTo(scene, s, hx, hy, { duration: 380 });
        },
      });
    });
  }

  function foodPop() {
    const layer = fresh();
    layer.add(createSproutQuestionBubble(scene, 214, `What does ${species.name} become?`));
    const crop = addItemArt(scene, species.id, WORLD_WIDTH / 2, 420, 170, 190, 'grown');
    if (crop) layer.add(crop);
    createPopGame(scene, layer, {
      choices: species.foodChoices.map((c) => ({ id: c, label: c, art: FOOD_ART[c] })),
      isCorrect: (id) => id === species.foodName,
      top: 580,
      bottom: 1020,
      speed: 34,
      onCorrect: good,
      onMiss: miss,
      onDone: finish,
    });
  }

  function finish() {
    onProgress?.(4, 4);
    playCelebrationSound();
    onComplete(species.id, computeStarsFromMistakes(mistakes), mistakes);
  }

  // test hook (used by the local harness only)
  scene.__grow = { care, harvest, sortParts, setSpecies: (id) => { species = GROW_SEED_CATALOG[id] || species; } };
  pickSeed();
}
