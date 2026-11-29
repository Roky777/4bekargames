import {LIFE_PLACES,TREE_SPOTS,LITTER_SPOTS,farmWidth,ownsLife,startLifeJob,plantLifeSeed,assistLife,clearLifeCloud,pickLife,restoreLife,buyLifeUpgrade,lifeFieldPosition,lifeOutputPosition,lifeCarryPath,lifeNeed} from './farm-life-state.js';
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y);
export function focusLife(g,id){const a=LIFE_PLACES[id];if(a)g.worldTarget=Math.max(0,Math.min(farmWidth(g.farm)-720,Math.floor(a.x/720)*720));}
function changed(g,word,pos,sound='seed'){g.lastInput=g.time;g.fxs?.play(sound);if(word&&pos)g.learningWord(word,pos.x,pos.y-125);g.storeFarm();g.refresh();}
export function collectLife(g,id,index,options={}){const result=pickLife(g.farm,id,index,options);if(!result)return false;const a=LIFE_PLACES[id],pos=a.kind==='field'?lifeFieldPosition(id,index):lifeOutputPosition(id);g.connectedFlights.push({crop:result.food,...pos,at:g.time,to:{x:lifeCarryPath(id)[0][0]+20,y:lifeCarryPath(id)[0][1]-60}});changed(g,id==='wheat'?'GRAIN':id==='beans'?'BEAN':id==='grass'?'HAY':result.food.toUpperCase(),a,'pluck');return true;}
export function lifeButton(g,h,{accessible=false}={}){const p=g.farm,l=p.world.life;if(!h.type.startsWith('life'))return false;
 if(h.type==='lifetravel'){g.cancel();const boundary=Number(h.id);g.worldTarget=(g.worldCamera||0)<boundary-350?boundary+5:boundary-715;g.worldTarget=Math.max(0,Math.min(farmWidth(p)-720,g.worldTarget));return true;}
 if(h.type==='lifeanimal'){g.careAnimal=h.id;g.animalSound();return true;}
 if(['loading','ready','depart','drive'].includes(p.world.story.stage))return true;
 if(h.type==='lifeupgrade'){const result=buyLifeUpgrade(p,h.id);if(result.ok)changed(g,null,null,'build');else if(result.reason==='worker')g.lastInput=g.time-5000;return true;}
 if(h.type==='lifetool'){g.heldObject='life:'+h.id;return true;}
 if(h.type==='lifelitter'){g.heldObject='life:litter:'+h.id;return true;}
 if(h.type==='lifeplace'){l.selected=h.id;const j=l.jobs[h.id];if(j){if(j.elapsed>=j.duration&&LIFE_PLACES[h.id].kind!=='field')collectLife(g,h.id,0);g.refresh();return true;}const result=startLifeJob(p,h.id);if(result.ok){changed(g,null,null,'dig');}else if(result.reason==='ingredient'){const need=lifeNeed(p,result.food);if(need?.id)focusLife(g,need.id);if(need?.base==='carrots')g.worldTarget=0;g.lifeIngredient=result.food;g.refresh();}else if(result.reason==='water'){g.worldTarget=0;g.supplyNeed={kind:'water'};g.supplyWalk={at:g.time};}else if(result.reason==='worker'){g.workerWait={id:h.id,at:g.time};g.lastInput=g.time-5000;}else if(result.reason==='restore')focusLife(g,'pond');return true;}
 if(h.type==='lifeplant'){const[id,i]=h.id.split(':');if(g.heldObject==='life:seed:'+id&&plantLifeSeed(p,id,Number(i)))changed(g,'SEED',LIFE_PLACES[id]);return true;}
 if(h.type==='lifepick'){const[id,i]=h.id.split(':');if(id==='wheat'&&!accessible){g.heldObject='life:sickle:wheat';g.lastInput=g.time-4500;}else collectLife(g,id,Number(i),{accessible});return true;}
 if(h.type==='lifecloud'){if(clearLifeCloud(p,h.id))changed(g,'LIGHT',LIFE_PLACES[h.id],'grow');return true;}
 if(h.type==='lifebin'){if(g.heldObject?.startsWith('life:litter:')){const i=Number(g.heldObject.split(':')[2]);if(restoreLife(p,'litter',i)){g.heldObject=null;changed(g,null,null,'load');}}return true;}
 if(h.type==='lifepond'){if(g.heldObject==='life:water:pond'&&restoreLife(p,'pondWater',0)){g.heldObject=null;changed(g,'POND',LIFE_PLACES.pond,'water');}return true;}
 if(h.type==='lifetree'){const i=Number(h.id),stage=l.trees[i],valid=stage===0?g.heldObject==='life:sapling:grove':g.heldObject==='life:water:grove';if(valid&&restoreLife(p,'tree',i))changed(g,stage?'WATER':'TREE',TREE_SPOTS[i],stage?'water':'seed');return true;}
 if(h.type==='lifenest'){if(g.heldObject==='life:twigs:nest'&&restoreLife(p,'nest',0)){changed(g,'NEST',LIFE_PLACES.nest,'load');if(l.twigs>=3)g.heldObject=null;}return true;}return true;
}
export function applyLifeTool(g,v,{sweep=0}={}){const h=g.heldObject;if(!h?.startsWith('life:'))return false;const[,tool,id]=h.split(':'),p=g.farm,l=p.world.life,a=LIFE_PLACES[id];
 if(tool==='litter'&&distance(v,{x:1700,y:1150})<95){if(restoreLife(p,'litter',Number(id))){g.heldObject=null;changed(g,null,null,'load');return true;}}
 if(tool==='twigs'&&distance(v,LIFE_PLACES.nest)<95){if(restoreLife(p,'nest',0)){changed(g,'NEST',LIFE_PLACES.nest,'load');if(l.twigs>=3)g.heldObject=null;return true;}}
 if(tool==='sapling'||tool==='water'&&id==='grove'){const i=TREE_SPOTS.findIndex(p=>distance(v,p)<90);if(i>=0){const stage=l.trees[i];if((tool==='sapling'&&stage===0||tool==='water'&&stage===1)&&restoreLife(p,'tree',i)){changed(g,stage?'WATER':'TREE',TREE_SPOTS[i],stage?'water':'seed');return true;}}}
 if(tool==='water'&&id==='pond'&&distance(v,LIFE_PLACES.pond)<170){if(restoreLife(p,'pondWater',0)){g.heldObject=null;changed(g,'POND',LIFE_PLACES.pond,'water');return true;}}
 if(!a)return false;const i=[0,1,2].find(i=>distance(v,lifeFieldPosition(id,i))<65);if(i===undefined)return false;
 if(tool==='seed'&&plantLifeSeed(p,id,i)){changed(g,'SEED',a);if(!l.jobs[id]?.manual)g.heldObject=null;return true;}
 if(tool==='sickle'&&sweep>=45)return collectLife(g,id,i,{sweep});
 if(['water','pole','bee'].includes(tool)&&assistLife(p,id,i,tool)){changed(g,tool==='bee'?'BEE':tool==='pole'?'STEM':'WATER',a,tool==='water'?'water':'seed');return true;}
 return false;
}
