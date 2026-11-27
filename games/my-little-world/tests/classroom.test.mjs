import assert from 'node:assert/strict';
import {
  addPlannerBlock,
  answerClassroomChoice,
  computeClassroomStars,
  createClassroomGame,
  getClassroomProgress,
  getCurrentClassroomRound,
} from '../src/classroom.js';

// Grade 1: Safe Choices (5 mini-stories + 5 safe/not-safe sort)
let g1 = createClassroomGame(1);
assert.equal(g1.rounds.length, 2);
assert.equal(getClassroomProgress(g1).total, 10);
assert.equal(answerClassroomChoice(g1, 'run_road', 100).correct, false);
for (const ans of ['ask_adult', 'stay_back', 'points_down', 'hold_hands', 'buckle_up']) {
  g1 = answerClassroomChoice(g1, ans, 100).state;
}
assert.equal(getCurrentClassroomRound(g1).type, 'sort_safe');
for (const ans of ['safe', 'not_safe', 'safe', 'not_safe', 'safe']) {
  g1 = answerClassroomChoice(g1, ans, 100).state;
}
assert.equal(g1.done, true);
assert.equal(computeClassroomStars(g1.misses), 3);

// Grade 2: Feelings (5) + Kindness (5) + Exercise (5) + Moving Sort (5)
let g2 = createClassroomGame(2);
assert.equal(g2.rounds.length, 4);
assert.equal(getClassroomProgress(g2).total, 20);
for (const f of ['happy', 'sad', 'angry', 'scared', 'surprised']) {
  g2 = answerClassroomChoice(g2, f, 100).state;
}
for (const k of ['help_up', 'invite', 'pick_up', 'breathe', 'share_crayons']) {
  g2 = answerClassroomChoice(g2, k, 100).state;
}
for (const m of ['jump', 'stretch', 'clap', 'jump', 'stretch']) {
  g2 = answerClassroomChoice(g2, m, 100).state;
}
for (const s of ['moving', 'still', 'moving', 'still', 'moving']) {
  g2 = answerClassroomChoice(g2, s, 100).state;
}
assert.equal(g2.done, true);

// Grade 3: Safety (5) + Sleep & Exercise Planner
let g3 = createClassroomGame(3);
assert.equal(g3.rounds.length, 2);
for (const s of ['say_no_tell', 'keep_private', 'find_helper', 'parent', 'teacher']) {
  g3 = answerClassroomChoice(g3, s, 100).state;
}
assert.equal(getCurrentClassroomRound(g3).type, 'day_planner');
assert.equal(addPlannerBlock(g3, 'screen_late', 100).correct, false);
g3 = addPlannerBlock(g3, 'sleep_5a', 100).state;
g3 = addPlannerBlock(g3, 'sleep_5b', 100).state;
assert.equal(g3.done, false);
g3 = addPlannerBlock(g3, 'play_1', 100).state;
assert.equal(g3.done, true);

console.log('Classroom tests passed.');
