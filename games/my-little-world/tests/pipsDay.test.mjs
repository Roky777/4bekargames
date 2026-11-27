import assert from 'node:assert/strict';
import {
  advanceBathAction,
  advanceBedtimeAction,
  advancePracticeLevel,
  computePipsDayStars,
  createPipsDayGame,
  getCurrentPracticeLevel,
  getCurrentSequenceDef,
  placeSequenceCard,
} from '../src/pipsDay.js';

// Grade 1: morning sequence (4 cards) -> practice (wake, wash, brush)
let g1 = createPipsDayGame(1);
assert.equal(g1.mode, 'sequence');
assert.equal(getCurrentSequenceDef(g1).cards.length, 4);
assert.equal(placeSequenceCard(g1, 'brush', 0, 100).correct, false);
assert.equal(g1.seqTray.some((c, i) => c.id !== getCurrentSequenceDef(g1).cards[i].id), true, 'tray is shuffled');
for (let i = 0; i < 4; i++) {
  g1 = placeSequenceCard(g1, getCurrentSequenceDef(g1).cards[i].id, i, 100).state;
}
assert.equal(g1.mode, 'practice');
assert.equal(getCurrentPracticeLevel(g1), 'wake');

// Grade 2: 6-step handwash + 4-step brush sequence -> practice (wash, brush, bath)
let g2 = createPipsDayGame(2);
assert.equal(getCurrentSequenceDef(g2).cards.length, 6);
for (let i = 0; i < 6; i++) {
  g2 = placeSequenceCard(g2, getCurrentSequenceDef(g2).cards[i].id, i, 100).state;
}
assert.equal(getCurrentSequenceDef(g2).cards.length, 4);
for (let i = 0; i < 4; i++) {
  g2 = placeSequenceCard(g2, getCurrentSequenceDef(g2).cards[i].id, i, 100).state;
}
assert.equal(g2.mode, 'practice');
g2 = advancePracticeLevel(advancePracticeLevel(g2, 100), 100);
assert.equal(getCurrentPracticeLevel(g2), 'bath');
g2 = advanceBathAction(g2, 'shower', 100).state;
for (let i = 0; i < 3; i++) g2 = advanceBathAction(g2, 'scrub', 100).state;
g2 = advanceBathAction(g2, 'shower', 100).state;
g2 = advanceBathAction(g2, 'towel', 100).state;
assert.equal(g2.bathPhase, 'done');

// Grade 3: full day (6 cards) + after-play (3 cards) -> practice including bedtime
let g3 = createPipsDayGame(3);
assert.equal(getCurrentSequenceDef(g3).cards.length, 6);
for (let i = 0; i < 6; i++) g3 = placeSequenceCard(g3, getCurrentSequenceDef(g3).cards[i].id, i, 100).state;
assert.equal(getCurrentSequenceDef(g3).cards.length, 3);
for (let i = 0; i < 3; i++) g3 = placeSequenceCard(g3, getCurrentSequenceDef(g3).cards[i].id, i, 100).state;
assert.equal(g3.mode, 'practice');
while (getCurrentPracticeLevel(g3) !== 'bedtime') g3 = advancePracticeLevel(g3, 100);
g3 = advanceBedtimeAction(g3, 'pajamas', 100).state;
g3 = advanceBedtimeAction(g3, 'story', 100).state;
g3 = advanceBedtimeAction(g3, 'lights', 100).state;
assert.equal(g3.bedtimePhase, 'done');
g3 = advancePracticeLevel(g3, 100);
assert.equal(g3.mode, 'done');
assert.equal(computePipsDayStars(g3.misses), 3);

console.log('Pips Day tests passed.');
