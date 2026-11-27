// Pure state & progression rules for the "Lunchbox" place across Grades 1-3 (5 rounds each).

export const G1_FOODS = Object.freeze([
  { id: 'apple', label: 'APPLE', category: 'everyday' },
  { id: 'carrot', label: 'CARROT', category: 'everyday' },
  { id: 'milk', label: 'MILK', category: 'everyday' },
  { id: 'rice', label: 'RICE', category: 'everyday' },
  { id: 'banana', label: 'BANANA', category: 'everyday' },
  { id: 'candy', label: 'CANDY', category: 'sometimes' },
  { id: 'chips', label: 'CHIPS', category: 'sometimes' },
  { id: 'soda', label: 'SODA', category: 'sometimes' },
  { id: 'cake', label: 'CAKE', category: 'sometimes' },
]);

export const G2_GROUPS = Object.freeze([
  { id: 'fruits', label: 'FRUITS', color: '#FCE0E2', border: '#E87B83' },
  { id: 'veggies', label: 'VEGGIES', color: '#DFF4E4', border: '#59B879' },
  { id: 'grains', label: 'GRAINS', color: '#FCEBD5', border: '#E4A14B' },
  { id: 'protein', label: 'PROTEIN', color: '#EFE3FA', border: '#9E73D1' },
  { id: 'dairy', label: 'DAIRY', color: '#E1F1FC', border: '#5BA7DF' },
]);

export const G2_FOODS = Object.freeze([
  { id: 'apple', label: 'APPLE', group: 'fruits' },
  { id: 'banana', label: 'BANANA', group: 'fruits' },
  { id: 'carrot', label: 'CARROT', group: 'veggies' },
  { id: 'broccoli', label: 'BROCCOLI', group: 'veggies' },
  { id: 'bread', label: 'BREAD', group: 'grains' },
  { id: 'rice', label: 'RICE', group: 'grains' },
  { id: 'roti', label: 'ROTI', group: 'grains' },
  { id: 'egg', label: 'EGG', group: 'protein' },
  { id: 'dal', label: 'DAL', group: 'protein' },
  { id: 'beans', label: 'BEANS', group: 'protein' },
  { id: 'fish', label: 'FISH', group: 'protein' },
  { id: 'paneer', label: 'PANEER', group: 'protein' },
  { id: 'milk', label: 'MILK', group: 'dairy' },
  { id: 'yogurt', label: 'YOGURT', group: 'dairy' },
  { id: 'cheese', label: 'CHEESE', group: 'dairy' },
]);

export const G3_PLATE_SECTIONS = Object.freeze([
  { id: 'produce', label: 'FRUITS & VEG', color: '#DFF4E4', border: '#59B879' },
  { id: 'grains', label: 'GRAINS', color: '#FCEBD5', border: '#E4A14B' },
  { id: 'protein', label: 'PROTEIN', color: '#EFE3FA', border: '#9E73D1' },
  { id: 'dairy', label: 'DAIRY', color: '#E1F1FC', border: '#5BA7DF' },
]);

export const G3_TIME_MEALS = Object.freeze([
  { id: 'breakfast', label: 'BREAKFAST', food: 'milk', altLabel: 'MILK & OATS', speech: 'Morning time! Which meal is for breakfast?' },
  { id: 'lunch', label: 'LUNCH', food: 'roti', altLabel: 'ROTI & DAL', speech: 'Noon at school! Which meal is for lunch?' },
  { id: 'snack', label: 'SNACK', food: 'banana', altLabel: 'BANANA', speech: 'Afternoon play! Which is a healthy snack?' },
  { id: 'dinner', label: 'DINNER', food: 'fish', altLabel: 'RICE & FISH', speech: 'Evening time! Which meal is for dinner?' },
]);

