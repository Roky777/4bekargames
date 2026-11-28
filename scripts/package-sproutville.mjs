import {createHash} from 'node:crypto';
import {mkdir,copyFile,cp,rm,readFile,writeFile,readdir} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';import {fileURLToPath} from 'node:url';import {spawnSync} from 'node:child_process';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),source=resolve(root,'games/sproutville'),out=resolve(root,'dist/sproutville');
await rm(out,{recursive:true,force:true});await rm(resolve(root,'dist/sproutville.zip'),{force:true});await mkdir(out,{recursive:true});await mkdir(resolve(out,'src'),{recursive:true});
for(const file of ['index.html','garden.js','garden.css'])await copyFile(resolve(source,file),resolve(out,file));
for(const file of ['garden-state.js','painted-atlas.js','farm-economy.js','farm-game.js','hill-drive.js','hill-view.js','farm-audio.js','farm-orders.js','farm-scenes.js','crop-care.js','homestead-state.js','homestead-view.js','homestead-game.js','picture-guide.js','farm-focus.js','farm-world-state.js','farm-world-view.js','farm-world-game.js'])await copyFile(resolve(source,'src',file),resolve(out,'src',file));
await cp(resolve(source,'assets'),resolve(out,'assets'),{recursive:true});
await copyFile(resolve(source,'STANDALONE.md'),resolve(out,'README.md'));await copyFile(resolve(source,'ASSET_PROMPTS.md'),resolve(out,'ASSET_PROMPTS.md'));
for(const file of ['index.html','garden.js','garden.css','src/garden-state.js','src/painted-atlas.js','src/farm-economy.js','src/farm-game.js','src/hill-drive.js','src/hill-view.js','src/farm-audio.js','src/farm-orders.js','src/farm-scenes.js','src/crop-care.js','src/homestead-state.js','src/homestead-view.js','src/homestead-game.js','src/picture-guide.js','src/farm-focus.js','src/farm-world-state.js','src/farm-world-view.js','src/farm-world-game.js']){const text=await readFile(resolve(out,file),'utf8');if(text.includes('../../shared')||text.includes('../../assets')||text.includes('astrocade'))throw Error('External game dependency: '+file);}
// A release must load one consistent module graph even when a previous farm was cached.
const releaseFiles=['index.html','garden.js','garden.css',...(await readdir(resolve(out,'src'))).filter(f=>f.endsWith('.js')).sort().map(f=>'src/'+f)];
const releaseHash=createHash('sha256');for(const file of releaseFiles)releaseHash.update(await readFile(resolve(out,file)));const release=releaseHash.digest('hex').slice(0,12);
for(const file of releaseFiles){let body=await readFile(resolve(out,file),'utf8');if(file.endsWith('.js'))body=body.replace(/((?:from\s*|import\s*\()\s*['"])(\.{1,2}\/[^'"]+\.js)(['"])/g,(_,prefix,path,quote)=>prefix+path+'?v='+release+quote);if(file==='index.html')body=body.replace(/(garden\.(?:js|css))(["'])/g,'$1?v='+release+'$2');await writeFile(resolve(out,file),body);}
await writeFile(resolve(out,'build-info.json'),JSON.stringify({release},null,2)+'\n');
const zip=spawnSync('zip',['-qr','sproutville.zip','sproutville'],{cwd:resolve(root,'dist'),encoding:'utf8'});if(zip.status!==0)throw Error(zip.stderr);console.log('Created dist/sproutville/ and dist/sproutville.zip — independent static game, no hub or external runtime required.');
