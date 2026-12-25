/* Daily: runs the games by the day. Every game has a new puzzle at midnight UK time, named after its date, such as 2026-12-26-d, and at the end
   of the day everyone's results in all the games are put together: first place overall earns 2 league points, second 1 and everyone else 0.
   data/daily/{date}.json is that day's Deep Cut questions. data/daily/locked/{month}.json holds the other games' answers, locked with a key only the
   host's account can read: the host's page unlocks them and loads the next three weeks into Firebase, one day at a time.
   A day's goes open at midnight UTC, which is when the security rules close it, so in British Summer Time its results come in at 1am.
   Every page works out the points itself, and the host's page saves them in league/games, so a day counts even if the host hasn't been on.
   To add a game: put a line in GAMES, and give the game tally(id), which resolves to {player: score}. A higher score is better, and 0 or no score earns nothing.
   A game with own keeps its puzzles apart from the others: its year is in data/daily/{k}/{month}.json, locked with the same key, its guests' puzzles are in
   data/guest/{k}.json, and own is its collection in Firebase, where {own}/{day} is the mark that a day is loaded. load(id, entry) says what to save for a day. */
(function(root){
const FIRST='2026-12-26',LAST='2027-12-31',AHEAD=21,SHOWN=14,DAY=864e5;
/* from is the first day a game counts, and own is explained above */
const GAMES=[{k:'trivia',name:'Deep Cut',of:()=>root.Trivia},{k:'sprawl',name:'Sprawl',of:()=>root.Sprawl},{k:'walkout',name:'Walkout',of:()=>root.Walkout},{k:'throw',name:'Throw',of:()=>root.Throw},{k:'chain',name:'Chain Wrestling',own:'routes',from:'2026-12-26',of:()=>root.Chain},
 {k:'rewind',name:'Rewind',own:'tapes',from:'2026-12-26',of:()=>root.Rewind},{k:'scramble',name:'Scramble',own:'fences',from:'2026-12-26',of:()=>root.Scramble}];
/* places in one game, only used to put the games together, and then the day's league points. Ties share the higher place, and the next one is skipped */
const PLACES=[3,2,1],POINTS=[2,1];
const rank=(s,pts)=>{const l=Object.entries(s).filter(x=>x[1]>0),o={};for(const[m,v]of l){const p=pts[l.filter(x=>x[1]>v).length];if(p)o[m]=p}return o};
/* scores is {game: {player: score}}. r is each game's places, t each player's total and w the league points */
const settle=scores=>{const r={},t={};for(const[k,s]of Object.entries(scores)){r[k]=rank(s,PLACES);for(const[m,p]of Object.entries(r[k]))t[m]=(t[m]||0)+p}return{r,t,w:rank(t,POINTS)}};
/* the date in the UK */
const ukDate=ms=>new Date(ms).toLocaleDateString('en-GB',{timeZone:'Europe/London'}).split('/').reverse().join('-');
const isDay=id=>id.endsWith('-d'),dateOf=id=>id.slice(0,10),move=(d,n)=>new Date(Date.parse(d)+n*DAY).toISOString().slice(0,10),shuts=id=>Date.parse(dateOf(id))+DAY;
const api={FIRST,LAST,GAMES,rank,settle,ukDate,isDay,move,shuts};if(typeof module!=='undefined'){module.exports=api;return}

let X=null,working=false,hold=0,filled='',asking=false;const comp={},old={};
/* last week's sets, from before the games went daily, can still be played until they close, for the points they had */
const WEEK={trivia:'2027-01-03-b',sprawl:'2027-01-03',throw:'2027-01-03'},WEEKSHUT=Date.UTC(2027,0,4);
const today=()=>{const d=ukDate(X.nowMs());return d<FIRST||d>LAST?'':d+'-d'},weekly=k=>WEEK[k]&&X.nowMs()<WEEKSHUT?WEEK[k]:'';
/* which puzzle a game is showing */
const at=k=>{const d=today(),w=weekly(k);return w&&(!d||old[k])?w:d};
/* finished days, newest first */
const closed=(n=SHOWN)=>{const l=[],now=X.nowMs();let d=ukDate(now);if(d>LAST)d=LAST;for(;d>=FIRST&&l.length<n;d=move(d,-1))if(shuts(d)<=now)l.push(d+'-d');return l};
const dayName=(id,o={weekday:'long',day:'numeric',month:'long'})=>new Date(dateOf(id)+'T12:00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',...o});
/* when a day's results open, in UK time */
const opens=id=>+new Date(shuts(id)).toLocaleString('en-GB',{timeZone:'Europe/London',hour:'numeric',hour12:false})%24?'1am':'midnight';
const saved=id=>X.S.games?.weeks?.[id],rec=id=>saved(id)||comp[id]?.w&&comp[id];
const refused=e=>e?.code==='permission-denied',doc=p=>X.db().doc(p);

/* ---------- the points ---------- */
async function work(id){const s={},n={};await Promise.all(GAMES.map(async g=>{if(g.from>dateOf(id))return;const x=await g.of().tally(id,n).catch(e=>{/* the rules for this game aren't published, so nobody can have played it */if(g.own&&refused(e))return{};throw e});s[g.k]=Object.fromEntries(Object.entries(x).filter(([m])=>X.M(m)))}));const{r,w}=settle(s);return{s:X.sid(),w,r,...(Object.keys(n).length?{n}:{})}}
/* finished days this season that the host's page hasn't saved yet */
const missing=()=>{const c=X.cfg().season;return c&&X.S.gamesIn?closed(X.S.owner?60:7).filter(id=>!saved(id)&&dateOf(id)>=c.start):[]};
async function count(){if(asking)return;asking=true;try{let fresh=false;for(const id of missing()){const c=comp[id];if(c&&(c.s===X.sid()||c.wait>Date.now()))continue;
  try{comp[id]=await work(id);fresh=true}catch(e){if(!refused(e))console.warn('daily',e);comp[id]={wait:Date.now()+45000}}}
  if(fresh)X.redraw()}finally{asking=false}}
const steps=(d,sid)=>{const l=[];if(!X)return l;const all={...Object.fromEntries(Object.entries(comp).filter(([,c])=>c.w)),...d?.weeks};for(const[id,x]of Object.entries(all))if(x.s===sid&&Object.keys(x.w).length)l.push({d:dateOf(id),pts:{...x.w}});return l};
const won=(d,sid)=>{const o={};for(const x of steps(d,sid))for(const[m,p]of Object.entries(x.pts))o[m]=(o[m]||0)+p;return o};
/* for the inbox: each finished day of the last week */
const news=()=>X?closed(7).filter(rec).map(id=>{const x=rec(id);return{id,at:shuts(id),day:dayName(id),w:Object.entries(x.w).sort((a,b)=>b[1]-a[1]),man:x.n?.walkout||''}}):[];

/* ---------- the host's page ---------- */
const val=async p=>{const s=await doc(p).get();if(!s.exists&&s.metadata?.fromCache)throw new Error('offline');return s.exists};
const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),unlock=async(s,k)=>{const b=un64(s),c=await crypto.subtle.importKey('raw',Uint8Array.from(k.match(/../g),x=>parseInt(x,16)),'AES-GCM',false,['decrypt']);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},c,b.slice(12))))};
const months={},month=(m,k)=>months[m]??=fetch(`data/daily/${m}.json`).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(j=>unlock(j.x,k)).catch(e=>{delete months[m];throw e});
/* loads the coming days, oldest first and each in one go, so a day is either all there or not there at all. mystery/{id} is the mark that it's in */
async function fill(){const d0=ukDate(X.nowMs());let d=d0<FIRST?FIRST:d0;if(filled===d)return;const l=[];for(let i=0,x=d;i<AHEAD&&x<=LAST;i++,x=move(x,1))l.push(x);if(!l.length||await val('mystery/'+l.at(-1)+'-d')){filled=d;return}
 let k='';for(const x of l){const id=x+'-d';if(await val('mystery/'+id))continue;k=k||(await doc('secrets/sprawl').get()).data()?.k;if(!k)return;const e=(await month('locked/'+x.slice(0,7),k))[x];if(!X.hostFree())return;
  try{await root.League.batch([...root.Sprawl.load(id,e.sprawl),...root.Throw.load(id,e.throw),...await root.Walkout.load(id,e.walkout)])}catch(z){/* another of the host's pages may have just done it */if(!refused(z)||!(await val('mystery/'+id)))throw z}
  if(id===today())for(const g of GAMES)g.of().update()}
 filled=d}
