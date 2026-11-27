// Pure state & rules for the connected "Healthy Hero Day" story loop:
// 4 rounds (morning to night): IDENTIFY BODY -> CHOOSE HEALTHY ACTION -> PRACTICE ROUTINE.

export const HERO_ROUNDS = Object.freeze([
  {
    id: 'dirty_hands',
    sky: 'sunrise',
    bodyPart: 'hands',
    identifyLabel: 'HANDS?',
    identifySpeech: 'My hands are dirty! Tap the body part!',
    chooseSpeech: 'What should we do for dirty hands?',
    choices: {
      1: [
        { id: 'wash_soap', label: 'SOAP & WATER', good: true },
        { id: 'just_water', label: 'JUST WATER', good: false },
        { id: 'wipe_shirt', label: 'WIPE SHIRT', good: false },
      ],
      2: [
        { id: 'wash_soap', label: 'SOAP & WATER', good: true },
        { id: 'just_water', label: 'JUST WATER', good: false },
        { id: 'wipe_shirt', label: 'WIPE SHIRT', good: false },
      ],
      3: [
        { id: 'wash_soap', label: 'SOAP 20 SEC', good: true },
        { id: 'just_water', label: 'JUST WATER', good: false },
        { id: 'quick_rinse', label: '1 SEC RINSE', good: false },
      ],
    },
    practiceType: 'wash',
    practiceSpeech: 'Wash those hands with soap!',
  },
  {
    id: 'hungry_tummy',
    sky: 'midday',
    bodyPart: 'tummy',
    identifyLabel: 'TUMMY?',
    identifySpeech: 'My tummy is rumbling! Tap the body part!',
    chooseSpeech: 'What should we do when hungry?',
    choices: {
      1: [
        { id: 'healthy_lunch', label: 'HEALTHY LUNCH', good: true },
        { id: 'only_candy', label: 'ONLY CANDY', good: false },
        { id: 'skip_meal', label: 'SKIP LUNCH', good: false },
      ],
      2: [
        { id: 'healthy_lunch', label: 'HEALTHY LUNCH', good: true },
        { id: 'only_candy', label: 'ONLY CANDY', good: false },
        { id: 'soda_chips', label: 'SODA & CHIPS', good: false },
      ],
      3: [
        { id: 'healthy_lunch', label: 'BALANCED PLATE', good: true },
        { id: 'only_candy', label: 'ONLY SWEETS', good: false },
        { id: 'skip_meal', label: 'SKIP MEAL', good: false },
      ],
    },
    practiceType: 'lunch',
    practiceSpeech: 'Pack 3 healthy foods for lunch!',
  },
  {
    id: 'fuzzy_teeth',
    sky: 'sunset',
    bodyPart: 'mouth',
    identifyLabel: 'TEETH?',
    identifySpeech: 'My teeth feel fuzzy! Tap the body part!',
    chooseSpeech: 'What should we do for fuzzy teeth?',
    choices: {
      1: [
        { id: 'brush_teeth', label: 'BRUSH TEETH', good: true },
        { id: 'eat_candy', label: 'EAT CANDY', good: false },
        { id: 'do_nothing', label: 'DO NOTHING', good: false },
      ],
      2: [
        { id: 'brush_teeth', label: 'BRUSH TEETH', good: true },
        { id: 'chew_gum', label: 'CHEW GUM', good: false },
        { id: 'soda_rinse', label: 'DRINK SODA', good: false },
      ],
      3: [
        { id: 'brush_teeth', label: 'BRUSH 2 MIN', good: true },
        { id: 'quick_rinse', label: 'WATER ONLY', good: false },
        { id: 'chew_gum', label: 'CHEW GUM', good: false },
      ],
    },
    practiceType: 'brush',
    practiceSpeech: 'Brush Pip’s teeth until they sparkle!',
  },
  {
    id: 'sleepy_eyes',
    sky: 'night',
    bodyPart: 'eyes',
    identifyLabel: 'EYES?',
    identifySpeech: 'My eyes are sleepy! Tap the body part!',
    chooseSpeech: 'What should we do when sleepy?',
    choices: {
      1: [
        { id: 'bed_time', label: 'BED ON TIME', good: true },
        { id: 'late_tv', label: 'WATCH TV', good: false },
        { id: 'stay_up', label: 'STAY UP', good: false },
      ],
      2: [
        { id: 'bed_time', label: 'BED ON TIME', good: true },
        { id: 'late_tv', label: 'PLAY GAMES', good: false },
        { id: 'eat_sugar', label: 'EAT SWEETS', good: false },
      ],
      3: [
        { id: 'bed_time', label: 'SLEEP 10h', good: true },
        { id: 'late_tv', label: 'SCREENS LATE', good: false },
        { id: 'stay_up', label: 'SKIP SLEEP', good: false },
      ],
    },
    practiceType: 'bedtime',
    practiceSpeech: 'Time for pajamas, story, and lights off!',
  },
]);

