// Crop Field as real mini-games:
//  - sort-2 / sort-3 -> Tractor Delivery: draw a road from the tractor to the right sack and watch it drive
//  - part-eaten      -> Balloon Pop: which part of this food do we eat?
//  - match-pairs     -> Match: drag each tool (or food) to its job (or crop)
//  - order-steps     -> Farm Train: load the farming steps in order, then the train chugs off
import { WORLD_WIDTH } from './lab-state.js';
import { computeStarsFromMistakes, getCropFieldRound } from './plant-lab-data.js';
import { playCelebrationSound } from './sound.js';
import { createSproutQuestionBubble } from './ui-components.js';
import { addItemArt, hasItemArt } from './painted-art.js';
import { runRound, createTractorRoad, createPopGame, createMatchGame, createTrainOrder } from './game-kit.js';

// A picture for every job / crop / use, so children who cannot read can match.
const TARGET_ART = {
  Dig: 'prepare-soil', Water: 'water-step', 'Smooth soil': 'soil', 'Cut crops': 'harvest-step', Carry: 'cart',
  Wheat: 'wheat-plant', Maize: 'maize-plant', Lentils: 'lentil-plant', Potato: 'potato', Bread: 'bread',
  Clothes: 'shirt', Sugar: 'sugar', 'Wood / Paper': 'paper', Medicine: 'medicine',
};
const PART_ART = { root: 'roots', leaf: 'leaves', fruit: 'fruit-with-seeds', seed: 'dry-seed', stem: 'stem', flower: 'flower' };

export function buildCropFieldLab(scene, root, grade, subText, callbacks) {
  const { questionsPerRound = 5, showLabels = true } = callbacks;
  scene.__sproutShowLabels = showLabels;
  subText.setText('');
  const questions = getCropFieldRound(grade, questionsPerRound);

  runRound(scene, root, questions, {
    ...callbacks,
    onComplete: (stars, mistakes) => { playCelebrationSound(); callbacks.onComplete(stars, mistakes); },
  }, (q, layer, api) => {
    const hooks = { onCorrect: () => api.correct(), onMiss: () => api.miss(), onDone: () => api.done() };
    if (q.type === 'sort-2' || q.type === 'sort-3') {
      return createTractorRoad(scene, layer, { bins: q.bins, cards: q.cards, crow: true, ...hooks });
    }
    if (q.type === 'part-eaten') {
      const food = addItemArt(scene, q.foodId, WORLD_WIDTH / 2, 450, 210, 210);
      if (food) {
        layer.add(food);
        scene.tweens.add({ targets: food, angle: { from: -6, to: 6 }, yoyo: true, repeat: -1, duration: 700 });
      }
      return createPopGame(scene, layer, {
        choices: q.choices.map((c) => ({ ...c, art: PART_ART[c.id] || c.id })),
        isCorrect: (id) => id === q.correctId,
        top: 640,
        bottom: 1120,
        speed: 34,
        ...hooks,
      });
    }
    if (q.type === 'match-pairs') {
      return createMatchGame(scene, layer, {
        pairs: q.pairs.map((p) => {
          const guess = TARGET_ART[p.rightLabel] || String(p.rightLabel).toLowerCase();
          return { id: p.id, art: p.id, label: p.leftLabel, targetLabel: p.rightLabel, targetArt: hasItemArt(scene, guess) ? guess : null };
        }),
        top: 350,
        ...hooks,
      });
    }
    if (q.type === 'order-steps') {
      return createTrainOrder(scene, layer, { cards: q.cards, context: 'steps', ...hooks });
    }
    return api.done();
  }, {
    computeStars: computeStarsFromMistakes,
    bubble: createSproutQuestionBubble,
    promptFor: (q) => (q.type === 'part-eaten' || q.type === 'match-pairs' ? q.prompt : null),
  });
}
