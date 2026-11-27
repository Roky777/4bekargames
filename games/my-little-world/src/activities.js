// Pure state & progression rules for My Body, Lunchbox, and Classroom.

/* ============================================================================
 * 1. MY BODY (Body Parts + Five Senses in Pip's Bedroom Mirror)
 * ============================================================================ */

export const BODY_PART_TARGETS = Object.freeze([
  { id: 'hands', label: 'HANDS', pose: 'wave' },
  { id: 'feet', label: 'FEET', pose: 'jump' },
  { id: 'eyes', label: 'EYES', pose: 'blink' },
  { id: 'ears', label: 'EARS', pose: 'listen' },
  { id: 'head', label: 'HEAD', pose: 'nod' },
]);

export const SENSE_ROUNDS = Object.freeze([
  { id: 'bell', part: 'ears', label: 'HEAR', cue: 'sound' },
  { id: 'apple', part: 'mouth', label: 'TASTE', cue: 'taste' },
  { id: 'sun', part: 'eyes', label: 'SEE', cue: 'sight' },
  { id: 'flower', part: 'nose', label: 'SMELL', cue: 'smell' },
  { id: 'cloud', part: 'hands', label: 'TOUCH', cue: 'touch' },
]);

export function createMyBodyState(grade = 1) {
  const partCount = grade === 1 ? 3 : grade === 2 ? 4 : 5;
  const senseCount = grade === 1 ? 2 : grade === 2 ? 3 : 4;
  return {
    grade,
    phase: 'parts', // 'parts' | 'senses' | 'done'
    partsQueue: BODY_PART_TARGETS.slice(0, partCount).map((p) => p.id),
    partIndex: 0,
    sensesQueue: SENSE_ROUNDS.slice(0, senseCount).map((s) => s.id),
    senseIndex: 0,
    misses: 0,
    roundMisses: 0,
    activePose: 'idle',
    poseUntil: 0,
  };
}

export function currentBodyTarget(state) {
  if (state.phase === 'parts') return state.partsQueue[state.partIndex] || null;
  if (state.phase === 'senses') {
    const id = state.sensesQueue[state.senseIndex];
    return SENSE_ROUNDS.find((s) => s.id === id) || null;
  }
  return null;
}

export function tapBodyPart(state, partId, now = 0) {
  if (state.phase === 'done') return { state, hit: false };

  if (state.phase === 'parts') {
    const target = state.partsQueue[state.partIndex];
    if (partId === target) {
      const def = BODY_PART_TARGETS.find((p) => p.id === partId);
      const nextIdx = state.partIndex + 1;
      const toSenses = nextIdx >= state.partsQueue.length;
      return {
        hit: true,
        state: {
          ...state,
          phase: toSenses ? 'senses' : 'parts',
          partIndex: toSenses ? state.partIndex : nextIdx,
          roundMisses: 0,
          activePose: def?.pose || 'wave',
          poseUntil: now + 900,
        },
      };
    }
    return {
      hit: false,
      state: {
        ...state,
        misses: state.misses + 1,
        roundMisses: state.roundMisses + 1,
      },
    };
  }

  if (state.phase === 'senses') {
    const round = currentBodyTarget(state);
    if (round && partId === round.part) {
      const nextIdx = state.senseIndex + 1;
      const done = nextIdx >= state.sensesQueue.length;
      return {
        hit: true,
        state: {
          ...state,
          phase: done ? 'done' : 'senses',
          senseIndex: done ? state.senseIndex : nextIdx,
          roundMisses: 0,
          activePose: 'wave',
          poseUntil: now + 900,
        },
      };
    }
    return {
      hit: false,
      state: {
        ...state,
        misses: state.misses + 1,
        roundMisses: state.roundMisses + 1,
      },
    };
  }

  return { state, hit: false };
}

export function computeStars(misses) {
  if (misses <= 1) return 3;
  if (misses <= 3) return 2;
  return 1;
}

/* ============================================================================
 * 2. LUNCHBOX (Balanced Meal Packing on the Kitchen Table)
 * ============================================================================ */

export const LUNCH_FOODS = Object.freeze([
  { id: 'apple', label: 'APPLE', group: 'produce', asset: 'food_apple' },
  { id: 'broccoli', label: 'BROCCOLI', group: 'produce', asset: 'food_broccoli' },
  { id: 'sandwich', label: 'SANDWICH', group: 'main', asset: 'food_sandwich' },
  { id: 'water', label: 'DRINK', group: 'drink', asset: 'food_water' },
  { id: 'cookie', label: 'TREAT', group: 'treat', asset: 'food_cookie' },
]);

export function createLunchboxState(grade = 1) {
  return {
    grade,
    slots: [null, null, null], // 3 compartments
    misses: 0,
    balanced: false,
    checkedOnce: false,
  };
}

