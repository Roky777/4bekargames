import assert from 'node:assert/strict';
import {
  createAdaptiveState,
  finishAdaptiveRound,
  getAdaptiveParams,
  recordAdaptiveCorrect,
  recordAdaptiveMiss,
} from '../src/adaptive.js';

let a = createAdaptiveState(1);
assert.equal(getAdaptiveParams(a).maxChoices, 3);

// 2 wrong tries on the same question triggers gentle reveal
let r1 = recordAdaptiveMiss(a, 'nose', 100);
assert.equal(r1.shouldReveal, false);
assert.equal(r1.state.questionMistakes, 1);
let r2 = recordAdaptiveMiss(r1.state, 'nose', 200);
assert.equal(r2.shouldReveal, true);
assert.equal(r2.state.revealTargetId, 'nose');

// 2+ mistakes in a round makes next round easier
let easier = finishAdaptiveRound(r2.state);
assert.equal(easier.level, 0);
assert.equal(getAdaptiveParams(easier).maxChoices, 2);
assert.equal(getAdaptiveParams(easier).targetScale, 1.26);
assert.equal(getAdaptiveParams(easier).cueSpeed, 0.7);

// Perfect round steps difficulty up
easier = recordAdaptiveCorrect(easier);
let normal = finishAdaptiveRound(easier);
assert.equal(normal.level, 1);
let harder = finishAdaptiveRound(normal);
assert.equal(harder.level, 2);
assert.equal(getAdaptiveParams(harder).maxChoices, 4);
assert.equal(getAdaptiveParams(harder).glowAlpha, 0.16);

let disabled = createAdaptiveState(1, false);
disabled = finishAdaptiveRound(recordAdaptiveMiss(recordAdaptiveMiss(disabled, 'a', 1).state, 'a', 2).state);
assert.equal(disabled.level, 1, 'adaptive off keeps standard level');
assert.equal(getAdaptiveParams(disabled).maxChoices, 3);

console.log('Adaptive difficulty tests passed.');
