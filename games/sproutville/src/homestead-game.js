import {FarmGame} from './farm-game.js';
import {CROPS,cleanSave} from './garden-state.js';
import {buySupply} from './farm-economy.js';
import {orderOffers,acceptOrder,nextOrderLine} from './farm-orders.js';
import {establishFarm,FARM_PLACES,placeOffer,purchasePlace,missingGoods,cropsPacked,readyToDeliver,prepareDelivery,startHelper,tickHelpers,collectHelper,joinHelper} from './homestead-state.js';
import {drawHomestead} from './homestead-view.js';
import {farmFocus} from './farm-focus.js';
import {drawAnimalPictures,drawCropPictures,drawDrivePictures,ANIMAL_WORDS,picture} from './picture-guide.js';
export class HomesteadGame extends FarmGame {
 constructor(root,art){super(root,art);establishFarm(this.farm);if(this.farm.session)this.order=this.farm.session;this.save=cleanSave({deliveries:this.farm.deliveries,crops:this.farm.crops,session:this.farm.session});this.screen='farm';this.cloudY=470;this.pictureOnly=true;this.focus=null;this.offerIndex=0;this.assignMode=false;this.storeFarm();this.refresh();window.addEventListener('pagehide',()=>this.storeFarm());}
 drawFarm(){drawHomestead(this);}
 refresh(){
  if(!this.farm?.homestead)return super.refresh();
  if(this.screen!=='farm'){super.refresh();if(this.screen==='play'&&!this.driveView&&this.order.phase!=='done')this.setHits(this.hits.map(hit=>hit.type==='pause'?{...hit,type:'farm',label:'Return directly to your farm'}:hit));if(this.screen==='animal'&&this.care?.step==='ready')this.setHits(this.hits.map(hit=>hit.type==='collectanimal'?{...hit,y:1100,r:115}:hit));return;}
  const p=this.farm,h=p.homestead,hits=[];
  const add=(type,id,x,y,w,height,label)=>hits.push({type,id,x,y,w,h:height,r:Math.min(w,height)/2,label});
  const at=(type,id,node,w,height,label)=>{const a=FARM_PLACES[node];add(type,id,a.x,a.y,w,height,label);};
  if(this.focus==='order'){
   add('closevisitor',0,650,830,75,75,'Back to your farm');add(p.acceptedOrder?'closevisitor':'takeorder',0,360,1320,560,100,p.acceptedOrder?'Back to farm':'Accept this pictured customer order');
   if(!p.acceptedOrder&&h.intro==='done'&&orderOffers(p).length>1){add('changeoffer',-1,65,1190,75,75,'Previous customer');add('changeoffer',1,650,1190,75,75,'Next customer');}
  }else if(h.intro==='welcome')add('introstart',0,360,1332,430,100,'Begin your farm adventure');
  else if(h.intro==='home')at('farmhome',0,'home',250,225,'Tap your new farmhouse');
  else if(h.intro==='cow')at('animal','cow','cow',250,250,'Meet Daisy and give her breakfast');
  else if(h.intro==='visitor')at('orderpost',0,'orders',145,180,'Meet your customer at the order post');
  else if(h.intro==='expand')at('buyplace','carrot','carrot',300,180,'Buy this carrot meadow for 40 farm coins');
  else{
   const task=farmFocus(p),node=task.id==='duck'?'pond':task.id==='worker2'?'worker2':task.id;
   if(task.kind==='order')at('orderpost',0,'orders',145,180,'One pictured customer request');
   else if(['grow','collect','helper'].includes(task.kind))at('farmfield',task.id,node,310,180,'Your next crop action');
   else if(task.kind==='seed')at('seedbag',0,'seedbag',210,180,'Seeds for this crop');
   else if(task.kind==='animal')at('animal',task.id,node,250,250,'Care for this animal');
   else if(task.kind==='feed')at('feedbag',0,'feedbag',110,145,'Feed for this animal');
   else if(task.kind==='deliver')at('farmgate',0,'gate',310,190,'Deliver your packed order');
   else if(task.kind==='buy'){at('buyplace',task.id==='worker2'?'worker':task.id,node,task.id==='carrot'||task.id==='sunflower'?300:190,task.id.startsWith('worker')?230:180,'Your next farm improvement');at('skipdiscovery',task.id,'orders',145,180,'Another order instead');}
   if(p.homestead.workers&&p.deliveries>=6&&task.kind==='grow'&&!p.session)at('choosehelper',0,'worker',165,190,'Ask your helper to grow this crop');
   add('sound',0,660,55,75,75,this.muted?'Turn sound on':'Turn sound off');add('farmhelp',0,660,143,75,75,'Show the next action');
  }

  this.setHits(hits);
 }

