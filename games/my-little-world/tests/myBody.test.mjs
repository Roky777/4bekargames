import assert from 'node:assert/strict';
import {
  answerMyBodyQuestion,
  computeMyBodyStars,
  createMyBodyGame,
  getCurrentMyBodyQuestion,
  getCurrentMyBodyRound,
  getMyBodyProgress,
} from '../src/myBody.js';

// Grade 1: 3 rounds x 5 questions = 15 questions
let g1 = createMyBodyGame(1);
assert.equal(g1.rounds.length, 3);
assert.equal(g1.rounds.every((r) => r.questions.length === 5), true);
assert.equal(getMyBodyProgress(g1).total, 15);

// Wrong tap increments misses and roundMisses
const firstQ = getCurrentMyBodyQuestion(g1);
let res = answerMyBodyQuestion(g1, 'feet', 100);
assert.equal(res.correct, false);
assert.equal(res.state.misses, 1);
assert.equal(res.state.roundMisses, 1);
g1 = res.state;

// Complete all 15 questions in Grade 1
while (!g1.done) {
  const q = getCurrentMyBodyQuestion(g1);
  g1 = answerMyBodyQuestion(g1, q.target, 200).state;
}
assert.equal(g1.done, true);
assert.equal(computeMyBodyStars(g1.misses), 3);

// Grade 2: 2 rounds x 5 questions = 10 questions (Body parts + Hygiene sorting)
let g2 = createMyBodyGame(2);
assert.equal(g2.rounds.length, 2);
assert.equal(g2.rounds[0].type, 'tap_part');
assert.equal(g2.rounds[1].type, 'sort_hygiene');
assert.equal(getMyBodyProgress(g2).total, 10);
while (!g2.done) {
  const q = getCurrentMyBodyQuestion(g2);
  g2 = answerMyBodyQuestion(g2, q.target, 300).state;
}
assert.equal(g2.done, true);

// Grade 3: 3 rounds x 5 questions = 15 questions (X-Ray + Jobs + Good/Not Good Habits)
let g3 = createMyBodyGame(3);
assert.equal(g3.rounds.length, 3);
assert.equal(g3.rounds[0].type, 'tap_xray');
assert.equal(g3.rounds[1].type, 'match_job');
assert.equal(g3.rounds[2].type, 'sort_habits');
assert.equal(getMyBodyProgress(g3).total, 15);
while (!g3.done) {
  const q = getCurrentMyBodyQuestion(g3);
  g3 = answerMyBodyQuestion(g3, q.target, 400).state;
}
assert.equal(g3.done, true);

// Questions per round: 3 and 8
const g1Three = createMyBodyGame(1, 3);
assert.equal(g1Three.rounds[0].questions.length, 3);
const g1Eight = createMyBodyGame(1, 8);
assert.equal(g1Eight.rounds[0].questions.length, 8);

console.log('My Body tests passed.');
