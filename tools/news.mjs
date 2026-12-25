/* Helper for the News tab's daily edition, data/news.json.
   node tools/news.mjs list [hours]   recent ESPN and MMA Junkie stories to choose from (default 48)
   node tools/news.mjs text URL       the text of an MMA Junkie story, to get the facts right
   node tools/news.mjs check          checks data/news.json and updates news.js's stamp in index.html
   MMA Junkie's stories come from Yahoo Sports, which carries them in full */
import fs from 'fs';import path from 'path';import {createHash} from 'crypto';import {execFileSync} from 'child_process';import {fileURLToPath} from 'url';
const root=path.join(path.dirname(fileURLToPath(import.meta.url)),'..'),at=f=>path.join(root,f),[cmd,arg]=process.argv.slice(2);
const get=u=>execFileSync('curl',['-sSfL','-m','40',u],{encoding:'utf8',maxBuffer:3e7});
const un=s=>s.replace(/^<!\[CDATA\[|\]\]>$/g,'').replace(/&#(\d+);/g,(_,n)=>String.fromCodePoint(n)).replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&amp;/g,'&').trim();
const espn=()=>JSON.parse(get('https://site.api.espn.com/apis/site/v2/sports/mma/ufc/news?limit=40')).articles.filter(a=>a.type!=='Media').map(a=>({src:'ESPN',at:a.published,h:a.headline,d:a.description||'',url:a.links?.web?.href}));
const junkie=()=>[...get('https://sports.yahoo.com/mma/rss/').matchAll(/<item>([\s\S]*?)<\/item>/g)].map(([,x])=>{const t=k=>un(new RegExp(`<${k}[^>]*>([\\s\\S]*?)</${k}>`).exec(x)?.[1]||'');return{by:t('source'),src:'MMA Junkie',at:new Date(t('pubDate')).toISOString(),h:t('title'),d:t('description'),url:t('link'),text:t('content:encoded')}}).filter(s=>/mma ?junkie/i.test(s.by));
if(cmd==='list'){const from=Date.now()-(+arg||48)*36e5;for(const[n,f]of[['ESPN',espn],['MMA Junkie',junkie]]){let l;try{l=f()}catch(e){console.log(`\n${n}: COULDN'T BE READ (${String(e.message).split('\n')[0]})`);process.exitCode=1;continue}
 l=l.filter(s=>Date.parse(s.at)>from);console.log(`\n${n}: ${l.length}`);for(const s of l)console.log(`- ${s.at.slice(0,16)} ${s.h}\n    ${s.d}\n    ${s.url}`)}}
else if(cmd==='text'){const s=junkie().find(s=>s.url===arg);console.log(s?un(s.text.replace(/<[^>]+>/g,' ')).replace(/\s+/g,' '):'Not in the feed');if(!s)process.exitCode=1}
else if(cmd==='check'){const n=JSON.parse(fs.readFileSync(at('data/news.json'),'utf8')),bad=[],say=(ok,m)=>{if(!ok)bad.push(m)};
 say(/Z$/.test(n.made||'')&&Math.abs(Date.now()-Date.parse(n.made))<864e5,'made must be the time now, in UTC');say(n.briefs?.length>=3&&n.briefs.length<=5,'3 to 5 briefs');const all=[n.lead,...(n.briefs||[])];say(new Set(all.map(s=>s?.url)).size===all.length,'the same story is in twice');
 all.forEach((s,i)=>{const w=i?`brief ${i}`:'lead';say(s?.h&&s.h.length<=(i?60:42),`${w}: headline missing or too long`);say(/^\d{4}-\d\d-\d\d$/.test(s?.at||''),`${w}: at must be YYYY-MM-DD`);
  say(s?.src==='ESPN'&&/^https:\/\/www\.espn\.com\//.test(s.url)||s?.src==='MMA Junkie'&&/^https:\/\/sports\.yahoo\.com\/mma\/articles\//.test(s.url),`${w}: source and link don't match`)});
 say(n.lead?.d&&n.lead.d.length<=110,'lead: one sentence of up to 110 characters');say(Array.isArray(n.lead?.who)&&n.lead.who.length<=2,'lead: who is a list of up to two names');
 if(n.lead?.who){const L=fs.readFileSync(at('looks.js'),'utf8');for(const x of n.lead.who){const id=x.replace(/ł/g,'l').replace(/Ł/g,'L').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');if(!L.includes(`'${id}':`))console.log(`Note: ${x} hasn't been drawn, so he won't be in the picture`)}}
 if(bad.length){console.error(bad.join('\n'));process.exit(1)}
 const h=fs.readFileSync(at('index.html'),'utf8'),v=createHash('sha1').update(fs.readFileSync(at('news.js'))).digest('hex').slice(0,8),q=h.replace(/news\.js\?v=\w+/,'news.js?v='+v);if(q!==h){fs.writeFileSync(at('index.html'),q);console.log('index.html stamp updated')}console.log('data/news.json is fine')}
else{console.error('Use list, text or check');process.exitCode=1}
