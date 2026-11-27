// Pure state & progression rules for My Little World: Body & Healthy Habits.

export const SKIN_TONES = Object.freeze([
  { id: 'peach', fill: '#F7C9AA', shade: '#E4AC89' },
  { id: 'ivory', fill: '#FDE0CE', shade: '#E8C1AA' },
  { id: 'honey', fill: '#DFA377', shade: '#C5875A' },
  { id: 'caramel', fill: '#B6774E', shade: '#995E38' },
  { id: 'cocoa', fill: '#7B4C33', shade: '#5E3621' },
]);

export const HAIR_STYLES = Object.freeze(['short', 'puffs', 'bob', 'curly']);

export const HAIR_COLORS = Object.freeze([
  { id: 'chestnut', fill: '#6A4432', shade: '#4D2E20' },
  { id: 'espresso', fill: '#2E2628', shade: '#1B1517' },
  { id: 'sunny', fill: '#E7B955', shade: '#C99635' },
  { id: 'auburn', fill: '#C86442', shade: '#A1482B' },
  { id: 'berry', fill: '#8B5FA6', shade: '#6A4284' },
]);

export const OUTFIT_COLORS = Object.freeze([
  { id: 'coral', shirt: '#F28C7D', trim: '#D96D5D', pants: '#4D6A8A' },
  { id: 'sky', shirt: '#6BBBE0', trim: '#4A99BE', pants: '#3E536E' },
  { id: 'sunny', shirt: '#F3C55B', trim: '#D6A33B', pants: '#586A80' },
  { id: 'mint', shirt: '#69C6B2', trim: '#49A591', pants: '#455D75' },
  { id: 'lavender', shirt: '#A88CE0', trim: '#8669C2', pants: '#475674' },
]);

export const WORLD_PLACES = Object.freeze([
  { id: 'my_body', label: 'My Body', color: '#DFF4EE' },
  { id: 'lunchbox', label: 'Lunchbox', color: '#FCEBD5' },
  { id: 'classroom', label: 'Classroom', color: '#E8ECF9' },
  { id: 'pips_day', label: "Pip's Day", color: '#F9E1EA' },
]);

export const HERO_DAY_ORDER = Object.freeze(['my_body', 'lunchbox', 'classroom', 'pips_day']);

export const HERO_ACCESSORIES = Object.freeze(['cap', 'backpack', 'sneakers']);

export const HERO_STICKERS = Object.freeze([
  { id: 'soap_star', label: 'SOAP STAR', color: '#82DEEC' },
  { id: 'sparkle_tooth', label: 'SPARKLE', color: '#FFF2A6' },
  { id: 'rainbow_lunch', label: 'RAINBOW', color: '#F9B8C4' },
  { id: 'safe_hero', label: 'SAFE HERO', color: '#A5E6BA' },
  { id: 'clock_bird', label: 'EARLY BIRD', color: '#FAD29C' },
  { id: 'xray_heart', label: 'HEART', color: '#F4A2A8' },
  { id: 'bedtime_moon', label: 'DREAMER', color: '#B4C3ED' },
  { id: 'hero_crown', label: 'HERO', color: '#F6CA59' },
]);

export function createDefaultAvatar() {
  return {
    skinIndex: 0,
    hairStyleIndex: 0,
    hairColorIndex: 0,
    outfitIndex: 0,
    glasses: false,
    accessory: null,
  };
}

export function normalizeAvatar(raw) {
  const base = createDefaultAvatar();
  if (!raw || typeof raw !== 'object') return base;
  return {
    skinIndex: clampIndex(raw.skinIndex, SKIN_TONES.length, base.skinIndex),
    hairStyleIndex: clampIndex(raw.hairStyleIndex, HAIR_STYLES.length, base.hairStyleIndex),
    hairColorIndex: clampIndex(raw.hairColorIndex, HAIR_COLORS.length, base.hairColorIndex),
    outfitIndex: clampIndex(raw.outfitIndex, OUTFIT_COLORS.length, base.outfitIndex),
    glasses: Boolean(raw.glasses),
    accessory: HERO_ACCESSORIES.includes(raw.accessory) ? raw.accessory : null,
  };
}

function clampIndex(value, length, fallback) {
  return Number.isInteger(value) && value >= 0 && value < length ? value : fallback;
}

export function createEmptyStars() {
  return {
    my_body: 0,
    lunchbox: 0,
    classroom: 0,
    pips_day: 0,
  };
}

