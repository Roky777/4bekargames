// Pure, data-driven plant growth simulation and grade-tailored lab activities.

export const PLANT_SPECIES = {
  sunflower: {
    id: 'sunflower',
    name: 'Sunflower',
    waterNeed: 'medium',
    lightNeed: 'sunny',
    stages: ['Seed', 'Root', 'Shoot', 'Leaves', 'Bud', 'Sunflower'],
    harvestName: 'Golden Sunflower',
    color: 0xffc83d,
  },
  carrot: {
    id: 'carrot',
    name: 'Carrot',
    waterNeed: 'medium',
    lightNeed: 'part-sun',
    stages: ['Seed', 'Root', 'Shoot', 'Feathery Leaves', 'Plump Root', 'Carrot'],
    harvestName: 'Crunchy Carrot',
    color: 0xf47b2a,
  },
  strawberry: {
    id: 'strawberry',
    name: 'Strawberry',
    waterNeed: 'high',
    lightNeed: 'sunny',
    stages: ['Seed', 'Root', 'Shoot', 'Leafy Crown', 'White Blossoms', 'Strawberries'],
    harvestName: 'Sweet Strawberries',
    color: 0xe94b5a,
  },
};

export function createGrowthPlot(speciesId = 'sunflower') {
  const species = PLANT_SPECIES[speciesId] || PLANT_SPECIES.sunflower;
  return {
    speciesId: species.id,
    soilPrepared: false,
    seedPlanted: false,
    waterLevel: 0, // 0 = dry, 1 = damp (good), 2 = puddle (too wet)
    sunlit: false,
    day: 1,
    stageIndex: 0, // 0..5
    harvested: false,
  };
}

export function preparePlotSoil(plot) {
  return { ...plot, soilPrepared: true };
}

export function plantSeedInPlot(plot, speciesId = plot.speciesId) {
  if (!plot.soilPrepared || plot.seedPlanted) return plot;
  const species = PLANT_SPECIES[speciesId] || PLANT_SPECIES.sunflower;
  return { ...plot, speciesId: species.id, seedPlanted: true, stageIndex: 0 };
}

export function waterPlot(plot) {
  if (!plot.seedPlanted || plot.harvested) return plot;
  return { ...plot, waterLevel: Math.min(2, plot.waterLevel + 1) };
}

export function togglePlotSun(plot, sunlit = !plot.sunlit) {
  return { ...plot, sunlit: Boolean(sunlit) };
}

export function drainPuddle(plot) {
  if (plot.waterLevel < 2) return plot;
  return { ...plot, waterLevel: 1 };
}

/**
 * Advances one simulated day when the player spins the Day-Night wheel.
 * Plants grow through Root -> Shoot -> Leaves -> Flower/Fruit -> Harvest-ready
 * when watered appropriately and given light, and gently pause when dry or flooded.
 */
export function advancePlotDay(plot) {
  if (!plot.seedPlanted || plot.harvested) return plot;
  const nextDay = plot.day + 1;
  const goodWater = plot.waterLevel === 1;
  const goodSun = plot.sunlit || plot.stageIndex < 2; // Roots & early shoots start underground/in soil
  let nextStage = plot.stageIndex;
  if (goodWater && goodSun && nextStage < 5) {
    nextStage += 1;
  }
  // Moisture dries out slightly after a sunny day so the player waters again naturally.
  const nextWater = plot.waterLevel > 0 ? Math.max(0, plot.waterLevel - 1) : 0;
  return {
    ...plot,
    day: nextDay,
    stageIndex: nextStage,
    waterLevel: nextWater,
  };
}

export function harvestPlot(plot) {
  if (plot.stageIndex < 5 || plot.harvested) return plot;
  return { ...plot, harvested: true };
}

export function computeStarsFromMistakes(mistakes) {
  if (mistakes <= 0) return 3;
  if (mistakes <= 2) return 2;
  return 1;
}

function fitQuestionCount(list, count = 5) {
  const target = [3, 5, 8].includes(Number(count)) ? Number(count) : 5;
  if (list.length >= target) return list.slice(0, target);
  const result = [...list];
  let idx = 0;
  while (result.length < target) {
    result.push(list[idx % list.length]);
    idx += 1;
  }
  return result;
}

