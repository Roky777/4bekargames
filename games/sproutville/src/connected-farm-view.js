import {drawFoundation} from './farm-foundation-view.js';
import {lifeItem,drawLifeGround,drawLife,drawLifeTool} from './farm-life-view.js';
import {LIFE_PLACES,TREE_SPOTS,LITTER_SPOTS,lifeFieldPosition,lifeOutputPosition,ownsLife,nextLifeUpgrade} from './farm-life-state.js';
import {cropWork,careKind,canJoinCrop,cropPosition,carePosition} from './connected-crop-care.js';
import {CROPS} from './garden-state.js';
import {WORLD_PARCELS,worldReady,freeWorker} from './farm-world-state.js';
import {FARM_ACTORS,ROW_SPOTS,connectedOffer,connectedGoal,connectedHarvestPosition,connectedPackedCount} from './connected-farm-state.js';
import {worldSprite,worldItem} from './farm-world-view.js';
import {homesteadSprite} from './homestead-view.js';
import {goalWord} from './picture-guide.js';
import {ARRIVAL_PATH,GATE_PATH,VISITOR_SPEED,travelPoint,pathPoint,walkFrame,animationSprite} from './farm-motion.js';
export {pathPoint} from './farm-motion.js';
const INK='#493728';
export function storySprite(g,id,x,y,w,h=w){worldSprite(g,'connectedPeople',id,x,y,w,h);}
const mix=(a,b,t)=>a+(b-a)*t;
export function neighbourPoint(g){const s=g.farm.world.story;if(s.stage==='welcome')return travelPoint(s.transition*VISITOR_SPEED,ARRIVAL_PATH);if(s.stage==='ready'||s.stage==='depart')return{x:350,y:1190};if(s.stage==='loading')return travelPoint(s.transition*VISITOR_SPEED,GATE_PATH);return FARM_ACTORS.neighbour;}
function growingPlant(g,crop,x,y,t,compact=false){const stage=t<.38?0:t<.7?1:2,id=(crop==='carrot'?3:0)+stage,f=g.art.plantGrowthFrames?.[id];if(!f)return;const size=(stage===0?40:stage===1?65:crop==='carrot'?85:100)*(compact?.82:1),k=size/f.h,c=g.ctx;c.save();c.translate(x,y);if(!g.reduceMotion)c.rotate(Math.sin(g.time/1100+x)*.012);c.drawImage(g.art.plantGrowth,f.x,f.y,f.w,f.h,-f.w*k/2,-size,f.w*k,size);c.restore();}
function workingFarmer(g,a,j){const t=j.elapsed/j.duration,first=j.handPlanted;
 // Prep bare soil first. A taught row is already planted, so its helper only waters.
 const rake=!first&&t<.22,seconds=rake?j.elapsed:Math.max(0,j.elapsed-j.duration*.22),cycle=seconds%2.4,ground={x:a.x+85,y:a.y+10};
 if(!first&&j.elapsed<1.1){const u=j.elapsed/1.1;animationSprite(g,'farmerWalk',g.reduceMotion?0:walkFrame(u*57),mix(a.x+155,ground.x+105,u),mix(a.y+65,ground.y+12,u),145);return;}
 if(canJoinCrop(j)&&cropWork(j).done.some(v=>!v)){const phase=g.reduceMotion?1:Math.floor((g.time%2000)/500);animationSprite(g,'farmerCare',(careKind(j)==='weed'?4:0)+phase,ground.x+65,ground.y+12,120,.76);return;}
 const frame=g.reduceMotion?1:Math.min(3,Math.floor((cycle/2.4)*4));
 animationSprite(g,'farmerWork',(rake?0:4)+frame,ground.x+105,ground.y+12,145,.76);
 if(!rake&&frame===2){for(let i=0;i<4;i++)g.image('water',ground.x+17+i*4,ground.y-20+(g.time/18+i*7)%24,7,12);}
}
function produce(g,id,x,y,size=70){if(id==='carrot')worldSprite(g,'cropCare',3,x,y,size*.7,size);else lifeItem(g,id,x,y,size);}
function thought(g,items,x=390,y=220){const c=g.ctx,w=Math.min(340,items.length*61+35);g.rounded(x-w/2,y-47,w,94,28,'#fff9e7',INK,3);for(let i=0;i<items.length;i++)produce(g,items[i],x-(items.length-1)*29+i*58,y,48);for(const [dx,dy,r]of [[-15,65,9],[-22,91,6]])g.ellipse(x+dx,y+dy,r,r,'#fff9e7',INK);}
export function basketAt(g,x,y,size=105,contents=true){storySprite(g,3,x,y,size,size*.9);if(!contents)return;const o=g.farm.acceptedOrder;if(!o)return;const food=o.lines.flatMap(l=>Array.from({length:connectedPackedCount(g.farm,l)},()=>CROPS[l.crop].food));if(g.farm.cargo.milk&&o.goods?.milk)food.push('milk');if(g.farm.cargo.egg&&o.goods?.egg&&!g.farm.world.life.hauls.some(h=>h.food==='egg'))food.push('egg');for(const[id,n]of Object.entries(o.extra||{}))if(!g.farm.world.life.hauls.some(h=>h.food===id))for(let i=0;i<Math.min(n,g.farm.world.stock[id]||0);i++)food.push(id);const c=g.ctx;c.save();c.beginPath();c.rect(x-size*.39,y-size*.14,size*.78,size*.42);c.clip();food.forEach((id,i)=>{if(i<7)produce(g,id,x+(i%3-1)*size*.2,y+size*.06-Math.floor(i/3)*size*.13,size*.3);});c.restore();}
function field(g,a){const p=g.farm,s=p.world.story,j=p.world.jobs[a.id];if(a.id==='carrots'&&s.construction)return;if(a.id==='carrots'||a.x>=720)g.ctx.drawImage(g.art.farmSoil,a.x-180,a.y-125,360,250);if(!j)return;const manual=s.manualPlot===a.id&&j.manual,t=j.elapsed/j.duration,care=cropWork(j);
 const count=manual?3:j.quantity;
 for(let i=0;i<count;i++){const v=cropPosition(a,i,count),x=v.x,y=v.y;
  if(manual){g.ctx.save();if(s.watered[i]>0)g.ctx.filter='brightness(.7)';worldSprite(g,'connectedPlanting',0,x,y,68,30);g.ctx.restore();if(s.watered[i]>=1)growingPlant(g,a.crop,x,y,.15);else if(s.seeded[i])worldSprite(g,'connectedPlanting',1,x,y-5,24,19);continue;}
  if(j.picked?.[i]){worldSprite(g,'cropCare',5,x,y,53,23);continue;}
  const pulling=g.connectedDown?.hit?.type==='pick'&&g.connectedDown.hit.id===a.id+':'+i&&a.crop==='carrot'&&g.connectedPointer;
  if(a.crop==='tomato'&&(care?.done[i]||(canJoinCrop(j)&&(g.heldObject==='stake'||i===care.done.findIndex(v=>!v))))){g.ctx.save();g.ctx.globalAlpha=care.done[i]?1:.22;worldSprite(g,'cropCare',0,x+19,y-54,27,125);g.ctx.restore();}
  if(t>=1&&a.crop==='carrot'){
   const pull=pulling?Math.max(0,Math.min(75,g.connectedDown.p.y-g.connectedPointer.y)):0;
   worldSprite(g,'cropCare',5,x,y,59,25);
   // Only the real root emerges; no giant root card or tree grows over the field.
   g.ctx.save();g.ctx.beginPath();g.ctx.rect(x-60,y-170,120,170);g.ctx.clip();worldSprite(g,'cropCare',3,x,y+8-pull,77,145);g.ctx.restore();
  }else if(t>.22||j.handPlanted){growingPlant(g,a.crop,x,y,Math.max(.1,(t-.18)/.82),count>3);if(t>=1&&a.crop==='tomato'){const fruit=connectedHarvestPosition(a,i,count);worldItem(g,a.crop,fruit.x,fruit.y,count>3?48:57);}}
 }
 if(canJoinCrop(j)&&careKind(j)==='weed')care.done.forEach((done,i)=>{if(done)return;const v=carePosition(a,i,j),pulling=g.connectedDown?.hit?.type==='weed'&&g.connectedDown.hit.id===a.id+':'+i&&g.connectedPointer,dy=pulling?Math.max(0,Math.min(60,g.connectedDown.p.y-g.connectedPointer.y)):0,c=g.ctx;c.save();c.beginPath();c.rect(v.x-40,v.y-90,80,90);c.clip();worldSprite(g,'cropCare',2,v.x,v.y-8-dy,58,87);c.restore();});
 if(t<1&&!manual)workingFarmer(g,a,j);
}
function animal(g){const p=g.farm,s=p.world.story,j=p.world.animalJobs.cow,needs=(p.acceptedOrder?.goods?.milk||0)>p.cargo.milk;g.drawBuilding(1,555,650,235,205);const feeding=j&&j.elapsed<j.duration;const x=555+(feeding?Math.sin(g.time/130)*3:Math.sin(g.time/1500)*6),y=feeding?800:775;g.pet('cow',x,y,70);storySprite(g,4,575,875,130,80);
 if(needs&&!j&&!(g.heldObject==='hay'&&g.connectedPointer)&&g.returningTool?.kind!=='hay'){worldSprite(g,'connectedHay',0,FARM_ACTORS.hay.x,FARM_ACTORS.hay.y,78,60);}
 worldSprite(g,'careStations',2,640,935,95,85);if(j?.elapsed>=j?.duration&&!(g.heldObject==='milk'&&g.connectedPointer)&&g.returningTool?.kind!=='milk'){g.image('milk',FARM_ACTORS.milk.x,FARM_ACTORS.milk.y,48,70);}
 if(g.wordMoment?.animal==='cow'&&g.time-g.wordMoment.at<3400)goalWord(g,'COW',555,520,48,g.wordMoment.at);
}
function guide(g){if(g.connectedPointer||g.time-g.lastInput<4500)return;const p=g.farm,s=p.world.story,goal=connectedGoal(p),q=(g.time%2200)/2200;let from,to;
 if(goal.kind==='neighbour'){const v=neighbourPoint(g);from={x:v.x+20,y:v.y+30};to=from;}
 if(goal.kind==='plant'){const a=WORLD_PARCELS.find(a=>a.id===goal.id);if(a){from={x:a.x+70,y:a.y+50};to=from;}}
 if(goal.kind==='seed'||goal.kind==='water'){const a=WORLD_PARCELS.find(a=>a.id===goal.id),i=goal.kind==='seed'?s.seeded.findIndex(v=>!v):s.watered.findIndex(v=>v<1),v=ROW_SPOTS[Math.max(0,i)];from=goal.kind==='seed'?FARM_ACTORS.seed:FARM_ACTORS.can;to={x:a.x+v.x,y:a.y+v.y};}
 if(goal.kind==='feed'){from=FARM_ACTORS.hay;to={x:555,y:805};}
 if(goal.kind==='milk'){from=FARM_ACTORS.milk;to=FARM_ACTORS.basket;}
 if(goal.kind==='harvest'){const a=WORLD_PARCELS.find(a=>a.id===goal.id),j=p.world.jobs[goal.id],i=j.picked?.findIndex(v=>!v)??0;from=connectedHarvestPosition(a,Math.max(0,i),j.quantity);to=a.crop==='carrot'?{x:from.x,y:from.y-100}:FARM_ACTORS.basket;}
 if(goal.kind==='growing'){for(const a of WORLD_PARCELS){const j=p.world.jobs[a.id];if(!canJoinCrop(j))continue;const i=cropWork(j).done.findIndex(v=>!v);if(i<0)continue;const v=carePosition(a,i,j);from=careKind(j)==='support'?FARM_ACTORS.stakes:{x:v.x,y:v.y-15};to=careKind(j)==='support'?v:{x:v.x,y:v.y-95};break;}}
 if(goal.kind==='load'){from=FARM_ACTORS.basket;to=FARM_ACTORS.trailer;}
 if(goal.kind==='drive'){from=FARM_ACTORS.tractor;to=from;}
 if(goal.kind==='expand'){from={x:230,y:1010};to=from;}
 if(goal.kind==='lifeWater'){from=FARM_ACTORS.well||{x:555,y:1050};to=from;}
 if(goal.kind==='life'){const a=LIFE_PLACES[goal.id],j=p.world.life.jobs[goal.id];if(a){from=goal.action==='start'&&['pond','coop'].includes(goal.id)?lifeOutputPosition(goal.id):{x:a.x,y:a.y};to=from;if(goal.action==='seed'){from={x:a.x+175,y:a.y-90};to=lifeFieldPosition(goal.id,Math.max(0,j.planted.findIndex(v=>!v)));}if(goal.action==='collect'){from=a.kind==='field'?lifeFieldPosition(goal.id,Math.max(0,j.picked.findIndex(v=>!v))):lifeOutputPosition(goal.id);if(goal.id==='wheat'){from={x:a.x+175,y:a.y+20};to=lifeFieldPosition('wheat',Math.max(0,j.picked.findIndex(v=>!v)));}else to=from;}if(goal.action==='working'&&j&&a.kind==='field'&&j.elapsed>=j.duration*.25){const i=j.care.findIndex(v=>!v);if(i>=0){from={x:a.x+175,y:a.y-75};if(goal.id==='flowers')from={x:a.x,y:a.y-100};to=lifeFieldPosition(goal.id,i);}}if(goal.action==='light'){from={x:a.x,y:a.y-150};to={x:a.x+180,y:a.y-160};}if(goal.action==='litter'){from=LITTER_SPOTS[p.world.life.clean.findIndex(v=>!v)];to={x:1700,y:1150};}if(goal.action==='pondWater'){from={x:1700,y:1030};to=a;}if(goal.action==='trees'){const i=p.world.life.trees.findIndex(v=>v<2);from={x:p.world.life.trees[i]===0?1720:1810,y:760};to=TREE_SPOTS[i];}if(goal.action==='nest'){from={x:1730,y:355};to=a;}}}
 const upgrade=nextLifeUpgrade(p);if(!p.acceptedOrder&&upgrade&&p.coins>=upgrade.cost){from=upgrade;to=from;}
 if(g.supplyNeed){from=g.supplyNeed.kind==='water'?{x:555,y:1050}:{x:555,y:350};to=from;}
 if(from&&to){const t=Math.max(0,Math.min(1,(q-.15)/.7));g.image('hand',mix(from.x,to.x,t)+20,mix(from.y,to.y,t)+28,68,85);}
}
export function drawConnectedFarm(g){if(drawFoundation(g))return;const p=g.farm,w=p.world,s=w.story,c=g.ctx;c.save();c.translate(-(g.worldCamera||0),0);c.drawImage(ownsLife(p,'wheat')?g.art.homeOpen:g.art.connectedGround,0,0,720,1440);drawLifeGround(g);homesteadSprite(g,0,180,350,255,240);homesteadSprite(g,1,555,350,200,205);g.drawBuilding(0,555,1050,105,130);
 for(const a of WORLD_PARCELS)if(w.owned.includes(a.id)&&a.kind==='field'&&a.x<720)field(g,a);animal(g);
 drawLife(g);const goal=connectedGoal(p),manual=w.jobs[s.manualPlot]?.manual;if(goal.kind==='plant'){const a=WORLD_PARCELS.find(a=>a.id===goal.id);if(a&&freeWorker(p)>=0)homesteadSprite(g,2,a.x+155,a.y+65,85,130);}
 worldSprite(g,'careStations',1,FARM_ACTORS.can.x,1070,95,135);
 if(!(g.heldObject==='water'&&g.connectedPointer)&&g.returningTool?.kind!=='water')g.image('can',FARM_ACTORS.can.x,FARM_ACTORS.can.y,83,80);
 if(manual&&!s.learnedSeed&&!(g.heldObject==='seeds'&&g.connectedPointer)&&g.returningTool?.kind!=='seeds'){g.image('seed-packet',FARM_ACTORS.seed.x,FARM_ACTORS.seed.y,65,80);const a=WORLD_PARCELS.find(a=>a.id===s.manualPlot);worldItem(g,a.crop,FARM_ACTORS.seed.x,FARM_ACTORS.seed.y,27);}

 const needsStakes=Object.values(w.jobs).some(j=>canJoinCrop(j)&&careKind(j)==='support'&&cropWork(j).done.some(v=>!v));if(needsStakes&&!(g.heldObject==='stake'&&g.connectedPointer)&&g.returningTool?.kind!=='stake')worldSprite(g,'cropCare',1,FARM_ACTORS.stakes.x,FARM_ACTORS.stakes.y,48,72);
 if(s.construction){const t=s.construction.elapsed/4;animationSprite(g,'farmerWork',g.reduceMotion?1:Math.floor(g.time/350)%4,430,1100,145,.76);g.ctx.globalAlpha=.3+.7*t;g.ctx.drawImage(g.art.farmSoil,50,885,360,250);g.ctx.globalAlpha=1;for(let i=0;i<4;i++)if(t>i*.2)worldSprite(g,'worldIndustry',4,100+i*85,1170,100,65);}
 if(w.owned.includes('carrots')&&!s.construction)for(let i=0;i<4;i++)worldSprite(g,'worldIndustry',4,100+i*85,1170,100,65);
 if(s.firstExpansion&&p.deliveries>=3&&w.workers<2){homesteadSprite(g,2,100,520,60,95);worldSprite(g,'worldSign',0,225,510,130,92);g.text('35',247,499,24);}
 if(s.firstDelivery&&!w.owned.includes('carrots')){worldSprite(g,'worldSign',0,230,1000,180,125);g.text('38',260,985,32);}
 const depart=s.stage==='depart'?Math.min(1,s.transition/1.7):0;worldSprite(g,'worldResources',3,520+depart*180,1190+depart*70,235,155);
 const loaded=s.loadedOrder===p.acceptedOrder?.id&&!!p.acceptedOrder;if(loaded)basketAt(g,575+depart*180,1160+depart*70,67,true);
 const person=neighbourPoint(g),walking=s.stage==='welcome'||s.stage==='loading';if(s.stage==='depart')c.globalAlpha=Math.max(0,1-s.transition/.8);
 if(walking){const key=s.stage==='welcome'?'visitorBack':'visitorFront',frame=g.reduceMotion?0:walkFrame(person.distance||0);c.save();if(s.stage==='loading'&&person.dx<0){c.translate(person.x*2,0);c.scale(-1,1);}animationSprite(g,key,frame,person.x,person.y+95,200);c.restore();}
 else worldSprite(g,'connectedVisitor',0,person.x,person.y,110,190);
 c.globalAlpha=1;const carryingAt={x:person.x+(s.stage==='welcome'?-25:walking?5:0),y:person.y+45};if(!loaded&&!['ready','depart','drive'].includes(s.stage)&&!(g.heldObject==='basket'&&g.connectedPointer)&&g.returningTool?.kind!=='basket')basketAt(g,carryingAt.x,carryingAt.y,70,s.stage!=='welcome');

 if(!['loading','depart','drive','return','expand','build'].includes(s.stage)){const o=p.acceptedOrder||connectedOffer(p),line=o.lines.find(l=>!l.grown),needed=line?Array.from({length:line.quantity-connectedPackedCount(p,line)},()=>CROPS[line.crop].food):[];if((o.goods?.milk||0)>p.cargo.milk)needed.push('milk');if((o.goods?.egg||0)>p.cargo.egg)needed.push('egg');for(const[id,n]of Object.entries(o.extra||{}))for(let i=0;i<Math.max(0,n-(w.stock[id]||0));i++)needed.push(id);if(needed.length&&s.stage!=='welcome')thought(g,needed.slice(0,5));}
 drawLifeTool(g);if(g.connectedPointer&&g.heldObject&&!g.heldObject.startsWith('life:')){const v=g.connectedPointer;if(g.heldObject==='stake')worldSprite(g,'cropCare',0,v.x,v.y-30,35,130);else if(g.heldObject==='basket')basketAt(g,v.x,v.y,105,true);else if(g.heldObject==='hay')worldSprite(g,'connectedHay',0,v.x,v.y,90,70);else g.image(g.heldObject==='seeds'?'seed-packet':g.heldObject==='water'?'can':'milk',v.x-(g.heldObject==='water'?34:0),v.y-45,85,85);}
 if(g.returningTool){const r=g.returningTool,t=Math.min(1,(g.time-r.at)/240),u=1-(1-t)**3,to=FARM_ACTORS[({seeds:'seed',water:'can',stake:'stakes'})[r.kind]||r.kind],x=mix(r.from.x,to.x,u),y=mix(r.from.y,to.y,u);if(r.kind==='stake')worldSprite(g,'cropCare',0,x,y,35,130);else if(r.kind==='basket')basketAt(g,x,y,90,true);else if(r.kind==='hay')worldSprite(g,'connectedHay',0,x,y,78,60);else g.image(r.kind==='seeds'?'seed-packet':r.kind==='water'?'can':'milk',x,y,75,80);}
 if(g.pourPoint){for(let i=0;i<4;i++)g.image('water',g.pourPoint.x-12+i*8,g.pourPoint.y-24+(g.time/12+i*11)%45,10,17);}
 for(const f of g.connectedFlights||[]){const t=Math.min(1,(g.time-f.at)/650);produce(g,f.crop,mix(f.x,(f.to||FARM_ACTORS.basket).x,t),mix(f.y,(f.to||FARM_ACTORS.basket).y,t)-Math.sin(t*Math.PI)*100,50*(1-t*.4));}
 if(g.returnCoinsAt&&g.time-g.returnCoinsAt<2000){const t=(g.time-g.returnCoinsAt)/2000;for(let i=0;i<5;i++)g.image('coin',mix(390,80,t)+Math.sin(i)*18,mix(470,55,t)-Math.sin(t*Math.PI)*70,25);}
 if(g.supplyWalk&&p.water<1){const d=Math.min(110,(g.time-g.supplyWalk.at)/1000*75),x=440+d;animationSprite(g,'farmerWalk',g.reduceMotion?0:walkFrame(d),x,1115,120);g.image('can',x+25,1070,48,45);}
 const learning=g.learningMoment,animalWord=g.wordMoment&&g.time-g.wordMoment.at<3400;if(learning&&!animalWord&&g.time-learning.at<2100)goalWord(g,learning.word,learning.x,learning.y,30,learning.at);
 // Utilities stay quiet. Direction comes from characters, tools and visible work.
 guide(g);c.restore();g.rounded(18,22,145,70,24,'#fff9e7',INK,3);g.image('coin',52,57,35);g.text(String(p.coins),112,57,29);g.icon(g.muted?'♪̸':'♪',660,57);
}
