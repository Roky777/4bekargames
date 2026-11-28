import {CROPS} from './garden-state.js';
import {WORLD_PARCELS,worldReady,freeWorker} from './farm-world-state.js';
import {FARM_ACTORS,ROW_SPOTS,connectedOffer,connectedGoal,connectedHarvestPosition} from './connected-farm-state.js';
import {worldSprite,worldItem} from './farm-world-view.js';
import {homesteadSprite} from './homestead-view.js';
import {goalWord} from './picture-guide.js';
const INK='#493728';
export function storySprite(g,id,x,y,w,h=w){worldSprite(g,'connectedPeople',id,x,y,w,h);}
const mix=(a,b,t)=>a+(b-a)*t;
export function pathPoint(t,points){const u=Math.max(0,Math.min(.9999,t))*(points.length-1),i=Math.floor(u),f=u-i;return{x:mix(points[i][0],points[i+1][0],f),y:mix(points[i][1],points[i+1][1],f)};}
export function neighbourPoint(g){const s=g.farm.world.story;if(s.stage==='welcome')return pathPoint(Math.min(1,s.transition/3),[[570,1210],[440,1030],[435,730],[390,470]]);if(s.stage==='ready'||s.stage==='depart')return{x:350,y:1080};if(s.stage==='loading')return pathPoint(Math.min(1,s.transition/1.8),[[390,470],[435,730],[435,990],[350,1080]]);return FARM_ACTORS.neighbour;}
function thought(g,items,x=390,y=220){const c=g.ctx,w=Math.min(340,items.length*61+35);g.rounded(x-w/2,y-47,w,94,28,'#fff9e7',INK,3);for(let i=0;i<items.length;i++)worldItem(g,items[i],x-(items.length-1)*29+i*58,y,48);for(const [dx,dy,r]of [[-15,65,9],[-22,91,6]])g.ellipse(x+dx,y+dy,r,r,'#fff9e7',INK);}
export function basketAt(g,x,y,size=105,contents=true){storySprite(g,3,x,y,size,size*.9);if(!contents)return;const o=g.farm.acceptedOrder;if(!o)return;const food=o.lines.flatMap(l=>Array.from({length:l.grown?l.quantity:l.packed||0},()=>CROPS[l.crop].food));if(g.farm.cargo.milk&&o.goods?.milk)food.push('milk');if(g.farm.cargo.egg&&o.goods?.egg)food.push('egg');const c=g.ctx;c.save();c.beginPath();c.rect(x-size*.39,y-size*.14,size*.78,size*.42);c.clip();food.forEach((id,i)=>{if(i<7)g.image(id,x+(i%3-1)*size*.2,y+size*.06-Math.floor(i/3)*size*.13,size*.27,size*.3);});c.restore();}
function field(g,a){const p=g.farm,s=p.world.story,j=p.world.jobs[a.id];if(a.id==='carrots'&&s.construction)return;if(a.id==='carrots'||a.x>=720)g.ctx.drawImage(g.art.farmSoil,a.x-180,a.y-125,360,250);if(!j)return;const manual=s.manualPlot===a.id&&j.manual,t=j.elapsed/j.duration;
 ROW_SPOTS.forEach((v,i)=>{const x=a.x+v.x,y=a.y+v.y;if(manual){worldSprite(g,'connectedPlanting',0,x,y,68,30);if(s.watered[i]>=1)g.drawPlant(a.crop,x,y,.2,80);else if(s.seeded[i])worldSprite(g,'connectedPlanting',1,x,y-5,24,19);}else if(t>.08)g.drawPlant(a.crop,x,y,Math.min(1,.15+t),a.crop==='carrot'?115:145);});
 if(!manual&&j.quantity>3&&t>.2){g.drawPlant(a.crop,a.x-42,a.y+68,Math.min(1,t),110);if(j.quantity>4)g.drawPlant(a.crop,a.x+45,a.y+68,Math.min(1,t),110);}
 if(j.elapsed>=j.duration){for(let i=0;i<j.quantity;i++)if(!j.picked?.[i]){const v=connectedHarvestPosition(a,i);worldItem(g,a.crop,v.x,v.y,61);}}
 else if(!manual){const walk=Math.min(1,j.elapsed/2),x=mix(420,a.x+175,walk);homesteadSprite(g,t<.3?3:4,x,a.y+100+Math.sin(g.time/160)*2,80,130);if(a.crop==='sunflower'&&t>.6)g.image('bee',a.x+Math.cos(g.time/500)*80,a.y-130+Math.sin(g.time/500)*20,45,45);}
 if(s.rootAge<4&&s.manualPlot===a.id&&s.learnedWater){const alpha=Math.min(1,s.rootAge/.4,(4-s.rootAge)/.5);g.ctx.globalAlpha=alpha;storySprite(g,5,a.x,a.y+10,260,235);goalWord(g,'ROOTS',a.x,a.y+147,27);g.ctx.globalAlpha=1;}
}
function animal(g){const p=g.farm,s=p.world.story,j=p.world.animalJobs.cow,needs=(p.acceptedOrder?.goods?.milk||0)>p.cargo.milk;g.drawBuilding(1,555,650,235,205);const feeding=j&&j.elapsed<j.duration;const x=555+(feeding?Math.sin(g.time/130)*3:Math.sin(g.time/1500)*6),y=feeding?800:775;g.pet('cow',x,y,70);if(feeding)storySprite(g,4,575,875,130,80);;
 if(needs&&!j){worldSprite(g,'connectedHay',0,FARM_ACTORS.hay.x,FARM_ACTORS.hay.y,78,60);}
 if(j?.elapsed>=j?.duration){g.image('milk',FARM_ACTORS.milk.x,FARM_ACTORS.milk.y,55,80);}
 if(g.wordMoment?.animal==='cow'&&g.time-g.wordMoment.at<3400)goalWord(g,'COW',555,545,48,g.wordMoment.at);
}
function guide(g){if(g.connectedPointer||g.time-g.lastInput<4500)return;const p=g.farm,s=p.world.story,goal=connectedGoal(p),q=(g.time%2200)/2200;let from,to;
 if(goal.kind==='neighbour'){const v=neighbourPoint(g);from={x:v.x+20,y:v.y+30};to=from;}
 if(goal.kind==='plant'){const a=WORLD_PARCELS.find(a=>a.id===goal.id);if(a){from={x:a.x+70,y:a.y+50};to=from;}}
 if(goal.kind==='seed'||goal.kind==='water'){const a=WORLD_PARCELS.find(a=>a.id===goal.id),i=goal.kind==='seed'?s.seeded.findIndex(v=>!v):s.watered.findIndex(v=>v<1),v=ROW_SPOTS[Math.max(0,i)];from=goal.kind==='seed'?FARM_ACTORS.seed:FARM_ACTORS.can;to={x:a.x+v.x,y:a.y+v.y};}
 if(goal.kind==='feed'){from=FARM_ACTORS.hay;to={x:555,y:805};}
 if(goal.kind==='milk'){from=FARM_ACTORS.milk;to=FARM_ACTORS.basket;}
 if(goal.kind==='harvest'){const a=WORLD_PARCELS.find(a=>a.id===goal.id),j=p.world.jobs[goal.id],i=j.picked?.findIndex(v=>!v)??0;from=connectedHarvestPosition(a,Math.max(0,i));to=FARM_ACTORS.basket;}
 if(goal.kind==='load'){from=FARM_ACTORS.basket;to=FARM_ACTORS.trailer;}
 if(goal.kind==='drive'){from=FARM_ACTORS.tractor;to=from;}
 if(goal.kind==='expand'){from={x:230,y:1010};to=from;}
 if(from&&to){const t=Math.max(0,Math.min(1,(q-.15)/.7));g.image('hand',mix(from.x,to.x,t)+20,mix(from.y,to.y,t)+28,68,85);}
}
export function drawConnectedFarm(g){const p=g.farm,w=p.world,s=w.story,c=g.ctx;c.drawImage(g.art.connectedGround,0,0,720,1440);homesteadSprite(g,0,180,350,255,240);homesteadSprite(g,1,555,350,200,205);g.drawBuilding(0,555,1050,105,130);
 for(const a of WORLD_PARCELS)if(w.owned.includes(a.id)&&a.kind==='field'&&a.x<720)field(g,a);animal(g);
 const goal=connectedGoal(p),manual=w.jobs[s.manualPlot]?.manual;if(goal.kind==='plant'){const a=WORLD_PARCELS.find(a=>a.id===goal.id);if(a&&freeWorker(p)>=0)homesteadSprite(g,2,a.x+155,a.y+65,85,130);}
 if(manual){if(!s.learnedSeed){g.image('seed-packet',410,650,80,100);const a=WORLD_PARCELS.find(a=>a.id===s.manualPlot);worldItem(g,a.crop,413,650,33);}else{g.image('can',FARM_ACTORS.can.x,FARM_ACTORS.can.y,100,115);homesteadSprite(g,4,400,800,80,125);}}
 if(s.construction){const t=s.construction.elapsed/4;homesteadSprite(g,t<.5?3:5,390-80*t,1010+Math.sin(g.time/140)*3,100,150);g.ctx.globalAlpha=.3+.7*t;g.ctx.drawImage(g.art.farmSoil,50,885,360,250);g.ctx.globalAlpha=1;for(let i=0;i<4;i++)if(t>i*.2)worldSprite(g,'worldIndustry',4,100+i*85,1170,100,65);}
 if(w.owned.includes('carrots')&&!s.construction)for(let i=0;i<4;i++)worldSprite(g,'worldIndustry',4,100+i*85,1170,100,65);
 if(s.firstExpansion&&w.workers<2){homesteadSprite(g,2,100,520,60,95);worldSprite(g,'worldSign',0,225,510,130,92);g.text('35',247,499,24);}
 if(s.firstDelivery&&!w.owned.includes('carrots')){worldSprite(g,'worldSign',0,230,1000,180,125);g.text('38',260,985,32);}
 const depart=s.stage==='depart'?Math.min(1,s.transition/1.7):0;worldSprite(g,'worldResources',3,520+depart*180,1190+depart*70,235,155);
 const loaded=s.loadedOrder===p.acceptedOrder?.id&&!!p.acceptedOrder;if(loaded)basketAt(g,575+depart*180,1160+depart*70,67,true);
 const person=neighbourPoint(g),walking=s.stage==='welcome'||s.stage==='loading';if(s.stage==='depart')c.globalAlpha=Math.max(0,1-s.transition/.8);worldSprite(g,'connectedVisitor',walking?1:0,person.x,person.y+(walking?Math.sin(g.time/160)*2:0),110,190);
 c.globalAlpha=1;const carryingAt={x:person.x+(walking?15:0),y:person.y+45};if(s.stage==='loading'&&s.transition>1.35){const u=Math.min(1,(s.transition-1.35)/.45);carryingAt.x=mix(carryingAt.x,575,u);carryingAt.y=mix(carryingAt.y,1160,u);}if(!['ready','depart','drive'].includes(s.stage)&&g.heldObject!=='basket')basketAt(g,carryingAt.x,carryingAt.y,70,s.stage!=='welcome');
 if(!['loading','depart','drive','return','expand','build'].includes(s.stage)){const o=p.acceptedOrder||connectedOffer(p),needed=o.lines.flatMap(l=>Array.from({length:l.grown?0:l.quantity-(l.packed||0)},()=>CROPS[l.crop].food));if((o.goods?.milk||0)>p.cargo.milk)needed.push('milk');if(needed.length&&s.stage!=='welcome')thought(g,needed.slice(0,5));}
 if(g.connectedPointer&&g.heldObject){const v=g.connectedPointer;if(g.heldObject==='basket')basketAt(g,v.x,v.y,105,true);else if(g.heldObject==='hay')worldSprite(g,'connectedHay',0,v.x,v.y,90,70);else g.image(g.heldObject==='seeds'?'seed-packet':g.heldObject==='water'?'can':'milk',v.x,v.y,85,100);}
 if(g.pourPoint){for(let i=0;i<4;i++)g.image('water',g.pourPoint.x-12+i*8,g.pourPoint.y-24+(g.time/12+i*11)%45,10,17);}
 for(const f of g.connectedFlights||[]){const t=Math.min(1,(g.time-f.at)/650);worldItem(g,f.crop,mix(f.x,FARM_ACTORS.basket.x,t),mix(f.y,FARM_ACTORS.basket.y,t)-Math.sin(t*Math.PI)*100,50*(1-t*.4));}
 if(g.returnCoinsAt&&g.time-g.returnCoinsAt<2000){const t=(g.time-g.returnCoinsAt)/2000;for(let i=0;i<5;i++)g.image('coin',mix(390,80,t)+Math.sin(i)*18,mix(470,55,t)-Math.sin(t*Math.PI)*70,25);}
 // Utilities stay quiet. Direction comes from characters, tools and visible work.
 g.rounded(18,22,145,70,24,'#fff9e7',INK,3);g.image('coin',52,57,35);g.text(String(p.coins),112,57,29);g.icon(g.muted?'♪̸':'♪',660,57);guide(g);
}
