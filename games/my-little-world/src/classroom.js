// Pure state & progression rules for the "Classroom" place across Grades 1-3 (5 questions per round).

export const G1_STORIES = Object.freeze([
  {
    id: 'ball_road',
    label: 'BALL ON ROAD',
    speech: 'The ball rolled onto the road. What should you do?',
    good: { id: 'ask_adult', label: 'ASK GROWN-UP' },
    bad: { id: 'run_road', label: 'RUN ON ROAD' },
  },
  {
    id: 'hot_stove',
    label: 'HOT STOVE',
    speech: 'The pot on the stove is hot. What should you do?',
    good: { id: 'stay_back', label: 'STAY BACK' },
    bad: { id: 'touch_pot', label: 'TOUCH POT' },
  },
  {
    id: 'scissors',
    label: 'SCISSORS',
    speech: 'You need to carry scissors. How should you hold them?',
    good: { id: 'points_down', label: 'POINTS DOWN' },
    bad: { id: 'run_scissors', label: 'RUN FAST' },
  },
  {
    id: 'cross_street',
    label: 'CROSSWALK',
    speech: 'Time to cross the street. What should you do?',
    good: { id: 'hold_hands', label: 'HOLD HANDS' },
    bad: { id: 'run_alone', label: 'RUN ALONE' },
  },
  {
    id: 'seatbelt',
    label: 'CAR RIDE',
    speech: 'You are riding in the car. What should you do?',
    good: { id: 'buckle_up', label: 'SEATBELT ON' },
    bad: { id: 'no_belt', label: 'NO BELT' },
  },
]);

export const G1_SAFE_SORT = Object.freeze([
  { id: 'helmet', label: 'HELMET', target: 'safe', speech: 'Wearing a helmet! Safe or not safe?' },
  { id: 'hot_pot', label: 'HOT POT', target: 'not_safe', speech: 'Touching a hot pot! Safe or not safe?' },
  { id: 'seatbelt', label: 'SEATBELT', target: 'safe', speech: 'Wearing a seatbelt! Safe or not safe?' },
  { id: 'ball_road', label: 'RUN ON ROAD', target: 'not_safe', speech: 'Running onto the road! Safe or not safe?' },
  { id: 'hold_hands', label: 'HOLD HANDS', target: 'safe', speech: 'Holding hands to cross! Safe or not safe?' },
]);

export const G2_FEELINGS = Object.freeze([
  { id: 'happy', label: 'HAPPY', speech: 'Yay! I got a gold star! How do I feel?' },
  { id: 'sad', label: 'SAD', speech: 'Oh no, my ice cream fell. How do I feel?' },
  { id: 'angry', label: 'ANGRY', speech: 'Grr! Someone broke my tower! How do I feel?' },
  { id: 'scared', label: 'SCARED', speech: 'Thunder is so loud! How do I feel?' },
  { id: 'surprised', label: 'SURPRISED', speech: 'Whoa! A surprise party! How do I feel?' },
]);

export const G2_KINDNESS = Object.freeze([
  {
    id: 'fell',
    label: 'FRIEND FELL',
    speech: 'Your friend fell down. What can you do?',
    good: { id: 'help_up', label: 'HELP UP' },
    bad: { id: 'laugh', label: 'WALK AWAY' },
  },
  {
    id: 'lonely',
    label: 'FEELS LEFT OUT',
    speech: 'A classmate is sitting alone. What can you do?',
    good: { id: 'invite', label: 'INVITE IN' },
    bad: { id: 'ignore', label: 'IGNORE' },
  },
  {
    id: 'dropped',
    label: 'DROPPED BOOKS',
    speech: 'A friend dropped their books. What can you do?',
    good: { id: 'pick_up', label: 'PICK UP' },
    bad: { id: 'step_over', label: 'STEP OVER' },
  },
  {
    id: 'worried',
    label: 'FEELS WORRIED',
    speech: 'Your friend feels nervous. What can you do?',
    good: { id: 'breathe', label: 'DEEP BREATH' },
    bad: { id: 'tease', label: 'TEASE' },
  },
  {
    id: 'share',
    label: 'NO CRAYONS',
    speech: 'Your friend forgot crayons. What can you do?',
    good: { id: 'share_crayons', label: 'SHARE' },
    bad: { id: 'hide_box', label: 'HIDE THEM' },
  },
]);

