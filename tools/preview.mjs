/* Draws fighters to a picture so you can compare them with their photos.
   node tools/preview.mjs OUT.png id id ...        needs Playwright with Chromium */
import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';import {createRequire} from 'module';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),[out,...ids]=process.argv.slice(2);
let pw;for(const p of[import.meta.url,'/opt/node-tools/x.js'])try{pw=createRequire(p)('playwright');break}catch{}
if(!pw||!out||!ids.length){console.error(pw?'Usage: node tools/preview.mjs OUT.png id id ...':'Playwright isn’t installed');process.exit(1)}
const b=await pw.chromium.launch(),p=await b.newPage({viewport:{width:1960,height:900}}),bad=[];p.on('pageerror',e=>bad.push(e.message));
await p.setContent('<body style="margin:0;background:#78828c;font:15px sans-serif;color:#fff"><div id="g" style="display:grid;grid-template-columns:repeat(6,324px);gap:2px;width:max-content;padding:4px"></div>');
for(const f of['prints.js','tattoos.js','looks.js','faceoff.js'])await p.addScriptTag({content:fs.readFileSync(path.join(root,f),'utf8')});
const miss=await p.evaluate(ids=>{const miss=[];for(const id of ids){if(!Faceoff.has(id)){miss.push(id);continue}const s=Faceoff.sprite(id,'a'),c=document.createElement('canvas'),d=document.createElement('div');c.width=324;c.height=468;const g=c.getContext('2d');g.imageSmoothingEnabled=false;g.drawImage(s,2,0,108,156,0,0,324,468);d.textContent=id;d.append(c);document.getElementById('g').append(d)}return miss},ids);
if(miss.length)console.log('Not in looks.js:',miss.join(', '));if(bad.length)console.log('Errors:',bad.join('; '));
await(await p.$('#g')).screenshot({path:out});await b.close();console.log('wrote',out);
