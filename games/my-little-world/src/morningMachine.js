// Pure state rules for Pip's open-ended morning routine machine.
export const ACTIONS = Object.freeze([
  { id: 'wash', label: 'WASH UP', color: '#BFE9E9' },
  { id: 'dress', label: 'GET DRESSED', color: '#F7D3A4' },
  { id: 'breakfast', label: 'BREAKFAST', color: '#F4C7D7' },
]);

export const PERFORMANCE_BEAT_SECONDS = 0.9;

export function createMachineState() {
  return { slots: [null, null, null] };
}

/**
 * Place a tray action into a slot, replace its current action, or move/swap an
 * action already in the machine. Passing null as sourceSlot means it came from
 * the tray; passing its slot index means it was dragged from the machine.
 */
export function placeAction(slots, actionId, targetSlot, sourceSlot = null) {
  const next = [...slots];
  const knownAction = ACTIONS.some((action) => action.id === actionId);
  if (!knownAction || !Number.isInteger(targetSlot) || targetSlot < 0 || targetSlot >= next.length) return next;

  if (Number.isInteger(sourceSlot)) {
    if (sourceSlot < 0 || sourceSlot >= next.length || next[sourceSlot] !== actionId || sourceSlot === targetSlot) return next;
    [next[sourceSlot], next[targetSlot]] = [next[targetSlot], next[sourceSlot]];
  } else {
    next[targetSlot] = actionId;
  }
  return next;
}

export function returnActionToTray(slots, sourceSlot) {
  const next = [...slots];
  if (Number.isInteger(sourceSlot) && sourceSlot >= 0 && sourceSlot < next.length) next[sourceSlot] = null;
  return next;
}

export function isSequenceReady(slots) {
  return slots.length === 3 && slots.every((actionId) => ACTIONS.some((action) => action.id === actionId));
}

/** Returns the action being performed, or null once the short performance ends. */
export function getPerformanceBeat(slots, elapsedSeconds) {
  if (!isSequenceReady(slots) || elapsedSeconds < 0 || elapsedSeconds >= PERFORMANCE_BEAT_SECONDS * slots.length) return null;
  const index = Math.floor(elapsedSeconds / PERFORMANCE_BEAT_SECONDS);
  return { index, actionId: slots[index] };
}