export const G2_MOVING_SORT = Object.freeze([
  { id: 'running', label: 'RUNNING', target: 'moving', speech: 'Running in the park! Gets me moving or sitting still?' },
  { id: 'tv', label: 'WATCHING TV', target: 'still', speech: 'Watching TV! Gets me moving or sitting still?' },
  { id: 'dancing', label: 'DANCING', target: 'moving', speech: 'Dancing to music! Gets me moving or sitting still?' },
  { id: 'tablet', label: 'TABLET', target: 'still', speech: 'Sitting with a tablet! Gets me moving or sitting still?' },
  { id: 'swimming', label: 'SWIMMING', target: 'moving', speech: 'Swimming! Gets me moving or sitting still?' },
]);

export const G3_SAFETY = Object.freeze([
  {
    id: 'stranger_ride',
    label: 'RIDE OFFER',
    speech: 'A stranger offers you a ride. What should you do?',
    good: { id: 'say_no_tell', label: 'SAY NO & TELL' },
    bad: { id: 'get_in', label: 'GET IN CAR' },
  },
  {
    id: 'online_address',
    label: 'ONLINE CHAT',
    speech: 'Someone online asks for your address. What should you do?',
    good: { id: 'keep_private', label: 'TELL GROWN-UP' },
    bad: { id: 'share_addr', label: 'SHARE IT' },
  },
  {
    id: 'lost_store',
    label: 'FEELING LOST',
    speech: 'You feel unsure or lost. What should you do?',
    good: { id: 'find_helper', label: 'ASK HELPER' },
    bad: { id: 'hide', label: 'HIDE ALONE' },
  },
  {
    id: 'trusted_home',
    label: 'TRUSTED ADULT',
    speech: 'Who is a trusted adult at home?',
    good: { id: 'parent', label: 'PARENT' },
    bad: { id: 'stranger', label: 'STRANGER' },
  },
  {
    id: 'trusted_school',
    label: 'AT SCHOOL',
    speech: 'Who is a trusted adult at school?',
    good: { id: 'teacher', label: 'TEACHER' },
    bad: { id: 'online_user', label: 'ONLINE USER' },
  },
]);

export const G3_PLANNER_BLOCKS = Object.freeze([
  { id: 'sleep_5a', label: 'SLEEP 5h', type: 'sleep', hours: 5 },
  { id: 'sleep_5b', label: 'SLEEP 5h', type: 'sleep', hours: 5 },
  { id: 'play_1', label: 'PLAY 1h', type: 'play', hours: 1 },
  { id: 'bike_1', label: 'BIKE 1h', type: 'play', hours: 1 },
  { id: 'screen_late', label: 'LATE SCREEN', type: 'screen', hours: 2 },
]);

function fitCount(list, count) {
  if (!list.length) return [];
  const out = [];
  for (let i = 0; i < count; i++) {
    const item = list[i % list.length];
    out.push(typeof item === 'string' ? item : { ...item });
  }
  return out;
}

function buildClassroomRounds(grade, questionsPerRound = 5) {
  const count = [3, 5, 8].includes(questionsPerRound) ? questionsPerRound : 5;
  if (grade === 1) {
    return [
      { type: 'choice_story', items: fitCount(G1_STORIES, count), index: 0 },
      { type: 'sort_safe', items: fitCount(G1_SAFE_SORT, count), index: 0 },
    ];
  }
  if (grade === 2) {
    return [
      { type: 'pick_feeling', items: fitCount(G2_FEELINGS, count), index: 0 },
      { type: 'choice_story', items: fitCount(G2_KINDNESS, count), index: 0 },
      { type: 'exercise_rhythm', moves: fitCount(['jump', 'stretch', 'clap', 'jump', 'stretch'], count), index: 0 },
      { type: 'sort_moving', items: fitCount(G2_MOVING_SORT, count), index: 0 },
    ];
  }
  return [
    { type: 'choice_story', items: fitCount(G3_SAFETY, count), index: 0 },
    { type: 'day_planner', placed: [], sleepHours: 0, playHours: 0, speech: 'Plan 10 hours of sleep and at least 1 hour of play!' },
  ];
}

export function createClassroomGame(grade = 1, questionsPerRound = 5) {
  const validGrade = [1, 2, 3].includes(grade) ? grade : 1;
  return {
    grade: validGrade,
    rounds: buildClassroomRounds(validGrade, questionsPerRound),
    roundIndex: 0,
    misses: 0,
    roundMisses: 0,
    done: false,
    wiggleUntil: 0,
    celebratingUntil: 0,
    activePose: 'idle',
    poseUntil: 0,
    lastSpokenKey: '',
  };
}

