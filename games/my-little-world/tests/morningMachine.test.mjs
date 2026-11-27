import assert from 'node:assert/strict';
import {
  ACTIONS,
  createMachineState,
  getPerformanceBeat,
  isSequenceReady,
  placeAction,
  returnActionToTray,
} from '../src/morningMachine.js';

const start = createMachineState();
assert.deepEqual(start.slots, [null, null, null]);
assert.equal(isSequenceReady(start.slots), false);

let slots = placeAction(start.slots, 'wash', 0);
assert.deepEqual(slots, ['wash', null, null]);
assert.deepEqual(start.slots, [null, null, null], 'updates do not mutate the previous state');
slots = placeAction(slots, 'dress', 1);
slots = placeAction(slots, 'breakfast', 2);
assert.equal(isSequenceReady(slots), true);
assert.deepEqual(getPerformanceBeat(slots, 0), { index: 0, actionId: 'wash' });
assert.deepEqual(getPerformanceBeat(slots, 0.95), { index: 1, actionId: 'dress' });
assert.equal(getPerformanceBeat(slots, 2.7), null, 'the little routine performance has a natural end');

const swapped = placeAction(slots, 'wash', 2, 0);
assert.deepEqual(swapped, ['breakfast', 'dress', 'wash'], 'dragging a tile to another machine slot swaps');
const repeated = placeAction(slots, 'wash', 2);
assert.deepEqual(repeated, ['wash', 'dress', 'wash'], 'the tray is reusable for playful repeated actions');
assert.deepEqual(returnActionToTray(slots, 1), ['wash', null, 'breakfast']);
assert.deepEqual(placeAction(slots, 'unknown', 0), slots);
assert.deepEqual(placeAction(slots, ACTIONS[0].id, 9), slots);
assert.equal(isSequenceReady([null, 'dress', 'breakfast']), false);

console.log('Morning machine tests passed.');
