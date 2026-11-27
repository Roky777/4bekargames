export const GAMES = [
  {id:'animal-mayhem',name:'Animal Mayhem',subtitle:'Little Wild World',tag:'Animals & their world',rule:'Listen to the sound. Tap the animal you hear.',note:'Listen, feed, and find animal homes. Three gentle rounds, then a new adventure.',color:'wild',background:'farm_background',characters:['animal_cow','animal_pig','animal_bunny']},
  {id:'sproutville',name:'Sproutville',subtitle:'Plant & Farm Lab',tag:'Grow something lovely',rule:'Look at the picture. Choose what your plant needs.',note:'Discover seeds, care for plants, and watch a little garden grow.',color:'sprout',background:'garden_beds_bg',characters:[]},
  {id:'clock-calendar',name:'Clock & Calendar Town',subtitle:'A little time adventure',tag:'Time, days & little routines',rule:'Look at the pictures. Put them in the right order.',note:'Make little stories, match clocks, build a week, and decorate cupcakes.',color:'clock',background:'town_map',characters:['clock_case','cupcake']},
  {id:'my-little-world',name:'My Little World',subtitle:'Body & Healthy Habits',tag:'Small habits, happy days',rule:'Look, remember, and match the picture friends.',note:'Explore your senses, wash hands, pack a picnic, and plan a happy day.',color:'body',background:'kitchen_background',characters:['lunchbox_open','food_apple','toothbrush']},
];

export async function gameAssets(game) {
  const base = new URL(`../games/${game.id}/`, import.meta.url);
  const response = await fetch(new URL('asset_map.json', base));
  if (!response.ok) throw Error('Game artwork missing');
  const assets = await response.json();
  return id => assets[id]?.url ? new URL(assets[id].url, base).href : null;
}
