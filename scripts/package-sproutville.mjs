import {mkdir,copyFile,cp,rm,readFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';import {fileURLToPath} from 'node:url';import {spawnSync} from 'node:child_process';
const root=resolve(dirname(fileURLToPath(import.meta.url)),'..'),source=resolve(root,'games/sproutville'),out=resolve(root,'dist/sproutville');
await rm(out,{recursive:true,force:true});await rm(resolve(root,'dist/sproutville.zip'),{force:true});await mkdir(out,{recursive:true});await mkdir(resolve(out,'src'),{recursive:true});
for(const file of ['index.html','garden.js','garden.css'])await copyFile(resolve(source,file),resolve(out,file));
for(const file of ['garden-state.js','painted-atlas.js','farm-economy.js','farm-game.js','hill-drive.js','hill-view.js','farm-audio.js','farm-orders.js','farm-scenes.js','crop-care.js'])await copyFile(resolve(source,'src',file),resolve(out,'src',file));
await cp(resolve(source,'assets'),resolve(out,'assets'),{recursive:true});
await copyFile(resolve(source,'STANDALONE.md'),resolve(out,'README.md'));await copyFile(resolve(source,'ASSET_PROMPTS.md'),resolve(out,'ASSET_PROMPTS.md'));
for(const file of ['index.html','garden.js','garden.css','src/garden-state.js','src/painted-atlas.js','src/farm-economy.js','src/farm-game.js','src/hill-drive.js','src/hill-view.js','src/farm-audio.js','src/farm-orders.js','src/farm-scenes.js','src/crop-care.js']){const text=await readFile(resolve(out,file),'utf8');if(text.includes('../../shared')||text.includes('../../assets')||text.includes('astrocade'))throw Error('External game dependency: '+file);}
const zip=spawnSync('zip',['-qr','sproutville.zip','sproutville'],{cwd:resolve(root,'dist'),encoding:'utf8'});if(zip.status!==0)throw Error(zip.stderr);console.log('Created dist/sproutville/ and dist/sproutville.zip — independent static game, no hub or external runtime required.');
