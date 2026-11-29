// One recorded instrumental bed, a small foley palette, and foreground animal calls.
// No oscillator melody, UI beep layer, or continuously buzzing engine.
export const AUDIO_FILES={
 music:'audio/farm-theme.mp3',water:'audio/water.mp3',harvest:'audio/harvest.mp3',
 seed:'audio/seed.mp3',chime:'audio/chime.mp3',coins:'audio/coins.mp3',
 tractor:'audio/tractor-start.mp3',stepA:'audio/step-a.mp3',stepB:'audio/step-b.mp3',
 soft:'audio/soft-impact.mp3',wood:'audio/wood.mp3',cow:'cow.mp3',duck:'duck.mp3',chicken:'audio/animal-chicken.mp3',bird:'audio/animal-bird.mp3',bee:'audio/animal-bee.mp3',deer:'audio/animal-deer.mp3'
};
const EFFECTS={
 step:{clip:'stepA',gain:.12,gap:.30,group:'steps'},
 dig:{clip:'stepB',gain:.34,gap:.5,group:'action',rate:.86},
 seed:{clip:'seed',gain:.24,gap:.16,group:'action'},
 water:{clip:'water',gain:.30,gap:1.25,group:'care'},
 pluck:{clip:'harvest',gain:.38,gap:.12,group:'action'},
 milk:{clip:'water',gain:.22,gap:1.3,group:'care'},
 load:{clip:'wood',gain:.35,gap:.4,group:'action'},
 bump:{clip:'soft',gain:.32,gap:.65,group:'action'},
 brake:{clip:'stepB',gain:.16,gap:1.0,group:'action',rate:.85},
 build:{clip:'wood',gain:.32,gap:.5,group:'action'},
 grow:{clip:'chime',gain:.26,gap:2,group:'reward'},
 coins:{clip:'coins',gain:.25,gap:2,group:'reward'},
 arrive:{clip:'wood',gain:.22,gap:.8,group:'action'},
 depart:{clip:'tractor',gain:.23,gap:3,group:'vehicle'}
};
export class FarmAudio{
 constructor({contextFactory,fetcher=(...args)=>globalThis.fetch(...args),documentRef=globalThis.document}={}){
  this.contextFactory=contextFactory||(()=>new(window.AudioContext||window.webkitAudioContext)());
  this.fetcher=fetcher;this.document=documentRef;this.ctx=null;this.muted=false;
  this.hidden=!!documentRef?.hidden;this.scene='farm';this.buffers=new Map();this.loads=new Map();
  this.active=new Set();this.cooldowns=new Map();this.groupAt=new Map();this.step=0;
  this.animalRequest=0;this.duckUntil=0;this.targets=new WeakMap();
  documentRef?.addEventListener('visibilitychange',()=>this.setHidden(!!documentRef.hidden));
 }
 unlock(){
  try{
   if(!this.ctx){
    this.ctx=this.contextFactory();const c=this.ctx;
    this.master=c.createGain();this.master.gain.value=this.muted||this.hidden?0:.8;
    const limiter=c.createDynamicsCompressor();limiter.threshold.value=-12;limiter.knee.value=12;
    limiter.ratio.value=4;limiter.attack.value=.008;limiter.release.value=.18;
    this.master.connect(limiter);limiter.connect(c.destination);
    this.musicBus=c.createGain();this.musicBus.gain.value=0;this.musicBus.connect(this.master);
    this.effectBus=c.createGain();this.effectBus.gain.value=1;this.effectBus.connect(this.master);
   }
   if(!this.hidden)this.ctx.resume()?.catch(()=>{});
   this.ready??=Promise.allSettled(Object.keys(AUDIO_FILES).map(key=>this.load(key)));
   if(!this.buffers.has('music'))this.load('music');this.startMusic();
  }catch{this.ctx=null;this.ready=null;} // Sound must never block the child's next farm action.
 }
 async load(key){
  if(this.buffers.has(key))return this.buffers.get(key);
  if(this.loads.has(key))return this.loads.get(key);
  if(!this.ctx||!AUDIO_FILES[key])return null;
  const url=new URL('../assets/'+AUDIO_FILES[key],import.meta.url);url.search=new URL(import.meta.url).search;
  const task=(async()=>{
   try{
    const response=await this.fetcher(url);if(!response.ok)throw Error('Audio unavailable');
    const buffer=await this.ctx.decodeAudioData(await response.arrayBuffer());
    this.buffers.set(key,buffer);if(key==='music')this.startMusic();return buffer;
   }catch{return null;}finally{this.loads.delete(key);}
  })();this.loads.set(key,task);return task;
 }
 startMusic(){
  if(!this.ctx||this.music||this.muted||this.hidden||this.scene==='pause')return;
  const buffer=this.buffers.get('music');if(!buffer)return;
  const source=this.ctx.createBufferSource();source.buffer=buffer;source.loop=true;
  source.connect(this.musicBus);source.start();this.music=source;this.mix();
 }
 ramp(param,value,seconds=.12){if(!this.ctx||!param||this.targets.get(param)===value)return;this.targets.set(param,value);param.setTargetAtTime(value,this.ctx.currentTime,seconds);}
 mix(){
  if(!this.ctx)return;const quiet=this.muted||this.hidden||this.scene==='pause';
  const foreground=this.ctx.currentTime<this.duckUntil;
  this.ramp(this.musicBus.gain,quiet?0:foreground?.045:this.scene==='drive'?.24:.30,foreground?.05:.35);
  this.ramp(this.effectBus.gain,foreground?.35:1,.06);
 }
 setMuted(value){
  const next=!!value;if(next===this.muted)return;this.muted=next;
  if(next){this.animalRequest++;this.stopEffects();}
  if(this.ctx){this.ramp(this.master.gain,next||this.hidden?0:.8,.025);if(!next){if(!this.hidden)this.ctx.resume()?.catch(()=>{});this.startMusic();}this.mix();}
 }
 setHidden(value){
  this.hidden=value;if(!this.ctx)return;
  if(value){this.animalRequest++;this.stopEffects();this.master.gain.value=0;this.ctx.suspend()?.catch(()=>{});}
  else{this.master.gain.value=this.muted?0:.8;if(!this.muted)this.ctx.resume()?.catch(()=>{});this.startMusic();this.mix();}
 }
 stopVoice(voice){try{this.ramp(voice.gain.gain,0,.008);voice.source.stop(this.ctx.currentTime+.025);}catch{}this.active.delete(voice);}
 stopEffects(){for(const voice of [...this.active])this.stopVoice(voice);this.duckUntil=0;}
 source(clip,gain,group,rate=1){
  const buffer=this.buffers.get(clip);if(!buffer)return null;
  const c=this.ctx,source=c.createBufferSource(),level=c.createGain();source.buffer=buffer;
  source.playbackRate.value=rate;level.gain.value=gain;
  source.connect(level);level.connect(group==='animal'?this.master:this.effectBus);
  const voice={source,gain:level,group};this.active.add(voice);
  source.onended=()=>{this.active.delete(voice);source.disconnect();level.disconnect();};source.start();return voice;
 }
 play(name){
  if(!this.ctx||this.muted||this.hidden||this.scene==='pause')return false;
  const def=EFFECTS[name];if(!def)return false;const now=this.ctx.currentTime;
  if(def.group==='reward'&&now<this.duckUntil)return false;
  if(now<(this.cooldowns.get(name)||0))return false;
  if(def.group==='reward'&&now-(this.groupAt.get('reward')??-99)<1.4)return false;
  const clip=name==='step'?(this.step++%2?'stepA':'stepB'):def.clip;
  if(!this.buffers.has(clip)){this.load(clip);return false;} // Never replay stale taps after loading.
  const peers=[...this.active].filter(v=>v.group===def.group),limit=def.group==='action'?2:1;
  // Do not restart a running pour or step. Action sounds have only two voices.
  if(peers.length>=limit){if(['care','steps','vehicle','reward'].includes(def.group))return false;this.stopVoice(peers[0]);}
  if(name==='step'&&this.active.size)return false;
  if(def.group==='reward')this.stopEffects();
  if(this.active.size>=3)return false;
  this.cooldowns.set(name,now+def.gap);this.groupAt.set(def.group,now);
  return !!this.source(clip,def.gain,def.group,def.rate||1);
 }
 async playAnimal(id,onStart){
  if(!['cow','duck','chicken','bird','bee','deer'].includes(id)||!this.ctx||this.muted||this.hidden)return false;
  const now=this.ctx.currentTime;if(now<(this.cooldowns.get('animal')||0))return false;
  const request=++this.animalRequest,buffer=await this.load(id);
  if(!buffer||request!==this.animalRequest||this.muted||this.hidden||this.ctx.currentTime-now>1.5)return false;
  // A call is the learning foreground: one animal, quiet music, no celebration over it.
  this.stopEffects();this.cooldowns.set('animal',this.ctx.currentTime+1.6);
  this.duckUntil=this.ctx.currentTime+buffer.duration+.3;this.mix();
  this.source(id,.65,'animal');onStart?.();return true;
 }
 pause(){this.scene='pause';this.stopEffects();this.mix();}
 update(_dt,{scene}={}){if(!this.ctx)return;this.scene=scene||'farm';this.startMusic();this.mix();}
}
