// The complete connected-farm progression. New work lives on the same persistent map.
import {freeWorker} from './farm-world-state.js';
const count=(n,max=999)=>Math.max(0,Math.min(max,Math.floor(Number(n)||0)));
export const LIFE_PLACES={
 wheat:{x:935,y:650,kind:'field',food:'wheat',duration:32},
 grass:{x:1300,y:610,kind:'field',food:'hay',duration:23},
 mill:{x:1290,y:360,kind:'mill',food:'flour',duration:18,recipe:{wheat:2}},
 beans:{x:935,y:1020,kind:'field',food:'beans',duration:38},
 coop:{x:1290,y:790,kind:'animal',food:'egg',duration:18,recipe:{wheat:1}},
 kitchen:{x:1290,y:1110,kind:'kitchen',food:'meal',duration:22,recipe:{beans:1,flour:1,carrot:1}},
 flowers:{x:1660,y:620,kind:'field',food:'sunflower',duration:35},
 pond:{x:1900,y:1030,kind:'habitat',food:'egg',duration:18,recipe:{wheat:1}},
 grove:{x:1930,y:440,kind:'habitat'},nest:{x:1840,y:380,kind:'habitat'}
};
export const LIFE_UPGRADES=[
 {id:'meadow',x:680,y:1110,cost:48,after:3,opens:['wheat','grass'],width:1440},
 {id:'mill',...LIFE_PLACES.mill,cost:32,after:4,opens:['mill']},
 {id:'beans',...LIFE_PLACES.beans,cost:40,after:5,opens:['beans']},
 {id:'coop',...LIFE_PLACES.coop,cost:42,after:6,opens:['coop']},
 {id:'kitchen',...LIFE_PLACES.kitchen,cost:50,after:7,opens:['kitchen']},
 {id:'reserve',x:1405,y:1320,cost:60,after:8,opens:['flowers'],width:2160},
 {id:'pond',...LIFE_PLACES.pond,cost:40,after:9,opens:['pond']},
 {id:'grove',...LIFE_PLACES.grove,cost:35,after:10,opens:['grove']},
 {id:'nest',...LIFE_PLACES.nest,cost:20,after:11,opens:['nest']},
 {id:'tools',x:1060,y:430,cost:60,after:12,opens:['tools']},
 {id:'helper',x:105,y:510,cost:65,after:13,opens:['helper']}
];
export const TREE_SPOTS=[{x:1790,y:460},{x:1990,y:610},{x:2070,y:420}];
export const LITTER_SPOTS=[{x:1760,y:970},{x:1910,y:1140},{x:2040,y:970},{x:1810,y:1100}];
export function ensureLife(p){
 const raw=p.world.life||{},unlocked=[...new Set((Array.isArray(raw.unlocked)?raw.unlocked:[]).filter(id=>LIFE_UPGRADES.some(v=>v.id===id)))];
 const life={version:1,unlocked,jobs:{},lessons:{...raw.lessons},seeds:{wheat:Math.max(1,count(raw.seeds?.wheat,20)),beans:Math.max(1,count(raw.seeds?.beans,20)),flowers:Math.max(1,count(raw.seeds?.flowers,20)),grass:9},
  hauls:(Array.isArray(raw.hauls)?raw.hauls:[]).filter(h=>LIFE_PLACES[h.id]&&Number.isInteger(h.worker)&&h.worker>=0&&h.worker<p.world.workers).map(h=>({id:h.id,food:LIFE_PLACES[h.id].food,worker:h.worker,elapsed:Math.max(0,Math.min(30,Number(h.elapsed)||0))})),selected:LIFE_PLACES[raw.selected]?raw.selected:null,root:raw.root&&LIFE_PLACES[raw.root.id]?{id:raw.root.id,age:Math.min(4,Number(raw.root.age)||0)}:null,
  clean:Array.from({length:4},(_,i)=>!!raw.clean?.[i]),pondWater:!!raw.pondWater,trees:Array.from({length:3},(_,i)=>count(raw.trees?.[i],2)),twigs:count(raw.twigs,3),
  weatherSeen:count(raw.weatherSeen),restored:!!raw.restored,build:null,helped:count(raw.helped),harvests:count(raw.harvests)};
 if(raw.build&&LIFE_UPGRADES.some(v=>v.id===raw.build.id))life.build={id:raw.build.id,elapsed:Math.min(6,Number(raw.build.elapsed)||0),worker:count(raw.build.worker,3)};
 for(const[id,j]of Object.entries(raw.jobs||{}))if(LIFE_PLACES[id]?.duration&&j&&Number.isInteger(j.worker)&&j.worker>=0&&j.worker<p.world.workers){life.jobs[id]={...j,elapsed:Math.max(0,Math.min(60,Number(j.elapsed)||0)),duration:Math.max(10,Math.min(60,Number(j.duration)||LIFE_PLACES[id].duration)),worker:j.worker,picked:Array.from({length:LIFE_PLACES[id].kind==='field'?3:1},(_,i)=>!!j.picked?.[i]),planted:Array.from({length:3},(_,i)=>!!j.planted?.[i]),care:Array.from({length:3},(_,i)=>!!j.care?.[i]),cloudAge:Math.max(0,Number(j.cloudAge)||0),manual:!!j.manual,cloud:!!j.cloud};}
 p.world.life=life;for(const id of ['wheat','beans','flour','meal','honey'])p.world.stock[id]=count(p.world.stock[id]);return life;
}
export function ownsLife(p,id){const l=p.world.life;return !!l&&LIFE_UPGRADES.some(u=>l.unlocked.includes(u.id)&&u.opens.includes(id));}
export function farmWidth(p){const ids=Array.isArray(p.world.life?.unlocked)?p.world.life.unlocked:[];return ids.includes('reserve')?2160:ids.includes('meadow')?1440:720;}
export function nextLifeUpgrade(p){if(!p.world.story?.firstExpansion)return null;const u=LIFE_UPGRADES.find(u=>!p.world.life?.unlocked.includes(u.id));return u&&p.deliveries>=u.after?u:null;}
export function buyLifeUpgrade(p,id){const l=p.world.life,u=nextLifeUpgrade(p);if(!u||u.id!==id||l.build)return{ok:false,reason:'path'};if(p.coins<u.cost)return{ok:false,reason:'coins'};const worker=freeWorker(p);if(worker<0)return{ok:false,reason:'worker'};p.coins-=u.cost;l.build={id,elapsed:0,worker};return{ok:true};}
export function lifeOrderExtras(p){const d=p.deliveries;if(ownsLife(p,'kitchen')&&d%3!==1)return{meal:1};if(ownsLife(p,'flowers')&&d%5===0)return{sunflower:2};if(ownsLife(p,'beans')&&d%4===0)return{beans:2};if(ownsLife(p,'mill'))return{flour:1};if(ownsLife(p,'wheat'))return{wheat:2};return{};}
export function startLifeJob(p,id){const l=p.world.life,a=LIFE_PLACES[id];if(!a?.duration||!ownsLife(p,id)||l.jobs[id])return{ok:false,reason:'place'};if(id==='pond'&&(!l.pondWater||!l.clean.every(Boolean)))return{ok:false,reason:'restore',id:'pond'};const worker=freeWorker(p);if(worker<0)return{ok:false,reason:'worker'};
 for(const [food,n]of Object.entries(a.recipe||{}))if((p.world.stock[food]||0)<n)return{ok:false,reason:'ingredient',food};
 if(a.kind==='field'&&p.water<1)return{ok:false,reason:'water'};if(a.kind==='field'&&id!=='grass'&&!l.seeds[id])return{ok:false,reason:'seed'};
 for(const[food,n]of Object.entries(a.recipe||{}))p.world.stock[food]-=n;
 if(a.kind==='field'){p.water--;if(id!=='grass')l.seeds[id]--;}
 const manual=a.kind==='field'&&id!=='grass'&&!l.lessons[id];l.selected=id;
 l.jobs[id]={worker,elapsed:0,duration:a.duration*(ownsLife(p,'tools')?.8:1),manual,picked:Array.from({length:a.kind==='field'?3:1},()=>false),planted:[false,false,false],care:[false,false,false],cloud:false,cloudAge:0,weatherDone:false};return{ok:true};}
