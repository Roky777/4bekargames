import assert from 'node:assert/strict';
import {
  HERO_DAY_ORDER,
  completeActivePlace,
  createWorldState,
  normalizeAvatar,
  returnToMap,
  serializeWorldState,
  startHeroDay,
  startPlace,
  totalStars,
} from '../src/worldState.js';
import {
  advanceClassroomPhase,
  computeStars,
  createClassroomState,
  createLunchboxState,
  createMyBodyState,
  currentBodyTarget,
  evaluateLunchbox,
  pickFeelingCare,
  placeLunchFood,
  stepClassroomSafety,
  tapBodyPart,
  tapCrosswalk,
  tapExerciseMove,
} from '../src/activities.js';

// 1. World state, avatar normalization, grade memory, Healthy Hero Day & stars
let world = createWorldState({ avatar: { skinIndex: 2, hairStyleIndex: 1, hairColorIndex: 3, outfitIndex: 4, glasses: true }, grade: 2, stars: { my_body: 3 } });
assert.equal(world.grade, 2);
assert.equal(world.avatar.glasses, true);
assert.equal(world.stars.my_body, 3);
assert.equal(totalStars(world.stars), 3);

const clampedAvatar = normalizeAvatar({ skinIndex: 99, glasses: 1 });
assert.equal(clampedAvatar.skinIndex, 0);
assert.equal(clampedAvatar.glasses, true);

let heroWorld = startHeroDay(world);
assert.equal(heroWorld.screen, 'hero_day');
assert.equal(heroWorld.heroDayActive, true);

for (let i = 0; i < HERO_DAY_ORDER.length; i++) {
  world = startPlace(world, HERO_DAY_ORDER[i], false);
  world = completeActivePlace(world, 2);
}
assert.equal(world.screen, 'map');
assert.equal(world.stars.my_body, 3, 'keeps best star count');
assert.equal(world.stars.lunchbox, 2);
assert.equal(world.stars.classroom, 2);
assert.equal(world.stars.pips_day, 2);

const saved = serializeWorldState(world);
assert.equal(saved.grade, 2);
assert.equal(saved.stars.pips_day, 2);

world = returnToMap(startPlace(world, 'lunchbox'));
assert.equal(world.screen, 'map');

// 2. My Body activity
let body = createMyBodyState(1);
assert.equal(body.phase, 'parts');
assert.equal(currentBodyTarget(body), 'hands');
let res = tapBodyPart(body, 'feet', 100);
assert.equal(res.hit, false);
assert.equal(res.state.misses, 1);
body = res.state;
for (const part of ['hands', 'feet', 'eyes']) {
  body = tapBodyPart(body, part, 200).state;
}
assert.equal(body.phase, 'senses');
body = tapBodyPart(body, 'ears', 300).state;
body = tapBodyPart(body, 'mouth', 400).state;
assert.equal(body.phase, 'done');
assert.equal(computeStars(body.misses), 3);

// 3. Lunchbox activity
let lunch = createLunchboxState(2);
lunch = placeLunchFood(lunch, 'cookie', 0);
lunch = placeLunchFood(lunch, 'cookie', 1);
lunch = placeLunchFood(lunch, 'cookie', 2);
assert.equal(lunch.balanced, false);
assert.equal(lunch.misses, 1);
lunch = placeLunchFood(lunch, 'apple', 0);
lunch = placeLunchFood(lunch, 'sandwich', 1);
lunch = placeLunchFood(lunch, 'water', 2);
assert.equal(lunch.balanced, true);
assert.equal(evaluateLunchbox(lunch.slots, 2).balanced, true);

// 4. Classroom activity
let room = createClassroomState(1);
assert.equal(room.phase, 'feelings');
room = pickFeelingCare(room, 100);
room = advanceClassroomPhase(room);
assert.equal(room.phase, 'safety');
assert.equal(room.safetyLight, 'red');
assert.equal(tapCrosswalk(room, 100).crossed, false);
room = tapCrosswalk(room, 100).state;
assert.equal(room.misses, 1);
room = stepClassroomSafety(room, 2.0);
assert.equal(room.safetyLight, 'green');
room = tapCrosswalk(room, 200).state;
assert.equal(room.safetyCrossed, true);
room = advanceClassroomPhase(room);
assert.equal(room.phase, 'exercise');
room = tapExerciseMove(room, 0, 300).state;
room = tapExerciseMove(room, 1, 400).state;
room = advanceClassroomPhase(room);
assert.equal(room.phase, 'done');

console.log('World and activities tests passed.');