export function createHealthyHeroGame(grade = 1, questionsPerRound = 5) {
  const validGrade = [1, 2, 3].includes(grade) ? grade : 1;
  const count = [3, 5, 8].includes(questionsPerRound) ? questionsPerRound : 5;
  return {
    grade: validGrade,
    totalRounds: count === 3 ? 3 : 4,
    roundIndex: 0,
    step: 'identify', // 'identify' | 'choose' | 'practice' | 'done'
    misses: 0,
    roundMisses: 0,
    wiggleUntil: 0,
    celebratingUntil: 0,
    lunchSlots: [null, null, null],
    bedtimePhase: 'pajamas',
    unlockedAccessory: null,
    lastSpokenKey: '',
  };
}

export function getCurrentHeroRound(state) {
  if (state.step === 'done') return null;
  return HERO_ROUNDS[state.roundIndex] || null;
}

export function getHeroChoices(round, grade, roundIndex) {
  const base = round.choices[grade] || round.choices[1];
  // Rotate order deterministically so the healthy choice isn't always first
  const shift = roundIndex % base.length;
  return [...base.slice(shift), ...base.slice(0, shift)];
}

export function answerHeroIdentify(state, partId, now = 0) {
  const r = getCurrentHeroRound(state);
  if (!r || state.step !== 'identify') return { state, correct: false };
  if (partId === r.bodyPart) {
    return {
      correct: true,
      state: { ...state, step: 'choose', roundMisses: 0, celebratingUntil: now + 700 },
    };
  }
  return {
    correct: false,
    state: { ...state, misses: state.misses + 1, roundMisses: state.roundMisses + 1, wiggleUntil: now + 500 },
  };
}

export function answerHeroChoose(state, choiceId, now = 0) {
  const r = getCurrentHeroRound(state);
  if (!r || state.step !== 'choose') return { state, correct: false };
  const list = r.choices[state.grade] || r.choices[1];
  const picked = list.find((c) => c.id === choiceId);
  if (picked?.good) {
    return {
      correct: true,
      state: {
        ...state,
        step: 'practice',
        roundMisses: 0,
        lunchSlots: [null, null, null],
        bedtimePhase: 'pajamas',
        celebratingUntil: now + 700,
      },
    };
  }
  return {
    correct: false,
    state: { ...state, misses: state.misses + 1, roundMisses: state.roundMisses + 1, wiggleUntil: now + 500 },
  };
}

export function advanceHeroPracticeRound(state, now = 0) {
  if (state.step !== 'practice') return state;
  const nextIdx = state.roundIndex + 1;
  const limit = state.totalRounds || HERO_ROUNDS.length;
  if (nextIdx >= limit) {
    return { ...state, step: 'done', roundMisses: 0, celebratingUntil: now + 1200 };
  }
  return {
    ...state,
    roundIndex: nextIdx,
    step: 'identify',
    roundMisses: 0,
    lunchSlots: [null, null, null],
    bedtimePhase: 'pajamas',
    celebratingUntil: now + 800,
  };
}

export function packHeroLunchItem(state, foodId, slotIndex, now = 0) {
  if (state.step !== 'practice' || getCurrentHeroRound(state)?.practiceType !== 'lunch') {
    return { state, correct: false, finished: false };
  }
  if (foodId === 'candy') {
    return {
      correct: false,
      finished: false,
      state: { ...state, misses: state.misses + 1, roundMisses: state.roundMisses + 1, wiggleUntil: now + 500 },
    };
  }
  const slots = [...state.lunchSlots];
  const idx = Number.isInteger(slotIndex) && slotIndex >= 0 && slotIndex < 3 ? slotIndex : slots.indexOf(null);
  if (idx < 0) return { state, correct: false, finished: false };
  slots[idx] = foodId;
  const next = { ...state, lunchSlots: slots, roundMisses: 0, celebratingUntil: now + 500 };
  if (slots.every(Boolean)) {
    return { correct: true, finished: true, state: advanceHeroPracticeRound(next, now) };
  }
  return { correct: true, finished: false, state: next };
}

export function advanceHeroBedtime(state, action, now = 0) {
  if (state.step !== 'practice' || getCurrentHeroRound(state)?.practiceType !== 'bedtime') {
    return { state, changed: false, finished: false };
  }
  if (state.bedtimePhase === 'pajamas' && action === 'pajamas') {
    return { changed: true, finished: false, state: { ...state, bedtimePhase: 'story', celebratingUntil: now + 500 } };
  }
  if (state.bedtimePhase === 'story' && action === 'story') {
    return { changed: true, finished: false, state: { ...state, bedtimePhase: 'lights', celebratingUntil: now + 500 } };
  }
  if (state.bedtimePhase === 'lights' && action === 'lights') {
    return { changed: true, finished: true, state: advanceHeroPracticeRound(state, now) };
  }
  return { state, changed: false, finished: false };
}

export function computeHeroStars(misses) {
  if (misses <= 2) return 3;
  if (misses <= 5) return 2;
  return 1;
}
