import assert from 'node:assert/strict';
import {
  answerG1Sort,
  answerG2Drink,
  answerG2Sort,
  answerG3Time,
  computeLunchStars,
  createLunchboxGame,
  fixG3SweetLunch,
  getCurrentLunchRound,
  packHealthyFood,
  placeG3Plate,
} from '../src/lunchbox.js';

// Grade 1: 5 rounds (4 sort rounds + 1 pack 3 healthy foods)
let g1 = createLunchboxGame(1);
assert.equal(g1.rounds.length, 5);
assert.equal(answerG1Sort(g1, 'sometimes', 100).correct, false);
g1 = answerG1Sort(g1, 'everyday', 100).state; // apple
g1 = answerG1Sort(g1, 'sometimes', 100).state; // candy
g1 = answerG1Sort(g1, 'everyday', 100).state; // carrot
g1 = answerG1Sort(g1, 'sometimes', 100).state; // chips
g1 = answerG1Sort(g1, 'everyday', 100).state; // milk
g1 = answerG1Sort(g1, 'sometimes', 100).state; // soda
g1 = answerG1Sort(g1, 'everyday', 100).state; // rice
g1 = answerG1Sort(g1, 'everyday', 100).state; // banana
g1 = answerG1Sort(g1, 'sometimes', 100).state; // cake
assert.equal(getCurrentLunchRound(g1).type, 'g1_pack');
assert.equal(packHealthyFood(g1, 'candy', 0, 100).correct, false);
g1 = packHealthyFood(g1, 'apple', 0, 100).state;
g1 = packHealthyFood(g1, 'carrot', 1, 100).state;
g1 = packHealthyFood(g1, 'milk', 2, 100).state;
assert.equal(g1.done, true);
assert.equal(computeLunchStars(g1.misses), 3);

// Grade 2: 5 rounds (4 food group sorts + 1 drinks shelf)
let g2 = createLunchboxGame(2);
assert.equal(g2.rounds.length, 5);
g2 = answerG2Sort(g2, 'fruits', 100).state;
g2 = answerG2Sort(g2, 'veggies', 100).state;
g2 = answerG2Sort(g2, 'grains', 100).state;
g2 = answerG2Sort(g2, 'protein', 100).state;
g2 = answerG2Sort(g2, 'protein', 100).state;
g2 = answerG2Sort(g2, 'dairy', 100).state;
g2 = answerG2Sort(g2, 'grains', 100).state;
g2 = answerG2Sort(g2, 'protein', 100).state;
g2 = answerG2Sort(g2, 'dairy', 100).state;
assert.equal(getCurrentLunchRound(g2).type, 'g2_drinks');
assert.equal(answerG2Drink(g2, 'soda', 100).correct, false);
g2 = answerG2Drink(g2, 'water', 100).state;
assert.equal(g2.done, true);

// Grade 3: 5 rounds (plate, fix sweets, time of day, plate, final pack)
let g3 = createLunchboxGame(3);
assert.equal(g3.rounds.length, 5);
g3 = placeG3Plate(g3, 'apple', 'produce', 100).state;
g3 = placeG3Plate(g3, 'roti', 'grains', 100).state;
g3 = placeG3Plate(g3, 'dal', 'protein', 100).state;
g3 = placeG3Plate(g3, 'milk', 'dairy', 100).state;
assert.equal(getCurrentLunchRound(g3).type, 'g3_fix');
g3 = fixG3SweetLunch(g3, 'apple', 0, 100).state;
g3 = fixG3SweetLunch(g3, 'rice', 1, 100).state;
g3 = fixG3SweetLunch(g3, 'milk', 2, 100).state;
assert.equal(getCurrentLunchRound(g3).type, 'g3_time');
for (const t of ['breakfast', 'lunch', 'snack', 'dinner']) {
  g3 = answerG3Time(g3, t, 100).state;
}
assert.equal(getCurrentLunchRound(g3).type, 'g3_plate');

console.log('Lunchbox tests passed.');
