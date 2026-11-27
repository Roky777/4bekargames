import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createGrowthPlot,
  preparePlotSoil,
  plantSeedInPlot,
  waterPlot,
  togglePlotSun,
  drainPuddle,
  advancePlotDay,
  harvestPlot,
  computeStarsFromMistakes,
  getSeedTrayRound,
  getFarmBedsRound,
  getCropFieldRound,
  getMarketStallRound,
  getSeedChoicesForGrade,
  getNurtureDays,
  PLANT_DIARY_STAGES,
  createPotSimState,
  getPotHealth,
  stepPotSimDay,
  getSeedTraySlots,
  getFarmBedChallenges,
  getCropFieldTasks,
  getMarketOrders,
} from '../src/plant-lab-data.js';

test('plant growth requires soil prep, seed, water, and sun across simulated days', () => {
  let plot = createGrowthPlot('sunflower');
  assert.equal(plot.stageIndex, 0);

  // Cannot plant before digging soil
  assert.equal(plantSeedInPlot(plot, 'sunflower').seedPlanted, false);

  plot = preparePlotSoil(plot);
  plot = plantSeedInPlot(plot, 'sunflower');
  assert.equal(plot.seedPlanted, true);

  // Dry soil does not advance stage
  const dryNext = advancePlotDay(plot);
  assert.equal(dryNext.stageIndex, 0);
  assert.equal(dryNext.day, 2);

  // Watering + Sun advances through Root -> Shoot -> Leaves -> Bud -> Harvest-ready
  plot = togglePlotSun(plot, true);
  for (let i = 0; i < 5; i++) {
    plot = waterPlot(plot);
    plot = advancePlotDay(plot);
  }
  assert.equal(plot.stageIndex, 5);
  const harvested = harvestPlot(plot);
  assert.equal(harvested.harvested, true);
});

test('overwatering creates a puddle that can be drained back to healthy moisture', () => {
  let plot = plantSeedInPlot(preparePlotSoil(createGrowthPlot('carrot')), 'carrot');
  plot = waterPlot(waterPlot(plot));
  assert.equal(plot.waterLevel, 2);
  plot = drainPuddle(plot);
  assert.equal(plot.waterLevel, 1);
});

test('grade-adapted activities scale gently from Grade 1 to Grade 3', () => {
  assert.equal(getSeedTraySlots(1).length, 3);
  assert.equal(getSeedTraySlots(2).length, 4);
  assert.equal(getSeedTraySlots(3).length, 5);

  assert.equal(getFarmBedChallenges(1).length, 2);
  assert.equal(getFarmBedChallenges(3).length, 4);

  assert.equal(getCropFieldTasks(1).length, 2);
  assert.equal(getCropFieldTasks(3).length, 4);

  assert.equal(getMarketOrders(1).length, 2);
  assert.equal(getMarketOrders(3).length, 4);

  assert.equal(computeStarsFromMistakes(0), 3);
  assert.equal(computeStarsFromMistakes(2), 2);
  assert.equal(computeStarsFromMistakes(4), 1);
});

test('Seed Tray rounds have 5 grade-appropriate questions covering all required items', () => {
  const g1 = getSeedTrayRound(1);
  const g2 = getSeedTrayRound(2);
  const g3 = getSeedTrayRound(3);
  assert.equal(g1.length, 5);
  assert.equal(g2.length, 5);
  assert.equal(g3.length, 5);

  const g1SortIds = g1.filter(q => q.type === 'sort').flatMap(q => q.cards.map(c => c.id));
  assert.deepEqual(g1SortIds.sort(), ['apple-seed', 'bean', 'button', 'marble', 'pebble', 'sunflower-seed']);
  const g1PlantIds = g1.filter(q => q.type === 'match-plant').map(q => q.plantId);
  assert.deepEqual(g1PlantIds, ['sunflower', 'bean-plant', 'apple-tree']);

  assert.equal(g2[0].cards.length, 4);
  assert.deepEqual(g2[1].options.filter(o => o.isCorrect).map(o => o.id), ['water', 'warmth', 'air']);

  assert.equal(g3[0].cards.length, 6);
  const g3Pots = g3.filter(q => q.type === 'pot-compare').map(q => q.pot.id);
  assert.deepEqual(g3Pots, ['water-light', 'no-water', 'water-dark']);
});

