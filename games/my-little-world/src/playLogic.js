export const WORLDS=['senses','wash','lunch','day'];
export const FOOD_IDS=['apple','banana','carrot','broccoli','bread','rice','egg','beans','yogurt','soy'];
export const GROUPS=['fruit','vegetable','grain','protein','dairy'];
export const FOOD_GROUP=Object.fromEntries(FOOD_IDS.map((id,i)=>[id,GROUPS[Math.floor(i/2)]]));
export const FOOD_SHAPES={fruit:[[0,0],[1,0]],vegetable:[[0,0],[0,1],[1,1]],grain:[[0,0],[1,0],[2,0]],protein:[[0,0],[0,1]],dairy:[[0,0],[1,0]]};
export const SENSE_PAIRS=[{id:'hear',a:'ear',b:'bell',name:'Ears hear sounds'},{id:'smell',a:'nose',b:'flower',name:'Noses smell flowers'},{id:'see',a:'eye',b:'butterfly',name:'Eyes see butterflies'},{id:'taste',a:'mouth',b:'apple',name:'Tongues taste food'},{id:'touch',a:'hand',b:'teddy',name:'Hands feel soft things'},{id:'feet',a:'feet',b:'sneakers',name:'Shoes protect feet'}];
export function random(seed){let n=(seed>>>0)+0x6d2b79f5;return()=>{n+=0x6d2b79f5;let t=Math.imul(n^n>>>15,1|n);t^=t+Math.imul(t^t>>>7,61|t);return((t^t>>>14)>>>0)/4294967296;};}
export function shuffle(items,seed=0){const out=[...items],r=random(seed);for(let i=out.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[out[i],out[j]]=[out[j],out[i]];}return out;}
export function createMemory(level=0,seed=0){const count=[3,5,6][Math.min(2,level)];return{level,seed,cards:shuffle(SENSE_PAIRS.slice(0,count).flatMap(p=>[{pair:p.id,face:p.a},{pair:p.id,face:p.b}]),seed),matched:[],open:[],misses:0};}
export function flipMemory(s,index){if(!Number.isInteger(index)||!s.cards[index]||s.open.length>=2||s.open.includes(index)||s.matched.includes(s.cards[index].pair))return{accepted:false};s.open.push(index);if(s.open.length===2){const [a,b]=s.open.map(i=>s.cards[i]);if(a.pair===b.pair){s.matched.push(a.pair);s.open=[];return{accepted:true,match:a.pair,done:s.matched.length*2===s.cards.length};}s.misses++;return{accepted:true,mismatch:true};}return{accepted:true};}
export function closeMemory(s){s.open=[];}
export function createWash(level=0){const n=8;return{level,step:'wet',side:level===1?1:0,zones:Array(n).fill(0),elapsed:0};}
export function washTool(s,tool){const next={wet:['tap','soap'],soap:['soap','scrub'],rinse:['tap','dry'],dry:['towel','done']}[s.step];if(next&&tool===next[0]){s.step=next[1];return true;}return false;}
export function scrub(s,zone,seconds){if(s.step!=='scrub'||!Number.isInteger(zone)||zone<0||zone>=s.zones.length)return false;const dt=Math.max(0,Math.min(.11,Number(seconds)||0)),required=20/s.zones.length,before=s.zones[zone];s.zones[zone]=Math.min(required,before+dt);s.elapsed=Math.min(20,s.zones.reduce((a,b)=>a+b,0));if(s.elapsed>=20-1e-6&&s.zones.every(v=>v>=required-1e-6)){s.step='rinse';return true;}return false;}
export function autoTurnWash(s){const required=20/s.zones.length;if(s.level===0&&s.step==='scrub'&&s.zones.slice(s.side*4,s.side*4+4).every(v=>v>=required-1e-6)&&s.zones.some(v=>v<required-1e-6)){s.side=1-s.side;return true;}return false;}
export function rotatedShape(group,rotation=0){let pts=FOOD_SHAPES[group].map(p=>[...p]);for(let r=0;r<((rotation%4)+4)%4;r++)pts=pts.map(([x,y])=>[-y,x]);const minX=Math.min(...pts.map(p=>p[0])),minY=Math.min(...pts.map(p=>p[1]));return pts.map(([x,y])=>[x-minX,y-minY]);}
export function createLunch(level=0,seed=0){const blocked=[[],[[4,0],[0,3]],[[4,0],[4,1],[0,3],[1,3]]][Math.min(2,level)];return{level,seed,blocked,placements:[],water:false};}
export function placementCells(p){return rotatedShape(FOOD_GROUP[p.id],p.rotation).map(([x,y])=>[x+p.x,y+p.y]);}
export function canPlace(s,p){if(!FOOD_GROUP[p?.id]||!Number.isInteger(p.x)||!Number.isInteger(p.y))return false;const others=s.placements.filter(v=>v.id!==p.id);if(others.some(v=>FOOD_GROUP[v.id]===FOOD_GROUP[p.id]))return false;const busy=new Set([...s.blocked,...others.flatMap(placementCells)].map(p=>p.join(',')));return placementCells(p).every(([x,y])=>x>=0&&x<5&&y>=0&&y<4&&!busy.has(x+','+y));}
export function placeFood(s,p){if(!canPlace(s,p))return false;s.placements=s.placements.filter(v=>v.id!==p.id);s.placements.push({...p,rotation:(p.rotation||0)%4});return true;}
export function removeFood(s,id){s.placements=s.placements.filter(p=>p.id!==id);}
export function lunchReady(s){return GROUPS.every(g=>s.placements.some(p=>FOOD_GROUP[p.id]===g))&&s.water;}
export function solveLunch(s){const start={...s,placements:s.placements.map(p=>({...p}))};const solve=board=>{const group=GROUPS.find(g=>!board.placements.some(p=>FOOD_GROUP[p.id]===g));if(!group)return board.placements;const id=FOOD_IDS.find(id=>FOOD_GROUP[id]===group);for(let r=0;r<4;r++)for(let y=0;y<4;y++)for(let x=0;x<5;x++){const p={id,x,y,rotation:r};if(canPlace(board,p)){const found=solve({...board,placements:[...board.placements,p]});if(found)return found;}}return null;};return solve(start);}
export const ROUTINES=[
 {id:'picnic',title:'Picnic time',goal:'lunchbox',steps:['play','wash','eat','drink'],extras:['brush','helmet']},
 {id:'ride',title:'Park adventure',goal:'bike',steps:['helmet','ride','drink','rest'],extras:['eat','brush']},
 {id:'bed',title:'Sleepy story',goal:'moon',steps:['tidy','brush','book','sleep'],extras:['ride','eat']},
 {id:'feel',title:'A wobbly day',goal:'teddy',steps:['breathe','helper','drink','rest'],extras:['ride','sleep']},
];
export const ACTION_ART={play:'stretch',wash:'soap',eat:'apple',drink:'water_break',helmet:'helmet',ride:'bike',rest:'gentle_rest',brush:'brush',tidy:'tidy_toys',book:'book',sleep:'moon',breathe:'calm_breath',helper:'trusted_helper'};
export function createRoutine(level=0,seed=0){const l=Math.max(0,Math.min(3,level));return{level:l,seed,slots:Array(4).fill(null),tray:shuffle([...ROUTINES[l].steps,...ROUTINES[l].extras],seed),done:false};}
export function setAction(s,slot,action){if(slot<0||slot>=4||!s.tray.includes(action))return false;const previous=s.slots.indexOf(action);if(previous>=0)s.slots[previous]=null;s.slots[slot]=action;return true;}
export function runRoutine(s){const def=ROUTINES[s.level],outcomes=[],seen=new Set();let clean=false;for(let i=0;i<4;i++){const action=s.slots[i];let needed=null;
 if(!def.steps.includes(action)||seen.has(action))needed=def.steps.find(a=>!seen.has(a));
 else if(s.level===0&&action==='eat')needed=!seen.has('play')?'play':!clean?'wash':null;
 else if(s.level===1&&action==='ride'&&!seen.has('helmet'))needed='helmet';
 else if(s.level===1&&['drink','rest'].includes(action)&&!seen.has('ride'))needed=seen.has('helmet')?'ride':'helmet';
 else if(s.level===2&&action==='sleep')needed=['tidy','brush','book'].find(a=>!seen.has(a))||null;
 if(needed)return{done:false,failedAt:i,needed,outcomes};seen.add(action);if(action==='play')clean=false;if(action==='wash')clean=true;outcomes.push({action,index:i});
 }return{done:def.steps.every(a=>seen.has(a)),failedAt:-1,needed:null,outcomes};}