export function getSeedTrayRound(grade = 1, count = 5) {
  if (grade === 2) {
    return fitQuestionCount([
      {
        type: 'order',
        prompt: 'Put germination in order!',
        cards: [
          { id: 'dry-seed', label: 'Dry Seed', order: 0 },
          { id: 'swelling-seed', label: 'Swells with Water', order: 1 },
          { id: 'root-out', label: 'Root Comes Out', order: 2 },
          { id: 'tiny-shoot', label: 'Shoot & 2 Leaves', order: 3 },
        ],
      },
      {
        type: 'multi-select',
        prompt: 'What does a seed need to sprout?',
        options: [
          { id: 'water', label: 'Water', isCorrect: true },
          { id: 'candy', label: 'Candy', isCorrect: false },
          { id: 'warmth', label: 'Warmth', isCorrect: true },
          { id: 'toys', label: 'Toys', isCorrect: false },
          { id: 'air', label: 'Air', isCorrect: true },
        ],
      },
      {
        type: 'pick-card',
        prompt: 'Which comes right after the seed swells?',
        targetLabel: 'Next after swelling',
        correctId: 'root-out',
        choices: [
          { id: 'dry-seed', label: 'Dry Seed' },
          { id: 'root-out', label: 'Root Comes Out' },
          { id: 'tiny-shoot', label: 'Shoot & 2 Leaves' },
        ],
      },
      {
        type: 'pick-card',
        prompt: 'Which grows down into the soil first?',
        targetLabel: 'First part out',
        correctId: 'root-out',
        choices: [
          { id: 'root-out', label: 'Root' },
          { id: 'tiny-shoot', label: 'Flower' },
          { id: 'swelling-seed', label: 'Fruit' },
        ],
      },
      {
        type: 'pick-card',
        prompt: 'Which stage reaches up with 2 leaves?',
        targetLabel: 'Reaches for light',
        correctId: 'tiny-shoot',
        choices: [
          { id: 'dry-seed', label: 'Dry Seed' },
          { id: 'swelling-seed', label: 'Swelling Seed' },
          { id: 'tiny-shoot', label: 'Tiny Shoot' },
        ],
      },
    ], count);
  }

  if (grade === 3) {
    return fitQuestionCount([
      {
        type: 'cycle',
        prompt: 'Build the 6-stage life cycle!',
        cards: [
          { id: 'seed', label: 'Seed', order: 0 },
          { id: 'germination', label: 'Germination', order: 1 },
          { id: 'seedling', label: 'Seedling', order: 2 },
          { id: 'young-plant', label: 'Young Plant', order: 3 },
          { id: 'flowering-plant', label: 'Flowering', order: 4 },
          { id: 'fruit-with-seeds', label: 'Fruit w/ Seeds', order: 5 },
        ],
      },
      {
        type: 'pot-compare',
        prompt: 'Which seeds sprouted? Pot 1',
        pot: { id: 'water-light', label: 'Water + Light', hasWater: true, hasLight: true },
        correctId: 'sprouted-green',
        choices: [
          { id: 'sprouted-green', label: 'Sprouted & Green!' },
          { id: 'no-sprout', label: "Didn't Sprout" },
          { id: 'pale-tall', label: 'Pale & Weak' },
        ],
      },
      {
        type: 'pot-compare',
        prompt: 'Which seeds sprouted? Pot 2',
        pot: { id: 'no-water', label: 'No Water', hasWater: false, hasLight: true },
        correctId: 'no-sprout',
        choices: [
          { id: 'sprouted-green', label: 'Sprouted & Green!' },
          { id: 'no-sprout', label: "Didn't Sprout" },
          { id: 'pale-tall', label: 'Pale & Weak' },
        ],
      },
      {
        type: 'pot-compare',
        prompt: 'Which seeds sprouted? Pot 3',
        pot: { id: 'water-dark', label: 'Water + Dark', hasWater: true, hasLight: false },
        correctId: 'pale-tall',
        choices: [
          { id: 'sprouted-green', label: 'Sprouted & Green!' },
          { id: 'no-sprout', label: "Didn't Sprout" },
          { id: 'pale-tall', label: 'Sprouted Pale' },
        ],
      },
      {
        type: 'pick-card',
        prompt: 'What inside the fruit starts the cycle again?',
        targetLabel: 'Loops back to start',
        correctId: 'seed',
        choices: [
          { id: 'seed', label: 'Seed' },
          { id: 'rock', label: 'Pebble' },
          { id: 'leaf', label: 'Dry Leaf' },
        ],
      },
    ], count);
  }

  // Grade 1 — WHAT IS A SEED? (5 questions)
  return fitQuestionCount([
    {
      type: 'sort',
      prompt: 'Sort: Seed or Not a seed?',
      cards: [
        { id: 'sunflower-seed', label: 'Sunflower Seed', isSeed: true },
        { id: 'pebble', label: 'Pebble', isSeed: false },
        { id: 'bean', label: 'Bean', isSeed: true },
      ],
    },
    {
      type: 'sort',
      prompt: 'Sort: Seed or Not a seed?',
      cards: [
        { id: 'button', label: 'Button', isSeed: false },
        { id: 'apple-seed', label: 'Apple Seed', isSeed: true },
        { id: 'marble', label: 'Marble', isSeed: false },
      ],
    },
    {
      type: 'match-plant',
      prompt: 'Which seed grows into this?',
      plantId: 'sunflower',
      plantLabel: 'Sunflower',
      correctId: 'sunflower-seed',
      choices: [
        { id: 'sunflower-seed', label: 'Sunflower Seed' },
        { id: 'bean', label: 'Bean' },
        { id: 'apple-seed', label: 'Apple Seed' },
      ],
    },
    {
      type: 'match-plant',
      prompt: 'Which seed grows into this?',
      plantId: 'bean-plant',
      plantLabel: 'Bean Plant',
      correctId: 'bean',
      choices: [
        { id: 'sunflower-seed', label: 'Sunflower Seed' },
        { id: 'bean', label: 'Bean' },
        { id: 'apple-seed', label: 'Apple Seed' },
      ],
    },
    {
      type: 'match-plant',
      prompt: 'Which seed grows into this?',
      plantId: 'apple-tree',
      plantLabel: 'Apple Tree',
      correctId: 'apple-seed',
      choices: [
        { id: 'sunflower-seed', label: 'Sunflower Seed' },
        { id: 'bean', label: 'Bean' },
        { id: 'apple-seed', label: 'Apple Seed' },
      ],
    },
  ], count);
}