test('Farm Beds rounds mix plant parts and plant needs simulation across grades', () => {
  const g1 = getFarmBedsRound(1);
  const g2 = getFarmBedsRound(2);
  const g3 = getFarmBedsRound(3);
  assert.equal(g1.length, 5);
  assert.equal(g2.length, 5);
  assert.equal(g3.length, 5);

  assert.deepEqual(g1[0].parts.map(p => p.id), ['roots', 'stem', 'leaves']);
  assert.deepEqual(g2[0].parts.map(p => p.id), ['roots', 'stem', 'leaves', 'flower']);
  assert.deepEqual(g3[0].parts.map(p => p.id), ['roots', 'stem', 'leaves', 'flower', 'fruit', 'seed']);

  assert.equal(getPotHealth(createPotSimState({ water: 1, light: true, soil: true, space: true })), 'happy');
  assert.equal(getPotHealth(createPotSimState({ water: 0 })), 'droopy');
  assert.equal(getPotHealth(createPotSimState({ light: false })), 'pale');
  assert.equal(getPotHealth(createPotSimState({ water: 2 })), 'soggy');
  assert.equal(getPotHealth(createPotSimState({ space: false })), 'crowded');
  assert.equal(stepPotSimDay(createPotSimState(), 3).day, 2);
});

test('Crop Field rounds have 5 grade-specific questions covering food sources, tools, and care', () => {
  const g1 = getCropFieldRound(1);
  const g2 = getCropFieldRound(2);
  const g3 = getCropFieldRound(3);
  assert.equal(g1.length, 5);
  assert.equal(g2.length, 5);
  assert.equal(g3.length, 5);

  const g1SortIds = g1.filter(q => q.type === 'sort-2').flatMap(q => q.cards.map(c => c.id));
  assert.deepEqual(g1SortIds.sort(), ['apple', 'bread', 'carrot', 'egg', 'honey', 'milk', 'rice']);
  assert.deepEqual(g1.filter(q => q.type === 'part-eaten').map(q => q.foodId), ['carrot', 'spinach', 'apple']);

  const g2SortIds = g2.filter(q => q.type === 'sort-3').flatMap(q => q.cards.map(c => c.id));
  assert.equal(g2SortIds.length, 10);

  const g3Steps = g3.filter(q => q.type === 'order-steps').flatMap(q => q.cards.map(c => c.id));
  assert.equal(g3Steps.length, 7);
});

test('Market Stall rounds have 5 customers per grade with grade-specific requests', () => {
  const g1 = getMarketStallRound(1);
  const g2 = getMarketStallRound(2);
  const g3 = getMarketStallRound(3);
  assert.equal(g1.customers.length, 5);
  assert.equal(g2.customers.length, 5);
  assert.equal(g3.customers.length, 5);

  assert.ok(g1.customers[0].acceptedIds.includes('apple') && g1.customers[0].acceptedIds.includes('tomato'));
  assert.deepEqual(g1.customers[1].acceptedIds, ['spinach']);
  assert.deepEqual(g2.customers[0].acceptedIds, ['wheat']);
  assert.ok(g3.customers[2].acceptedIds.includes('sunflower') && g3.customers[2].acceptedIds.includes('mustard'));
});

test('Grow a Plant story scales seed choices, 5-day nurture, and 4-stage diary by grade', () => {
  assert.deepEqual(getSeedChoicesForGrade(1).map(s => s.id), ['sunflower', 'bean', 'tomato']);
  assert.ok(getSeedChoicesForGrade(2).some(s => s.id === 'wheat'));
  assert.ok(getSeedChoicesForGrade(3).some(s => s.id === 'cotton'));

  assert.equal(getNurtureDays(1).length, 5);
  assert.equal(getNurtureDays(1, 3).length, 3);
  assert.equal(getNurtureDays(3, 7).length, 7);
  assert.equal(getSeedTrayRound(1, 3).length, 3);
  assert.equal(getSeedTrayRound(1, 8).length, 8);
  assert.equal(getFarmBedsRound(2, 3, 7)[1].targetDays, 7);
  assert.equal(getCropFieldRound(3, 8).length, 8);
  assert.equal(getMarketStallRound(2, 3).customers.length, 3);
  assert.ok(getNurtureDays(3, 7).some(d => d.need === 'pest'));
  assert.ok(getNurtureDays(3, 7).some(d => d.need === 'crow'));
  for (let run = 0; run < 20; run++) {
    const days = getNurtureDays(2, 7);
    assert.equal(days[0].need, 'water');
    days.forEach((d, i) => { if (i) assert.notEqual(d.need, days[i - 1].need); assert.ok(d.ask && d.hint); });
  }
  assert.equal(PLANT_DIARY_STAGES.length, 4);
});
