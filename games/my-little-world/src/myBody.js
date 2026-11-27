// Pure state & progression rules for the "My Body" place in Pip's bedroom mirror.
// Every grade has structured rounds with 5 questions per round, spoken prompts, and
// forgiving retry feedback (target glow increases on misses).

export const G1_BODY_PARTS = Object.freeze([
  { id: 'nose', label: 'NOSE' },
  { id: 'eyes', label: 'EYES' },
  { id: 'ears', label: 'EARS' },
  { id: 'mouth', label: 'MOUTH' },
  { id: 'hands', label: 'HANDS' },
  { id: 'feet', label: 'FEET' },
  { id: 'head', label: 'HEAD' },
  { id: 'knees', label: 'KNEES' },
  { id: 'tummy', label: 'TUMMY' },
]);

export const G1_SENSE_QUESTIONS = Object.freeze([
  { id: 'bell', target: 'ears', label: 'BELL', sound: 'bell', speech: 'Listen! Touch what hears the bell!' },
  { id: 'rainbow', target: 'eyes', label: 'RAINBOW', sound: null, speech: 'Touch what sees the rainbow!' },
  { id: 'flower', target: 'nose', label: 'FLOWER', sound: null, speech: 'Touch what smells the flower!' },
  { id: 'lemon', target: 'mouth', label: 'LEMON', sound: null, speech: 'Touch what tastes the lemon!' },
  { id: 'teddy', target: 'hands', label: 'TEDDY', sound: null, speech: 'Touch what feels the soft teddy!' },
  { id: 'dog', target: 'ears', label: 'DOG', sound: 'dog', speech: 'Listen! Touch what hears the dog!' },
  { id: 'rain', target: 'ears', label: 'RAIN', sound: 'rain', speech: 'Listen! Touch what hears the rain!' },
]);

export const G1_SENSE_BASKETS = Object.freeze([
  { id: 'eyes', label: 'EYE' },
  { id: 'ears', label: 'EAR' },
  { id: 'nose', label: 'NOSE' },
  { id: 'mouth', label: 'TONGUE' },
  { id: 'hands', label: 'HAND' },
]);

export const G2_BODY_PARTS = Object.freeze([
  { id: 'elbow', label: 'ELBOW' },
  { id: 'shoulder', label: 'SHOULDER' },
  { id: 'wrist', label: 'WRIST' },
  { id: 'ankle', label: 'ANKLE' },
  { id: 'chin', label: 'CHIN' },
  { id: 'eyebrows', label: 'EYEBROWS' },
]);

export const G2_HYGIENE_ITEMS = Object.freeze([
  { id: 'toothbrush', target: 'teeth', label: 'TOOTHBRUSH', speech: 'Toothbrush! Put it on the teeth!' },
  { id: 'soap', target: 'hands', label: 'SOAP', speech: 'Soap! Put it on the hands!' },
  { id: 'comb', target: 'hair', label: 'COMB', speech: 'Comb! Put it on the hair!' },
  { id: 'clipper', target: 'nails', label: 'CLIPPER', speech: 'Nail clipper! Put it on the nails!' },
  { id: 'tissue', target: 'nose', label: 'TISSUE', speech: 'Tissue! Put it on the nose!' },
]);

export const G3_INNER_PARTS = Object.freeze([
  { id: 'heart', label: 'HEART', job: 'PUMPS BLOOD', speechJob: 'Which part pumps blood?' },
  { id: 'lungs', label: 'LUNGS', job: 'BREATHE AIR', speechJob: 'Which part helps us breathe?' },
  { id: 'brain', label: 'BRAIN', job: 'HELPS THINK', speechJob: 'Which part helps us think?' },
  { id: 'stomach', label: 'STOMACH', job: 'DIGESTS FOOD', speechJob: 'Which part digests food?' },
  { id: 'bones', label: 'BONES', job: 'HOLDS US UP', speechJob: 'Which part holds us up?' },
  { id: 'muscles', label: 'MUSCLES', job: 'MOVES BODY', speechJob: 'Which part moves our body?' },
]);

export const G3_HABITS = Object.freeze([
  { id: 'sleep', basket: 'good', label: 'SLEEP', speech: 'Good sleep! Good or not good?' },
  { id: 'water', basket: 'good', label: 'WATER', speech: 'Drinking water! Good or not good?' },
  { id: 'exercise', basket: 'good', label: 'EXERCISE', speech: 'Exercise! Good or not good?' },
  { id: 'sweets', basket: 'not_good', label: 'SWEETS', speech: 'Too many sweets! Good or not good?' },
  { id: 'screens', basket: 'not_good', label: 'SCREENS', speech: 'Screens all night! Good or not good?' },
  { id: 'wash', basket: 'good', label: 'WASH HANDS', speech: 'Washing hands! Good or not good?' },
]);

function fitCount(list, count) {
  if (!list.length) return [];
  const out = [];
  for (let i = 0; i < count; i++) {
    out.push({ ...list[i % list.length] });
  }
  return out;
}