export function plantLifeSeed(p,id,index){const l=p.world.life,j=l.jobs[id];if(!j?.manual||!Number.isInteger(index)||index<0||index>2||j.planted[index])return false;j.planted[index]=true;if(j.planted.every(Boolean)){j.manual=false;l.lessons[id]=true;j.elapsed=2;l.root={id,age:0};}return true;}
export function assistLife(p,id,index,kind){const l=p.world.life,j=l.jobs[id],a=LIFE_PLACES[id];if(!j||j.manual||j.elapsed<j.duration*.25||j.elapsed>=j.duration||index<0||index>2||j.care[index])return false;const needed=id==='beans'?'pole':id==='flowers'?'bee':id==='wheat'?'water':'water';if(kind!==needed)return false;j.care[index]=true;j.elapsed=Math.min(j.duration-.1,j.elapsed+2);l.helped++;return true;}
export function clearLifeCloud(p,id){const j=p.world.life.jobs[id];if(!j?.cloud)return false;j.cloud=false;j.weatherDone=true;p.world.life.lessons.light=true;return true;}
export function pickLife(p,id,index,{sweep=0,accessible=false}={}){const l=p.world.life,j=l.jobs[id],a=LIFE_PLACES[id];if(!j||j.elapsed<j.duration||!Number.isInteger(index)||index<0||index>=j.picked.length||j.picked[index])return null;if(id==='wheat'&&sweep<45&&!accessible)return null;j.picked[index]=true;const food=a.food;
 if(food==='hay')p.feed++;else if(food==='egg')p.cargo.egg=Math.min(3,p.cargo.egg+1);else p.world.stock[food]=(p.world.stock[food]||0)+1;
 if(j.picked.every(Boolean)){if(a.kind==='field'&&id!=='grass')l.seeds[id]=Math.min(20,l.seeds[id]+1);if(id==='mill'){p.feed+=2;p.world.stock.flour++;}if(id==='kitchen')p.world.stock.meal++;l.hauls.push({id,food,worker:j.worker,elapsed:0});delete l.jobs[id];l.harvests++;}
 return{food,done:!l.jobs[id]};}