function buildLunchRounds(grade, questionsPerRound = 5) {
  const count = [3, 5, 8].includes(questionsPerRound) ? questionsPerRound : 5;
  if (grade === 1) {
    const all = [
      { type: 'g1_sort', items: ['apple', 'candy'], index: 0, speech: 'Drag each food to Every day or Sometimes!' },
      { type: 'g1_sort', items: ['carrot', 'chips'], index: 0, speech: 'Is it Every day or Sometimes?' },
      { type: 'g1_sort', items: ['milk', 'soda'], index: 0, speech: 'Sort the drink! Every day or Sometimes?' },
      { type: 'g1_sort', items: ['rice', 'banana', 'cake'], index: 0, speech: 'Sort rice, banana, and cake!' },
      { type: 'g1_pack', slots: [null, null, null], speech: 'Pack 3 healthy foods for school!' },
    ];
    if (count === 3) return [all[0], all[2], all[4]];
    if (count === 8) return [all[0], all[1], all[2], all[3], all[0], all[1], all[2], all[4]];
    return all;
  }
  if (grade === 2) {
    const all = [
      { type: 'g2_sort', items: ['apple', 'carrot'], index: 0, speech: 'Sort into Fruits and Veggies!' },
      { type: 'g2_sort', items: ['roti', 'dal'], index: 0, speech: 'Sort roti and dal into their food groups!' },
      { type: 'g2_sort', items: ['paneer', 'yogurt'], index: 0, speech: 'Sort paneer and yogurt!' },
      { type: 'g2_sort', items: ['rice', 'fish', 'cheese'], index: 0, speech: 'Sort rice, fish, and cheese!' },
      { type: 'g2_drinks', options: ['water', 'soda'], target: 'water', speech: 'Tap the healthiest drink!' },
    ];
    if (count === 3) return [all[0], all[1], all[4]];
    if (count === 8) return [all[0], all[1], all[2], all[3], all[0], all[1], all[2], all[4]];
    return all;
  }
  const all = [
    { type: 'g3_plate', slots: { produce: null, grains: null, protein: null, dairy: null }, speech: 'Build a balanced plate!' },
    { type: 'g3_fix', slots: ['cake', 'candy', 'soda'], targetReplace: ['apple', 'roti', 'milk'], fixedCount: 0, speech: 'This lunch has only sweets! Swap in healthy foods!' },
    { type: 'g3_time', items: G3_TIME_MEALS.map((m) => ({ ...m })), index: 0, speech: 'Match the meal to the time of day!' },
    { type: 'g3_plate', slots: { produce: null, grains: null, protein: null, dairy: null }, speech: 'Build another balanced meal!' },
    { type: 'g1_pack', slots: [null, null, null], speech: 'Pack 3 healthy foods for school!' },
  ];
  if (count === 3) return [all[0], all[1], all[4]];
  if (count === 8) return [all[0], all[1], all[2], all[3], all[0], all[1], all[2], all[4]];
  return all;
}

export function createLunchboxGame(grade = 1, questionsPerRound = 5) {
  const validGrade = [1, 2, 3].includes(grade) ? grade : 1;
  return {
    grade: validGrade,
    rounds: buildLunchRounds(validGrade, questionsPerRound),
    roundIndex: 0,
    misses: 0,
    roundMisses: 0,
    done: false,
    closingUntil: 0,
    wiggleUntil: 0,
    celebratingUntil: 0,
    lastSpokenKey: '',
  };
}

export function getCurrentLunchRound(state) {
  if (state.done) return null;
  return state.rounds[state.roundIndex] || null;
}

export function advanceLunchRound(state, now = 0) {
  const nextIdx = state.roundIndex + 1;
  if (nextIdx >= state.rounds.length) {
    return {
      ...state,
      done: true,
      roundMisses: 0,
      closingUntil: now + 1200,
      celebratingUntil: now + 1200,
    };
  }
  return {
    ...state,
    roundIndex: nextIdx,
    roundMisses: 0,
    celebratingUntil: now + 800,
  };
}

export function answerG1Sort(state, basketId, now = 0) {
  const r = getCurrentLunchRound(state);
  if (!r || r.type !== 'g1_sort') return { state, correct: false };
  const foodId = r.items[r.index];
  const food = G1_FOODS.find((f) => f.id === foodId);
  if (food && food.category === basketId) {
    const nextItem = r.index + 1;
    if (nextItem >= r.items.length) {
      return { correct: true, state: advanceLunchRound(state, now) };
    }
    const rounds = state.rounds.map((rd, i) => (i === state.roundIndex ? { ...rd, index: nextItem } : rd));
    return { correct: true, state: { ...state, rounds, roundMisses: 0, celebratingUntil: now + 600 } };
  }
  return {
    correct: false,
    state: { ...state, misses: state.misses + 1, roundMisses: state.roundMisses + 1, wiggleUntil: now + 500 },
  };
}

export function packHealthyFood(state, foodId, slotIndex, now = 0) {
  const r = getCurrentLunchRound(state);
  if (!r || r.type !== 'g1_pack') return { state, correct: false };
  const food = G1_FOODS.find((f) => f.id === foodId);
  if (!food || food.category !== 'everyday') {
    return {
      correct: false,
      state: { ...state, misses: state.misses + 1, roundMisses: state.roundMisses + 1, wiggleUntil: now + 500 },
    };
  }
  const slots = [...r.slots];
  const idx = Number.isInteger(slotIndex) && slotIndex >= 0 && slotIndex < 3 ? slotIndex : slots.indexOf(null);
  if (idx < 0) return { state, correct: false };
  slots[idx] = foodId;
  const rounds = state.rounds.map((rd, i) => (i === state.roundIndex ? { ...rd, slots } : rd));
  if (slots.every(Boolean)) {
    return { correct: true, state: advanceLunchRound({ ...state, rounds }, now) };
  }
  return { correct: true, state: { ...state, rounds, roundMisses: 0, celebratingUntil: now + 500 } };
}