/* the same for a game with its own collection. Until its rules are published Firebase refuses, and it's tried again a few minutes later */
const own={};
async function fillOwn(g){const o=own[g.k]??={d:'',wait:0},t=ukDate(X.nowMs()),d=t<g.from?g.from:t;if(!g.of()||o.d===d||Date.now()<o.wait)return;const l=[],in_=x=>val(`${g.own}/${x}-d`);for(let i=0,x=d;i<AHEAD&&x<=LAST;i++,x=move(x,1))l.push(x);
 try{if(l.length&&!await in_(l.at(-1))){let k='';for(const x of l){if(await in_(x))continue;k=k||(await doc('secrets/sprawl').get()).data()?.k;if(!k)return;const e=(await month(`${g.k}/${x.slice(0,7)}`,k))[x];if(!e)continue;if(!X.hostFree())return;
   try{await root.League.batch(await g.of().load(x+'-d',e))}catch(z){if(!refused(z)||!(await in_(x)))throw z}
   if(x+'-d'===today())g.of().update()}}
  o.d=d}catch(e){o.wait=Date.now()+(refused(e)?180000:60000);if(!refused(e))console.warn('daily '+g.k,e)}}
async function save(){const add={};for(const id of missing())if(comp[id]?.w&&comp[id].s===X.sid())add[id]=comp[id];if(Object.keys(add).length&&X.hostFree())await doc('league/games').set({weeks:{...X.S.games?.weeks,...add}})}
async function host(){if(working||!X.S.owner||!X.hostFree()||Date.now()<hold)return;working=true;try{await fill();await count();if(X.S.gamesIn&&X.cfg().season)await save();for(const g of GAMES)if(g.own)await fillOwn(g)}catch(e){console.warn('daily',e);hold=Date.now()+60000}finally{working=false}}

