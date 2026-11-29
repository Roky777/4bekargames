import {foundationActive,FOUNDATION_SITES,FOUNDATION_CLEAR_SPOTS,FOUNDATION_BARROW,FOUNDATION_COW_PATH,FOUNDATION_COW_SPEED} from './farm-foundation.js';
import {worldSprite} from './farm-world-view.js';
import {homesteadSprite} from './homestead-view.js';
import {travelPoint} from './farm-motion.js';
import {goalWord} from './picture-guide.js';
export function foundationHits(g,add){const f=g.farm.world.story.foundation;if(!foundationActive(g.farm))return false;if(f.build||f.phase==='arrival')return true;
 if(f.phase==='clear'){FOUNDATION_CLEAR_SPOTS.forEach((v,i)=>{if(!f.cleared[i])add('foundationDebris',i,v.x,v.y,105,105,'Carry this overgrowth into the wheelbarrow');});add('foundationBarrow',0,FOUNDATION_BARROW.x,FOUNDATION_BARROW.y,130,120,'Put the cleared branches and stones in the wheelbarrow');}
 else if(f.phase==='lead'){add('foundationHay',0,650,705,110,105,'Pick up hay to welcome Daisy');add('foundationTrough',0,575,890,150,110,'Put hay in the trough to lead Daisy home');}
 else{const a=FOUNDATION_SITES[f.phase];if(a)add('foundationBuy',f.phase,a.x,a.y+(f.phase==='cow'?70:75),180,200,f.phase==='cow'?'Buy Daisy for her restored barn':'Rebuild the '+f.phase);}
 return true;
}
function strip(g,key,frame,x,feet,height,flip=false){const img=g.art[key],bounds=g.art[key+'Bounds'];if(!img||!bounds)return;const cell=img.width/4,k=height/bounds.h,c=g.ctx;c.save();c.translate(x,feet);if(flip)c.scale(-1,1);c.drawImage(img,frame*cell+bounds.x,bounds.y,bounds.w,bounds.h,-bounds.w*k/2,-height,bounds.w*k,height);c.restore();}
function price(g,id){const a=FOUNDATION_SITES[id],y=a.y+(id==='cow'?85:100);worldSprite(g,'worldSign',0,a.x,y,125,85);g.text(String(a.cost),a.x+21,y-9,26);}
export function drawFoundation(g){const p=g.farm,f=p.world.story.foundation;if(!foundationActive(p))return false;const c=g.ctx;c.drawImage(g.art.connectedGround,0,0,720,1440);homesteadSprite(g,0,180,350,255,240);g.drawBuilding(0,555,1050,105,130);
 const shedReady=!['clear','shed'].includes(f.phase),barnReady=['cow','lead','arrival'].includes(f.phase);if(shedReady)homesteadSprite(g,1,555,350,200,205);else worldSprite(g,'restoreBuildings',f.build?.id==='shed'?1:0,555,350,200,205);
 if(barnReady)g.drawBuilding(1,555,650,235,205);else worldSprite(g,'restoreBuildings',f.build?.id==='barn'?3:2,555,650,235,205);
 FOUNDATION_CLEAR_SPOTS.forEach((v,i)=>{if(!f.cleared[i]&&g.heldObject!=='foundation:debris:'+i)(g.image('coin',v.x+28,v.y+25,22),worldSprite(g,'restoreDebris',i,v.x,v.y,100,92));});
 if(f.phase==='clear'||g.foundationClearAt&&g.time-g.foundationClearAt<1200){worldSprite(g,'restoreDebris',3,FOUNDATION_BARROW.x,FOUNDATION_BARROW.y,135,105);for(let i=0;i<f.cleared.filter(Boolean).length;i++)worldSprite(g,'restoreDebris',i,FOUNDATION_BARROW.x-18+i*16,FOUNDATION_BARROW.y-12,35,30);}
 if(f.build){const a=FOUNDATION_SITES[f.build.id],frame=g.reduceMotion?1:Math.floor(g.time/260)%4;strip(g,'restoreBuilder',frame,a.x-100,a.y+125,130);}
 else if(['shed','barn','cow'].includes(f.phase))price(g,f.phase);
 if(f.phase==='clear')homesteadSprite(g,2,100,515,65,110);
 if(f.phase==='cow'){g.rounded(475,760,160,75,22,'#fff9e7','#493728',3);g.pet('cow',555,800,28);}
 if(['lead','arrival'].includes(f.phase)){worldSprite(g,'connectedPeople',4,575,890,130,80);if(f.phase==='lead'){g.pet('cow',570,1210,70);if(g.heldObject!=='foundation:hay')worldSprite(g,'connectedHay',0,650,705,80,65);}else{worldSprite(g,'connectedHay',0,575,875,75,45);const v=travelPoint(f.arrival*FOUNDATION_COW_SPEED,FOUNDATION_COW_PATH);strip(g,'restoreCowWalk',g.reduceMotion?0:Math.floor(v.distance/18)%4,v.x,v.y+65,140,v.dx>0);}}
 if(g.connectedPointer&&g.heldObject?.startsWith('foundation:')){const v=g.connectedPointer;if(g.heldObject==='foundation:hay')worldSprite(g,'connectedHay',0,v.x,v.y-25,80,65);else worldSprite(g,'restoreDebris',Number(g.heldObject.split(':')[2]),v.x,v.y-18,100,92);}
 const flight=g.foundationFlight;if(flight&&g.time-flight.at<650){const t=(g.time-flight.at)/650;worldSprite(g,'restoreDebris',flight.id,flight.x+(FOUNDATION_BARROW.x-flight.x)*t,flight.y+(FOUNDATION_BARROW.y-flight.y)*t-Math.sin(t*Math.PI)*60,70*(1-t*.45),60*(1-t*.45));}
 const coins=g.foundationClearAt;if(coins&&g.time-coins<1200){const t=(g.time-coins)/1200;g.image('coin',FOUNDATION_BARROW.x+(52-FOUNDATION_BARROW.x)*t,FOUNDATION_BARROW.y+(57-FOUNDATION_BARROW.y)*t-Math.sin(t*Math.PI)*70,25);}
 if(!g.connectedPointer&&g.time-g.lastInput>1800&&!f.build&&f.phase!=='arrival'){let from,to;if(f.phase==='clear'){from=FOUNDATION_CLEAR_SPOTS[f.cleared.findIndex(v=>!v)];to=FOUNDATION_BARROW;}else if(f.phase==='lead'){from={x:650,y:705};to={x:575,y:890};}else{const a=FOUNDATION_SITES[f.phase];from={x:a.x,y:a.y+85};to=from;}if(from){const t=Math.max(0,Math.min(1,((g.time%2400)/2400-.15)/.7));g.image('hand',from.x+(to.x-from.x)*t+20,from.y+(to.y-from.y)*t+20,68,85);}}
 if(g.wordMoment?.animal==='cow'&&g.time-g.wordMoment.at<3400){const v=f.phase==='arrival'?travelPoint(f.arrival*FOUNDATION_COW_SPEED,FOUNDATION_COW_PATH):{x:570,y:1210};goalWord(g,'COW',v.x-105,v.y-45,42,g.wordMoment.at);}
 g.rounded(18,22,145,70,24,'#fff9e7','#493728',3);g.image('coin',52,57,35);g.text(String(p.coins),112,57,29);g.icon(g.muted?'♪̸':'♪',660,57);return true;
}