export function restoreLife(p,kind,index){const l=p.world.life;if(kind==='litter'&&ownsLife(p,'pond')&&index>=0&&index<4&&!l.clean[index]){l.clean[index]=true;return true;}if(kind==='pondWater'&&ownsLife(p,'pond')&&l.clean.every(Boolean)&&!l.pondWater){l.pondWater=true;return true;}if(kind==='tree'&&ownsLife(p,'grove')&&index>=0&&index<3&&l.trees[index]<2){l.trees[index]++;l.restored=l.trees.every(n=>n===2);return true;}if(kind==='nest'&&ownsLife(p,'nest')&&l.restored&&l.twigs<3){l.twigs++;return true;}return false;}
export function tickLife(p,dt){const l=p.world.life;if(!l)return false;const step=Math.max(0,Math.min(.1,dt));let changed=false;for(const h of l.hauls){const before=Math.floor(h.elapsed);h.elapsed+=step;if(Math.floor(h.elapsed)!==before)changed=true;}const beforeHauls=l.hauls.length;l.hauls=l.hauls.filter(h=>h.elapsed<lifeCarrySeconds(h.id));if(l.hauls.length!==beforeHauls)changed=true;if(l.root){l.root.age+=step;if(l.root.age>=4)l.root=null;}
 if(l.build){l.build.elapsed+=step;if(l.build.elapsed>=6){const id=l.build.id;l.unlocked.push(id);l.build=null;if(id==='helper')p.world.workers=Math.min(4,p.world.workers+1);if(id==='pond'&&!p.built.includes('pond'))p.built.push('pond');changed=true;}}
 for(const[id,j]of Object.entries(l.jobs)){if(j.manual||j.elapsed>=j.duration)continue;const before=Math.floor(j.elapsed);if(j.cloud){j.cloudAge+=step;if(j.cloudAge>6){j.cloud=false;j.weatherDone=true;changed=true;}continue;}
 j.elapsed=Math.min(j.duration,j.elapsed+step);
 if(!j.weatherDone&&p.deliveries%4===2&&j.elapsed>=j.duration*.4&&LIFE_PLACES[id].kind==='field'){j.cloud=true;j.cloudAge=0;changed=true;}
 for(let i=0;i<3;i++)if(!j.care[i]&&j.elapsed>=j.duration*(.6+i*.1)){j.care[i]=true;changed=true;}
 if(Math.floor(j.elapsed)!==before)changed=true;}
 return changed;}