export function normalizeStars(raw) {
  const empty = createEmptyStars();
  if (!raw || typeof raw !== 'object') return empty;
  const next = { ...empty };
  for (const place of WORLD_PLACES) {
    const val = Number(raw[place.id]);
    next[place.id] = Number.isFinite(val) ? Math.max(0, Math.min(3, Math.round(val))) : 0;
  }
  return next;
}

export function createWorldState(saved = null) {
  const avatar = normalizeAvatar(saved?.avatar);
  const grade = [1, 2, 3].includes(saved?.grade) ? saved.grade : 1;
  const stars = normalizeStars(saved?.stars);
  const unlockedAccessories = Array.isArray(saved?.unlockedAccessories)
    ? saved.unlockedAccessories.filter((a) => HERO_ACCESSORIES.includes(a))
    : [];
  const stickers = Array.isArray(saved?.stickers)
    ? saved.stickers.filter((s) => HERO_STICKERS.some((h) => h.id === s))
    : [];
  return {
    screen: 'title', // 'title' | 'avatar' | 'grade' | 'map' | 'place' | 'hero_day' | 'stickers' | 'hero_complete'
    avatar,
    grade,
    hasPickedGrade: [1, 2, 3].includes(saved?.grade),
    hasCustomizedAvatar: Boolean(saved?.avatar),
    stars,
    unlockedAccessories,
    stickers,
    activePlace: null,
    heroDayActive: false,
    heroDayIndex: 0,
  };
}

export function serializeWorldState(state) {
  return {
    avatar: normalizeAvatar(state.avatar),
    grade: [1, 2, 3].includes(state.grade) ? state.grade : 1,
    stars: normalizeStars(state.stars),
    unlockedAccessories: [...(state.unlockedAccessories || [])],
    stickers: [...(state.stickers || [])],
  };
}

export function startPlace(state, placeId, heroDay = false) {
  return {
    ...state,
    screen: 'place',
    activePlace: placeId,
    heroDayActive: heroDay,
    heroDayIndex: heroDay ? Math.max(0, HERO_DAY_ORDER.indexOf(placeId)) : 0,
  };
}

export function startHeroDay(state) {
  return {
    ...state,
    screen: 'hero_day',
    activePlace: null,
    heroDayActive: true,
    heroDayIndex: 0,
  };
}

export function unlockNextAccessory(state) {
  const unlocked = state.unlockedAccessories || [];
  const next = HERO_ACCESSORIES.find((a) => !unlocked.includes(a)) || HERO_ACCESSORIES[0];
  const nextUnlocked = unlocked.includes(next) ? unlocked : [...unlocked, next];
  return {
    accessory: next,
    state: {
      ...state,
      unlockedAccessories: nextUnlocked,
      avatar: { ...state.avatar, accessory: next },
    },
  };
}

export function unlockNextSticker(state) {
  const owned = state.stickers || [];
  const next = HERO_STICKERS.find((s) => !owned.includes(s.id));
  if (!next) return { sticker: null, state };
  return {
    sticker: next,
    state: {
      ...state,
      stickers: [...owned, next.id],
    },
  };
}

export function completeActivePlace(state, earnedStars) {
  const clamped = Math.max(1, Math.min(3, Math.round(earnedStars || 3)));
  const placeId = state.activePlace;
  const stars = placeId
    ? { ...state.stars, [placeId]: Math.max(state.stars[placeId] || 0, clamped) }
    : { ...state.stars };

  if (state.heroDayActive) {
    const nextIdx = state.heroDayIndex + 1;
    if (nextIdx < HERO_DAY_ORDER.length) {
      return {
        ...state,
        stars,
        screen: 'place',
        activePlace: HERO_DAY_ORDER[nextIdx],
        heroDayIndex: nextIdx,
      };
    }
    return {
      ...state,
      stars,
      screen: 'hero_complete',
      activePlace: null,
      heroDayActive: false,
      heroDayIndex: 0,
    };
  }

  return {
    ...state,
    stars,
    screen: 'map',
    activePlace: null,
    heroDayActive: false,
    heroDayIndex: 0,
  };
}

export function returnToMap(state) {
  return {
    ...state,
    screen: 'map',
    activePlace: null,
    heroDayActive: false,
    heroDayIndex: 0,
  };
}

export function totalStars(stars) {
  return WORLD_PLACES.reduce((sum, p) => sum + (stars[p.id] || 0), 0);
}