 down(e){if(this.screen==='farm'&&this.farm?.homestead){e.preventDefault();const hit=this.hit(this.point(e));if(hit){this.fxs?.unlock();this.lastInput=this.time;this.button(hit);}return;}super.down(e);}
 access(h){if(this.screen==='farm'&&this.farm?.homestead){this.fxs?.unlock();this.button(h);return;}super.access(h);}
 showFarm(){if(['play','pause'].includes(this.screen)&&!['drive','done'].includes(this.order.phase))this.persist();super.showFarm();this.focus=null;this.assignMode=false;this.screen='farm';this.refresh();}
 start(crop='tomato'){
  if(!this.farm?.homestead)return super.start(crop);
  if(!this.farm.acceptedOrder){this.screen='farm';this.focus='order';this.refresh();return;}
  if(this.farm.seeds[crop]<1&&!(this.farm.session&&!this.farm.session.completed)){this.showFarm();this.notice='Tap the seed packet at your shed. It costs 4 coins.';this.guideTo('seedbag');this.particle(FARM_PLACES.shed);return;}
  this.farm.homestead.intro=this.farm.homestead.intro==='grow'?'growing':this.farm.homestead.intro;
  this.focus=null;super.start(crop);if(this.screen==='supplies'){this.showFarm();this.notice='Your seed packet is waiting beside the shed.';}
 }
 button(h){
  if(!this.farm?.homestead)return super.button(h);
  const p=this.farm,home=p.homestead;if(h.type!=='farmhelp')this.notice='';
  if(h.type==='introstart'){home.intro='home';this.phaseAt=this.time;this.storeFarm();this.refresh();return;}
  if(h.type==='well'){p.water=Math.max(6,p.water);this.wellAt=this.time;this.fxs?.play('water');this.storeFarm();return;}if(h.type==='showplace'){this.focus=h.id;this.guideTo(h.id);this.refresh();return;}if(h.type==='farmhome'){this.houseVisitAt=this.time;if(home.intro==='home'){home.intro='visitor';this.fxs?.play('build');this.newPlace={id:'home',at:this.time};this.storeFarm();}else this.focus=this.focus==='home'?null:'home';this.refresh();return;}
  if(h.type==='skipdiscovery'){home.deferredDiscovery??=[];if(!home.deferredDiscovery.includes(h.id))home.deferredDiscovery.push(h.id);this.button({type:'orderpost'});return;}if(h.type==='orderpost'||h.type==='orders'){this.screen='farm';this.focus='order';this.assignMode=false;this.offerIndex=0;this.refresh();return;}
  if(h.type==='closevisitor'){this.focus=null;if(home.intro==='visitor'&&p.acceptedOrder){home.intro='grow';const line=nextOrderLine(p);if(line)p.seeds[line.crop]=Math.max(1,p.seeds[line.crop]);this.storeFarm();}this.refresh();return;}
  if(h.type==='changeoffer'){const n=orderOffers(p).length;this.offerIndex=((this.offerIndex||0)+h.id+n)%n;this.refresh();return;}
  if(h.type==='takeorder'){const offer=orderOffers(p)[this.offerIndex||0];if(acceptOrder(p,offer.id)){this.focus=null;this.notice='Order accepted. Your fields are ready!';if(home.intro==='visitor'){home.intro='grow';const line=nextOrderLine(p);if(line)p.seeds[line.crop]=Math.max(1,p.seeds[line.crop]);}if(p.deliveries<3){const line=nextOrderLine(p);if(line)p.seeds[line.crop]=Math.max(1,p.seeds[line.crop]);}this.ensureSupplies();this.storeFarm();this.fxs?.play('seed');this.refresh();}return;}
  if(h.type==='farmfield'||h.type==='field'){
   const crop=h.id,job=home.jobs[crop];this.resourceCrop=crop;
   if(job){if(collectHelper(p,crop)){this.fxs?.play('pluck');this.newPlace={id:crop,at:this.time};this.notice='Your helper packed the '+CROPS[crop].name.toLowerCase()+'!';if(readyToDeliver(p))this.order=prepareDelivery(p);this.storeFarm();this.refresh();}else{const session=joinHelper(p,crop);if(session){this.order=session;this.storeFarm();super.start(crop);}else{this.notice='Finish your other growing field while your helper works.';this.refresh();}}return;}
   if(this.assignMode){const result=startHelper(p,crop);if(result.ok){this.assignMode=false;this.focus=null;this.notice='Your helper is on the way to this field!';this.fxs?.play('seed');this.storeFarm();}else this.notice=result.reason.startsWith('seed:')?'Buy this crop’s seeds beside your shed.':result.reason==='workers'?'Your helpers are working. Collect their crates first.':result.reason==='busy'?'You are already growing this field.':'Choose an order that needs this crop first.';if(!result.ok)this.guideTo(result.reason.startsWith('seed:')?'seedbag':nextOrderLine(p)?.crop||'orders');this.refresh();return;}
   if(!p.acceptedOrder){this.button({type:'orderpost'});return;}
   const line=p.acceptedOrder.lines.find(l=>l.crop===crop&&!l.grown);
   if(!line){this.notice=cropsPacked(p)?'Your crops are packed. Visit your delivery tractor.':'This customer needs a different crop. Check their letter.';this.guideTo(nextOrderLine(p)?.crop||'gate');this.refresh();return;}
   if(p.session&&!p.session.completed&&p.session.phase!=='drive'&&p.session.crop!==crop){this.notice='Finish your other growing field, or ask a helper.';this.refresh();return;}
   this.start(crop);return;
  }
  if(h.type==='buyplace'){
   const result=purchasePlace(p,h.id);if(result.ok){this.newPlace={id:h.id,at:this.time};this.notice=h.id==='worker'?'Tap your helper, then a requested field.':'This is yours now! Your farm grew.';this.fxs?.play('build');this.particle(FARM_PLACES[h.id]||FARM_PLACES.worker);this.storeFarm();}
   else{this.notice=result.reason==='coins'?'Earn '+result.missing+' more coins by delivering orders.':'You already own this.';this.guideTo(readyToDeliver(p)?'gate':nextOrderLine(p)?.crop||'orders');this.tone(false);}this.refresh();return;
  }
  if(h.type==='choosehelper'){this.assignMode=!this.assignMode;this.focus=this.assignMode?'helper':null;if(this.assignMode&&!p.acceptedOrder){this.assignMode=false;this.focus='order';}this.notice='';this.refresh();return;}
  if(h.type==='seedbag'){const crop=farmFocus(p).crop||nextOrderLine(p)?.crop||this.resourceCrop||p.acceptedOrder?.lines.find(l=>!l.grown)?.crop||'tomato';if(this.focus!=='seeds'&&p.seeds[crop]>0){this.focus='seeds';this.guideTo('seedbag');this.refresh();return;}if(buySupply(p,'seed:'+crop)){this.notice='A '+CROPS[crop].name.toLowerCase()+' seed packet is ready!';this.fxs?.play('coins');this.newPlace={id:crop,at:this.time};this.storeFarm();}else this.notice='Deliver an order to earn more seed coins.';this.refresh();return;}
  if(h.type==='feedbag'){if(p.coins>=3){p.coins-=3;p.feed+=3;this.notice='Fresh grain for your animals!';}else{p.feed+=3;this.notice='Your neighbour shared some animal feed.';}this.storeFarm();this.fxs?.play('seed');this.refresh();return;}
  if(h.type==='farmgate'){
   if(!p.acceptedOrder){this.button({type:'orderpost'});return;}
   if(!cropsPacked(p)){this.notice=Object.keys(home.jobs).length?'Collect your helper’s crops when the crates are ready.':'Grow and pack the crops in your customer’s letter first.';this.guideTo(nextOrderLine(p)?.crop||Object.keys(home.jobs)[0]||'orders');this.refresh();return;}
   const missing=missingGoods(p);if(missing){this.notice=missing==='milk'?'Daisy has milk for this order. Visit her barn.':'Your order needs eggs. Visit your ducks.';this.guideTo(missing==='milk'?'cow':'pond');this.refresh();return;}
   this.order=prepareDelivery(p);this.storeFarm();this.road=null;this.returnToFarmAt=0;this.enterDrive();return;
  }
  if(h.type==='farmhelp'){const line=nextOrderLine(p);this.notice=!p.acceptedOrder?'Tap the letter at your order post.':readyToDeliver(p)?'Your tractor is packed. Tap it to deliver!':missingGoods(p)&&cropsPacked(p)?'Care for your animal to finish this order.':line?'Tap your '+CROPS[line.crop].name.toLowerCase()+' field.':'Your helper is growing your order. Collect the crate when ready.';this.guideTo(!p.acceptedOrder?'orders':readyToDeliver(p)?'gate':missingGoods(p)&&cropsPacked(p)?missingGoods(p)==='milk'?'cow':'pond':line?.crop||Object.keys(home.jobs)[0]||'orders');this.refresh();return;}
  if(['shop','supplies','workshop','plantcrop','plant'].includes(h.type)){this.showFarm();this.notice='Supplies are at your shed. Buy new land at its sign.';return;}
  if(h.type==='next'&&this.order.phase==='done'){home.deferredDiscovery=[];if(home.intro!=='done'){home.firstDelivery=true;home.intro=home.plots.carrot||p.coins<40?'done':'expand';}this.showFarm();this.storeFarm();return;}
  if(h.type==='collectanimal'){super.button(h);if(this.care?.step==='done'){if(home.intro==='cow')home.intro='visitor';this.newPlace={id:this.careAnimal==='cow'?'cow':'pond',at:this.time};this.showFarm();this.notice='Packed for your delivery!';this.storeFarm();}return;}
  if(h.type==='animal'&&p.feed===0){this.notice='Tap the grain bag beside the barn to refill.';this.guideTo('feedbag');this.refresh();return;}
  super.button(h);if(h.type==='sound'&&this.muted)this.voice?.pause();
 }
 phaseChange(before){
  super.phaseChange(before);if(!this.farm?.homestead)return;
  if(this.order.phase==='drive'&&before!=='drive'){
   this.returnToFarmAt=this.time+800;this.pendingDriveUntil=this.returnToFarmAt;this.screen='play';this.driveReady=false;
   if(this.farm.homestead.intro==='growing'){this.farm.homestead.intro=cropsPacked(this.farm)?'deliver':'grow';const line=nextOrderLine(this.farm);if(line)this.farm.seeds[line.crop]=Math.max(1,this.farm.seeds[line.crop]);}this.storeFarm();
  }
 }
 update(dt){
  if(this.farm?.homestead){
   
   if(tickHelpers(this.farm,dt)){this.storeFarm();if(this.screen==='farm'){this.refresh();if(Object.values(this.farm.homestead.jobs).some(j=>j.elapsed>=j.duration))this.fxs?.play('grow');}}
   if(this.returnToFarmAt&&this.time>=this.returnToFarmAt){this.returnToFarmAt=0;this.pendingDriveUntil=0;this.showFarm();return;}
  }
  super.update(dt);
 }
 drawHUD(){drawCropPictures(this);}
 drawAnimal(){drawAnimalPictures(this);}
 drawRoad(){super.drawRoad();drawDrivePictures(this);}
 animalSound(){super.animalSound();this.wordMoment={animal:this.careAnimal,word:ANIMAL_WORDS[this.careAnimal],at:this.time};this.lastAmbientAt=this.time;}
 applyCare(){const before=this.care?.step;super.applyCare();if(this.care?.step!==before)this.careReactionAt=this.time;}
 guideTo(id){this.visualTarget=id;this.visualUntil=this.time+5500;}

 draw(){
  if(this.screen==='farm'&&this.farm?.homestead){this.ctx.setTransform(2,0,0,2,0,0);this.ctx.clearRect(0,0,720,1440);drawHomestead(this);this.paintParticles();return;}
  if(this.screen==='pause'){this.ctx.setTransform(2,0,0,2,0,0);if(this.driveView)this.drawRoad();else{this.bg();this.drawGarden();this.drawHUD();}this.ctx.fillStyle='#173c32df';this.ctx.fillRect(0,0,this.driveView?1280:720,this.driveView?720:1440);const x=this.driveView?640:360,y=this.driveView?310:580,next=this.driveView?455:730;this.rounded(x-125,y-58,250,116,35,'#ffe568');this.text('▶',x,y,65);this.rounded(x-125,next-58,250,116,35,'#fff8df');picture(this,'home',x,next,100);return;}
  super.draw();if(this.driveView&&this.order.phase==='done'){this.rounded(735,560,470,90,32,'#ffe568');picture(this,'home',970,605,94);}
 }
}