export function getFarmBedsRound(grade = 1, count = 5, growDays = 5) {
  const days = [3, 5, 7].includes(Number(growDays)) ? Number(growDays) : 5;
  if (grade === 2) {
    return fitQuestionCount([
      {
        type: 'parts-drag',
        prompt: 'Drag each label to the right plant part!',
        parts: [
          { id: 'roots', label: 'Roots', withPicture: true },
          { id: 'stem', label: 'Stem', withPicture: true },
          { id: 'leaves', label: 'Leaves', withPicture: true },
          { id: 'flower', label: 'Flower', withPicture: true },
        ],
      },
      {
        type: 'simulate-compare',
        prompt: `Grow ${days} days! Which plant grew best?`,
        targetDays: days,
        controls: ['water', 'light', 'soil'],
        leftInitial: { water: 1, light: true, soil: true },
        rightInitial: { water: 0, light: true, soil: false },
        questionMode: 'pick-happy',
      },
      {
        type: 'part-quiz',
        prompt: 'Which part carries water up to the leaves?',
        correctId: 'stem',
        choices: [
          { id: 'roots', label: 'Roots' },
          { id: 'stem', label: 'Stem' },
          { id: 'flower', label: 'Flower' },
        ],
      },
      {
        type: 'simulate-compare',
        prompt: `Grow ${days} days! Which plant grew best?`,
        targetDays: days,
        controls: ['water', 'light', 'soil'],
        leftInitial: { water: 1, light: false, soil: true },
        rightInitial: { water: 1, light: true, soil: true },
        questionMode: 'pick-happy',
      },
      {
        type: 'part-quiz',
        prompt: 'Which bright part helps make new seeds?',
        correctId: 'flower',
        choices: [
          { id: 'stem', label: 'Stem' },
          { id: 'leaves', label: 'Leaves' },
          { id: 'flower', label: 'Flower' },
        ],
      },
    ], count);
  }

  if (grade === 3) {
    return fitQuestionCount([
      {
        type: 'parts-drag',
        prompt: 'Label all 6 parts of the plant!',
        parts: [
          { id: 'roots', label: 'Roots', withPicture: false },
          { id: 'stem', label: 'Stem', withPicture: false },
          { id: 'leaves', label: 'Leaves', withPicture: false },
          { id: 'flower', label: 'Flower', withPicture: false },
          { id: 'fruit', label: 'Fruit', withPicture: false },
          { id: 'seed', label: 'Seed', withPicture: false },
        ],
      },
      {
        type: 'part-jobs',
        prompt: 'What does it do? Match each part to its job!',
        pairs: [
          { id: 'roots', partLabel: 'Roots', jobLabel: 'Drink water' },
          { id: 'leaves', partLabel: 'Leaves', jobLabel: 'Make food from sun' },
          { id: 'stem', partLabel: 'Stem', jobLabel: 'Carry water' },
          { id: 'flower', partLabel: 'Flower', jobLabel: 'Make seeds' },
        ],
      },
      {
        type: 'simulate-compare',
        prompt: `Watch the soggy pot over ${days} days! What went wrong?`,
        targetDays: days,
        controls: ['water', 'light', 'soil', 'space'],
        leftInitial: { water: 1, light: true, soil: true, space: true },
        rightInitial: { water: 2, light: true, soil: true, space: true },
        questionMode: 'what-went-wrong',
        wrongProblemId: 'soggy',
        wrongChoices: [
          { id: 'soggy', label: 'Too much water' },
          { id: 'pale', label: 'No sunlight' },
          { id: 'crowded', label: 'Too little space' },
        ],
      },
      {
        type: 'simulate-compare',
        prompt: `Watch the tiny pot over ${days} days! What went wrong?`,
        targetDays: days,
        controls: ['water', 'light', 'soil', 'space'],
        leftInitial: { water: 1, light: true, soil: true, space: false },
        rightInitial: { water: 1, light: true, soil: true, space: true },
        questionMode: 'what-went-wrong',
        wrongProblemId: 'crowded',
        wrongChoices: [
          { id: 'crowded', label: 'Too little space' },
          { id: 'soggy', label: 'Too much water' },
          { id: 'droopy', label: 'No water' },
        ],
      },
      {
        type: 'simulate-compare',
        prompt: `Grow ${days} days! Which plant is thriving?`,
        targetDays: days,
        controls: ['water', 'light', 'soil', 'space'],
        leftInitial: { water: 1, light: true, soil: true, space: true },
        rightInitial: { water: 0, light: false, soil: true, space: true },
        questionMode: 'pick-happy',
      },
    ], count);
  }

  // Grade 1 — 5 mixed questions
  return fitQuestionCount([
    {
      type: 'parts-drag',
      prompt: 'Drag each label onto the plant!',
      parts: [
        { id: 'roots', label: 'Roots', withPicture: true },
        { id: 'stem', label: 'Stem', withPicture: true },
        { id: 'leaves', label: 'Leaves', withPicture: true },
      ],
    },
    {
      type: 'simulate-compare',
      prompt: `Tap Next day ${days} times! Which plant is happy?`,
      targetDays: days,
      controls: ['water', 'light'],
      leftInitial: { water: 1, light: true, soil: true, space: true },
      rightInitial: { water: 0, light: true, soil: true, space: true },
      questionMode: 'pick-happy',
    },
    {
      type: 'part-quiz',
      prompt: 'Which part drinks water under the soil?',
      correctId: 'roots',
      choices: [
        { id: 'roots', label: 'Roots' },
        { id: 'stem', label: 'Stem' },
        { id: 'leaves', label: 'Leaves' },
      ],
    },
    {
      type: 'simulate-compare',
      prompt: `Tap Next day ${days} times! Which plant is happy?`,
      targetDays: days,
      controls: ['water', 'light'],
      leftInitial: { water: 1, light: false, soil: true, space: true },
      rightInitial: { water: 1, light: true, soil: true, space: true },
      questionMode: 'pick-happy',
    },
    {
      type: 'part-quiz',
      prompt: 'Which part catches bright sunlight?',
      correctId: 'leaves',
      choices: [
        { id: 'roots', label: 'Roots' },
        { id: 'leaves', label: 'Leaves' },
        { id: 'stem', label: 'Stem' },
      ],
    },
  ], count);
}

