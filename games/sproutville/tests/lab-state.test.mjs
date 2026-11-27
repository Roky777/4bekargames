import test from 'node:test';
import assert from 'node:assert/strict';
import {
  MAP_PLACES,
  createInitialLabState,
  normalizeSettings,
  DEFAULT_SETTINGS,
  setGrade,
  recordPlaceStars,
  recordPlantGrown,
  addCoins,
  buyDecoration,
  toggleSound,
  updateAdaptiveDifficulty,
  getTotalStars,
  serializeLabState,
  stepWalkTowardTarget,
  SPROUT_WALK_SPEED,
  MAX_DELTA_SECONDS,
} from '../src/lab-state.js';

test('grade picker remembers valid grades and ignores invalid ones', () => {
  const initial = createInitialLabState();
  assert.equal(initial.grade, null);

  const g2 = setGrade(initial, 2);
  assert.equal(g2.grade, 2);
  assert.equal(setGrade(g2, 99).grade, 2);

  const restored = createInitialLabState(serializeLabState(g2));
  assert.equal(restored.grade, 2);
});

test('stars per farm map place stay between 0 and 3 and keep the best score', () => {
  let state = createInitialLabState();
  assert.equal(MAP_PLACES.length, 4);
  assert.equal(getTotalStars(state), 0);

  state = recordPlaceStars(state, 'seed-tray', 2);
  assert.equal(state.stars['seed-tray'], 2);

  state = recordPlaceStars(state, 'seed-tray', 1);
  assert.equal(state.stars['seed-tray'], 2, 'earned stars never go down');

  state = recordPlaceStars(state, 'farm-beds', 5);
  assert.equal(state.stars['farm-beds'], 3, 'stars cap at 3');
  assert.equal(getTotalStars(state), 5);
});

test('Sprout walks smoothly toward the tapped place and arrives cleanly', () => {
  const start = { x: 360, y: 600 };
  const target = { x: 195, y: 497 };

  const step1 = stepWalkTowardTarget(start, target, 0.1);
  assert.equal(step1.arrived, false);
  assert.equal(step1.dirX, -1);
  assert.ok(step1.x < start.x && step1.y < start.y);

  const capped = stepWalkTowardTarget(start, target, 5);
  const maxStep = stepWalkTowardTarget(start, target, MAX_DELTA_SECONDS);
  assert.deepEqual(capped, maxStep);

  let pos = start;
  for (let i = 0; i < 40; i++) {
    const next = stepWalkTowardTarget(pos, target, 0.05, SPROUT_WALK_SPEED);
    pos = next;
    if (next.arrived) break;
  }
  assert.equal(pos.arrived, true);
  assert.equal(pos.x, target.x);
  assert.equal(pos.y, target.y);
});

test('coins can be earned and spent on farm decorations without overspending', () => {
  let state = createInitialLabState();
  state = addCoins(state, 5);
  assert.equal(state.coins, 5);

  // Too expensive (pond costs 6)
  assert.equal(buyDecoration(state, 'pond').coins, 5);

  // Buy flowers (cost 3)
  state = buyDecoration(state, 'flowers');
  assert.equal(state.coins, 2);
  assert.deepEqual(state.decorations, ['flowers']);

  // Cannot buy same decoration twice
  assert.equal(buyDecoration(state, 'flowers').coins, 2);

  const restored = createInitialLabState(serializeLabState(state));
  assert.equal(restored.coins, 2);
  assert.deepEqual(restored.decorations, ['flowers']);
});

test('completing Grow a Plant adds the plant to the farm and unlocks a new seed', () => {
  let state = createInitialLabState();
  assert.deepEqual(state.unlockedSeeds, ['sunflower', 'bean', 'tomato']);
  assert.deepEqual(state.grownPlants, []);

  state = recordPlantGrown(state, 'tomato');
  assert.equal(state.plantsGrown, 1);
  assert.deepEqual(state.grownPlants, ['tomato']);
  assert.ok(state.unlockedSeeds.includes('wheat'));
});

test('adaptive difficulty softens after 2+ mistakes and steps up after a perfect round', () => {
  let state = createInitialLabState();
  assert.equal(state.difficulty, 'normal');
  assert.equal(state.soundEnabled, true);

  state = updateAdaptiveDifficulty(state, 2);
  assert.equal(state.difficulty, 'easy');

  state = updateAdaptiveDifficulty(state, 0);
  assert.equal(state.difficulty, 'normal');

  state = updateAdaptiveDifficulty(state, 0);
  assert.equal(state.difficulty, 'hard');

  state = toggleSound(state);
  assert.equal(state.soundEnabled, false);
});

test('settings normalize Grade, Questions per round, Grow days, Labels, and Sound safely', () => {
  assert.deepEqual(normalizeSettings(), DEFAULT_SETTINGS);
  assert.deepEqual(
    normalizeSettings({ grade: 3, questionsPerRound: 8, growDays: 7, showLabels: false, sound: false }),
    { grade: 3, questionsPerRound: 8, growDays: 7, showLabels: false, sound: false },
  );
  assert.deepEqual(
    normalizeSettings({ grade: 99, questionsPerRound: 12, growDays: 99 }),
    DEFAULT_SETTINGS,
  );
});
