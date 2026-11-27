import {isAudioMuted} from './audio.js';
export function stopNarration(){try{window.speechSynthesis?.cancel();}catch{}}
export function say(text){if(isAudioMuted()||!text||!window.speechSynthesis||!window.SpeechSynthesisUtterance)return;try{stopNarration();const speech=new SpeechSynthesisUtterance(text);const voices=window.speechSynthesis.getVoices();speech.voice=voices.find(v=>v.lang==='en-US'&&v.localService)||voices.find(v=>v.lang?.startsWith('en'))||null;speech.lang=speech.voice?.lang||'en-US';speech.rate=.88;speech.pitch=1.06;window.speechSynthesis.speak(speech);}catch{}}

if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(document.hidden)stopNarration();});