export function createPotSimState(overrides = {}) {
  return {
    day: 1,
    water: overrides.water ?? 1, // 0 = dry, 1 = good, 2 = soggy
    light: overrides.light ?? true,
    soil: overrides.soil ?? true,
    space: overrides.space ?? true,
  };
}

export function getPotHealth(pot) {
  if (!pot.soil) return 'no-soil';
  if (pot.water >= 2) return 'soggy';
  if (pot.water <= 0) return 'droopy';
  if (!pot.light) return 'pale';
  if (!pot.space) return 'crowded';
  return 'happy';
}

export function stepPotSimDay(pot, maxDays = 5) {
  if (pot.day >= maxDays) return pot;
  return { ...pot, day: pot.day + 1 };
}

export function getCropFieldRound(grade = 1, count = 5) {
  if (grade === 2) {
    return fitQuestionCount([
      {
        type: 'sort-3',
        prompt: 'Sort into Grains, Pulses & Vegetables!',
        bins: [
          { id: 'grain', label: 'Grains', color: 0xe6b84c },
          { id: 'pulse', label: 'Pulses', color: 0xc97b4b },
          { id: 'veg', label: 'Vegetables', color: 0x67b848 },
        ],
        cards: [
          { id: 'wheat', label: 'Wheat', binId: 'grain' },
          { id: 'lentils', label: 'Lentils', binId: 'pulse' },
          { id: 'carrot', label: 'Carrot', binId: 'veg' },
          { id: 'rice', label: 'Rice', binId: 'grain' },
          { id: 'peas', label: 'Peas', binId: 'pulse' },
        ],
      },
      {
        type: 'sort-3',
        prompt: 'Sort more Grains, Pulses & Vegetables!',
        bins: [
          { id: 'grain', label: 'Grains', color: 0xe6b84c },
          { id: 'pulse', label: 'Pulses', color: 0xc97b4b },
          { id: 'veg', label: 'Vegetables', color: 0x67b848 },
        ],
        cards: [
          { id: 'maize', label: 'Maize', binId: 'grain' },
          { id: 'chickpeas', label: 'Chickpeas', binId: 'pulse' },
          { id: 'tomato', label: 'Tomato', binId: 'veg' },
          { id: 'beans', label: 'Beans', binId: 'pulse' },
          { id: 'potato', label: 'Potato', binId: 'veg' },
        ],
      },
      {
        type: 'match-pairs',
        prompt: 'Match each farm tool to its job!',
        pairs: [
          { id: 'spade', leftLabel: 'Spade', rightLabel: 'Dig' },
          { id: 'can', leftLabel: 'Watering Can', rightLabel: 'Water' },
          { id: 'rake', leftLabel: 'Rake', rightLabel: 'Smooth soil' },
        ],
      },
      {
        type: 'match-pairs',
        prompt: 'Match more farm tools to their jobs!',
        pairs: [
          { id: 'sickle', leftLabel: 'Sickle', rightLabel: 'Cut crops' },
          { id: 'barrow', leftLabel: 'Wheelbarrow', rightLabel: 'Carry' },
          { id: 'spade', leftLabel: 'Spade', rightLabel: 'Dig' },
        ],
      },
      {
        type: 'match-pairs',
        prompt: 'Match each food to its crop!',
        pairs: [
          { id: 'bread', leftLabel: 'Bread', rightLabel: 'Wheat' },
          { id: 'popcorn', leftLabel: 'Popcorn', rightLabel: 'Maize' },
          { id: 'dal', leftLabel: 'Dal', rightLabel: 'Lentils' },
          { id: 'chips', leftLabel: 'Chips', rightLabel: 'Potato' },
        ],
      },
    ], count);
  }

  if (grade === 3) {
    return fitQuestionCount([
      {
        type: 'order-steps',
        prompt: 'Put farming steps 1–4 in order!',
        cards: [
          { id: 'prepare-soil', label: 'Prepare soil', order: 0 },
          { id: 'sow-seeds', label: 'Sow seeds', order: 1 },
          { id: 'water', label: 'Water', order: 2 },
          { id: 'remove-weeds', label: 'Remove weeds', order: 3 },
        ],
      },
      {
        type: 'order-steps',
        prompt: 'Put farming steps 5–7 in order!',
        cards: [
          { id: 'protect-pests', label: 'Protect pests', order: 0 },
          { id: 'harvest', label: 'Harvest', order: 1 },
          { id: 'store', label: 'Store', order: 2 },
        ],
      },
      {
        type: 'sort-2',
        prompt: 'Good for crops or Bad for crops?',
        bins: [
          { id: 'good', label: 'Good for crops', color: 0x67b848 },
          { id: 'bad', label: 'Bad for crops', color: 0xd96b4e },
        ],
        cards: [
          { id: 'rain', label: 'Rain', binId: 'good' },
          { id: 'weeds', label: 'Weeds', binId: 'bad' },
          { id: 'sunlight', label: 'Sunlight', binId: 'good' },
          { id: 'pests', label: 'Pests', binId: 'bad' },
        ],
      },
      {
        type: 'sort-2',
        prompt: 'Good for crops or Bad for crops?',
        bins: [
          { id: 'good', label: 'Good for crops', color: 0x67b848 },
          { id: 'bad', label: 'Bad for crops', color: 0xd96b4e },
        ],
        cards: [
          { id: 'earthworms', label: 'Earthworms', binId: 'good' },
          { id: 'flood', label: 'Flood', binId: 'bad' },
          { id: 'compost', label: 'Compost', binId: 'good' },
          { id: 'drought', label: 'Drought', binId: 'bad' },
        ],
      },
      {
        type: 'match-pairs',
        prompt: 'What do we use it for?',
        pairs: [
          { id: 'cotton', leftLabel: 'Cotton', rightLabel: 'Clothes' },
          { id: 'wheat', leftLabel: 'Wheat', rightLabel: 'Bread' },
          { id: 'sugarcane', leftLabel: 'Sugarcane', rightLabel: 'Sugar' },
          { id: 'trees', leftLabel: 'Trees', rightLabel: 'Wood / Paper' },
          { id: 'neem', leftLabel: 'Neem / Aloe', rightLabel: 'Medicine' },
        ],
      },
    ], count);
  }

  // Grade 1 — FOOD FROM PLANTS (5 questions)
  return fitQuestionCount([
    {
      type: 'sort-2',
      prompt: 'Comes from a plant or an animal?',
      bins: [
        { id: 'plant', label: 'From a plant', color: 0x67b848 },
        { id: 'animal', label: 'From an animal', color: 0xe68a4c },
      ],
      cards: [
        { id: 'apple', label: 'Apple', binId: 'plant' },
        { id: 'milk', label: 'Milk', binId: 'animal' },
        { id: 'carrot', label: 'Carrot', binId: 'plant' },
        { id: 'egg', label: 'Egg', binId: 'animal' },
      ],
    },
    {
      type: 'sort-2',
      prompt: 'Comes from a plant or an animal?',
      bins: [
        { id: 'plant', label: 'From a plant', color: 0x67b848 },
        { id: 'animal', label: 'From an animal', color: 0xe68a4c },
      ],
      cards: [
        { id: 'bread', label: 'Bread', binId: 'plant' },
        { id: 'honey', label: 'Honey', binId: 'animal' },
        { id: 'rice', label: 'Rice', binId: 'plant' },
      ],
    },
    {
      type: 'part-eaten',
      prompt: 'Which part do we eat? Carrot',
      foodId: 'carrot',
      foodLabel: 'Carrot',
      correctId: 'root',
      choices: [
        { id: 'root', label: 'Root' },
        { id: 'leaf', label: 'Leaf' },
        { id: 'fruit', label: 'Fruit' },
      ],
    },
    {
      type: 'part-eaten',
      prompt: 'Which part do we eat? Spinach',
      foodId: 'spinach',
      foodLabel: 'Spinach',
      correctId: 'leaf',
      choices: [
        { id: 'root', label: 'Root' },
        { id: 'leaf', label: 'Leaf' },
        { id: 'fruit', label: 'Fruit' },
      ],
    },
    {
      type: 'part-eaten',
      prompt: 'Which part do we eat? Apple',
      foodId: 'apple',
      foodLabel: 'Apple',
      correctId: 'fruit',
      choices: [
        { id: 'root', label: 'Root' },
        { id: 'leaf', label: 'Leaf' },
        { id: 'fruit', label: 'Fruit' },
      ],
    },
  ], count);
}

