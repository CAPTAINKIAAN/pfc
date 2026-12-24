/* Helper for drawing fighters. Rules and words: tools/LOOKS.md
   node tools/looks.mjs todo [days] [from]   men on cards from today (or from a YYYY-MM-DD) to that many days later (default 7) who have no look yet
   node tools/looks.mjs check                checks every look uses words faceoff.js knows
   node tools/looks.mjs stamp                updates index.html so browsers fetch the new looks.js, prints.js and faceoff.js */
import fs from 'fs';import path from 'path';import {createHash} from 'crypto';import {fileURLToPath} from 'url';
const at=f=>path.join(path.dirname(fileURLToPath(import.meta.url)),'..',f),read=f=>fs.readFileSync(at(f),'utf8');
globalThis.window={};(0,eval)(read('looks.js'));const LOOKS=window.LOOKS;globalThis.document={};(0,eval)(read('prints.js'));(0,eval)(read('tattoos.js'));
const slug=s=>s.replace(/ł/g,'l').replace(/Ł/g,'L').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,80);
const[cmd,a,b]=process.argv.slice(2);
if(cmd==='todo'){
 const from=b||new Date().toISOString().slice(0,10),to=new Date(Date.parse(from)+(+(a??7))*864e5).toISOString().slice(0,10),seen=new Set();
 for(const e of JSON.parse(read('data/ufc.json')).events){if(e.date<from||e.date>to)continue;
  const l=e.bouts.filter(x=>!/women/i.test(x.div||'')).flatMap(x=>[x.a,x.b].map(n=>({n,d:x.div}))).filter(x=>{const id=slug(x.n);if(LOOKS[id]||seen.has(id))return false;seen.add(id);return true});
  console.log(`${e.date} ${e.name}: ${e.bouts.length?l.length?l.length+' to draw':'everyone is drawn':'no fights announced yet'}`);for(const x of l)console.log(`  ${slug(x.n)} | ${x.n} | ${x.d||''}`)}
 console.log(seen.size?`TO DRAW: ${seen.size}`:'NOTHING TO DRAW')}
else if(cmd==='check'){
 const TONES='pale fair tan olive brown dark'.split(' '),W={hair:'buzz low crop crop2 high swept swept2 thick bangs caesar box afro bigafro twists curltop mop tousle rows tail streak bald thin brush pomp slick curls shag long wave longcurl dreads braids topbraids peak skin lineup recede tight choppy shaved mullet surfer cornrows',
  beard:'0 stubble short full long longred strap straplong goatee goatlong thin chin stache sharp tash van patchy curtain chinstrap wiry brush',build:'lean mid big heavy',shp:'plain band slash fleck stars short'},
  I={chest:'numbers scorpion shield diamond runes script beast letters birds stars sun wings full all colour half mask sword',belly:'1 2 3 4 5',neck:'1 2',legs:'1',cheek:'1',wrist:'1'},
  O={face:'oval long narrow square wide round diamond lantern',eyes:'open deep narrow wide almond droop squint',brows:'normal thin soft thick low angry arch tilt',nose:'normal straight long hook broad flat bent small',mouth:'normal thin full down smirk smile grin open',ear:'big small'},MARKS='hollow lines brow bags flush freckle'.split(' '),BOD='sh wa nk arm leg abs fat'.split(' '),
  K='face eyes brows nose mouth ear marks lip crown red px bod fur fc t hair hc hh brow beard bc build h ears eye sh shp chair smile ink print box'.split(' '),hex=/^#[0-9a-f]{6}$/i,bad=[];
 for(const[id,f]of Object.entries(LOOKS)){const no=m=>bad.push(`${id}: ${m}`);if(f.print&&!window.Prints.has(f.print))no(`no print called ${f.print} in prints.js`);
  for(const k in f)if(!K.includes(k))no(`unknown setting ${k}`);
  if(!String(f.t).split('-').every(x=>TONES.includes(x)))no(`t "${f.t}"`);for(const k in O)if(f[k]!==undefined&&!O[k].split(' ').includes(f[k]))no(`${k} "${f[k]}"`);
  for(const m of(f.marks||'').split(' ').filter(Boolean))if(!MARKS.includes(m))no(`marks "${m}"`);for(const k in f.bod||{})if(!BOD.includes(k)||typeof f.bod[k]!=='number')no(`bod ${k}`);
  for(const k in W)if(!W[k].split(' ').includes(String(f[k])))no(`${k} "${f[k]}"`);
  if(f.ink?.art&&!window.Tattoos.has(f.ink.art))no(`no tattoos called ${f.ink.art} in tattoos.js`);
  for(const k of['near','far'])if(f.ink?.[k]){const[a,b]=f.ink[k].split(' ');if(!window.Tattoos.tiles.includes(a)||b&&!['up','low'].includes(b))no(`ink ${k} "${f.ink[k]}"`)}
  for(const k in f.ink||{})if(!['art','near','far'].includes(k)&&!(I[k]||'').split(' ').includes(String(f.ink[k])))no(`ink ${k} "${f.ink[k]}"`);
  for(const k of['hc','hh','bc','brow','eye'])if((k==='hc'||f[k]!==undefined)&&!hex.test(f[k]))no(`${k} "${f[k]}"`);
  if(!Array.isArray(f.sh)||f.sh.length!==2||!f.sh.every(x=>hex.test(x)))no('sh needs two colours');if(!(f.h>=.9&&f.h<=1.1))no(`h ${f.h}`)}
 console.log(bad.length?bad.join('\n'):`${Object.keys(LOOKS).length} looks, all fine`);process.exitCode=bad.length?1:0}
else if(cmd==='stamp'){let h=read('index.html');for(const f of['looks.js','prints.js','tattoos.js','faceoff.js']){const v=createHash('md5').update(fs.readFileSync(at(f))).digest('hex').slice(0,8),n=h.split(f+'?v=').length-1;if(n!==1)throw Error(`${f} is in index.html ${n} times`);h=h.replace(new RegExp(f.replace('.','\\.')+'\\?v=\\w+'),f+'?v='+v)}fs.writeFileSync(at('index.html'),h);console.log('index.html updated')}
else{console.error('Use todo, check or stamp');process.exitCode=1}
