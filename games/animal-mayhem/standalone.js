import { ACTIVITIES, makeRound, restoreRound, chooseAnswer, artFor, labelFor } from './src/logic/playSession.js';
import { ANIMALS } from './src/logic/adventures.js';
import { LEVEL_IDS, createProgress, completeLevel, discoverAnimal, recordRoundResult } from './src/logic/progress.js';
import { sfx, setSfxVolume } from './src/audio/sfx.js';

const WORLD = {
  farm:{name:'The sunny farm',background:'farm_background',color:'#e8bc67'},
  jungle:{name:'The leafy jungle',background:'jungle_background',color:'#a8d29c'},
  pond:{name:'The little pond',background:'pond_park_background',color:'#91cbdc'},
};
let app;
const element = (tag, className, text) => {const node=document.createElement(tag);if(className)node.className=className;if(text!==undefined)node.textContent=text;return node;};

class AnimalPlay {
  constructor(){this.progress=createProgress();this.round=null;this.muted=Boolean(window.__GAME_MUTED);this.locked=false;this.timers=new Set();this.audio=null;this.pendingNext=false;this.destroyed=false;this.activeScreen='question';}
  asset(id){return window.lib.getAsset(id)?.url;}
  image(id,cls=''){const img=element('img',cls);img.alt='';img.src=this.asset(artFor(id))||'';img.draggable=false;img.decoding='async';return img;}
  button(text,fn,cls=''){const b=element('button',cls,text);b.type='button';b.addEventListener('click',fn);return b;}
  delay(fn,ms){const id=setTimeout(()=>{this.timers.delete(id);if(!this.destroyed)fn();},ms);this.timers.add(id);return id;}
  clearTimers(){this.timers.forEach(clearTimeout);this.timers.clear();}
  announce(message){this.live.textContent='';requestAnimationFrame(()=>{this.live.textContent=message;});}
  async init(){
    const response=await window.lib.getUserGameState();
    if(this.destroyed)return;
    this.progress=createProgress(response?.state||{});
    this.round=restoreRound(response?.state?.activeRound,this.progress.nextLevelIndex)||makeRound(this.progress.nextLevelIndex);
    this.root=element('div','animal-play');document.getElementById('game-root').replaceChildren(this.root);
    this.live=element('div','sr-only');this.live.setAttribute('aria-live','polite');this.live.setAttribute('aria-atomic','true');
    document.body.append(this.live);
    this.visibility=()=>{if(document.hidden){this.audio?.pause();window.speechSynthesis?.cancel();if(this.activeScreen==='question')this.pause();}};
    document.addEventListener('visibilitychange',this.visibility);
    this.render();this.save();
  }
  save(){window.lib.saveUserGameState({...this.progress,activeRound:this.activeScreen==='reward'?null:this.round}).catch(()=>{});}
  stopAudio(){this.audio?.pause();this.audio=null;window.speechSynthesis?.cancel();}
  voice(id){
    this.stopAudio();if(this.muted)return;
    const url=this.asset(ANIMALS[id]?.sound);if(!url)return;
    this.audio=new Audio(url);this.audio.volume=.65;this.audio.play().catch(()=>{this.announce('Tap Listen again to hear the animal.');});
  }
  say(text){
    if(this.muted||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;
    window.speechSynthesis.cancel();const speech=new SpeechSynthesisUtterance(text);speech.lang='en-US';speech.rate=.85;window.speechSynthesis.speak(speech);
  }
  setMuted(muted){this.muted=muted;setSfxVolume(muted?0:.45);if(muted)this.stopAudio();if(this.activeScreen==='question'&&!this.root?.querySelector('dialog[open]')){if(this.pendingNext)this.advance();else this.render();}}
  render(){
    this.clearTimers();this.stopAudio();this.locked=false;this.pendingNext=false;this.activeScreen='question';this.root.replaceChildren();
    this.activity=ACTIVITIES[this.round.activityIndex];this.question=this.round.questions[this.round.questionIndex];const world=WORLD[this.activity.world];
    this.root.style.setProperty('--world-accent',world.color);this.root.style.setProperty('--scene-image',`url("${this.asset(world.background)}")`);
    const top=element('header','animal-top');
    top.append(element('span','world-pill',world.name),this.button('Ⅱ',()=>this.pause(),'pause-button'));
    top.lastChild.setAttribute('aria-label','Pause game');
    const progress=element('div','round-progress');progress.setAttribute('aria-label',`Question ${this.round.questionIndex+1} of 3`);
    for(let i=0;i<3;i++){const dot=element('span',i<this.round.questionIndex?'done':i===this.round.questionIndex?'current':'');dot.textContent=i<this.round.questionIndex?'✓':'';progress.append(dot);}top.append(progress);
    this.root.append(top);
    const heading=element('div','animal-heading');heading.append(element('p','activity-eyebrow',this.activity.title));
    const rule=this.muted&&this.activity.kind==='sound'?'Find the matching animal.':this.activity.rule;
    const title=element('h1','animal-rule',rule);heading.append(title);this.root.append(heading);
    const board=element('main','animal-board '+(this.activity.kind==='cycle'?'cycle-board':''));
    const subject=element('section','animal-subject');subject.setAttribute('aria-label','Your clue');
    this.renderSubject(subject);
    const choices=element('section','animal-choices');choices.setAttribute('aria-label','Choose a picture');
    this.choiceButtons=[];
    for(const id of this.question.choices){
      const button=this.button('',()=>this.pick(id,button),'animal-choice');button.setAttribute('aria-label',labelFor(id));button.dataset.choice=id;
      button.append(this.image(id,'choice-picture'),element('span','choice-name',labelFor(id)),element('span','choice-mark',''));
      choices.append(button);this.choiceButtons.push(button);
    }
    board.append(subject,choices);this.root.append(board);
    const bottom=element('footer','animal-bottom');
    this.feedback=element('p','animal-feedback','');this.feedback.setAttribute('aria-live','polite');
    const help=this.button('Show me',()=>this.hint(),'hint-button');
    bottom.append(this.feedback,help);this.root.append(bottom);
    this.root.setAttribute('aria-label',this.activity.title);
    this.delay(()=>{if(!this.locked)this.hint(true);},10000);
    if(this.activity.kind==='sound')this.listenButton?.classList.add('invite-tap');
    this.announce(rule);
  }
  renderSubject(subject){
    const question=this.question;
    if(this.activity.kind==='sound'){
      if(this.muted){subject.append(this.image(question.answer,'subject-animal'),element('p','subject-caption','Find its twin'));return;}
      const speaker=this.button('',()=>{this.voice(question.soundAnimal);speaker.classList.remove('invite-tap');speaker.classList.add('listening');this.delay(()=>speaker.classList.remove('listening'),1000);},'listen-orb');
      speaker.setAttribute('aria-label','Listen to the animal sound');
      const icon=element('span','speaker-icon','♪');icon.setAttribute('aria-hidden','true');speaker.append(icon,element('span','listen-label','Listen'));
      this.listenButton=speaker;subject.append(speaker,element('p','subject-caption','Tap to hear it again'));
    }else if(this.activity.kind==='cycle'){
      const strip=element('div','growth-sequence');
      question.steps.forEach((id,index)=>{const spot=element('div','growth-step'+(index===question.slotIndex?' empty-step':''));
        if(index===question.slotIndex){spot.textContent='?';spot.setAttribute('aria-label','Missing picture');}
        else spot.append(this.image(id));strip.append(spot);if(index<question.steps.length-1)strip.append(element('span','growth-arrow','→'));
      });
      subject.append(strip,element('p','subject-caption','A little life, growing bigger'));
    }else{
      subject.append(this.image(question.soundAnimal,'subject-animal'),element('p','subject-caption',ANIMALS[question.soundAnimal].name));
      if(this.activity.kind==='food'){
        const request=element('div','snack-request');request.setAttribute('aria-label','Requested snack: '+labelFor(question.answer));
        request.append(this.image(question.answer),element('span','',labelFor(question.answer)));subject.append(request);
      }
    }
  }
  pick(id,button){
    if(this.locked||this.activeScreen!=='question')return;
    const result=chooseAnswer(this.round,id);if(!result.accepted)return;this.round=result.round;
    this.choiceButtons.forEach(b=>b.classList.remove('try-again','help-glow'));
    if(!result.correct){
      sfx.nope();button.classList.add('try-again');this.feedback.textContent='Let’s try another picture.';
      if(this.round.wrongOnQuestion>=2)this.hint();this.save();return;
    }
    this.locked=true;this.pendingNext=true;this.stopAudio();button.classList.add('correct');button.querySelector('.choice-mark').textContent='✓';
    this.choiceButtons.forEach(b=>{b.disabled=true;});
    this.progress=discoverAnimal(this.progress,this.question.soundAnimal);this.feedback.textContent='Yes! '+labelFor(id)+'.';
    sfx.yay();this.announce('You found it! '+labelFor(id));
    this.delay(()=>this.advance(),1100);
  }
  advance(){
    this.pendingNext=false;
    if(this.round.questionIndex<2){this.round={...this.round,questionIndex:this.round.questionIndex+1,wrongOnQuestion:0};this.save();this.render();}
    else{
      this.progress=recordRoundResult(completeLevel(this.progress,LEVEL_IDS[this.round.activityIndex]),this.round.mistakes);
      this.reward();this.save();
    }
  }
  hint(quiet=false){
    if(this.locked||this.activeScreen!=='question')return;
    const right=this.choiceButtons.find(b=>b.dataset.choice===this.question.answer);right?.classList.add('help-glow');
    if(!quiet){this.feedback.textContent='Try the glowing picture.';this.say('Try the glowing picture.');}
  }
  reward(){
    this.activeScreen='reward';this.clearTimers();this.stopAudio();this.root.replaceChildren();
    const wrap=element('section','animal-reward');
    wrap.append(element('div','reward-stars','✦  ✦  ✦'),element('p','activity-eyebrow','A LOVELY LITTLE ADVENTURE'),element('h1','reward-title','You did it!'));
    const friend=this.round.questions.at(-1).soundAnimal;wrap.append(this.image(friend,'reward-animal'));
    wrap.append(element('p','reward-copy',`You helped the ${WORLD[this.activity.world].name.replace('The ','')} friends.`));
    const next=ACTIVITIES[this.progress.nextLevelIndex];
    wrap.append(this.button('Keep playing  →',()=>{this.round=makeRound(this.progress.nextLevelIndex);this.render();this.save();},'next-adventure'));
    wrap.append(element('p','next-preview','Next: '+next.title));
    wrap.append(this.button(`Your animals · ${this.progress.discovered.length}`,()=>this.collection(),'collection-button'));
    this.root.append(wrap);this.announce('You did it! Choose Keep playing for another adventure.');
    wrap.querySelector('.next-adventure').focus({preventScroll:true});
  }
  collection(){
    const panel=element('dialog','animal-dialog collection-dialog');panel.setAttribute('aria-label','Your animal collection');
    panel.append(element('h2','', 'Your animal friends'));
    const grid=element('div','collection-grid');
    this.progress.discovered.forEach(id=>{const card=element('div','collection-card');card.append(this.image(id),element('span','',ANIMALS[id].name));grid.append(card);});
    panel.append(grid,this.button('Back to the adventure',()=>{panel.close();panel.remove();},'next-adventure'));
    this.root.append(panel);panel.showModal();panel.addEventListener('close',()=>panel.remove(),{once:true});
  }
  pause(){
    if(this.root.querySelector('dialog[open]')||this.activeScreen!=='question')return;
    this.clearTimers();this.stopAudio();
    const dialog=element('dialog','animal-dialog');dialog.setAttribute('aria-label','Game paused');dialog.append(element('p','pause-symbol','Ⅱ'),element('h2','','Take your time'));
    const resume=()=>{dialog.close();dialog.remove();if(this.pendingNext)this.advance();else this.render();};
    dialog.append(this.button('Back to play  ▶',resume,'next-adventure'));dialog.addEventListener('cancel',event=>{event.preventDefault();resume();});
    this.root.append(dialog);dialog.showModal();this.save();
  }
  destroy(){this.destroyed=true;this.clearTimers();this.stopAudio();document.removeEventListener('visibilitychange',this.visibility);this.root?.remove();this.live?.remove();}
}

window.run=async()=>{app?.destroy();app=new AnimalPlay();window.setGameMuted=muted=>app.setMuted(muted);await app.init();};
