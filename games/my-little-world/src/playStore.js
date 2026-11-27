import {normalizeAdventure,createMemory,createWash,createLunch,createRoutine,canPlace,placeFood,SENSE_PAIRS} from './playLogic.js';
export function restoreSession(session){if(!session)return null;const{world,level}=session,d=session.data?.model||{},seed=Math.max(0,Math.min(100000,Number(d.seed)||0));let model;
 if(world==='senses'){model=createMemory(level,seed);model.matched=Array.isArray(d.matched)?[...new Set(d.matched.filter(p=>model.cards.some(c=>c.pair===p)))]:[];model.misses=Math.max(0,Math.min(99,Number(d.misses)||0));}
 else if(world==='wash'){model=createWash(level);if(['wet','soap','scrub','rinse','dry','done'].includes(d.step))model.step=d.step;const required=20/model.zones.length;model.zones=model.zones.map((v,i)=>Math.max(0,Math.min(required,Number(d.zones?.[i])||0)));model.elapsed=model.zones.reduce((a,b)=>a+b,0);model.side=d.side===1?1:0;if(['rinse','dry','done'].includes(model.step)&&model.elapsed<19.999)model.step='scrub';}
 else if(world==='lunch'){model=createLunch(level,seed);for(const p of (Array.isArray(d.placements)?d.placements:[]).slice(0,5))if(canPlace(model,p))placeFood(model,p);model.water=Boolean(d.water);}
 else{model=createRoutine(level,seed);model.slots=model.slots.map((v,i)=>model.tray.includes(d.slots?.[i])?d.slots[i]:null);model.slots=model.slots.map((v,i,a)=>v&&a.indexOf(v)!==i?null:v);}
 return{world,level,model,storyStep:Number.isInteger(session.data?.storyStep)?Math.max(-1,Math.min(3,session.data.storyStep)):-1};}
export class AdventureStore{
 constructor(lib){this.lib=lib;this.root={};this.progress=normalizeAdventure();this.busy=false;this.pending=null;this.timer=null;this.lastError=false;}
 async load(){try{const response=await this.lib?.getUserGameState?.();const raw=response?.state??response;if(raw&&typeof raw==='object'){this.root=raw;this.progress=normalizeAdventure(raw.adventureV2);}}catch{}return this.progress;}
 snapshot(session){this.progress.session=session;this.schedule();}
 schedule(){clearTimeout(this.timer);this.timer=setTimeout(()=>{this.timer=null;this.flush();},300);}
 flush(){clearTimeout(this.timer);this.timer=null;this.pending=JSON.parse(JSON.stringify({...this.root,adventureV2:this.progress}));if(this.busy)return this.flushing;this.busy=true;this.flushing=(async()=>{while(this.pending){const data=this.pending;this.pending=null;try{await this.lib?.saveUserGameState?.(data);this.root=data;this.lastError=false;}catch{this.lastError=true;}}this.busy=false;})();return this.flushing;}
 complete(world,level){this.progress.clears[world][level]++;this.progress.session=null;this.flush();}
}
