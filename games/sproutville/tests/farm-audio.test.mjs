import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {FarmAudio,AUDIO_FILES} from '../src/farm-audio.js';
class Param{constructor(value=0){this.value=value;this.targets=[];}setTargetAtTime(value,time,tau){this.value=value;this.targets.push({value,time,tau});}}
class Node{constructor(){this.gain=new Param();this.playbackRate=new Param(1);this.started=false;this.stopped=false;}connect(){}disconnect(){}start(){this.started=true;}stop(){this.stopped=true;}}
class Context{
 constructor(){this.currentTime=1;this.destination={};this.sources=[];this.state='suspended';}
 createGain(){return new Node();}
 createDynamicsCompressor(){return Object.assign(new Node(),Object.fromEntries(['threshold','knee','ratio','attack','release'].map(k=>[k,new Param()])));}
 createBufferSource(){const n=new Node();this.sources.push(n);return n;}
 async decodeAudioData(bytes){return{duration:new Uint8Array(bytes)[0]===0?53.3:1.7};}
 resume(){this.state='running';return Promise.resolve();}suspend(){this.state='suspended';return Promise.resolve();}
}
function setup({failure=false}={}){let constructed=0;const c=new Context(),doc={hidden:false,addEventListener(name,fn){this[name]=fn;}};
 const a=new FarmAudio({contextFactory:()=>{constructed++;return c;},documentRef:doc,fetcher:async url=>({ok:!failure,arrayBuffer:async()=>new Uint8Array([Object.values(AUDIO_FILES).findIndex(v=>url.pathname.endsWith(v))]).buffer})});
 return{a,c,doc,get constructed(){return constructed;}};
}
test('recorded audio starts only after a gesture and one music source survives scene changes',async()=>{const s=setup();s.a.update(.1,{scene:'farm'});assert.equal(s.constructed,0);s.a.unlock();await s.a.ready;assert.equal(s.constructed,1);assert.equal(s.c.sources.filter(n=>n.loop).length,1);for(let i=0;i<100;i++)s.a.update(.016,{scene:i%2?'drive':'farm'});assert.equal(s.c.sources.filter(n=>n.loop).length,1);assert.equal(s.a.musicBus.gain.value,.24);});
test('watering spam cannot layer pours, and busy action feedback has only two voices',async()=>{const {a,c}=setup();a.unlock();await a.ready;for(let i=0;i<50;i++){c.currentTime+=.03;a.play('water');}assert.equal([...a.active].filter(v=>v.group==='care').length,1);for(let i=0;i<20;i++){c.currentTime+=.17;a.play('pluck');}assert.equal([...a.active].filter(v=>v.group==='action').length,2);assert.ok(c.sources.filter(n=>n.stopped).length>0);});
test('the animal call ducks music, clears competing effects and synchronizes its word cue',async()=>{const {a,c}=setup();a.unlock();await a.ready;a.play('water');let cues=0;assert.ok(await a.playAnimal('cow',()=>cues++));assert.equal(cues,1);assert.equal(a.musicBus.gain.value,.045);assert.equal([...a.active].filter(v=>v.group==='animal').length,1);assert.equal(a.play('coins'),false);assert.equal(await a.playAnimal('cow'),false);c.currentTime+=3;a.update(.1,{scene:'farm'});assert.equal(a.musicBus.gain.value,.30);});
test('mute stops foreground sounds immediately, prevents late animal playback, and never restarts music',async()=>{const {a,c}=setup();a.unlock();await a.ready;const pending=a.playAnimal('cow');a.setMuted(true);assert.equal(await pending,false);assert.equal(a.active.size,0);assert.equal(a.play('water'),false);assert.equal(a.master.gain.value,0);a.setMuted(false);assert.equal(c.sources.filter(n=>n.loop).length,1);assert.equal(a.master.gain.value,.8);});
test('backgrounding silences and suspends audio, then resumes the same track',async()=>{const {a,c,doc}=setup();a.unlock();await a.ready;a.play('pluck');doc.hidden=true;doc.visibilitychange();assert.equal(c.state,'suspended');assert.equal(a.master.gain.value,0);assert.equal(a.active.size,0);assert.equal(a.play('seed'),false);doc.hidden=false;doc.visibilitychange();assert.equal(c.state,'running');assert.equal(c.sources.filter(n=>n.loop).length,1);});
test('failed audio loading does not reject gameplay or queue stale effects',async()=>{const {a}=setup({failure:true});a.unlock();await a.ready;assert.equal(a.play('water'),false);assert.equal(await a.playAnimal('cow'),false);assert.equal(a.active.size,0);});
test('unchanged mixer levels do not append automation events every animation frame',async()=>{const {a}=setup();a.unlock();await a.ready;const before=a.musicBus.gain.targets.length;for(let i=0;i<500;i++)a.update(.016,{scene:'farm'});assert.equal(a.musicBus.gain.targets.length,before);});
test('all recorded music, foley and animal files are included locally in the standalone game',async()=>{for(const file of Object.values(AUDIO_FILES)){const bytes=await readFile(new URL('../assets/'+file,import.meta.url));assert.ok(bytes.length>1000,file);}});
test('unavailable audio hardware cannot break update or mute controls',()=>{const a=new FarmAudio({contextFactory:()=>{throw Error('No audio device');},documentRef:null});assert.doesNotThrow(()=>{a.unlock();a.setMuted(true);a.update(.1,{scene:'farm'});});assert.equal(a.play('water'),false);});
test('the busy soundscape caps effects at three and gives priority to a single reward',async()=>{const {a,c}=setup();a.unlock();await a.ready;a.play('water');a.play('pluck');c.currentTime+=.2;a.play('pluck');assert.equal(a.active.size,3);assert.equal(a.play('step'),false);assert.equal(a.play('coins'),true);assert.equal(a.active.size,1);assert.equal(a.play('grow'),false);});
