import assert from 'node:assert/strict';
import {
  BRUSH_STROKES_REQUIRED,
  HAND_SCRUB_STROKES_REQUIRED,
  advanceMorningStage,
  addBrushStroke,
  createMorningAdventure,
  brushSwipeThreshold,
  currentBrushCue,
  currentHandwashCue,
  handScrubThreshold,
  isBrushSweepValid,
  isHandScrubValid,
  markRoutineComplete,
  registerBrushMiss,
  registerHandwashMiss,
  registerSoapMiss,
  performHandwashAction,
  wakePip,
} from '../src/morningAdventure.js';

let state = createMorningAdventure();
assert.equal(state.stage, 'wake');
assert.equal(advanceMorningStage(state).stage, 'wake', 'a stage does not advance before its playful activity is done');
state = wakePip(state);
state = advanceMorningStage(state);
assert.equal(state.stage, 'brush');
assert.match(currentBrushCue(state), /top teeth/i);
assert.equal(brushSwipeThreshold(0), 320);
assert.equal(isBrushSweepValid(150, 700, 480, 700, 0), true);
assert.equal(isBrushSweepValid(150, 700, 370, 700, 0), false);
state = registerBrushMiss(state);
assert.equal(brushSwipeThreshold(state.brushMisses), 220);
assert.equal(isBrushSweepValid(150, 700, 370, 700, state.brushMisses), true, 'a retry accepts a gentler sweep');
assert.equal(brushSwipeThreshold(2), 120, 'a second miss eases the next try again');
for (let i = 0; i < BRUSH_STROKES_REQUIRED + 2; i++) state = addBrushStroke(state);
assert.equal(state.brushStrokes, BRUSH_STROKES_REQUIRED);
state = advanceMorningStage(state);
assert.equal(state.stage, 'wash');
assert.equal(currentHandwashCue(state), 'WET HANDS');
state = performHandwashAction(state, 'soap');
assert.equal(state.handwashPhase, 'wet', 'soap comes after wetting hands');
state = performHandwashAction(state, 'faucet');
state = registerSoapMiss(state);
assert.equal(state.soapMisses, 1);
state = performHandwashAction(state, 'soap');
assert.equal(currentHandwashCue(state), 'PALMS');
assert.equal(handScrubThreshold(0), 120);
assert.equal(isHandScrubValid(260, 820, 390, 820, 0), true);
assert.equal(isHandScrubValid(260, 820, 325, 820, 0), false);
state = registerHandwashMiss(state);
assert.equal(handScrubThreshold(state.handwashMisses), 90);
assert.equal(handScrubThreshold(2), 60, 'another miss lowers the retry threshold again');
assert.equal(isHandScrubValid(260, 820, 325, 820, state.handwashMisses), false, 'retry still needs a visible, gentle rub');
assert.equal(isHandScrubValid(260, 820, 355, 820, state.handwashMisses), true);
for (let i = 0; i < HAND_SCRUB_STROKES_REQUIRED; i++) state = performHandwashAction(state, 'stroke');
assert.equal(state.handwashStrokes, HAND_SCRUB_STROKES_REQUIRED);
assert.equal(state.handwashPhase, 'rinse');
state = performHandwashAction(state, 'faucet');
state = performHandwashAction(state, 'towel');
assert.equal(state.handwashPhase, 'done');
state = advanceMorningStage(state);
assert.equal(state.stage, 'machine');
state = advanceMorningStage(markRoutineComplete(state));
assert.equal(state.stage, 'complete');
console.log('Morning adventure tests passed.');