export function normalizeAdventure(raw){const a=raw&&typeof raw==='object'?raw:{};const clears={};for(const w of WORLDS)clears[w]=Array.from({length:w==='day'?4:3},(_,i)=>Math.max(0,Math.min(9999,Math.trunc(Number(a.clears?.[w]?.[i])||0))));return{version:2,muted:typeof a.muted==='boolean'?a.muted:false,clears,session:a.session&&WORLDS.includes(a.session.world)&&Number.isInteger(a.session.level)&&a.session.level>=0&&a.session.level<(a.session.world==='day'?4:3)?{world:a.session.world,level:a.session.level,data:a.session.data}:null,legacy:a.legacy||null};}

export const EASY_PLAY_PATH=[...Array.from({length:3},(_,level)=>['senses','wash','lunch','day'].map(world=>({world,level}))).flat(),{world:'day',level:3}];
export function easyPlayTarget(progress){const saved=normalizeAdventure(progress);if(saved.session)return{world:saved.session.world,level:saved.session.level,resume:true};return{...(EASY_PLAY_PATH.find(e=>!saved.clears[e.world][e.level])||EASY_PLAY_PATH.reduce((best,e)=>saved.clears[e.world][e.level]<saved.clears[best.world][best.level]?e:best,EASY_PLAY_PATH[0])),resume:false};}
