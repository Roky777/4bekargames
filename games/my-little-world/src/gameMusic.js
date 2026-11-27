// One quiet background track. Playback is always gesture-started and respects mute/visibility.
export class GameMusic {
 constructor(lib,{volume=.13,enabled=true,AudioClass=globalThis.Audio}={}){this.enabled=enabled;this.visible=true;this.unlocked=false;this.destroyed=false;this.volume=Math.max(0,Math.min(.3,Number(volume)||0));this.ducked=false;this.timer=null;this.pending=false;this.retryRequested=false;this.audio=null;const asset=lib?.getAsset?.('healthy_world_playful_theme_v3');if(asset?.url&&AudioClass){this.audio=new AudioClass(asset.url);this.audio.loop=true;this.audio.preload='auto';this.audio.volume=this.volume;}}
 unlock(){if(this.destroyed)return;this.unlocked=true;this.sync();}
 configure({enabled=this.enabled,volume=this.volume}={}){this.enabled=Boolean(enabled);this.volume=Math.max(0,Math.min(.3,Number(volume)||0));this.sync();}
 setVisible(visible){this.visible=Boolean(visible);this.sync();}
 duckFor(ms=3000){clearTimeout(this.timer);this.ducked=true;this.sync();this.timer=setTimeout(()=>{this.ducked=false;this.timer=null;this.sync();},Math.max(0,ms));}
 sync(){const a=this.audio;if(!a||this.destroyed)return;a.volume=this.volume*(this.ducked?.22:1);if(!this.enabled||!this.visible||!this.unlocked||this.volume===0){this.retryRequested=false;a.pause();return;}if(!a.paused)return;if(this.pending){this.retryRequested=true;return;}this.pending=true;try{Promise.resolve(a.play()).catch(()=>{}).finally(()=>{this.pending=false;const retry=this.retryRequested;this.retryRequested=false;if(!this.enabled||!this.visible||this.destroyed)a.pause();else if(retry&&a.paused)this.sync();});}catch{this.pending=false;}}
 destroy(){this.destroyed=true;clearTimeout(this.timer);if(this.audio){this.audio.pause();this.audio.removeAttribute?.('src');this.audio.load?.();}this.audio=null;}
}