/* ---------- on the page ---------- */
/* the last finished day, for the Games page: everyone's places, and the points they won */
function board(){const id=closed(1)[0],c=X.cfg().season;if(!id||X.guest()||!c||dateOf(id)<c.start)return'';const x=rec(id),head=`<h3>${dayName(id)}</h3>`;if(!x)return head+'<p class="soft">Adding up the points…</p>';
 const t=m=>GAMES.reduce((a,g)=>a+(x.r[g.k]?.[m]||0),0),l=X.S.managers.map(m=>m.id).sort((a,b)=>(x.w[b]||0)-(x.w[a]||0)||t(b)-t(a)),/* only the games somebody scored in, so the table fits a phone */gs=GAMES.filter(g=>Object.keys(x.r[g.k]||{}).length);if(!l.some(t))return head+'<p class="soft">Nobody played.</p>';
 const place=(k,m)=>{const p=x.r[k][m];return p?['3rd','2nd','1st'][p-1]:'–'};
 return head+`<ol id="dyl" class="${gs.length>4?'wide':''}" style="--n:${gs.length}"><li class="h" aria-hidden="true"><span></span>${gs.map(g=>`<span title="${g.name}">${g.logo||''}</span>`).join('')}<span></span></li>${l.map(m=>{const k=X.skin(m);return`<li class="${k.cls}" style="--c:${k.c}">${k.el}<span class="who">${X.av(m,40)}<span class="nm">${X.plink(m)}</span></span>${gs.map(g=>`<span role="img" aria-label="${g.name}: ${place(g.k,m)}">${place(g.k,m)}</span>`).join('')}<b class="num">${x.w[m]?'+'+x.w[m]:'0'}</b></li>`}).join('')}</ol>`}
