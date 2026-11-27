import test from 'node:test';
import assert from 'node:assert/strict';
import { createFarmScene } from '../games/animal-mayhem/src/scenes/FarmScene.js';
import { createFarmRoundScene } from '../games/animal-mayhem/src/scenes/FarmRoundScene.js';
import { createJungleRoundScene } from '../games/animal-mayhem/src/scenes/JungleRoundScene.js';
import { createPondRoundScene } from '../games/animal-mayhem/src/scenes/PondRoundScene.js';
import { currentProgress, saveProgress } from '../games/animal-mayhem/src/progressStore.js';
import { createProgress, completeLevel, LEVEL_IDS } from '../games/animal-mayhem/src/logic/progress.js';
import { nextAdventure, adventureRoute } from '../games/animal-mayhem/src/logic/playPath.js';
import { installSceneCare } from '../games/animal-mayhem/src/scenes/roundSupport.js';

globalThis.window = {};
const Phaser = { Scene: class {} };

test('feeding a real animal discovers it and advances the apple party without crashing', async () => {
  await saveProgress(createProgress());
  const Farm = createFarmScene(Phaser);
  const farm = new Farm();
  Object.assign(farm, { progressCount: 0, levelGoal: 2, levelCountLabel: { setText() {} }, finishFarmLevel() { this.finished = true; } });
  farm.recordFeed('horse');
  assert.equal(farm.progressCount, 1);
  assert.ok(currentProgress().discovered.includes('horse'));
  farm.recordFeed('cow');
  assert.equal(farm.progressCount, 2);
  assert.equal(farm.finished, true);
});

test('repeated wrong answers keep the question open and never award success', () => {
  for (const createScene of [createFarmRoundScene, createJungleRoundScene, createPondRoundScene]) {
    const Scene = createScene(Phaser), scene = new Scene();
    let rewards = 0;
    Object.assign(scene, { wrongOnCurrent: 0, totalMistakes: 0, peekWidgets: [], choiceSprites: [],
      tweens: { add() {} }, onCorrect() { rewards++; } });
    for (let i = 0; i < 4; i++) scene.onWrongTap({ angle: 0 }, 'cow');
    assert.equal(rewards, 0);
    assert.equal(scene.totalMistakes, 4);
  }
});

test('the guided path visits all nine adventures and returns to a playable first round', () => {
  let progress = createProgress();
  for (const id of LEVEL_IDS) {
    assert.equal(nextAdventure(progress).levelId, id);
    const route = adventureRoute(id, { grade: 1 });
    assert.ok(['FarmRound','Farm','JungleRound','PondRound','Adventure'].includes(route.scene));
    assert.equal(route.data.levelId, id);
    progress = completeLevel(progress, id);
  }
  assert.equal(nextAdventure(progress).levelId, LEVEL_IDS[0]);
  progress = completeLevel(progress, LEVEL_IDS[0]);
  assert.equal(nextAdventure(progress).levelId, LEVEL_IDS[1], 'Replay must advance beyond the first round');
});

test('leaving an animal scene stops and destroys its music', () => {
  let shutdown, stopped = 0, destroyed = 0, allStopped = 0;
  installSceneCare({ events: { once(event, fn) { assert.equal(event, 'shutdown'); shutdown = fn; } },
    farmMusic: { stop() {stopped++;}, destroy() {destroyed++;} }, sound: { stopAll() {allStopped++;} } });
  shutdown();
  assert.deepEqual([stopped, destroyed, allStopped], [1,1,1]);
});