export function lifeFieldPosition(id,index){const a=LIFE_PLACES[id],v=[[-78,0],[0,35],[78,0]][index%3];return{x:a.x+v[0],y:a.y+v[1]};}
export function lifeNeed(p,food,seen=new Set()){
 if(seen.has(food))return null;seen.add(food);const l=p.world.life;
 const producer=food==='feed'?'grass':food==='egg'?(ownsLife(p,'coop')?'coop':'pond'):Object.keys(LIFE_PLACES).find(id=>LIFE_PLACES[id].food===food);
 if(food==='honey'){const j=l.jobs.flowers;return{id:'flowers',action:j?(j.manual?'seed':j.cloud?'light':j.elapsed>=j.duration?'collect':'working'):'start'};}
 if(food==='carrot'){return{base:'carrots'};}
 const a=LIFE_PLACES[producer];if(!a||!ownsLife(p,producer))return null;const j=l.jobs[producer];
 if(j)return{id:producer,action:j.manual?'seed':j.cloud?'light':j.elapsed>=j.duration?'collect':'working'};
 for(const [ingredient,n]of Object.entries(a.recipe||{}))if((p.world.stock[ingredient]||0)<n)return lifeNeed(p,ingredient,seen);
 if(LIFE_PLACES[producer].kind==='field'&&p.water<1)return{base:'well'};
 return{id:producer,action:'start'};
}
export function lifeGoal(p){const l=p.world.life;if(!l)return null;
 const restoration=ownsLife(p,'pond')&&!l.pondWater?{kind:'life',id:'pond',action:l.clean.every(Boolean)?'pondWater':'litter'}:ownsLife(p,'grove')&&!l.restored?{kind:'life',id:'grove',action:'trees'}:ownsLife(p,'nest')&&l.twigs<3?{kind:'life',id:'nest',action:'nest'}:null;
 const extra=Object.entries(p.acceptedOrder?.extra||{}).find(([id,n])=>(p.world.stock[id]||0)<n);
 const need=extra?lifeNeed(p,extra[0]):(p.acceptedOrder?.goods?.egg||0)>p.cargo.egg?lifeNeed(p,'egg'):null;
 if(need&&(need.action==='start'||need.base==='carrots')&&freeWorker(p)<0)return busyLifeGoal(p);
 if(need?.base)return need.base==='well'?{kind:'lifeWater'}:{kind:'plant',id:need.base,crop:'carrot'};
 if(need)return{kind:'life',...need};
 if(p.feed<1&&(p.acceptedOrder?.goods?.milk||0)>p.cargo.milk&&ownsLife(p,'grass'))return{kind:'life',...lifeNeed(p,'feed')};
 const haul=l.hauls.find(h=>(p.acceptedOrder?.extra?.[h.food]||p.acceptedOrder?.goods?.[h.food]||0)>0);if(haul)return{kind:'lifeCarry',id:haul.id};
 return restoration;
}

export function busyLifeGoal(p){const l=p.world.life,entries=Object.entries(l.jobs);const ready=entries.find(([,j])=>j.elapsed>=j.duration);if(ready)return{kind:'life',id:ready[0],action:'collect'};const manual=entries.find(([,j])=>j.manual);if(manual)return{kind:'life',id:manual[0],action:'seed'};const base=Object.entries(p.world.jobs).find(([,j])=>j.elapsed>=j.duration);if(base)return{kind:'harvest',id:base[0]};if(entries.length)return{kind:'life',id:entries[0][0],action:entries[0][1].cloud?'light':'working'};return{kind:l.build?'lifeBuilding':'growing',id:l.build?.id};}

export function lifeCarryPath(id){const a=LIFE_PLACES[id],out=lifeOutputPosition(id),lane=Math.floor(a.x/720)*720+440,start=a.kind==='field'?[a.x+110,a.y+90]:[out.x+65,out.y+75];return[start,[lane,Math.max(a.y+135,start[1])],[lane,1310],[1160,1310],[715,1310],[440,1130],[435,730],[390,515]];}
export function lifeCarrySeconds(id){const path=lifeCarryPath(id);return path.slice(1).reduce((n,v,i)=>n+Math.hypot(v[0]-path[i][0],v[1]-path[i][1]),0)/145;}

export function lifeOutputPosition(id){const a=LIFE_PLACES[id];return id==='pond'?{x:1740,y:1230}:id==='coop'?{x:1350,y:900}:id==='mill'?{x:1160,y:505}:id==='kitchen'?{x:1290,y:1245}:{x:a.x+60,y:a.y+100};}
