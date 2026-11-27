// Pure adaptive difficulty & gentle-reveal state shared across all Wonderville activities.

export function createAdaptiveState(initialLevel = 1, enabled = true) {
  return {
    enabled: Boolean(enabled),
    level: Math.max(0, Math.min(2, initialLevel)), // 0 = easier, 1 = normal, 2 = harder
    questionMistakes: 0,
    roundMistakes: 0,
    revealUntil: 0,
    revealTargetId: null,
  };
}

export function getAdaptiveParams(adaptive) {
  const lvl = adaptive?.enabled === false ? 1 : (adaptive?.level ?? 1);
  if (lvl === 0) {
    return {
      level: 0,
      maxChoices: 2,
      targetScale: 1.26,
      glowAlpha: 0.92,
      cueSpeed: 0.7, // slower ghost hand
    };
  }
  if (lvl === 2) {
    return {
      level: 2,
      maxChoices: 4,
      targetScale: 0.95,
      glowAlpha: 0.16,
      cueSpeed: 1.15,
    };
  }
  return {
    level: 1,
    maxChoices: 3,
    targetScale: 1.0,
    glowAlpha: 0.45,
    cueSpeed: 1.0,
  };
}

export function recordAdaptiveCorrect(adaptive) {
  return {
    ...adaptive,
    questionMistakes: 0,
    revealUntil: 0,
    revealTargetId: null,
  };
}

/**
 * Records a wrong attempt on the current question.
 * After 2 wrong tries on the same question, sets shouldReveal = true so the UI
 * gently animates the answer and continues automatically (no fail screens).
 */
export function recordAdaptiveMiss(adaptive, targetId = null, now = 0) {
  const qMiss = adaptive.questionMistakes + 1;
  const rMiss = adaptive.roundMistakes + 1;
  const shouldReveal = qMiss >= 2;
  return {
    shouldReveal,
    state: {
      ...adaptive,
      questionMistakes: shouldReveal ? 0 : qMiss,
      roundMistakes: rMiss,
      revealUntil: shouldReveal ? now + 1050 : 0,
      revealTargetId: shouldReveal ? targetId : null,
    },
  };
}

/**
 * Adjusts difficulty at the end of a round:
 * - 2+ mistakes in the round -> step down (easier)
 * - 0 mistakes in the round -> step up (harder)
 */
export function finishAdaptiveRound(adaptive) {
  if (adaptive?.enabled === false) {
    return {
      ...adaptive,
      level: 1,
      questionMistakes: 0,
      roundMistakes: 0,
      revealUntil: 0,
      revealTargetId: null,
    };
  }
  let nextLevel = adaptive.level;
  if (adaptive.roundMistakes >= 2) {
    nextLevel = Math.max(0, adaptive.level - 1);
  } else if (adaptive.roundMistakes === 0) {
    nextLevel = Math.min(2, adaptive.level + 1);
  }
  return {
    ...adaptive,
    level: nextLevel,
    questionMistakes: 0,
    roundMistakes: 0,
    revealUntil: 0,
    revealTargetId: null,
  };
}
