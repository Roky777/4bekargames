import{normalizeFarmNavigation}from './navigation.js';
// Pure state, progression, and tap-to-walk math for Sproutville: Plant & Farm Lab.
// No DOM, Phaser, or platform dependencies so all rules are unit-testable.

export const WORLD_WIDTH = 720;
export const WORLD_HEIGHT = 1280;
export const MAX_DELTA_SECONDS = 0.11;
export const SPROUT_WALK_SPEED = 420;
export const ARRIVAL_DISTANCE = 10;

export const VALID_GRADES = [1, 2, 3];
export const VALID_QUESTION_COUNTS = [3, 5, 8];
export const VALID_GROW_DAYS = [3, 5, 7];

export const DEFAULT_SETTINGS = {
  grade: 1,
  questionsPerRound: 5,
  growDays: 5,
  showLabels: true,
  sound: true,
};

export function normalizeSettings(raw = null) {
  const grade = normalizeGrade(raw?.grade) ?? DEFAULT_SETTINGS.grade;
  const qCount = Number(raw?.questionsPerRound);
  const gDays = Number(raw?.growDays);
  return {
    grade,
    questionsPerRound: VALID_QUESTION_COUNTS.includes(qCount) ? qCount : DEFAULT_SETTINGS.questionsPerRound,
    growDays: VALID_GROW_DAYS.includes(gDays) ? gDays : DEFAULT_SETTINGS.growDays,
    showLabels: raw?.showLabels !== false,
    sound: raw?.sound !== false,
  };
}

export const FARM_DECORATIONS = [
  { id: 'flowers', label: 'Flowers', cost: 3 },
  { id: 'fences', label: 'Fences', cost: 4 },
  { id: 'scarecrow', label: 'Scarecrow', cost: 5 },
  { id: 'pond', label: 'Pond', cost: 6 },
];

export const MAP_PLACES = [
  {
    id: 'seed-tray',
    label: 'Seed Tray',
    subtitle: 'Seeds & Sprouting',
    defaultX: 190,
    defaultY: 350,
    walkOffsetY: 92,
  },
  {
    id: 'farm-beds',
    label: 'Farm Beds',
    subtitle: 'Plant Parts & Care',
    defaultX: 530,
    defaultY: 350,
    walkOffsetY: 92,
  },
  {
    id: 'crop-field',
    label: 'Crop Field',
    subtitle: 'Crops, Tools & Food',
    defaultX: 190,
    defaultY: 670,
    walkOffsetY: 92,
  },
  {
    id: 'market-stall',
    label: 'Market Stall',
    subtitle: 'What Plants Give Us',
    defaultX: 530,
    defaultY: 670,
    walkOffsetY: 92,
  },
];

export const GROW_BUTTON_TARGET = {
  id: 'grow-a-plant',
  label: 'Grow a Plant!',
  x: WORLD_WIDTH / 2,
  y: 1000,
  walkX: WORLD_WIDTH / 2,
  walkY: 960,
};

export const ALL_GROW_SEEDS = ['sunflower', 'bean', 'tomato', 'wheat', 'lentil', 'cotton', 'maize'];

export function createInitialLabState(saved = null) {
  const grade = normalizeGrade(saved?.grade);
  const stars = {
    'seed-tray': clampStars(saved?.stars?.['seed-tray']),
    'farm-beds': clampStars(saved?.stars?.['farm-beds']),
    'crop-field': clampStars(saved?.stars?.['crop-field']),
    'market-stall': clampStars(saved?.stars?.['market-stall']),
  };
  const validDecorIds = new Set(FARM_DECORATIONS.map(d => d.id));
  const decorations = Array.isArray(saved?.decorations)
    ? [...new Set(saved.decorations.filter(id => validDecorIds.has(id)))]
    : [];
  const validSeedIds = new Set(ALL_GROW_SEEDS);
  const grownPlants = Array.isArray(saved?.grownPlants)
    ? saved.grownPlants.filter(id => validSeedIds.has(id)).slice(-12)
    : [];
  const unlockedSeeds = Array.isArray(saved?.unlockedSeeds)
    ? [...new Set(saved.unlockedSeeds.filter(id => validSeedIds.has(id)))]
    : ['sunflower', 'bean', 'tomato'];
  const validDiff = ['easy', 'normal', 'hard'].includes(saved?.difficulty) ? saved.difficulty : 'normal';
  return {
    grade,
    navigation:normalizeFarmNavigation(saved?.navigation),
    stars,
    plantsGrown: Math.max(0, Math.floor(Number(saved?.plantsGrown) || 0)),
    coins: Math.max(0, Math.floor(Number(saved?.coins) || 0)),
    decorations,
    grownPlants,
    unlockedSeeds,
    soundEnabled: saved?.soundEnabled !== false,
    difficulty: validDiff,
  };
}

