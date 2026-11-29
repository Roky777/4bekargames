// A saved, playable opening on the same land. Legacy farms never lose their buildings.
import {freeWorker,startAnimalJob} from './farm-world-state.js';
import {pathLength} from './farm-motion.js';
export const FOUNDATION_CLEAR_SPOTS=[{x:145,y:690},{x:235,y:755},{x:315,y:685}];
export const FOUNDATION_BARROW={x:420,y:915};
export const FOUNDATION_SITES={shed:{x:555,y:350,cost:6},barn:{x:555,y:650,cost:6},cow:{x:555,y:795,cost:8}};
export const FOUNDATION_COW_PATH=[[570,1210],[440,1130],[435,1000],[480,910],[555,775]];
export const FOUNDATION_COW_SPEED=90;
const PHASES=['clear','shed','barn','cow','lead','arrival','done'];
export function foundationActive(p){return !!p.world.story.foundation&&p.world.story.foundation.phase!=='done';}
export function ensureFoundation(p,raw,fresh=false){const s=p.world.story;
 if(raw?.version===1){s.foundation={version:1,phase:PHASES.includes(raw.phase)?raw.phase:'clear',cleared:Array.from({length:3},(_,i)=>!!raw.cleared?.[i]),build:raw.build&&['shed','barn'].includes(raw.build.id)?{id:raw.build.id,elapsed:Math.max(0,Math.min(5,Number(raw.build.elapsed)||0)),worker:Math.max(0,Math.min(p.world.workers-1,Math.floor(Number(raw.build.worker)||0)))}:null,arrival:Math.max(0,Math.min(20,Number(raw.arrival)||0))};}
 else if(fresh)s.foundation={version:1,phase:'clear',cleared:[false,false,false],build:null,arrival:0};
 else s.foundation=null;
 const f=s.foundation;if(f&&f.phase!=='done'){s.stage='restore';p.acceptedOrder=null;if(['clear','shed','barn'].includes(f.phase))p.built=p.built.filter(id=>id!=='barn');else if(!p.built.includes('barn'))p.built.push('barn');p.world.owned=p.world.owned.filter(id=>id!=='pasture');}
 return f;
}
export function clearFoundation(p,index){const f=p.world.story.foundation;if(!f||f.phase!=='clear'||!Number.isInteger(index)||index<0||index>2||f.cleared[index])return false;f.cleared[index]=true;p.coins+=4;if(f.cleared.every(Boolean))f.phase='shed';return true;}
export function buyFoundation(p,id){const f=p.world.story.foundation,a=FOUNDATION_SITES[id];if(!foundationActive(p)||!a||f.phase!==id||f.build)return{ok:false,reason:'path'};if(p.coins<a.cost)return{ok:false,reason:'coins'};const worker=freeWorker(p);if(worker<0)return{ok:false,reason:'worker'};p.coins-=a.cost;if(id==='cow'){f.phase='lead';f.arrival=0;}else f.build={id,elapsed:0,worker};return{ok:true};}
export function leadFoundationCow(p){const f=p.world.story.foundation;if(f?.phase!=='lead')return false;f.phase='arrival';f.arrival=0;return true;}
export function tickFoundation(p,dt){const f=p.world.story.foundation;if(!foundationActive(p))return null;const step=Math.max(0,Math.min(.1,dt));if(f.build){const before=Math.floor(f.build.elapsed);f.build.elapsed+=step;if(f.build.elapsed>=5){const id=f.build.id;f.build=null;f.phase=id==='shed'?'barn':'cow';if(id==='barn'&&!p.built.includes('barn'))p.built.push('barn');return'repaired';}return Math.floor(f.build.elapsed)!==before?'work':null;}
 if(f.phase==='arrival'){const before=Math.floor(f.arrival);f.arrival+=step;if(f.arrival>=pathLength(FOUNDATION_COW_PATH)/FOUNDATION_COW_SPEED){f.phase='done';f.arrival=0;if(!p.world.owned.includes('pasture'))p.world.owned.push('pasture');p.feed=Math.max(3,p.feed);startAnimalJob(p,'cow');p.world.story.stage='welcome';p.world.story.transition=0;return'cowHome';}return Math.floor(f.arrival)!==before?'walk':null;}
 return null;
}
export function foundationGoal(p){const f=p.world.story.foundation;if(!foundationActive(p))return null;if(f.build)return{kind:'foundation',action:'build',id:f.build.id};if(f.phase==='clear')return{kind:'foundation',action:'clear',id:f.cleared.findIndex(v=>!v)};return{kind:'foundation',action:f.phase,id:f.phase};}
