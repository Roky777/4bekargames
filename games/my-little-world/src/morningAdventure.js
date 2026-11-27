// Pure state rules for the first multi-activity Wonderville chapter.
export const MORNING_STAGES = Object.freeze(['wake', 'brush', 'wash', 'machine', 'complete']);
export const BRUSH_STROKES_REQUIRED = 4;
export const HAND_SCRUB_STROKES_REQUIRED = 4;
export const BRUSH_CUES = Object.freeze(['TOP TEETH', 'BOTTOM TEETH', 'BACK TEETH', 'ONE LAST SWEEP']);
export const HANDWASH_CUES = Object.freeze(['PALMS', 'BACKS OF HANDS', 'BETWEEN FINGERS', 'THUMBS + TIPS']);

export function createMorningAdventure() {
  return {
    stage: 'wake',
    wakeComplete: false,
    brushStrokes: 0,
    brushMisses: 0,
    handwashPhase: 'wet',
    handwashStrokes: 0,
    handwashMisses: 0,
    soapMisses: 0,
    routineComplete: false,
  };
}

export function wakePip(state) {
  return state.stage === 'wake' ? { ...state, wakeComplete: true } : { ...state };
}

export function addBrushStroke(state) {
  if (state.stage !== 'brush' || state.brushStrokes >= BRUSH_STROKES_REQUIRED) return { ...state };
  return { ...state, brushStrokes: state.brushStrokes + 1 };
}

export function currentBrushCue(state) {
  return state.brushStrokes >= BRUSH_STROKES_REQUIRED ? 'SPARKLY SMILE!' : BRUSH_CUES[state.brushStrokes];
}

export function registerBrushMiss(state) {
  if (state.stage !== 'brush' || state.brushStrokes >= BRUSH_STROKES_REQUIRED) return { ...state };
  return { ...state, brushMisses: Math.min(6, state.brushMisses + 1) };
}

export function brushSwipeThreshold(misses) {
  return Math.max(120, 320 - Math.max(0, misses) * 100);
}

export function isBrushSweepValid(startX, startY, endX, endY, misses = 0) {
  const dx = endX - startX;
  const threshold = brushSwipeThreshold(misses);
  const verticalAllowance = 90 + Math.min(3, Math.max(0, misses)) * 40;
  const pointsTowardSmile = startX < 360 ? dx + 1 >= threshold && endX >= 220 : dx - 1 <= -threshold && endX <= 500;
  return pointsTowardSmile && Math.abs(endY - startY) <= verticalAllowance;
}

export function registerHandwashMiss(state) {
  if (state.stage !== 'wash' || state.handwashPhase !== 'scrub') return { ...state };
  return { ...state, handwashMisses: Math.min(6, state.handwashMisses + 1) };
}

export function registerSoapMiss(state) {
  if (state.stage !== 'wash' || state.handwashPhase !== 'soap') return { ...state };
  return { ...state, soapMisses: Math.min(6, state.soapMisses + 1) };
}

export function handScrubThreshold(misses) {
  return Math.max(55, 120 - Math.max(0, misses) * 30);
}

export function isHandScrubValid(startX, startY, endX, endY, misses = 0) {
  const horizontalAllowance = handScrubThreshold(misses);
  const verticalAllowance = 90 + Math.min(3, Math.max(0, misses)) * 35;
  return Math.abs(endX - startX) >= horizontalAllowance && Math.abs(endY - startY) <= verticalAllowance;
}

export function performHandwashAction(state, action) {
  if (state.stage !== 'wash') return { ...state };
  if (state.handwashPhase === 'wet' && action === 'faucet') return { ...state, handwashPhase: 'soap' };
  if (state.handwashPhase === 'soap' && action === 'soap') return { ...state, handwashPhase: 'scrub' };
  if (state.handwashPhase === 'scrub' && action === 'stroke' && state.handwashStrokes < HAND_SCRUB_STROKES_REQUIRED) {
    const handwashStrokes = state.handwashStrokes + 1;
    return { ...state, handwashStrokes, handwashPhase: handwashStrokes === HAND_SCRUB_STROKES_REQUIRED ? 'rinse' : 'scrub' };
  }
  if (state.handwashPhase === 'rinse' && action === 'faucet') return { ...state, handwashPhase: 'dry' };
  if (state.handwashPhase === 'dry' && action === 'towel') return { ...state, handwashPhase: 'done' };
  return { ...state };
}

export function markRoutineComplete(state) {
  return state.stage === 'machine' ? { ...state, routineComplete: true } : { ...state };
}

export function advanceMorningStage(state) {
  const next = { ...state };
  if (state.stage === 'wake' && state.wakeComplete) next.stage = 'brush';
  else if (state.stage === 'brush' && state.brushStrokes >= BRUSH_STROKES_REQUIRED) next.stage = 'wash';
  else if (state.stage === 'wash' && state.handwashPhase === 'done') next.stage = 'machine';
  else if (state.stage === 'machine' && state.routineComplete) next.stage = 'complete';
  return next;
}

export function currentHandwashCue(state) {
  if (state.handwashPhase === 'wet') return 'WET HANDS';
  if (state.handwashPhase === 'soap') return 'SOAP';
  if (state.handwashPhase === 'scrub') return HANDWASH_CUES[Math.min(state.handwashStrokes, HANDWASH_CUES.length - 1)];
  if (state.handwashPhase === 'rinse') return 'RINSE';
  if (state.handwashPhase === 'dry') return 'DRY';
  return 'ALL CLEAN!';
}
