import assert from 'node:assert/strict';
import {
  HERO_ROUNDS,
  advanceHeroBedtime,
  advanceHeroPracticeRound,
  answerHeroChoose,
  answerHeroIdentify,
  computeHeroStars,
  createHealthyHeroGame,
  getCurrentHeroRound,
  getHeroChoices,
  packHeroLunchItem,
} from '../src/healthyHero.js';
import { createWorldState, unlockNextAccessory } from '../src/worldState.js';

let hero = createHealthyHeroGame(3);
assert.equal(hero.roundIndex, 0);
assert.equal(hero.step, 'identify');
assert.equal(getCurrentHeroRound(hero).sky, 'sunrise');

// Round 1: dirty hands
assert.equal(answerHeroIdentify(hero, 'eyes', 100).correct, false);
hero = answerHeroIdentify(hero, 'hands', 100).state;
assert.equal(hero.step, 'choose');
const r1Choices = getHeroChoices(getCurrentHeroRound(hero), 3, 0);
assert.equal(r1Choices.some((c) => c.label === 'SOAP 20 SEC'), true);
assert.equal(answerHeroChoose(hero, 'just_water', 100).correct, false);
hero = answerHeroChoose(hero, 'wash_soap', 100).state;
assert.equal(hero.step, 'practice');
hero = advanceHeroPracticeRound(hero, 100);

// Round 2: hungry tummy + mini lunchbox
assert.equal(getCurrentHeroRound(hero).sky, 'midday');
hero = answerHeroIdentify(hero, 'tummy', 100).state;
hero = answerHeroChoose(hero, 'healthy_lunch', 100).state;
assert.equal(packHeroLunchItem(hero, 'candy', 0, 100).correct, false);
hero = packHeroLunchItem(hero, 'apple', 0, 100).state;
hero = packHeroLunchItem(hero, 'rice', 1, 100).state;
hero = packHeroLunchItem(hero, 'milk', 2, 100).state;
assert.equal(hero.roundIndex, 2);

// Round 3: fuzzy teeth
assert.equal(getCurrentHeroRound(hero).sky, 'sunset');
hero = answerHeroIdentify(hero, 'mouth', 100).state;
hero = answerHeroChoose(hero, 'brush_teeth', 100).state;
hero = advanceHeroPracticeRound(hero, 100);

// Round 4: sleepy eyes + bedtime
assert.equal(getCurrentHeroRound(hero).sky, 'night');
hero = answerHeroIdentify(hero, 'eyes', 100).state;
hero = answerHeroChoose(hero, 'bed_time', 100).state;
hero = advanceHeroBedtime(hero, 'pajamas', 100).state;
hero = advanceHeroBedtime(hero, 'story', 100).state;
hero = advanceHeroBedtime(hero, 'lights', 100).state;
assert.equal(hero.step, 'done');
assert.equal(computeHeroStars(hero.misses), 3);
assert.equal(computeHeroStars(3), 2);

// Accessory unlock
let world = createWorldState();
let u1 = unlockNextAccessory(world);
assert.equal(u1.accessory, 'cap');
assert.equal(u1.state.avatar.accessory, 'cap');
let u2 = unlockNextAccessory(u1.state);
assert.equal(u2.accessory, 'backpack');
let u3 = unlockNextAccessory(u2.state);
assert.equal(u3.accessory, 'sneakers');

console.log('Healthy Hero tests passed.');