export const GROW_SEED_CATALOG = {
  sunflower: { id: 'sunflower', name: 'Sunflower', color: 0xffc83d, foodName: 'Sunflower Oil', foodChoices: ['Sunflower Oil', 'Bread', 'Dal'] },
  bean: { id: 'bean', name: 'Bean', color: 0x8bc34a, foodName: 'Bean Soup', foodChoices: ['Bean Soup', 'Popcorn', 'Clothes'] },
  tomato: { id: 'tomato', name: 'Tomato', color: 0xe84b3c, foodName: 'Tomato Sauce', foodChoices: ['Tomato Sauce', 'Dal', 'Bread'] },
  wheat: { id: 'wheat', name: 'Wheat', color: 0xf2c23d, foodName: 'Bread', foodChoices: ['Bread', 'Dal', 'Popcorn'] },
  lentil: { id: 'lentil', name: 'Lentil', color: 0xd48c46, foodName: 'Dal', foodChoices: ['Dal', 'Bread', 'Sunflower Oil'] },
  cotton: { id: 'cotton', name: 'Cotton', color: 0x7cb9e8, foodName: 'Clothes', foodChoices: ['Clothes', 'Popcorn', 'Dal'] },
  maize: { id: 'maize', name: 'Maize', color: 0xf5d142, foodName: 'Popcorn', foodChoices: ['Popcorn', 'Bread', 'Clothes'] },
};