export function toggleSound(state) {
  return { ...state, soundEnabled: !state.soundEnabled };
}

export function updateAdaptiveDifficulty(state, mistakesInRound) {
  const m = Math.max(0, Number(mistakesInRound) || 0);
  let next = state.difficulty || 'normal';
  if (m >= 2) {
    next = 'easy';
  } else if (m === 0) {
    next = next === 'easy' ? 'normal' : 'hard';
  }
  return next === state.difficulty ? state : { ...state, difficulty: next };
}

export function normalizeGrade(value) {
  const n = Number(value);
  return VALID_GRADES.includes(n) ? n : null;
}

export function setGrade(state, grade) {
  const valid = normalizeGrade(grade);
  if (!valid) return state;
  return { ...state, grade: valid };
}

export function recordPlaceStars(state, placeId, earnedStars) {
  if (!Object.prototype.hasOwnProperty.call(state.stars, placeId)) return state;
  const nextStars = Math.max(state.stars[placeId], clampStars(earnedStars));
  if (nextStars === state.stars[placeId]) return state;
  return {
    ...state,
    stars: {
      ...state.stars,
      [placeId]: nextStars,
    },
  };
}

export function recordPlantGrown(state, speciesId = 'sunflower') {
  const validId = ALL_GROW_SEEDS.includes(speciesId) ? speciesId : 'sunflower';
  const nextGrown = [...state.grownPlants, validId].slice(-12);
  const nextLocked = ALL_GROW_SEEDS.find(id => !state.unlockedSeeds.includes(id));
  const nextUnlocked = nextLocked
    ? [...state.unlockedSeeds, nextLocked]
    : state.unlockedSeeds;
  return {
    ...state,
    plantsGrown: state.plantsGrown + 1,
    grownPlants: nextGrown,
    unlockedSeeds: nextUnlocked,
  };
}

export function addCoins(state, amount) {
  const delta = Math.max(0, Math.floor(Number(amount) || 0));
  if (delta === 0) return state;
  return {
    ...state,
    coins: state.coins + delta,
  };
}

export function buyDecoration(state, decorationId) {
  const item = FARM_DECORATIONS.find(d => d.id === decorationId);
  if (!item) return state;
  if (state.decorations.includes(decorationId)) return state;
  if (state.coins < item.cost) return state;
  return {
    ...state,
    coins: state.coins - item.cost,
    decorations: [...state.decorations, decorationId],
  };
}

export function getTotalStars(state) {
  return Object.values(state.stars).reduce((sum, count) => sum + clampStars(count), 0);
}

export function serializeLabState(state) {
  return {
    grade: state.grade,
    navigation:normalizeFarmNavigation(state.navigation),
    stars: { ...state.stars },
    plantsGrown: state.plantsGrown,
    coins: state.coins,
    decorations: [...state.decorations],
    grownPlants: [...state.grownPlants],
    unlockedSeeds: [...state.unlockedSeeds],
    soundEnabled: state.soundEnabled,
    difficulty: state.difficulty,
  };
}

export function stepWalkTowardTarget(current, target, deltaSeconds, speed = SPROUT_WALK_SPEED) {
  const dt = clamp(Number.isFinite(deltaSeconds) ? deltaSeconds : 0, 0, MAX_DELTA_SECONDS);
  const dx = target.x - current.x;
  const dy = target.y - current.y;
  const distance = Math.hypot(dx, dy);
  if (distance <= ARRIVAL_DISTANCE || dt === 0) {
    return {
      x: distance <= ARRIVAL_DISTANCE ? target.x : current.x,
      y: distance <= ARRIVAL_DISTANCE ? target.y : current.y,
      arrived: distance <= ARRIVAL_DISTANCE,
      dirX: dx === 0 ? 0 : Math.sign(dx),
    };
  }
  const step = speed * dt;
  if (step >= distance) {
    return {
      x: target.x,
      y: target.y,
      arrived: true,
      dirX: dx === 0 ? 0 : Math.sign(dx),
    };
  }
  const ratio = step / distance;
  return {
    x: current.x + dx * ratio,
    y: current.y + dy * ratio,
    arrived: false,
    dirX: dx === 0 ? 0 : Math.sign(dx),
  };
}

function clampStars(value) {
  const n = Number(value);
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(3, Math.round(n)));
}

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}
