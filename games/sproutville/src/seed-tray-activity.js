// Seed Tray (in the greenhouse) as a set of real mini-games:
//  - sort         -> Seed Conveyor: seeds with faces ride a belt; flick seeds into the basket, the rest into the bucket
//  - match-plant  -> Mystery Plant: flick the seed that grows the shadowy plant into its pot; the plant pops to life
//  - multi-select -> Bubble Pop: pop the bubbles holding what a seed needs; each one feeds the pot
//  - pick-card    -> Balloon Pop: pop the balloon with the stage that comes next
//  - order        -> Growth Train: load the stages into the train in order, then it chugs away
//  - cycle        -> Life-Cycle Ferris Wheel: fill each gondola, then the wheel spins
//  - pot-compare  -> Balloon Pop: which plant grew in this pot?
import { WORLD_WIDTH } from './lab-state.js';
import { computeStarsFromMistakes, getSeedTrayRound } from './plant-lab-data.js';
import { playCelebrationSound } from './sound.js';
import { createSproutQuestionBubble } from './ui-components.js';
import { addItemArt, addUiArt } from './painted-art.js';
import {
  runRound,
  createConveyor,
  createPopGame,
  createTrainOrder,
  createFerrisWheel,
  createCatchGame,
  createSticker,
  celebrateAt,
  squash,
  flyTo,
  ghostHand,
  createPottedPlant,
  INK_HEX,
} from './game-kit.js';

const OUTCOME_ART = { 'sprouted-green': 'tiny-shoot', 'no-sprout': 'dry-seed', 'pale-tall': 'pale' };

export function buildSeedTrayLab(scene, root, grade, subText, callbacks) {
  const { difficulty = 'normal', questionsPerRound = 5, showLabels = true } = callbacks;
  scene.__sproutShowLabels = showLabels;
  subText.setText('');
  const easy = difficulty === 'easy';
  const questions = getSeedTrayRound(grade, questionsPerRound);

  runRound(scene, root, questions, {
    ...callbacks,
    onComplete: (stars, mistakes) => { playCelebrationSound(); callbacks.onComplete(stars, mistakes); },
  }, (q, layer, api) => {
    const hooks = { onCorrect: () => api.correct(), onMiss: () => api.miss(), onDone: () => api.done() };
    if (q.type === 'sort') {
      // Two different action games for sorting, so rounds never feel the same.
      scene.__sortTurn = (scene.__sortTurn ?? Math.floor(Math.random() * 2)) + 1;
      if (scene.__sortTurn % 2 === 0) return seedCatch(scene, layer, q, easy, hooks);
      return sortConveyor(scene, layer, q, easy, hooks, api.index === 0);
    }
    if (q.type === 'match-plant') return mysteryPlant(scene, layer, q, easy, hooks);
    if (q.type === 'multi-select') return needsBubbles(scene, layer, q, hooks);
    if (q.type === 'pick-card') return createPopGame(scene, layer, { choices: q.choices, isCorrect: (id) => id === q.correctId, top: 330, ...hooks });
    if (q.type === 'order') return createTrainOrder(scene, layer, { cards: q.cards, ...hooks });
    if (q.type === 'cycle') return createFerrisWheel(scene, layer, { cards: q.cards, ...hooks });
    if (q.type === 'pot-compare') return potCompare(scene, layer, q, hooks);
    return api.done();
  }, {
    computeStars: computeStarsFromMistakes,
    bubble: createSproutQuestionBubble,
    promptFor: (q) => (['match-plant', 'multi-select', 'pick-card', 'pot-compare'].includes(q.type) ? q.prompt : null),
  });
}

function sortConveyor(scene, layer, q, easy, hooks, firstQuestion) {
  const basket = scene.add.container(200, 580);
  const basketArt = addUiArt(scene, 'seed_basket', 0, 0, 270, 230) || scene.add.ellipse(0, 0, 230, 160, 0xd29a4f).setStrokeStyle(6, INK_HEX);
  basket.add(basketArt);
  const bucket = scene.add.container(520, 580);
  const bucketArt = addUiArt(scene, 'tin_bucket', 0, 0, 250, 230) || scene.add.ellipse(0, 0, 210, 160, 0x9fb0bd).setStrokeStyle(6, INK_HEX);
  bucket.add(bucketArt);
  layer.add([basket, bucket]);
  [basket, bucket].forEach((b, i) => scene.tweens.add({ targets: b, y: b.y - 6, yoyo: true, repeat: -1, duration: 900 + i * 120, ease: 'Sine.InOut' }));

  const cards = easy ? q.cards.slice(0, 2) : q.cards;
  createConveyor(scene, layer, {
    items: cards,
    beltY: 990,
    speed: easy ? 48 : 72,
    targets: [
      { x: 200, y: 560, r: 150, view: basket, accepts: (it) => it.isSeed, onAccept: () => sproutPop(scene, layer, 200, 490) },
      { x: 520, y: 560, r: 150, view: bucket, accepts: (it) => !it.isSeed },
    ],
    ...hooks,
  });
  if (firstQuestion && cards.some((c) => c.isSeed)) ghostHand(scene, 380, 970, 200, 560, { delay: 1600 });
}