export function getSeedChoicesForGrade(grade = 1, unlockedSeeds = ['sunflower', 'bean', 'tomato']) {
  const gradePool = grade === 1
    ? ['sunflower', 'bean', 'tomato']
    : grade === 2
      ? ['wheat', 'lentil', 'sunflower', 'bean', 'tomato']
      : ['cotton', 'maize', 'wheat', 'lentil', 'sunflower', 'bean', 'tomato'];

  const merged = [...new Set([...gradePool, ...unlockedSeeds])].filter(id => GROW_SEED_CATALOG[id]);
  return merged.slice(0, 3).map(id => GROW_SEED_CATALOG[id]);
}

const NURTURE_NEEDS = {
  water: { ask: 'My soil is dry!', hint: 'Drag the can to me!' },
  sun: { ask: 'A cloud is hiding the sun!', hint: 'Swipe the cloud away!' },
  weed: { ask: 'Weeds popped up!', hint: 'Pull out the weeds!' },
  pest: { ask: 'A bug is on my leaf!', hint: 'Tap the bug!' },
  rain: { ask: 'Rain! Catch the drops!', hint: 'Slide the can under the drops!' },
  crow: { ask: 'Oh no! A sneaky crow!', hint: 'Tap the crow to scare it!' },
};

/**
 * The care days for Grow a Plant. Every run is shuffled (never the same need twice in a row)
 * and higher levels add the sneaky crow, so no two plants grow the same way.
 */