export function placeLunchFood(state, foodId, slotIndex) {
  if (!LUNCH_FOODS.some((f) => f.id === foodId)) return state;
  if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= state.slots.length) return state;
  const slots = [...state.slots];
  slots[slotIndex] = foodId;
  const evaluation = evaluateLunchbox(slots, state.grade);
  const full = slots.every(Boolean);
  return {
    ...state,
    slots,
    balanced: evaluation.balanced,
    checkedOnce: full ? true : state.checkedOnce,
    misses: full && !evaluation.balanced ? state.misses + 1 : state.misses,
  };
}

export function removeLunchFood(state, slotIndex) {
  if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= state.slots.length) return state;
  const slots = [...state.slots];
  slots[slotIndex] = null;
  return {
    ...state,
    slots,
    balanced: false,
  };
}

export function evaluateLunchbox(slots, grade = 1) {
  const full = slots.length === 3 && slots.every(Boolean);
  if (!full) return { full: false, balanced: false, missingGroup: null };
  const groups = slots.map((id) => LUNCH_FOODS.find((f) => f.id === id)?.group);
  const hasProduce = groups.includes('produce');
  const hasMain = groups.includes('main');
  const hasDrink = groups.includes('drink');
  const treatCount = groups.filter((g) => g === 'treat').length;
  const balanced = grade === 3
    ? hasProduce && hasMain && hasDrink && treatCount === 0
    : hasProduce && hasMain && hasDrink;

  let missingGroup = null;
  if (!hasProduce) missingGroup = 'produce';
  else if (!hasMain) missingGroup = 'main';
  else if (!hasDrink) missingGroup = 'drink';

  return { full: true, balanced, missingGroup };
}

/* ============================================================================
 * 3. CLASSROOM (Feelings, Safety, Exercise)
 * ============================================================================ */

export function createClassroomState(grade = 1) {
  return {
    grade,
    phase: 'feelings', // 'feelings' | 'safety' | 'exercise' | 'done'
    feelingsHelped: false,
    safetyLight: 'red', // 'red' | 'green'
    safetyTimer: 0,
    safetyCrossed: false,
    exerciseTarget: 0, // 0: jump, 1: stretch, 2: dance
    exerciseCount: 0,
    exerciseGoal: grade === 1 ? 2 : grade === 2 ? 3 : 4,
    misses: 0,
    roundMisses: 0,
    activePose: 'idle',
    poseUntil: 0,
  };
}

export function pickFeelingCare(state, now = 0) {
  if (state.phase !== 'feelings') return state;
  return {
    ...state,
    feelingsHelped: true,
    activePose: 'wave',
    poseUntil: now + 900,
  };
}

export function advanceClassroomPhase(state) {
  if (state.phase === 'feelings' && state.feelingsHelped) {
    return { ...state, phase: 'safety', roundMisses: 0, safetyLight: 'red', safetyTimer: 0 };
  }
  if (state.phase === 'safety' && state.safetyCrossed) {
    return { ...state, phase: 'exercise', roundMisses: 0, exerciseCount: 0, exerciseTarget: 0 };
  }
  if (state.phase === 'exercise' && state.exerciseCount >= state.exerciseGoal) {
    return { ...state, phase: 'done' };
  }
  return state;
}

export function stepClassroomSafety(state, dtSeconds) {
  if (state.phase !== 'safety' || state.safetyCrossed) return state;
  const cycle = state.safetyTimer + dtSeconds;
  // Red for 2.1s (slightly shorter if player had a miss), green for 2.4s (longer on retry)
  const redDuration = Math.max(1.2, 2.1 - Math.min(2, state.roundMisses) * 0.45);
  const greenDuration = 2.4 + Math.min(2, state.roundMisses) * 0.6;
  const total = redDuration + greenDuration;
  const mod = cycle % total;
  return {
    ...state,
    safetyTimer: cycle,
    safetyLight: mod < redDuration ? 'red' : 'green',
  };
}

export function tapCrosswalk(state, now = 0) {
  if (state.phase !== 'safety' || state.safetyCrossed) return { state, crossed: false };
  if (state.safetyLight === 'green') {
    return {
      crossed: true,
      state: {
        ...state,
        safetyCrossed: true,
        activePose: 'wave',
        poseUntil: now + 900,
      },
    };
  }
  return {
    crossed: false,
    state: {
      ...state,
      misses: state.misses + 1,
      roundMisses: state.roundMisses + 1,
    },
  };
}

export function tapExerciseMove(state, moveIndex, now = 0) {
  if (state.phase !== 'exercise') return { state, hit: false };
  if (moveIndex === state.exerciseTarget) {
    const nextCount = state.exerciseCount + 1;
    const poses = ['jump', 'stretch', 'wave'];
    return {
      hit: true,
      state: {
        ...state,
        exerciseCount: nextCount,
        exerciseTarget: nextCount % 3,
        roundMisses: 0,
        activePose: poses[moveIndex % poses.length],
        poseUntil: now + 800,
      },
    };
  }
  return {
    hit: false,
    state: {
      ...state,
      misses: state.misses + 1,
      roundMisses: state.roundMisses + 1,
    },
  };
}
