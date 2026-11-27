// Pure state & progression rules for "Pip's Day" across Grades 1-3:
// Phase 1: SEQUENCE (drag shuffled routine cards onto a sun-to-moon day path)
// Phase 2: PRACTICE (play the interactive action levels: wake, brush, wash, bath, bedtime, machine)

export const PIPS_DAY_SEQUENCES = Object.freeze({
  1: [
    {
      id: 'g1_morning',
      speech: 'Put the morning routine in order from wake up to brush teeth!',
      cards: [
        { id: 'wake', label: 'WAKE UP' },
        { id: 'toilet', label: 'TOILET' },
        { id: 'wash', label: 'WASH HANDS' },
        { id: 'brush', label: 'BRUSH TEETH' },
      ],
    },
  ],
  2: [
    {
      id: 'g2_handwash',
      speech: 'Put the 6 handwashing steps in order!',
      cards: [
        { id: 'wet', label: 'WET' },
        { id: 'soap', label: 'SOAP' },
        { id: 'palms', label: 'PALMS' },
        { id: 'fingers', label: 'FINGERS' },
        { id: 'rinse', label: 'RINSE' },
        { id: 'dry', label: 'DRY' },
      ],
    },
    {
      id: 'g2_brush',
      speech: 'Put the brushing teeth steps in order!',
      cards: [
        { id: 'top', label: 'TOP' },
        { id: 'bottom', label: 'BOTTOM' },
        { id: 'tongue', label: 'TONGUE' },
        { id: 'rinse_mouth', label: 'RINSE' },
      ],
    },
  ],
  3: [
    {
      id: 'g3_fullday',
      speech: 'Build the full day from sun to moon!',
      cards: [
        { id: 'wake', label: '7:00 WAKE' },
        { id: 'breakfast', label: '8:00 EAT' },
        { id: 'school', label: '9:00 SCHOOL' },
        { id: 'play', label: '4:00 PLAY' },
        { id: 'dinner', label: '7:00 DINNER' },
        { id: 'sleep', label: '8:30 SLEEP' },
      ],
    },
    {
      id: 'g3_afterplay',
      speech: 'What do we do right after play?',
      cards: [
        { id: 'wash', label: 'WASH HANDS' },
        { id: 'water', label: 'DRINK WATER' },
        { id: 'change', label: 'CLOTHES' },
      ],
    },
  ],
});

export const PRACTICE_LEVELS_BY_GRADE = Object.freeze({
  1: ['wake', 'wash', 'brush'],
  2: ['wash', 'brush', 'bath'],
  3: ['wake', 'bath', 'wash', 'brush', 'bedtime'],
});

function deterministicShuffle(cards) {
  // Deterministic rotation/interleave so tray is visibly shuffled but order-tested cleanly
  if (cards.length <= 1) return [...cards];
  const out = [];
  const mid = Math.ceil(cards.length / 2);
  for (let i = 0; i < mid; i++) {
    if (i + mid < cards.length) out.push(cards[i + mid]);
    out.push(cards[i]);
  }
  // Ensure it never equals original order
  if (out.every((c, idx) => c.id === cards[idx].id)) {
    [out[0], out[out.length - 1]] = [out[out.length - 1], out[0]];
  }
  return out;
}

export function createPipsDayGame(grade = 1, questionsPerRound = 5) {
  const validGrade = [1, 2, 3].includes(grade) ? grade : 1;
  const count = [3, 5, 8].includes(questionsPerRound) ? questionsPerRound : 5;
  const seqDefs = PIPS_DAY_SEQUENCES[validGrade];
  const firstSeq = seqDefs[0];
  const allPractice = PRACTICE_LEVELS_BY_GRADE[validGrade];
  const practiceLevels = count === 3 ? allPractice.slice(0, Math.min(2, allPractice.length)) : allPractice;
  return {
    grade: validGrade,
    mode: 'sequence', // 'sequence' | 'practice' | 'done'
    seqDefs,
    seqIndex: 0,
    seqSlots: Array(firstSeq.cards.length).fill(null),
    seqTray: deterministicShuffle(firstSeq.cards),
    practiceLevels,
    practiceIndex: 0,
    // Bath sub-state: 'shower' -> 'scrub' -> 'rinse' -> 'towel' -> 'done'
    bathPhase: 'shower',
    bathScrubs: 0,
    // Bedtime sub-state: 'pajamas' -> 'story' -> 'lights' -> 'done'
    bedtimePhase: 'pajamas',
    misses: 0,
    roundMisses: 0,
    wiggleUntil: 0,
    celebratingUntil: 0,
    lastSpokenKey: '',
  };
}