export function getNurtureDays(grade = 1, daysCount = 5, rand = Math.random) {
  const target = [3, 5, 7].includes(Number(daysCount)) ? Number(daysCount) : 5;
  const pool = grade >= 2 ? ['water', 'sun', 'weed', 'pest', 'rain', 'crow'] : ['water', 'sun', 'weed', 'pest', 'rain'];
  const days = ['water']; // day 1 always teaches the watering can
  let bag = [];
  while (days.length < target) {
    if (!bag.length) bag = [...pool].sort(() => rand() - 0.5);
    let i = bag.findIndex((n) => n !== days[days.length - 1]);
    if (i < 0) i = 0;
    days.push(bag.splice(i, 1)[0]);
  }
  return days.map((need, i) => ({ day: i + 1, need, ...NURTURE_NEEDS[need] }));
}

export const PLANT_DIARY_STAGES = [
  { id: 'seed', label: 'Seed', heightCm: '2 cm', order: 0 },
  { id: 'sprout', label: 'Sprout', heightCm: '5 cm', order: 1 },
  { id: 'young-plant', label: 'Young Plant', heightCm: '10 cm', order: 2 },
  { id: 'flowering', label: 'Flowering / Fruit', heightCm: '20 cm', order: 3 },
];

export function getMarketStallRound(grade = 1, count = 5) {
  if (grade === 2) {
    return {
      shelves: [
        { id: 'wheat', label: 'Wheat' },
        { id: 'lentils', label: 'Lentils' },
        { id: 'maize', label: 'Maize' },
        { id: 'chickpeas', label: 'Chickpeas' },
        { id: 'potato', label: 'Potato' },
        { id: 'apple', label: 'Apple' },
      ],
      customers: fitQuestionCount([
        { name: 'Baker Ben', request: 'I need a grain to make bread', acceptedIds: ['wheat'] },
        { name: 'Chef Mia', request: 'I need a pulse for soup', acceptedIds: ['lentils', 'chickpeas'] },
        { name: 'Sam', request: 'I need a grain for popcorn!', acceptedIds: ['maize'] },
        { name: 'Nia', request: 'I need a pulse for curry!', acceptedIds: ['chickpeas', 'lentils'] },
        { name: 'Leo', request: 'I need a veggie for chips!', acceptedIds: ['potato'] },
      ], count),
    };
  }

  if (grade === 3) {
    return {
      shelves: [
        { id: 'cotton', label: 'Cotton' },
        { id: 'sugarcane', label: 'Sugarcane' },
        { id: 'sunflower', label: 'Sunflower Seeds' },
        { id: 'mustard', label: 'Mustard Seeds' },
        { id: 'trees', label: 'Wood' },
        { id: 'neem', label: 'Neem / Aloe' },
      ],
      customers: fitQuestionCount([
        { name: 'Tailor Tia', request: 'I need a plant to make my shirt', acceptedIds: ['cotton'] },
        { name: 'Chef Coco', request: 'I need a plant for sugar', acceptedIds: ['sugarcane'] },
        { name: 'Omar', request: 'I need oil!', acceptedIds: ['sunflower', 'mustard'] },
        { name: 'Builder Bo', request: 'I need a plant for wood!', acceptedIds: ['trees'] },
        { name: 'Dr. Lila', request: 'I need a plant for medicine!', acceptedIds: ['neem'] },
      ], count),
    };
  }

  // Grade 1 — 5 customers
  return {
    shelves: [
      { id: 'apple', label: 'Apple' },
      { id: 'tomato', label: 'Tomato' },
      { id: 'spinach', label: 'Spinach' },
      { id: 'carrot', label: 'Carrot' },
      { id: 'banana', label: 'Banana' },
      { id: 'milk', label: 'Milk' },
    ],
    customers: fitQuestionCount([
      { name: 'Bunny Boo', request: 'I want something red to eat!', acceptedIds: ['apple', 'tomato'] },
      { name: 'Pip', request: 'I want a leaf to eat!', acceptedIds: ['spinach'] },
      { name: 'Milo', request: 'I want a crunchy orange root!', acceptedIds: ['carrot'] },
      { name: 'Bibi', request: 'I want something red and juicy!', acceptedIds: ['tomato', 'apple'] },
      { name: 'Zoe', request: 'I want a yellow fruit to eat!', acceptedIds: ['banana'] },
    ], count),
  };
}