export function getCurrentClassroomRound(state) {
  if (state.done) return null;
  return state.rounds[state.roundIndex] || null;
}

export function getClassroomProgress(state) {
  const total = state.rounds.reduce((sum, r) => {
    if (r.type === 'day_planner') return sum + 3;
    return sum + (r.items?.length || r.moves?.length || 1);
  }, 0);
  if (state.done) return { completed: total, total };
  let completed = 0;
  for (let i = 0; i < state.roundIndex; i++) {
    const r = state.rounds[i];
    completed += r.type === 'day_planner' ? 3 : (r.items?.length || r.moves?.length || 1);
  }
  const cur = getCurrentClassroomRound(state);
  if (cur) {
    completed += cur.type === 'day_planner' ? Math.min(3, cur.placed.length) : cur.index;
  }
  return { completed, total };
}

function advanceClassroom(state, now, pose = 'wave') {
  const nextIdx = state.roundIndex + 1;
  if (nextIdx >= state.rounds.length) {
    return {
      ...state,
      done: true,
      roundMisses: 0,
      celebratingUntil: now + 1100,
      activePose: pose,
      poseUntil: now + 1100,
    };
  }
  return {
    ...state,
    roundIndex: nextIdx,
    roundMisses: 0,
    celebratingUntil: now + 800,
    activePose: pose,
    poseUntil: now + 800,
  };
}

export function answerClassroomChoice(state, choiceId, now = 0) {
  const r = getCurrentClassroomRound(state);
  if (!r) return { state, correct: false };

  let isCorrect = false;
  let pose = 'wave';

  if (r.type === 'choice_story') {
    const cur = r.items[r.index];
    isCorrect = cur?.good?.id === choiceId;
  } else if (r.type === 'sort_safe' || r.type === 'sort_moving') {
    const cur = r.items[r.index];
    isCorrect = cur?.target === choiceId;
  } else if (r.type === 'pick_feeling') {
    const cur = r.items[r.index];
    isCorrect = cur?.id === choiceId;
  } else if (r.type === 'exercise_rhythm') {
    const cur = r.moves[r.index];
    isCorrect = cur === choiceId;
    pose = cur === 'jump' ? 'jump' : cur === 'stretch' ? 'stretch' : 'wave';
  }

  if (isCorrect) {
    const nextItem = r.index + 1;
    const len = r.items ? r.items.length : r.moves.length;
    if (nextItem >= len) {
      return { correct: true, state: advanceClassroom(state, now, pose) };
    }
    const rounds = state.rounds.map((rd, i) => (i === state.roundIndex ? { ...rd, index: nextItem } : rd));
    return {
      correct: true,
      state: { ...state, rounds, roundMisses: 0, celebratingUntil: now + 650, activePose: pose, poseUntil: now + 750 },
    };
  }

  return {
    correct: false,
    state: { ...state, misses: state.misses + 1, roundMisses: state.roundMisses + 1, wiggleUntil: now + 500 },
  };
}

export function addPlannerBlock(state, blockId, now = 0) {
  const r = getCurrentClassroomRound(state);
  if (!r || r.type !== 'day_planner') return { state, correct: false };
  const block = G3_PLANNER_BLOCKS.find((b) => b.id === blockId);
  if (!block || r.placed.includes(blockId)) return { state, correct: false };

  if (block.type === 'screen') {
    return {
      correct: false,
      state: { ...state, misses: state.misses + 1, roundMisses: state.roundMisses + 1, wiggleUntil: now + 500 },
    };
  }

  const placed = [...r.placed, blockId];
  const sleepHours = r.sleepHours + (block.type === 'sleep' ? block.hours : 0);
  const playHours = r.playHours + (block.type === 'play' ? block.hours : 0);
  const rounds = state.rounds.map((rd, i) => (i === state.roundIndex ? { ...rd, placed, sleepHours, playHours } : rd));

  const balanced = sleepHours >= 9 && sleepHours <= 11 && playHours >= 1;
  if (balanced) {
    return { correct: true, state: advanceClassroom({ ...state, rounds }, now, 'jump') };
  }
  return {
    correct: true,
    state: { ...state, rounds, roundMisses: 0, celebratingUntil: now + 600, activePose: 'wave', poseUntil: now + 600 },
  };
}

export function computeClassroomStars(misses) {
  if (misses <= 2) return 3;
  if (misses <= 5) return 2;
  return 1;
}