function buildRoundsForGrade(grade, questionsPerRound = 5) {
  const count = [3, 5, 8].includes(questionsPerRound) ? questionsPerRound : 5;
  if (grade === 1) {
    return [
      {
        type: 'tap_part',
        questions: fitCount(G1_BODY_PARTS.map((p) => ({
          id: p.id,
          target: p.id,
          label: p.label,
          speech: `Touch your ${p.label.toLowerCase()}!`,
        })), count),
      },
      {
        type: 'tap_sense',
        questions: fitCount(G1_SENSE_QUESTIONS, count),
      },
      {
        type: 'sort_senses',
        questions: fitCount([
          { id: 'rainbow', target: 'eyes', label: 'RAINBOW', speech: 'Rainbow! Put it in the sense basket!' },
          { id: 'bell', target: 'ears', label: 'BELL', sound: 'bell', speech: 'Bell! Put it in the sense basket!' },
          { id: 'flower', target: 'nose', label: 'FLOWER', speech: 'Flower! Put it in the sense basket!' },
          { id: 'lemon', target: 'mouth', label: 'LEMON', speech: 'Lemon! Put it in the sense basket!' },
          { id: 'teddy', target: 'hands', label: 'TEDDY', speech: 'Soft teddy! Put it in the sense basket!' },
        ], count),
      },
    ];
  }
  if (grade === 2) {
    return [
      {
        type: 'tap_part',
        questions: fitCount(G2_BODY_PARTS.map((p) => ({
          id: p.id,
          target: p.id,
          label: p.label,
          speech: `Touch your ${p.label.toLowerCase()}!`,
        })), count),
      },
      {
        type: 'sort_hygiene',
        questions: fitCount(G2_HYGIENE_ITEMS, count),
      },
    ];
  }
  return [
    {
      type: 'tap_xray',
      questions: fitCount(G3_INNER_PARTS.map((p) => ({
        id: p.id,
        target: p.id,
        label: p.label,
        speech: `Tap your ${p.label.toLowerCase()}!`,
      })), count),
    },
    {
      type: 'match_job',
      questions: fitCount(G3_INNER_PARTS.map((p) => ({
        id: p.id,
        target: p.id,
        label: p.job,
        speech: p.speechJob,
      })), count),
    },
    {
      type: 'sort_habits',
      questions: fitCount(G3_HABITS.map((h) => ({
        id: h.id,
        target: h.basket,
        label: h.label,
        speech: h.speech,
      })), count),
    },
  ];
}

export function createMyBodyGame(grade = 1, questionsPerRound = 5) {
  const validGrade = [1, 2, 3].includes(grade) ? grade : 1;
  const rounds = buildRoundsForGrade(validGrade, questionsPerRound);
  return {
    grade: validGrade,
    rounds,
    roundIndex: 0,
    questionIndex: 0,
    misses: 0,
    roundMisses: 0,
    done: false,
    celebratingUntil: 0,
    wiggleUntil: 0,
    activePose: 'idle',
    activePart: null,
    poseUntil: 0,
    lastSpokenKey: '',
  };
}

export function getCurrentMyBodyRound(state) {
  if (state.done) return null;
  return state.rounds[state.roundIndex] || null;
}

export function getCurrentMyBodyQuestion(state) {
  const round = getCurrentMyBodyRound(state);
  if (!round) return null;
  return round.questions[state.questionIndex] || null;
}

export function getMyBodyProgress(state) {
  const total = state.rounds.reduce((sum, r) => sum + r.questions.length, 0);
  if (state.done) return { completed: total, total };
  let completed = 0;
  for (let i = 0; i < state.roundIndex; i++) completed += state.rounds[i].questions.length;
  completed += state.questionIndex;
  return { completed, total };
}

export function answerMyBodyQuestion(state, choiceId, now = 0) {
  const round = getCurrentMyBodyRound(state);
  const question = getCurrentMyBodyQuestion(state);
  if (!round || !question) return { state, correct: false, finished: true };

  if (choiceId === question.target) {
    let nextQ = state.questionIndex + 1;
    let nextR = state.roundIndex;
    let done = false;
    if (nextQ >= round.questions.length) {
      nextQ = 0;
      nextR += 1;
      if (nextR >= state.rounds.length) {
        done = true;
        nextR = state.rounds.length - 1;
      }
    }
    return {
      correct: true,
      finished: done,
      state: {
        ...state,
        roundIndex: nextR,
        questionIndex: nextQ,
        roundMisses: 0,
        done,
        celebratingUntil: now + 950,
        activePose: 'happy',
        activePart: question.target,
        poseUntil: now + 1050,
      },
    };
  }

  return {
    correct: false,
    finished: false,
    state: {
      ...state,
      misses: state.misses + 1,
      roundMisses: state.roundMisses + 1,
      wiggleUntil: now + 500,
    },
  };
}

export function computeMyBodyStars(misses) {
  if (misses <= 2) return 3;
  if (misses <= 5) return 2;
  return 1;
}