export function getCurrentSequenceDef(state) {
  if (state.mode !== 'sequence') return null;
  return state.seqDefs[state.seqIndex] || null;
}

export function getCurrentPracticeLevel(state) {
  if (state.mode !== 'practice') return null;
  return state.practiceLevels[state.practiceIndex] || null;
}

export function placeSequenceCard(state, cardId, slotIndex, now = 0) {
  const seq = getCurrentSequenceDef(state);
  if (!seq) return { state, correct: false };
  if (!Number.isInteger(slotIndex) || slotIndex < 0 || slotIndex >= seq.cards.length) return { state, correct: false };
  if (state.seqSlots[slotIndex]) return { state, correct: false };

  const expectedCard = seq.cards[slotIndex];
  if (expectedCard.id === cardId) {
    const seqSlots = [...state.seqSlots];
    seqSlots[slotIndex] = cardId;
    const seqTray = state.seqTray.filter((c) => c.id !== cardId);

    if (seqSlots.every(Boolean)) {
      const nextSeqIdx = state.seqIndex + 1;
      if (nextSeqIdx >= state.seqDefs.length) {
        return {
          correct: true,
          state: {
            ...state,
            mode: 'practice',
            practiceIndex: 0,
            roundMisses: 0,
            celebratingUntil: now + 800,
          },
        };
      }
      const nextSeq = state.seqDefs[nextSeqIdx];
      return {
        correct: true,
        state: {
          ...state,
          seqIndex: nextSeqIdx,
          seqSlots: Array(nextSeq.cards.length).fill(null),
          seqTray: deterministicShuffle(nextSeq.cards),
          roundMisses: 0,
          celebratingUntil: now + 800,
        },
      };
    }

    return {
      correct: true,
      state: { ...state, seqSlots, seqTray, roundMisses: 0, celebratingUntil: now + 500 },
    };
  }

  return {
    correct: false,
    state: { ...state, misses: state.misses + 1, roundMisses: state.roundMisses + 1, wiggleUntil: now + 500 },
  };
}

export function advanceBathAction(state, action, now = 0) {
  if (getCurrentPracticeLevel(state) !== 'bath') return { state, changed: false };
  if (state.bathPhase === 'shower' && action === 'shower') {
    return { changed: true, state: { ...state, bathPhase: 'scrub', celebratingUntil: now + 450 } };
  }
  if (state.bathPhase === 'scrub' && action === 'scrub') {
    const scrubs = state.bathScrubs + 1;
    return {
      changed: true,
      state: {
        ...state,
        bathScrubs: scrubs,
        bathPhase: scrubs >= 3 ? 'rinse' : 'scrub',
        celebratingUntil: now + 450,
      },
    };
  }
  if (state.bathPhase === 'rinse' && action === 'shower') {
    return { changed: true, state: { ...state, bathPhase: 'towel', celebratingUntil: now + 450 } };
  }
  if (state.bathPhase === 'towel' && action === 'towel') {
    return { changed: true, state: { ...state, bathPhase: 'done', celebratingUntil: now + 700 } };
  }
  return { state, changed: false };
}

export function advanceBedtimeAction(state, action, now = 0) {
  if (getCurrentPracticeLevel(state) !== 'bedtime') return { state, changed: false };
  if (state.bedtimePhase === 'pajamas' && action === 'pajamas') {
    return { changed: true, state: { ...state, bedtimePhase: 'story', celebratingUntil: now + 500 } };
  }
  if (state.bedtimePhase === 'story' && action === 'story') {
    return { changed: true, state: { ...state, bedtimePhase: 'lights', celebratingUntil: now + 500 } };
  }
  if (state.bedtimePhase === 'lights' && action === 'lights') {
    return { changed: true, state: { ...state, bedtimePhase: 'done', celebratingUntil: now + 900 } };
  }
  return { state, changed: false };
}

export function advancePracticeLevel(state, now = 0) {
  if (state.mode !== 'practice') return state;
  const nextIdx = state.practiceIndex + 1;
  if (nextIdx >= state.practiceLevels.length) {
    return { ...state, mode: 'done', celebratingUntil: now + 1100 };
  }
  return {
    ...state,
    practiceIndex: nextIdx,
    bathPhase: 'shower',
    bathScrubs: 0,
    bedtimePhase: 'pajamas',
    roundMisses: 0,
  };
}

export function computePipsDayStars(misses) {
  if (misses <= 2) return 3;
  if (misses <= 5) return 2;
  return 1;
}