export function getSeedTraySlots(grade = 1) {
  const count = grade === 1 ? 3 : grade === 2 ? 4 : 5;
  const allSeeds = [
    { id: 'bean', label: 'Bean', color: 0x9b6b43, sproutColor: 0x76c945 },
    { id: 'sunflower', label: 'Sunflower', color: 0x4b473e, sproutColor: 0xf4c430 },
    { id: 'pea', label: 'Pea', color: 0x6ab94e, sproutColor: 0x86d957 },
    { id: 'corn', label: 'Corn', color: 0xf2be35, sproutColor: 0x7bc950 },
    { id: 'pumpkin', label: 'Pumpkin', color: 0xe98332, sproutColor: 0x67b848 },
  ];
  return allSeeds.slice(0, count);
}

export function getFarmBedChallenges(grade = 1) {
  const base = [
    { id: 'water', bedName: 'Dry Seedling', need: 'water', partHighlight: 'Roots', color: 0x5ab2e6 },
    { id: 'sun', bedName: 'Shady Sprout', need: 'sun', partHighlight: 'Leaves', color: 0xf5c43d },
    { id: 'weed', bedName: 'Crowded Stem', need: 'weed', partHighlight: 'Stem', color: 0x6ec254 },
  ];
  if (grade === 1) return base.slice(0, 2);
  if (grade === 2) return base;
  return [
    ...base,
    { id: 'pollinate', bedName: 'Flower Bed', need: 'bee', partHighlight: 'Flower', color: 0xf27ca0 },
  ];
}

export function getCropFieldTasks(grade = 1) {
  const base = [
    { id: 'soil', crop: 'Carrot', tool: 'trowel', toolLabel: 'Trowel', color: 0xf47b2a },
    { id: 'water', crop: 'Tomato', tool: 'can', toolLabel: 'Water Can', color: 0xe64b3c },
    { id: 'harvest', crop: 'Corn', tool: 'basket', toolLabel: 'Basket', color: 0xf4c542 },
  ];
  if (grade === 1) return base.slice(0, 2);
  if (grade === 2) return base;
  return [
    ...base,
    { id: 'rake', crop: 'Wheat', tool: 'rake', toolLabel: 'Rake', color: 0xd9a84e },
  ];
}

export function getMarketOrders(grade = 1) {
  const base = [
    { id: 'apple', item: 'Apples', gift: 'Crisp Fruit', from: 'Apple Tree', color: 0xe64b4b },
    { id: 'carrot', item: 'Carrots', gift: 'Root Veggie', from: 'Garden Root', color: 0xf47b2a },
    { id: 'bread', item: 'Wheat Bread', gift: 'Warm Loaf', from: 'Wheat Grain', color: 0xd99e4c },
  ];
  if (grade === 1) return base.slice(0, 2);
  if (grade === 2) return base;
  return [
    ...base,
    { id: 'cotton', item: 'Cotton Shirt', gift: 'Soft Cloth', from: 'Cotton Plant', color: 0x7cb9e8 },
  ];
}