export function answerG2Sort(state, groupId, now = 0) {
  const r = getCurrentLunchRound(state);
  if (!r || r.type !== 'g2_sort') return { state, correct: false };
  const foodId = r.items[r.index];
  const food = G2_FOODS.find((f) => f.id === foodId);
  if (food && food.group === groupId) {
    const nextItem = r.index + 1;
    if (nextItem >= r.items.length) {
      return { correct: true, state: advanceLunchRound(state, now) };
    }
    const rounds = state.rounds.map((rd, i) => (i === state.roundIndex ? { ...rd, index: nextItem } : rd));
    return { correct: true, state: { ...state, rounds, roundMisses: 0, celebratingUntil: now + 600 } };
  }
  return {
    correct: false,
    state: { ...state, misses: state.misses + 1, roundMisses: state.roundMisses + 1, wiggleUntil: now + 500 },
  };
}

export function answerG2Drink(state, drinkId, now = 0) {
  const r = getCurrentLunchRound(state);
  if (!r || r.type !== 'g2_drinks') return { state, correct: false };
  if (drinkId === r.target) {
    return { correct: true, state: advanceLunchRound(state, now) };
  }
  return {
    correct: false,
    state: { ...state, misses: state.misses + 1, roundMisses: state.roundMisses + 1, wiggleUntil: now + 500 },
  };
}

export function placeG3Plate(state, foodId, sectionId, now = 0) {
  const r = getCurrentLunchRound(state);
  if (!r || r.type !== 'g3_plate') return { state, correct: false };
  const food = G2_FOODS.find((f) => f.id === foodId);
  const foodSection = food && (food.group === 'fruits' || food.group === 'veggies') ? 'produce' : food?.group;
  if (foodSection === sectionId) {
    const slots = { ...r.slots, [sectionId]: foodId };
    const rounds = state.rounds.map((rd, i) => (i === state.roundIndex ? { ...rd, slots } : rd));
    const full = Object.values(slots).every(Boolean);
    if (full) return { correct: true, state: advanceLunchRound({ ...state, rounds }, now) };
    return { correct: true, state: { ...state, rounds, roundMisses: 0, celebratingUntil: now + 500 } };
  }
  return {
    correct: false,
    state: { ...state, misses: state.misses + 1, roundMisses: state.roundMisses + 1, wiggleUntil: now + 500 },
  };
}

export function fixG3SweetLunch(state, foodId, slotIndex, now = 0) {
  const r = getCurrentLunchRound(state);
  if (!r || r.type !== 'g3_fix') return { state, correct: false };
  const food = G1_FOODS.find((f) => f.id === foodId);
  if (!food || food.category !== 'everyday') {
    return {
      correct: false,
      state: { ...state, misses: state.misses + 1, roundMisses: state.roundMisses + 1, wiggleUntil: now + 500 },
    };
  }
  const slots = [...r.slots];
  const idx = Number.isInteger(slotIndex) && slotIndex >= 0 && slotIndex < 3
    ? slotIndex
    : slots.findIndex((s) => ['cake', 'candy', 'soda'].includes(s));
  if (idx < 0) return { state, correct: false };
  slots[idx] = foodId;
  const fixedAll = slots.every((s) => !['cake', 'candy', 'soda'].includes(s));
  const rounds = state.rounds.map((rd, i) => (i === state.roundIndex ? { ...rd, slots } : rd));
  if (fixedAll) return { correct: true, state: advanceLunchRound({ ...state, rounds }, now) };
  return { correct: true, state: { ...state, rounds, roundMisses: 0, celebratingUntil: now + 500 } };
}

export function answerG3Time(state, timeId, now = 0) {
  const r = getCurrentLunchRound(state);
  if (!r || r.type !== 'g3_time') return { state, correct: false };
  const current = r.items[r.index];
  if (current && current.id === timeId) {
    const nextIdx = r.index + 1;
    if (nextIdx >= r.items.length) return { correct: true, state: advanceLunchRound(state, now) };
    const rounds = state.rounds.map((rd, i) => (i === state.roundIndex ? { ...rd, index: nextIdx } : rd));
    return { correct: true, state: { ...state, rounds, roundMisses: 0, celebratingUntil: now + 500 } };
  }
  return {
    correct: false,
    state: { ...state, misses: state.misses + 1, roundMisses: state.roundMisses + 1, wiggleUntil: now + 500 },
  };
}

export function computeLunchStars(misses) {
  if (misses <= 2) return 3;
  if (misses <= 5) return 2;
  return 1;
}
