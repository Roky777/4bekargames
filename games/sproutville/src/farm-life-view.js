import {goalWord} from './picture-guide.js';
import {worldSprite,worldItem} from './farm-world-view.js';
import {homesteadSprite} from './homestead-view.js';
import {animationSprite,walkFrame,travelPoint,pathLength} from './farm-motion.js';
import {LIFE_PLACES,LIFE_UPGRADES,lifeCarryPath,TREE_SPOTS,LITTER_SPOTS,ownsLife,farmWidth,nextLifeUpgrade,lifeFieldPosition} from './farm-life-state.js';
export function lifeItem(g,id,x,y,size=65){const index={wheat:0,flour:1,beans:2,meal:3,chicken:4,bird:5,deer:6,bee:7,bin:8,twigs:9,sapling:10,nest:11}[id];if(index!==undefined)worldSprite(g,'lifeProps',index,x,y,size,size);else if(id==='hay')worldSprite(g,'lifeCrops',8,x,y,size,size);else if(id==='sunflower')g.image('sunflower-head',x,y,size);else worldItem(g,id,x,y,size);}
function recipe(g,id){const a=LIFE_PLACES[id],l=g.farm.world.life;if(l.selected!==id||!a.recipe)return;const items=Object.entries(a.recipe).flatMap(([food,n])=>Array.from({length:n},()=>food));const y=a.y-150;g.rounded(a.x-110,y-43,220,86,25,'#fff9e7','#493728',3);items.forEach((food,i)=>lifeItem(g,food,a.x-(items.length-1)*29+i*58,y,45));}
function worker(g,id,j){const a=LIFE_PLACES[id],feet=a.y+94;if(j.elapsed>=j.duration)return;const c=g.ctx,walk=Math.min(1,j.elapsed/2);if(walk<1){animationSprite(g,'farmerWalk',g.reduceMotion?0:walkFrame(walk*80),a.x+(a.kind==='field'?(id==='grass'?110:140):-150)+(a.kind==='field'?-50:40)*walk,feet,130);return;}if(a.kind==='field'){const frame=Math.floor(g.time/450)%4;animationSprite(g,j.elapsed<j.duration*.3?'farmerCare':'farmerWork',j.elapsed<j.duration*.3?frame:4+frame,a.x+(id==='grass'?85:155),feet,125,.76);}else homesteadSprite(g,3,a.x-115,feet-55,65,110);}
function field(g,id){const p=g.farm,l=p.world.life,a=LIFE_PLACES[id],j=l.jobs[id];if(id!=='grass')g.ctx.drawImage(g.art.farmSoil,a.x-160,a.y-115,320,230);else if(!j)worldSprite(g,'lifeCrops',6,a.x,a.y,110,75);
 if(!j){g.image('seed-packet',a.x+110,a.y+60,50,65);lifeItem(g,id==='flowers'?'sunflower':a.food,a.x+110,a.y+60,25);return;}
 const t=j.elapsed/j.duration;for(let i=0;i<3;i++){const v=lifeFieldPosition(id,i);if(j.picked[i]){worldSprite(g,'cropCare',5,v.x,v.y,45,20);continue;}if(j.manual){worldSprite(g,'connectedPlanting',0,v.x,v.y,58,25);if(j.planted[i])worldSprite(g,'connectedPlanting',1,v.x,v.y-4,18,16);continue;}
 const stage=t<.35?0:t<.75?1:2;if(id==='flowers'){g.image(stage<2?'tiny-shoot':'sunflower-tall',v.x,v.y-(stage<2?22:75),stage<2?50:75,stage<2?42:145);}else worldSprite(g,'lifeCrops',(id==='wheat'?0:id==='beans'?3:6)+stage,v.x,v.y-(stage===0?20:stage===1?45:65),stage===0?52:id==='grass'?70:85,stage===0?42:stage===1?90:130);

 if(id==='flowers'&&t>.4&&t<1){const angle=g.time/650+i*2;lifeItem(g,'bee',v.x+Math.cos(angle)*45,v.y-100+Math.sin(angle)*20,35);}}
 if(j.cloud){g.image('cloud-shade',a.x,a.y-150,165,95);g.image('sun-face',a.x+170,a.y-180,60);}
 worker(g,id,j);
 if(l.selected===id&&j.manual){g.image('seed-packet',a.x+(id==='grass'?100:175),a.y-90,65,80);lifeItem(g,id==='flowers'?'sunflower':a.food,a.x+(id==='grass'?100:175),a.y-90,28);}
 if(t>=1&&id==='wheat')g.image('sickle',a.x+(id==='grass'?100:175),a.y+20,62,95);
 if(id==='beans'&&t>.25&&t<.8)worldSprite(g,'cropCare',1,a.x+(id==='grass'?100:175),a.y-80,48,65);
 if(t<1&&!j.manual&&id!=='beans'&&id!=='flowers')g.image('can',a.x+(id==='grass'?100:175),a.y-75,65,60);
 if(l.root?.id===id){const alpha=Math.min(1,l.root.age/.5,(4-l.root.age)/.5);g.ctx.save();g.ctx.globalAlpha=alpha;worldSprite(g,'lifeRoots',id==='wheat'?0:id==='beans'?1:2,a.x-78,a.y+40,95,95);g.ctx.restore();}
}
export function drawLifeGround(g){const width=farmWidth(g.farm);for(let x=720;x<width;x+=720)g.ctx.drawImage(x+720===width?g.art.lifeClosed:g.art.lifeGround,x,0,720,1440);}
export function drawLife(g){const p=g.farm,l=p.world.life;if(!l)return;const width=farmWidth(p),c=g.ctx;
 for(const id of ['wheat','grass','beans','flowers'])if(ownsLife(p,id))field(g,id);
 if(ownsLife(p,'tools')){worldSprite(g,'careStations',1,1060,430,85,110);g.image('rake',1035,385,35,85);g.image('spade',1070,385,35,85);g.image('can',1060,430,50,50);}
 if(ownsLife(p,'mill')){worldSprite(g,'worldIndustry',0,1290,360,215,245);recipe(g,'mill');}
 if(ownsLife(p,'coop')){worldSprite(g,'worldPlaces',1,1290,790,215,180);const feeding=!!l.jobs.coop;lifeItem(g,'chicken',1290+(feeding?Math.sin(g.time/350)*10:Math.sin(g.time/1300)*22),805+(feeding?4:0),83);recipe(g,'coop');}
 if(ownsLife(p,'kitchen')){worldSprite(g,'worldIndustry',1,1290,1110,220,240);recipe(g,'kitchen');}
 for(const id of ['mill','coop','kitchen','pond']){const a=LIFE_PLACES[id],j=l.jobs[id];if(!j)continue;if(j.elapsed>=j.duration)lifeItem(g,a.food,a.x+60,a.y+100,70);else{worker(g,id,j);if(id==='coop'||id==='pond'){for(let i=0;i<3;i++)lifeItem(g,'wheat',a.x-40+i*30,a.y+45+Math.sin(g.time/400+i)*4,20);}if(id==='mill')lifeItem(g,'flour',a.x+60,a.y+70,25+Math.sin(g.time/500)*3);if(id==='kitchen')g.image('cloud',a.x,a.y-75-(g.time/50)%30,55,35);}}
 if(ownsLife(p,'pond')){worldSprite(g,l.pondWater?'worldPlaces':'lifeBuild',l.pondWater?2:4,1900,1030,355,290);if(!l.pondWater){LITTER_SPOTS.forEach((v,i)=>{if(!l.clean[i]&&g.heldObject!=='life:litter:'+i)g.image('paper',v.x,v.y,45,45);});lifeItem(g,'bin',1700,1150,85);if(l.clean.every(Boolean))g.image('can',1700,1030,80,70);}else{g.pet('duck',1900+Math.sin(g.time/1800)*80,1020+Math.cos(g.time/1200)*12,62);recipe(g,'pond');}}
 if(ownsLife(p,'grove')){TREE_SPOTS.forEach((v,i)=>{if(l.trees[i]===0)worldSprite(g,'lifeBuild',0,v.x,v.y,110,90);else if(l.trees[i]===1)lifeItem(g,'sapling',v.x,v.y-30,100);else worldSprite(g,'lifeBuild',5,v.x,v.y-75,165,235);});if(!l.restored){lifeItem(g,'sapling',1720,760,95);g.image('can',1810,760,85,70);}else lifeItem(g,'deer',2035+Math.sin(g.time/2200)*30,785,145);}
 if(ownsLife(p,'nest')&&l.restored){if(l.twigs<3)lifeItem(g,'twigs',1730,355,80);if(l.twigs)lifeItem(g,'nest',1840,380,35+l.twigs*9);if(l.twigs>=3)lifeItem(g,'bird',1850+Math.sin(g.time/1600)*15,345,55);}
 if(width>720)for(let x=715;x<width-10;x+=720)worldSprite(g,'lifeBuild',2,x,1310,160,120);
 // One next purchase at the actual site. The rest of the future farm remains undisclosed.
 const next=nextLifeUpgrade(p);if(next&&!l.build){worldSprite(g,'lifeBuild',0,next.x,next.y,155,115);worldSprite(g,'worldSign',0,next.x,next.y+25,125,88);g.text(String(next.cost),next.x+21,next.y+16,26);}
 if(l.build){const u=LIFE_UPGRADES.find(v=>v.id===l.build.id),t=l.build.elapsed/6;worldSprite(g,'lifeBuild',t<.5?0:1,u.x,u.y,170,125);animationSprite(g,'farmerWork',Math.floor(g.time/350)%4,u.x+80,u.y+65,125,.76);for(let i=0;i<3;i++)if(t>i*.25)worldSprite(g,'worldIndustry',4,u.x-60+i*60,u.y+85,65,40);}
 // A small packing crate receives local production. Only the home tractor makes deliveries.
 if(width>720){worldSprite(g,'props',1,1300,1270,125,90);const ready=Object.entries(p.acceptedOrder?.extra||{}).filter(([id,n])=>(p.world.stock[id]||0)>=n);ready.forEach(([id],i)=>lifeItem(g,id,1340+i*24,1245,38));}
 for(const carry of l.hauls){const d=carry.elapsed*145,path=lifeCarryPath(carry.id);if(d>=pathLength(path))continue;const v=travelPoint(d,path);c.save();if(v.dx<0){c.translate(v.x*2,0);c.scale(-1,1);}animationSprite(g,'farmerWalk',g.reduceMotion?0:walkFrame(d),v.x,v.y,125);c.restore();worldSprite(g,'props',1,v.x+Math.sign(v.dx||1)*20,v.y-43,55,40);lifeItem(g,carry.food,v.x+Math.sign(v.dx||1)*20,v.y-60,35);}
 const word=g.wordMoment;if(word&&word.animal!=='cow'&&g.time-word.at<3400){const a=LIFE_PLACES[word.animal==='chicken'?'coop':word.animal==='duck'?'pond':word.animal==='bird'?'nest':word.animal==='deer'?'grove':'flowers'];goalWord(g,word.animal.toUpperCase(),a.x,a.y-175,42,word.at);}
 if(g.lifeWord&&g.time-g.lifeWord.at<2200){g.ctx.save();c.font='600 32px Sprout,sans-serif';c.textAlign='center';c.lineWidth=5;c.strokeStyle='#fff9e7';c.strokeText(g.lifeWord.text,g.lifeWord.x,g.lifeWord.y);c.fillStyle='#493728';c.fillText(g.lifeWord.text,g.lifeWord.x,g.lifeWord.y);c.restore();}
}
export function lifeHits(g,add){const p=g.farm,l=p.world.life;if(!l)return;const rect=(type,id,x,y,w=110,h=110,label=type)=>add(type,id,x,y,w,h,label);
 for(const[id,a]of Object.entries(LIFE_PLACES)){if(!ownsLife(p,id)||['grove','nest'].includes(id))continue;const j=l.jobs[id];rect('lifeplace',id,a.x,a.y,a.kind==='field'?305:210,a.kind==='field'?205:220,'Work at '+id);
 if(j?.manual){rect('lifetool','seed:'+id,a.x+(id==='grass'?100:175),a.y-90,85,95,'Plant '+id+' seeds');for(let i=0;i<3;i++){const v=lifeFieldPosition(id,i);rect('lifeplant',id+':'+i,v.x,v.y,85,85,'Drop a seed into the soil');}}
 if(a.kind==='field'&&j&&!j.manual&&j.elapsed<j.duration){if(id!=='beans'&&id!=='flowers')rect('lifetool','water:'+id,a.x+(id==='grass'?100:175),a.y-75,80,85,'Water this growing crop');if(id==='beans')rect('lifetool','pole:beans',a.x+(id==='grass'?100:175),a.y-80,80,85,'Support the climbing bean');if(j.cloud)rect('lifecloud',id,a.x,a.y-150,165,100,'Move the cloud to let light reach the plants');}
 if(j?.elapsed>=j?.duration){if(id==='wheat')rect('lifetool','sickle:wheat',a.x+(id==='grass'?100:175),a.y+20,90,110,'Pick up the sickle for ripe wheat');j.picked.forEach((done,i)=>{if(!done){const v=a.kind==='field'?lifeFieldPosition(id,i):{x:a.x+60,y:a.y+100};rect('lifepick',id+':'+i,v.x,v.y-(a.kind==='field'?50:0),90,95,'Collect '+a.food);}});}
 if(id==='flowers'&&j&&j.elapsed>j.duration*.4&&j.elapsed<j.duration)rect('lifetool','bee:flowers',a.x,a.y-100,100,100,'Help the bee visit the flowers');}
 if(ownsLife(p,'coop'))rect('lifeanimal','chicken',1290,805,110,100,'Listen to the chicken');if(l.pondWater)rect('lifeanimal','duck',1900,1020,120,100,'Listen to the duck at its pond');
 if(ownsLife(p,'pond')&&!l.pondWater){LITTER_SPOTS.forEach((v,i)=>{if(!l.clean[i])rect('lifelitter',i,v.x,v.y,85,85,'Pick up litter from the pond');});rect('lifebin',0,1700,1150,110,125,'Put litter in the bin');if(l.clean.every(Boolean)){rect('lifetool','water:pond',1700,1030,95,100,'Fill the clean pond');rect('lifepond',0,1900,1030,300,230,'Bring water to the clean pond');}}
 if(ownsLife(p,'grove')&&!l.restored){rect('lifetool','sapling:grove',1720,760,100,120,'Plant a woodland tree');rect('lifetool','water:grove',1810,760,100,100,'Water the saplings');TREE_SPOTS.forEach((v,i)=>{if(l.trees[i]<2)rect('lifetree',i,v.x,v.y,130,140,'Plant and water this tree');});}
 if(l.restored)rect('lifeanimal','deer',2035,785,165,135,'Observe the woodland deer');
 if(ownsLife(p,'nest')&&l.restored){if(l.twigs<3)rect('lifetool','twigs:nest',1730,355,100,100,'Bring twigs to the nesting branch');rect('lifenest',0,1840,380,110,110,'Help the bird build its nest');if(l.twigs>=3)rect('lifeanimal','bird',1850,345,100,90,'Listen to the nesting bird');}
 if(ownsLife(p,'flowers')&&l.jobs.flowers?.elapsed>14)rect('lifeanimal','bee',LIFE_PLACES.flowers.x-60,LIFE_PLACES.flowers.y-100,65,65,'Listen to the bee visiting flowers');
 const u=nextLifeUpgrade(p);if(u&&!l.build)rect('lifeupgrade',u.id,u.x,u.y,180,180,'Expand or improve this part of your farm');
 for(let x=715;x<farmWidth(p)-10;x+=720)rect('lifetravel',x,(g.worldCamera||0)<x-350?x-30:x+30,1310,120,190,'Follow the path to the neighbouring part of your farm');
}
export function drawLifeTool(g){const h=g.heldObject;if(!h?.startsWith('life:')||!g.connectedPointer)return;const[,tool]=h.split(':'),v=g.connectedPointer;if(tool==='seed')g.image('seed-packet',v.x,v.y-30,65,80);else if(tool==='water')g.image('can',v.x-25,v.y-30,80,70);else if(tool==='sickle')g.image('sickle',v.x,v.y-25,65,95);else if(tool==='pole')worldSprite(g,'cropCare',0,v.x,v.y-40,30,130);else if(tool==='litter')g.image('paper',v.x,v.y-20,45);else lifeItem(g,tool,v.x,v.y-30,70);}