/* under a game: the way to last week's set and back, until it closes */
function swap(){const e=X.$('dyo'),k=document.body.dataset.view,on=X.S.synced&&!X.guest()&&today()&&weekly(k);e.hidden=!on;if(on){const t=old[k]?'Go to today’s puzzle':'Play last week’s set, open until 3 January';if(e.textContent!==t)e.innerHTML=`<button type="button">${t}</button>`}}
let seen='',dates='';
/* the rules can go by the time that a page connected to Firebase, so one left open over midnight would be told that the new day is still shut. Firebase
   connects again when it hears that the browser is back online. Midnight counts in the UK (new puzzles) and in UTC (results), and the later tries are
   for clocks that run a little fast */
const renew=()=>root.dispatchEvent(new Event('online')),newDay=()=>{const n=X.nowMs(),d=ukDate(n)+new Date(n).toISOString().slice(0,10);if(d===dates)return;if(dates)for(const t of[0,15,60])setTimeout(renew,t*1000);dates=d};
function update(){if(!X?.S.synced)return;newDay();swap();if(X.S.owner)host();else if(!X.guest())count();const d=today();if(d!==seen){const was=seen;seen=d;if(was)for(const g of GAMES)g.of().update();X.games()}}
function init(x){X=x;X.$('dyo').addEventListener('click',()=>{const k=document.body.dataset.view,g=GAMES.find(g=>g.k===k);if(!g)return;old[k]=!old[k];swap();g.of().update();g.of().show();scrollTo({top:0})});setInterval(update,5000)}
/* a guest's puzzles for today, as {id, trivia, sprawl, throw}. There are 90 days' worth, used in turn */
const GUESTS=90;let gId='',gAsk=null;
const guestDay=()=>{const d=ukDate(X.nowMs());if(gId!==d||!gAsk){gId=d;const n=((Date.parse(d)-Date.parse(FIRST))/DAY%GUESTS+GUESTS)%GUESTS;gAsk=root.Guest.load(String(n).padStart(2,'0')).then(j=>{root.Guest.tidy('guest-'+d);return{id:'guest-'+d,...j}});gAsk.catch(()=>{gAsk=null})}return gAsk};
/* today's guest puzzle for a game with its own file, as {id, ...puzzle} */
const gOwn={};
const guestOf=k=>{const d=ukDate(X.nowMs()),n=((Date.parse(d)-Date.parse(FIRST))/DAY%GUESTS+GUESTS)%GUESTS;gOwn[k]??=fetch(`data/guest/${k}.json`).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(j=>JSON.parse(new TextDecoder().decode(un64(j.x)))).catch(e=>{delete gOwn[k];throw e});return gOwn[k].then(l=>{root.Guest.tidy('guest-'+d);return{id:'guest-'+d,...l[n%l.length]}})};
/* the three games that came with the daily change have nothing to play before the first day, so until then the league plays the guests' puzzles in them, for
   fun. free is true for that and for guests, freeNote is the line under the board, and freeLine takes a player's dot away once they've played */
const early=()=>!!X?.S.synced&&ukDate(X.nowMs())<FIRST,free=()=>!!X&&(X.guest()||early()),freeNote=()=>X.guest()?X.guestNote():'This one’s just for fun. The daily ones start at midnight, and they count for points.',freeLine=(l,done)=>done&&!X.guest()?{on:false,text:'Played, just for fun'}:l;
root.Daily={...api,guestOf,free,freeNote,freeLine,init,update,at,today,closed,dayName,opens,steps,won,news,board,guestDay,guestId:()=>'guest-'+ukDate(X.nowMs()),swap};
})(typeof window!=='undefined'?window:globalThis);
