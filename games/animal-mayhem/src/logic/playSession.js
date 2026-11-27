import { ANIMALS } from './adventures.js';
import { buildFarmQuestions, shuffle } from './farmRounds.js';
import { buildJungleQuestions } from './jungleRounds.js';
import { buildPondQuestions } from './pondRounds.js';

export const ACTIVITIES = [
  {world:'farm', title:'Farm friends', rule:'Listen. Tap the animal you hear.', kind:'sound', source:'who-says-that'},
  {world:'farm', title:'Home sweet home', rule:'Find a home for this animal.', kind:'home', source:'animal-homes'},
  {world:'farm', title:'Snack time', rule:'Find the snack in the picture.', kind:'food', source:'farm-food'},
  {world:'jungle', title:'Jungle voices', rule:'Listen. Tap the animal you hear.', kind:'sound', source:'jungle-bush'},
  {world:'jungle', title:'Where do I live?', rule:'Find the animal’s home.', kind:'home', source:'habitats'},
  {world:'jungle', title:'Hungry explorers', rule:'Find the snack in the picture.', kind:'food', source:'wild-food'},
  {world:'pond', title:'Pond songs', rule:'Listen. Tap the animal you hear.', kind:'sound', source:'bird-calls'},
  {world:'pond', title:'A cozy little home', rule:'Where does this little friend live?', kind:'home', source:'bird-homes'},
  {world:'pond', title:'Watch me grow', rule:'Which picture goes in the empty spot?', kind:'cycle', source:'life-cycles'},
];

export const OBJECT_LABELS = {
  home_barn:'Barn', home_coop:'Coop', home_stable:'Stable', home_kennel:'Kennel', home_nest:'Nest',
  prop_mud_puddle:'Mud puddle', home_tree_hole:'Tree hollow', prop_pond:'Pond',
  jungle_card:'Forest', pond_park_card:'Water', hab_desert:'Desert', hab_polar:'Polar ice', hab_grassland:'Grassland',
  food_hay:'Hay', food_grain:'Grain', prop_carrot:'Carrot', food_corn:'Corn', apple:'Apple',
  prop_banana:'Banana', prop_leaf:'Leaves', prop_vine:'Leaves', prop_meat:'Meat', prop_grass:'Grass', animal_fish:'Fish',
  stage_egg:'Egg', stage_tadpole:'Tadpole', stage_froglet:'Froglet', stage_pupa:'Chrysalis',
};

export function labelFor(id) { return ANIMALS[id]?.name || OBJECT_LABELS[id] || Object.values(ANIMALS).find(animal=>animal.art===id)?.name || 'Picture'; }
export function artFor(id) { return ANIMALS[id]?.art || id; }

export function makeRound(activityIndex, rng = Math.random) {
  const index = Math.max(0,Math.min(ACTIVITIES.length-1,Math.trunc(Number(activityIndex)||0)));
  const activity = ACTIVITIES[index];
  const builder = activity.world==='farm'?buildFarmQuestions:activity.world==='jungle'?buildJungleQuestions:buildPondQuestions;
  let questions;
  if(activity.source==='wild-food'){
    const animals=shuffle(['monkey','elephant','lion','giraffe','tiger','deer'],rng).slice(0,3);
    const foods=['prop_banana','prop_leaf','prop_meat','prop_grass'];
    questions=animals.map(id=>{
      const answer=ANIMALS[id].foodArt;
      return {kind:'food',soundAnimal:id,targetAnimal:id,answer,choices:shuffle([answer,...shuffle(foods.filter(food=>food!==answer&&!(answer==='prop_vine'&&food==='prop_leaf')),rng).slice(0,2)],rng)};
    });
  }else{
    questions=builder(activity.source,rng,{choiceCount:3},3).map(question=>{
      const pool=question.choices||question.pool;
      const choices=shuffle([question.answer,...shuffle(pool.filter(id=>id!==question.answer),rng).slice(0,2)],rng);
      return {...question,choices};
    });
  }
  return {activityIndex:index,questions,questionIndex:0,mistakes:0,wrongOnQuestion:0};
}

export function restoreRound(raw, activityIndex) {
  if(!raw||raw.activityIndex!==activityIndex||!Array.isArray(raw.questions)||raw.questions.length!==3)return null;
  const validArt=new Set([...Object.keys(ANIMALS),...Object.values(ANIMALS).map(a=>a.art),...Object.keys(OBJECT_LABELS)]);
  if(raw.questions.some(q=>!q||!ANIMALS[q.soundAnimal]||!Array.isArray(q.choices)||q.choices.length!==3||!q.choices.includes(q.answer)||q.choices.some(id=>!validArt.has(id))))return null;
  const questionIndex=Math.max(0,Math.min(2,Math.trunc(Number(raw.questionIndex)||0)));
  return {...raw,questionIndex,mistakes:Math.max(0,Math.min(99,Number(raw.mistakes)||0)),wrongOnQuestion:0};
}

export function chooseAnswer(round, answer) {
  const question=round.questions[round.questionIndex];
  if(!question||!question.choices.includes(answer))return {accepted:false,correct:false,round};
  const correct=answer===question.answer;
  const next={...round,mistakes:round.mistakes+(correct?0:1),wrongOnQuestion:correct?0:round.wrongOnQuestion+1};
  return {accepted:true,correct,round:next};
}
