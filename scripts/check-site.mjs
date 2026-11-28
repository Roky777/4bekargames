import { readdir, readFile, stat } from 'node:fs/promises';
import { resolve, dirname, extname, relative } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { GAMES } from '../shared/catalog.js';
const root = fileURLToPath(new URL('../',import.meta.url));
let checked = 0;
async function exists(path) { try { const s=await stat(path); return s.isFile()&&s.size>0; } catch {return false;} }
async function walk(folder) { const results=[]; for(const entry of await readdir(folder,{withFileTypes:true})){if(entry.name.startsWith('.')||entry.name==='node_modules')continue;const path=resolve(folder,entry.name);if(entry.isDirectory())results.push(...await walk(path));else results.push(path);}return results; }
for(const game of GAMES){
  const folder=resolve(root,'games',game.id), assets=JSON.parse(await readFile(resolve(folder,'asset_map.json'),'utf8'));
  for(const [id,asset]of Object.entries(assets))for(const key of ['url','opus_url'])if(asset[key]){
    if(/^(https?:)?\/\//.test(asset[key]))throw Error(`${game.id}/${id} still depends on a remote asset`);
    const path=resolve(folder,asset[key]);if(!path.startsWith(root)||!await exists(path))throw Error(`Missing local asset ${game.id}/${id}`);checked++;
  }
  for(const id of [game.background,...game.characters])if(!assets[id])throw Error(`Missing cover art: ${id}`);
  const html=await readFile(resolve(folder,'index.html'),'utf8');
  if(!html.includes(game.id==='sproutville'?'./garden.js':'../../shared/boot.js'))throw Error(`Standalone boot missing: ${game.id}`);
}
const paths=(await walk(root)).filter(path=>['.js','.mjs','.html','.css'].includes(extname(path))&&!path.includes('/assets/vendor/'));
for(const path of paths){
  const source=await readFile(path,'utf8');
  if(['.js','.mjs'].includes(extname(path))){
    const result=spawnSync(process.execPath,['--check',path],{encoding:'utf8'});if(result.status!==0)throw Error(result.stderr);
    for(const match of source.matchAll(/(?:from\s*|import\s*)['"](\.[^'"]+)['"]/g))if(!await exists(resolve(dirname(path),match[1].split(/[?#]/)[0])))throw Error(`Broken import ${relative(root,path)} -> ${match[1]}`);
  }
  if(extname(path)==='.html')for(const match of source.matchAll(/(?:src|href)="(\.[^"?#]+)(?:[?#][^"]*)?"/g))if(!await exists(resolve(dirname(path),match[1]))&&match[1]!== './')throw Error(`Broken page reference ${relative(root,path)} -> ${match[1]}`);
}
for(const file of ['animals.png','happy.png','jungle.png','pond.png','props.png','decorations.png','food.png','kitchen.png'])if(!await exists(resolve(root,'assets/animal-park',file)))throw Error('Missing game art '+file);
console.log(`Verified ${GAMES.length} games, ${checked} local asset references, JavaScript syntax, module imports, and page links.`);
