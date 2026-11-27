// Tiny canvas runtime: fitted portrait playfield, pointer capture and safe-area support.
export const GAME_WIDTH=720,GAME_HEIGHT=1280;
export function createCanvasRuntime({onFrame,onPointer}){
 const holder=document.createElement('div');Object.assign(holder.style,{position:'fixed',left:'env(safe-area-inset-left,0px)',right:'env(safe-area-inset-right,0px)',top:'env(safe-area-inset-top,0px)',bottom:'env(safe-area-inset-bottom,0px)',overflow:'hidden'});document.body.append(holder);
 const canvas=document.createElement('canvas');canvas.width=720;canvas.height=1280;canvas.tabIndex=0;canvas.setAttribute('aria-label','Body and Healthy Habits game');Object.assign(canvas.style,{position:'absolute',left:'50%',top:'50%',transform:'translate(-50%,-50%)',touchAction:'none',userSelect:'none',WebkitUserSelect:'none',display:'block'});holder.append(canvas);
 const resize=()=>{const r=holder.getBoundingClientRect(),s=Math.min(r.width/720,r.height/1280);canvas.style.width=720*s+'px';canvas.style.height=1280*s+'px';};window.addEventListener('resize',resize);resize();
 const ctx=canvas.getContext('2d',{alpha:false});let frameId=0,previous=0,destroyed=false;
 const point=e=>{const r=canvas.getBoundingClientRect();return{x:(e.clientX-r.left)/r.width*720,y:(e.clientY-r.top)/r.height*1280,pointerId:e.pointerId,originalEvent:e};};
 let active=null;const down=e=>{if(active!==null)return;e.preventDefault();active=e.pointerId;try{canvas.setPointerCapture(e.pointerId);}catch{}canvas.focus({preventScroll:true});onPointer('down',point(e));},move=e=>{if(active!==e.pointerId)return;e.preventDefault();onPointer('move',point(e));},end=e=>{if(active!==e.pointerId)return;e.preventDefault();onPointer(e.type==='pointercancel'?'cancel':'up',point(e));try{if(canvas.hasPointerCapture(e.pointerId))canvas.releasePointerCapture(e.pointerId);}catch{}active=null;};
 canvas.addEventListener('pointerdown',down);canvas.addEventListener('pointermove',move);canvas.addEventListener('pointerup',end);canvas.addEventListener('pointercancel',end);
 const blur=()=>{if(active!==null){onPointer('cancel',{x:-1,y:-1,pointerId:active});active=null;}};window.addEventListener('blur',blur);
 const loop=t=>{if(destroyed)return;const dt=previous?Math.min(.11,Math.max(0,(t-previous)/1000)):0;previous=t;onFrame(ctx,dt,t);frameId=requestAnimationFrame(loop);};frameId=requestAnimationFrame(loop);
 return{canvas,destroy(){destroyed=true;cancelAnimationFrame(frameId);window.removeEventListener('resize',resize);window.removeEventListener('blur',blur);holder.remove();}};
}
