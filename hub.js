import {loadParkArt} from './games/animal-mayhem/src/parkArt.js';
await loadParkArt(['animals','park','farm-items']);
import {backdrop,animal,tree,oval,line,text} from './games/animal-mayhem/src/parkArt.js';
import {ITEM_FRAMES} from './games/sproutville/src/painted-atlas.js';
import { GAMES, gameAssets } from './shared/catalog.js';

const grid = document.getElementById('games');
const loadImage=src=>new Promise((resolve,reject)=>{const image=new Image();image.onload=()=>resolve(image);image.onerror=reject;image.src=src;});
function fillCover(ctx,image){const scale=Math.max(1000/image.width,500/image.height);ctx.drawImage(image,(1000-image.width*scale)/2,(500-image.height*scale)/2,image.width*scale,image.height*scale);}
function atlasObject(ctx,image,id,x,y,width,height){const [sx,sy,sw,sh]=ITEM_FRAMES[id],scale=Math.min(width/sw,height/sh);ctx.drawImage(image,sx,sy,sw,sh,x-sw*scale/2,y-sh*scale/2,sw*scale,sh*scale);}
for (const game of GAMES) {
  const link = document.createElement('a');
  link.className = `game-card ${game.color}`;
  link.href = game.id==='sproutville'?'./games/sproutville/index.html':`./play.html?game=${game.id}`;
  link.setAttribute('aria-label', `Play ${game.name}`);
  const art = document.createElement('div'); art.className = 'card-art'; art.setAttribute('aria-hidden','true');
  const copy = document.createElement('div'); copy.className = 'card-content';
  const title = document.createElement('h3'); title.textContent = game.name;
  const arrow = document.createElement('span'); arrow.className = 'play-arrow'; arrow.textContent = '▶'; arrow.setAttribute('aria-hidden','true');
  copy.append(title, arrow); link.append(art, copy); grid.append(link);
  if (game.id === 'animal-mayhem') {
    const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=500;canvas.className='cartoon-cover';
    const ctx=canvas.getContext('2d');backdrop(ctx,'farm',1000,500,0);tree(ctx,125,360,.75);animal(ctx,'cow',410,335,115,0,true);animal(ctx,'pig',670,350,110,0,true);animal(ctx,'duck',855,370,75,0,true);art.append(canvas);
    continue;
  }
  gameAssets(game).then(async asset => {
    if(game.id==='sproutville'||game.id==='clock-calendar'){
      const canvas=document.createElement('canvas');canvas.width=1000;canvas.height=500;canvas.className='cartoon-cover';art.append(canvas);const ctx=canvas.getContext('2d');
      ctx.fillStyle=game.id==='sproutville'?'#89df43':'#8ddcf5';ctx.fillRect(0,0,1000,500);
      const bg=await loadImage(asset(game.background));fillCover(ctx,bg);
      if(game.id==='sproutville'){
        const atlas=await loadImage(asset('sv_items'));
        atlasObject(ctx,atlas,'pot',480,420,230,180);atlasObject(ctx,atlas,'sunflower-tall',480,240,250,330);
        atlasObject(ctx,atlas,'water',770,340,245,260);atlasObject(ctx,atlas,'seed-packet',210,360,195,235);
      }else{
        oval(ctx,360,270,174,174,'#ffca55','#263555',7);oval(ctx,360,270,149,149,'#fffdf0','#263555',5);
        for(let n=1;n<=12;n++){const a=n*Math.PI/6;text(ctx,n,360+Math.sin(a)*119,270-Math.cos(a)*119,26,'#263555');}
        line(ctx,[[360,270],[302,213]],'#f36c50',15);line(ctx,[[360,270],[417,171]],'#2c91ef',11);oval(ctx,360,270,12,12,'#263555');
        const cake=await loadImage(asset('cupcake'));const scale=Math.min(300/cake.width,330/cake.height);ctx.drawImage(cake,720-cake.width*scale/2,295-cake.height*scale/2,cake.width*scale,cake.height*scale);
      }
      return;
    }
    const images = [[game.background,'landscape'], ...game.characters.map(id => [id,'character'])];
    for (const [id, cls] of images) {
      const src = asset(id); if (!src) continue;
      const image = document.createElement('img'); image.src = src; image.alt = ''; image.className = cls; image.decoding = 'async';
      image.loading = game.id === 'animal-mayhem' ? 'eager' : 'lazy';
      art.append(image);
    }
  }).catch(error => console.warn('Artwork unavailable', game.id, error));
}