function seedCatch(scene, layer, q, easy, hooks) {
  layer.add(createSproutQuestionBubble(scene, 214, 'Catch only the seeds!'));
  createCatchGame(scene, layer, {
    catcher: 'harvest',
    items: [
      ...q.cards.map((c) => ({ ...c, art: c.art || c.id })),
      ...['sunflower-seed', 'apple-seed', 'bean', 'peas'].map((id) => ({ id, isSeed: true })),
      ...['pebble', 'button', 'marble', 'rock'].map((id) => ({ id, isSeed: false })),
    ],
    isGood: (it) => it.isSeed,
    needed: easy ? 3 : 5,
    onCorrect: hooks.onCorrect,
    onMiss: hooks.onMiss,
    onDone: hooks.onDone,
  });
}

function sproutPop(scene, layer, x, y) {
  const shoot = addItemArt(scene, 'tiny-shoot', x, y + 30, 90, 90);
  if (!shoot) return;
  layer.add(shoot);
  const s = shoot.scale;
  shoot.setScale(0.1);
  scene.tweens.add({ targets: shoot, y: y - 30, scale: s, duration: 380, ease: 'Back.Out' });
  scene.tweens.add({ targets: shoot, alpha: 0, delay: 900, duration: 400, onComplete: () => shoot.destroy() });
}

function mysteryPlant(scene, layer, q, easy, hooks) {
  const pot = createPottedPlant(scene, WORLD_WIDTH / 2, 700, 210, q.plantId, 300, { context: 'grown' });
  const plant = pot.plant;
  if (plant) plant.setTintFill(0x6c5a9a).setAlpha(0.38);
  layer.add(pot);
  const qmark = scene.add.text(WORLD_WIDTH / 2, 470, '?', {
    fontFamily: '"Fredoka", Arial, sans-serif', fontSize: '96px', fontStyle: 'bold', color: '#ffffff', stroke: '#3b2450', strokeThickness: 12,
  }).setOrigin(0.5);
  layer.add(qmark);
  scene.tweens.add({ targets: qmark, scale: 1.15, yoyo: true, repeat: -1, duration: 600 });

  createConveyor(scene, layer, {
    items: easy ? q.choices.filter((c, i) => c.id === q.correctId || i < 2) : q.choices,
    beltY: 1000,
    speed: easy ? 44 : 64,
    targets: [{
      x: WORLD_WIDTH / 2,
      y: 620,
      r: 180,
      view: pot,
      peek: false,
      accepts: (it) => it.id === q.correctId,
      onAccept: () => {
        qmark.destroy();
        if (plant) {
          plant.clearTint().setAlpha(1);
          const s = plant.scale;
          plant.setScale(s * 0.2);
          scene.tweens.add({ targets: plant, scale: s, duration: 650, ease: 'Back.Out' });
        }
        celebrateAt(scene, WORLD_WIDTH / 2, 500);
      },
    }],
    onCorrect: hooks.onCorrect,
    onMiss: hooks.onMiss,
    onDone: () => scene.time.delayedCall(500, hooks.onDone),
  });
}

function needsBubbles(scene, layer, q, hooks) {
  const pot = createPottedPlant(scene, WORLD_WIDTH / 2, 1060, 170, 'dry-seed', 54);
  const seed = pot.plant;
  layer.add(pot);
  const needed = q.options.filter((o) => o.isCorrect).length;
  let fed = 0;
  createPopGame(scene, layer, {
    choices: q.options,
    isCorrect: (id) => q.options.find((o) => o.id === id)?.isCorrect,
    needed,
    kind: 'bubble',
    top: 320,
    bottom: 920,
    onCorrect: (choice, at) => {
      hooks.onCorrect();
      const s = createSticker(scene, at.x, at.y, choice.id, 80, { shadow: false });
      layer.add(s);
      flyTo(scene, s, WORLD_WIDTH / 2, 1020, {
        scale: 0.4,
        onDone: () => {
          s.destroy();
          fed += 1;
          squash(scene, pot, 0.14);
          if (fed === needed && seed) {
            pot.setPlant('tiny-shoot', 110, { grow: true });
            celebrateAt(scene, WORLD_WIDTH / 2, 960);
          }
        },
      });
    },
    onMiss: hooks.onMiss,
    onDone: () => scene.time.delayedCall(700, hooks.onDone),
  });
}

function potCompare(scene, layer, q, hooks) {
  const box = scene.add.container(WORLD_WIDTH / 2, 450);
  const sky = scene.add.circle(0, 0, 120, q.pot.hasLight ? 0xfff3b0 : 0x3d4a78, 1).setStrokeStyle(6, INK_HEX);
  const potArt = createPottedPlant(scene, 0, 50, 140, null);
  const waterTok = addItemArt(scene, q.pot.hasWater ? 'water' : 'drought', -150, -50, 74, 74);
  const sunTok = addItemArt(scene, q.pot.hasLight ? 'warmth' : 'cloud-shade', 150, -50, 80, 80);
  box.add([sky, potArt]);
  if (waterTok) box.add(waterTok);
  if (sunTok) box.add(sunTok);
  layer.add(box);
  createPopGame(scene, layer, {
    choices: q.choices.map((c) => ({ ...c, art: OUTCOME_ART[c.id] || c.id })),
    isCorrect: (id) => id === q.correctId,
    top: 640,
    bottom: 1120,
    speed: 34,
    onCorrect: (choice) => {
      hooks.onCorrect();
      potArt.setPlant(OUTCOME_ART[choice.id], 120, { grow: true });
    },
    onMiss: hooks.onMiss,
    onDone: hooks.onDone,
  });
}
