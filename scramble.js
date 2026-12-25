/* Scramble: the hard word search. Ten answers are hidden in the cage fence, and the player only gets a clue and a length for each, not the word.
   The last one is the main event and has no clue. One five minute round a day. A found word is taped over like a fighter's glove.
   This file holds the board and the drawing, then the game on the site. Whatever calls Board() says which words are right and keeps what's been found. */
(function(root){
const N=13,SECS=300,GRACE=15;
/* the order in a day: most answers first, then whoever landed their last one with more time left */
const score=(found,left)=>found?found*1000+Math.max(0,Math.min(SECS,Math.floor(left))):0;
/* a line from one square to another, snapped to the nearest of the eight directions and kept on the board. Squares are [row, column] */
function line(a,b){const y=b[0]-a[0],x=b[1]-a[1];if(!x&&!y)return[a];const t=Math.round(Math.atan2(y,x)/(Math.PI/4))*Math.PI/4,dy=Math.round(Math.sin(t)),dx=Math.round(Math.cos(t)),n=Math.max(Math.abs(x),Math.abs(y)),o=[];
 for(let i=0;i<=n;i++){const r=a[0]+dy*i,c=a[1]+dx*i;if(r<0||c<0||r>=N||c>=N)break;o.push([r,c])}return o}
const api={N,SECS,score,line};if(typeof module!=='undefined'){module.exports=api;return}

const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const clock=ms=>{const n=Math.max(0,Math.ceil(ms/1000));return`${n/60|0}:${String(n%60).padStart(2,'0')}`};
const TAPE=[['#d62f45','#ff7583'],['#2a63d4','#7fb0ff']],GOLD=['#f3c04c','#fff0b8'],tape=i=>i===9?GOLD:TAPE[i%2];
/* the logo: an octagon of fence with MMA found in it, taped from corner to corner */
const LOGO=n=>{let p='';const S=36,oct=(x,y,m)=>{const u=Math.abs(x-17.5),v=Math.abs(y-17.5);return u<=18-m&&v<=18-m&&u+v<=25.5-m*1.4},M=['#...#','##.##','#.#.#','#...#','#...#'],A=['.###.','#...#','#####','#...#','#...#'];
 for(let y=0;y<S;y++)for(let x=0;x<S;x++){if(!oct(x,y,0))continue;const d=Math.abs(x-y);let f=!oct(x,y,1.5)?'#0d0820':!oct(x,y,3.5)?'#fff1e0':(x+y)%8===3||(x-y+64)%8===4?'#6a5bb0':'#1a1140';
  if(oct(x,y,3.5)&&d<8)f=d>6?'#8b1a2c':'#d62f45';for(const[o,g]of[[7,M],[16,M],[25,A]])if(g[y-o]?.[x-o]==='#')f='#fff';p+=`<path fill="${f}" d="M${x} ${y}h1v1h-1z"/>`}
 return`<svg class="sml" width="${n}" height="${n}" viewBox="0 0 36 36" shape-rendering="crispEdges" aria-hidden="true">${p}</svg>`};
/* the fence, with the arena behind it: lights in the roof, a dark crowd, and cameras going off when a word lands */
const Q=16,W=N*Q,hash=(x,y)=>{const n=Math.sin(x*12.9898+y*78.233)*43758.5453;return n-Math.floor(n)};
function Fence(cv){cv.width=cv.height=W;const g=cv.getContext('2d'),mk=()=>Object.assign(document.createElement('canvas'),{width:W,height:W}),back=mk(),b=back.getContext('2d'),wire=mk(),w=wire.getContext('2d');
 const G=b.createLinearGradient(0,0,0,W);G.addColorStop(0,'#1c1246');G.addColorStop(.45,'#150d36');G.addColorStop(1,'#0b0620');b.fillStyle=G;b.fillRect(0,0,W,W);
 for(const x of[26,78,130,182]){b.fillStyle='#ffffff09';b.beginPath();b.moveTo(x-4,0);b.lineTo(x+4,0);b.lineTo(x+34,W*.6);b.lineTo(x-34,W*.6);b.fill();b.fillStyle='#6a5bb0';b.fillRect(x-5,0,10,2)}
 for(let r=0;r<9;r++)for(let i=-1;i<27;i++){const x=i*8+(r%2)*4+(hash(i,r)*3|0),y=92+r*13+(hash(r,i)*4|0);b.fillStyle=['#1f154d','#1a1142','#231856'][hash(i,r+9)*3|0];b.fillRect(x,y,5,5);b.fillRect(x-1,y+5,7,9)}
 /* wires run between the letters, woven over and under */
 for(let y=0;y<W;y++)for(let x=0;x<W;x++){const p=(x+y)%Q,q=(x-y+W*2)%Q,h=Q/2;const a=p===h||p===h-1,c=q===h||q===h-1;if(!a&&!c)continue;const over=((x+y)/Q|0)%2;w.fillStyle=a&&c?(over?'#7466ad':'#4b3f7e'):a?(p===h?'#5b4e92':'#3a2f68'):(q===h?'#4f4384':'#352a60');w.fillRect(x,y,1,1)}
 let pops=[];const paint=()=>{g.drawImage(back,0,0);for(const f of pops){const s=f.n>2?3:1;g.fillStyle=f.n>2?'#fff':'#bdb0e6';g.fillRect(f.x-s,f.y,s*2+1,1);g.fillRect(f.x,f.y-s,1,s*2+1);if(s>1)g.fillRect(f.x-1,f.y-1,3,3)}g.drawImage(wire,0,0)};paint();
 return{pop(n){if(still)return;const busy=pops.length;for(let i=0;i<n;i++)pops.push({x:Math.random()*W|0,y:90+Math.random()*110|0,n:4,wait:Math.random()*10|0});if(busy)return;const run=()=>{if(!cv.isConnected){pops=[];return}for(const f of pops)if(f.wait)f.wait--;else f.n--;const all=pops;pops=all.filter(f=>!f.wait&&f.n>0);paint();pops=all.filter(f=>f.n>0);if(pops.length)setTimeout(run,55);else paint()};run()}}}
/* a strip of tape over a run of squares, with torn ends. In units of one square */
const strip=(q,fill,edge,cls='')=>{const[a,b]=[q[0],q.at(-1)],x=a[1]+.5,y=a[0]+.5,l=Math.hypot(b[0]-a[0],b[1]-a[1]),t=Math.atan2(b[0]-a[0],b[1]-a[1])*180/Math.PI,h=.4,e=.42,z=.09;
 const P=(k,g)=>[[-e+k,-g],[l+e-k,-g],[l+e-z-k,-g/2],[l+e-k,0],[l+e-z-k,g/2],[l+e-k,g],[-e+k,g],[-e+z+k,g/2],[-e+k,0],[-e+z+k,-g/2]].map(p=>p.map(v=>v.toFixed(3)).join()).join(' ');
 return`<g class="${cls}" transform="translate(${x} ${y}) rotate(${t})"><g>${fill?`<polygon points="${P(0,h)}" fill="${fill}"/><path d="M${-e+z} ${-h+.05}H${l+e-z}" stroke="${edge}" stroke-width=".07"/><path d="M${-e+z} ${h-.05}H${l+e-z}" stroke="#0005" stroke-width=".07"/>`:`<polygon points="${P(0,h)}" fill="#0d0820cc" stroke="${edge}" stroke-width=".08" stroke-dasharray=".2 .13"/>`}</g></g>`};

const CSS=`.sml{display:block;flex:none}.smg{--s:min(100%,calc(100vh - 190px),640px);max-width:1120px;margin-inline:auto;display:grid;grid-template-columns:minmax(0,1.25fr) minmax(0,1fr);grid-template-areas:"top top" "cage say" "cage list" "cage foot";grid-template-rows:auto auto auto 1fr;gap:14px 36px;align-items:start}
.smtop{grid-area:top;display:flex;align-items:center;gap:14px 24px}.smh{display:flex;align-items:center;gap:14px;font:400 clamp(20px,4.6vw,38px)/1.3 Press,VT,monospace;color:#fff1e0;text-shadow:4px 4px 0 #a31d31;margin:0}
.smt{font:400 clamp(20px,4.4vw,40px)/1 Press,VT,monospace;color:#f3c04c;text-shadow:3px 3px 0 #0d0820;margin-left:auto}.smt.low{color:#ff5a4e}
/* the padded rail along the top of the cage carries the letters under your finger */
.smc{grid-area:cage;width:100%;max-width:min(640px,calc(100vh - 170px));min-width:min(100%,320px);justify-self:center;border:4px solid #0d0820;box-shadow:0 0 0 3px #3d3270;background:#0d0820}
.smr{height:46px;display:flex;align-items:center;justify-content:center;position:relative;background:linear-gradient(#2b2152 0 5px,#17102f 5px 38px,#0d0820 38px);font:400 clamp(15px,3.6vw,22px)/1 Press,VT,monospace;color:#fff1e0;overflow:hidden;white-space:nowrap}.smr:before,.smr:after{content:"";position:absolute;inset:0 auto 0 0;width:22px;background:linear-gradient(#ff7583 0 5px,#d62f45 5px 38px,#8b1a2c 38px)}.smr:after{inset:0 0 0 auto;background:linear-gradient(#7fb0ff 0 5px,#2a63d4 5px 38px,#173f91 38px)}.smr.no{color:#ff8a80}.smr small{font:26px/1 VT,monospace;color:#bdb0e6}
.smf{position:relative;aspect-ratio:1;overflow:hidden;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}.smf canvas,.smf svg.tp{position:absolute;inset:0;width:100%;height:100%}.smf canvas{image-rendering:pixelated}.smf.on{touch-action:none;cursor:crosshair}.smf:focus-visible{outline:3px solid #4fd6e8;outline-offset:-3px}
.smq{position:absolute;inset:0;display:grid;grid-template:repeat(13,1fr)/repeat(13,1fr);pointer-events:none;container-type:inline-size}.smq span{display:grid;place-items:center;font:400 4.5cqw/1 Press,VT,monospace;padding:.12em 0 0 .12em;color:#fff1e0;text-shadow:1px 1px 0 #0d0820,-1px -1px 0 #0d0820,1px -1px 0 #0d0820,-1px 1px 0 #0d0820,0 2px 0 #0d0820,2px 0 0 #0d0820,0 -2px 0 #0d0820,-2px 0 0 #0d0820}.smq .k{text-shadow:none;color:#fff}.smq .g{text-shadow:none;color:#0d0820}.smq .s{text-shadow:none;color:#0d0820}.smq .cur{box-shadow:inset 0 0 0 2px #4fd6e8}
.smgo{position:absolute;inset:0;display:grid;place-content:center;justify-items:center;gap:18px;text-align:center;padding:20px;background:#0d082099}.smgo p{font-size:25px;line-height:1.25;max-width:19em;margin:0;text-wrap:balance}.smgo button{min-height:62px;font-size:26px;padding-inline:26px}
.smth{grid-area:say;display:flex;align-items:baseline;justify-content:space-between;gap:12px;border-bottom:3px solid #3d3270;padding-bottom:8px}.smth h3{font:400 clamp(15px,2vw,19px)/1.4 Press,VT,monospace;margin:0}.smth b{font-size:27px;line-height:1;color:#f3c04c;white-space:nowrap}
.sml2{grid-area:list;list-style:none;margin:0;padding:0;display:grid;gap:5px}.sml2 li{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px;align-items:center;min-height:44px;padding:4px 0 5px;font-size:23px;line-height:1.12;border-bottom:2px solid #2a2057}.sml2 li>i{font-style:normal;color:#bdb0e6;min-width:1.4em;text-align:right}.sml2 .hit{background:var(--c);border-color:#0000;padding-inline:12px;color:var(--k)}.sml2 .hit>i{display:none}.sml2 .miss{color:#bdb0e6}.sml2 .miss b{color:#fff1e0;display:block}.sml2 .miss>i{display:none}.sml2 .cov{background:#1a1140;border-color:#0000}.sml2 .me{color:#f3c04c}.sml2 li small{display:block;font-size:19px;line-height:1.1;opacity:.95}
.smg.end{grid-template-areas:"top top" "cage say" "cage foot" "cage list"}.smft{grid-area:foot;display:grid;gap:8px}
.sms{max-width:860px;margin-inline:auto;display:grid;gap:16px}.sms p{margin:0;max-width:none}.smnote{text-align:center;margin:20px auto 0;max-width:none}
.smx,.sma{list-style:none;margin:0;padding:0;display:grid;gap:6px}.smx li{display:grid;grid-template-columns:auto minmax(0,1fr) 2ch;gap:14px;align-items:center;background:var(--c);padding:10px 14px;color:#fff}.smx .nm{font-size:25px;font-weight:700}.smx small,.sma small{display:block;font-size:20px;line-height:1.15}.smx .pt{font-size:32px;font-weight:700;text-align:right}.sma li{display:flex;justify-content:space-between;align-items:center;gap:14px;border-bottom:2px solid #2a2057;padding:6px 0}.sma li>small{text-align:right}.sma small{color:#bdb0e6}.sms details summary{cursor:pointer;color:#4fd6e8;padding:8px 0}
@media(prefers-reduced-motion:no-preference){.smf.hitx{animation:smx .28s steps(2)}@keyframes smx{0%{translate:0 0}25%{translate:4px -3px}50%{translate:-4px 2px}75%{translate:2px 2px}100%{translate:0 0}}.smr.no span{animation:smn .3s steps(6)}@keyframes smn{25%{translate:-7px}75%{translate:7px}}.tp .new>g{animation:smt .22s steps(6)}@keyframes smt{from{transform:scaleX(0)}to{transform:none}}}
@media(max-width:820px){.smg{grid-template-columns:minmax(0,1fr);grid-template-areas:"top" "cage" "say" "list" "foot";grid-template-rows:none;gap:10px}.smh{gap:10px;text-shadow:3px 3px 0 #a31d31}.smh .sml{width:42px;height:42px}.smc{margin-inline:-10px;width:calc(100% + 20px);min-width:0;max-width:640px;border-width:3px}.smr{height:38px;background:linear-gradient(#2b2152 0 4px,#17102f 4px 32px,#0d0820 32px)}.smq span{font-size:4.9cqw}.sml2{grid-template-columns:repeat(2,minmax(0,1fr));gap:4px 14px}.sml2 li{font-size:20px;line-height:1.05;min-height:46px;gap:6px}.sml2 .hit{padding-inline:8px}.smth{padding-bottom:5px}.smft{order:-1}.smg.end{grid-template-areas:"top" "cage" "foot" "say" "list"}}`;
let styled=false;const style=()=>{if(styled)return;styled=true;document.head.append(Object.assign(document.createElement('style'),{textContent:CSS}))};

/* p = {t: theme, g: thirteen rows of letters, c: [clue, length] for each answer}. got = {answer's number: [name, row, column, direction row, direction column, length]}
   for what's been found. look(word) resolves to nothing, or [number, entry]. add(number, entry) keeps it. ends is when the round is over, and then onEnd() is called.
   With start, the letters are still covered. With done, the round is over, and done holds every answer's entry, or nothing until they're known */
function Board(box,p,{got={},look=()=>null,add=()=>{},start=null,ends=0,onEnd=()=>{},done=null,foot='',note=''}={}){
 style();const live=!start&&!done,$=s=>box.querySelector(s);let sel=null,arm=null,drag=false,cur=null,over=!live,ask=false,fresh=-1;
 const count=()=>Object.keys(got).length,cells=e=>Array.from({length:e[5]},(_,i)=>[e[1]+e[3]*i,e[2]+e[4]*i]),at=([r,c])=>p.g[r][c];
 box.innerHTML=`<div class="smg ${done?'end':''}"><div class="smtop"><h2 class="smh">${LOGO(68)}Scramble</h2><div class="smt" role="timer">${done?'':clock(SECS*1000)}</div></div>
 <div class="smc"><div class="smr" role="status"><span></span></div><div class="smf ${live?'on':''}" ${live?'tabindex="0" role="application" aria-label="Letters. Move with the arrow keys, press Enter on the first and last letter of a word"':''}><canvas aria-hidden="true"></canvas><svg class="tp" viewBox="0 0 ${N} ${N}" aria-hidden="true"></svg><div class="smq">${start?'':p.g.flatMap(r=>[...r]).map(x=>`<span>${x}</span>`).join('')}</div>${start?'<div class="smgo"><p>Find ten answers from their clues. They run in every direction, backwards too. Fighters go by surname.</p><button type="button" class="go">Start the round</button></div>':''}</div></div>
 <div class="smth"><h3></h3><b></b></div><ul class="sml2"></ul><div class="smft">${foot}</div></div>`;
 const fence=Fence($('canvas')),F=$('.smf'),sq=[...box.querySelectorAll('.smq span')],S=(t,no)=>{const r=$('.smr');r.classList.remove('no');if(no){void r.offsetWidth;r.classList.add('no')}r.firstChild.innerHTML=t};
 $('.smth h3').textContent=p?.t||'';
 function clues(){$('.smth b').textContent=start?'':count()+' of '+p.c.length;$('.sml2').innerHTML=start?'<li class="cov" aria-hidden="true"></li>'.repeat(10):p.c.map(([c,n],i)=>{const e=got[i],m=done?.[i],q=c||'Main event: no clue',col=tape(i);
  return e?`<li class="hit" style="--c:${col[0]};--k:${i===9?'#0d0820':'#fff'}"><span><b>${esc(e[0])}</b>${done?`<small>${esc(q)}</small>`:''}</span></li>`:m?`<li class="miss"><span><b>${esc(m[0])}</b><small>${esc(q)}</small></span></li>`:`<li class="${c?'':'me'}"><span>${esc(q)}</span><i aria-label="${n} letters">${n}</i></li>`}).join('')}
 function tapes(){if(start)return;const l=[];if(done)done.forEach((e,i)=>{if(!got[i])l.push(strip(cells(e),'','#f3c04c'))});for(const[i,e]of Object.entries(got))l.push(strip(cells(e),...tape(+i),+i===fresh?'new':''));if(sel)l.push(strip(sel,'#4fd6e8','#d6fbff'));$('.tp').innerHTML=l.join('');
  for(const s of sq)s.className='';const on=(q,k)=>{for(const[r,c]of q)sq[r*N+c].className=k};for(const[i,e]of Object.entries(got))on(cells(e),+i===9?'g':'k');if(sel)on(sel,'s');if(cur)sq[cur[0]*N+cur[1]].classList.add('cur')}
 const pick=q=>{sel=q;S(q?q.map(at).join(''):'');tapes()};
 async function tryIt(q){arm=null;const w=q.map(at).join('');sel=q;if(ask)return;ask=true;let r=null;try{r=await look(w)||await look([...w].reverse().join(''))}finally{ask=false}if(over)return;sel=null;
  if(!r||q.length<3){S(esc(w),true);tapes();return}const[i,e]=r;if(got[i]){S('Already taped');tapes();return}
  got[i]=e;add(i,e,cells(e).map(at).join(''));fresh=i;S(esc(e[0]));clues();tapes();fresh=-1;F.classList.remove('hitx');void F.offsetWidth;F.classList.add('hitx');fence.pop(i===9||count()===p.c.length?46:16);if(count()===p.c.length){over=true;stop();setTimeout(onEnd,still?0:900)}}
 const where=e=>{const b=F.getBoundingClientRect(),f=v=>Math.max(0,Math.min(N-1,Math.floor(v*N)));return[f((e.clientY-b.top)/b.height),f((e.clientX-b.left)/b.width)]},same=(a,b)=>a&&b&&a[0]===b[0]&&a[1]===b[1];
 let from=null;if(live){F.addEventListener('pointerdown',e=>{if(over||e.button||!e.isPrimary)return;e.preventDefault();F.focus({preventScroll:true});F.setPointerCapture(e.pointerId);cur=null;from=where(e);drag=true;pick(arm?line(arm,from):[from])});
  F.addEventListener('pointermove',e=>{if(!drag||over)return;const q=where(e);if(!same(q,from))arm=null;if(arm)return;pick(line(from,q))});
  /* drag across a word, or tap its first letter and then its last */
  F.addEventListener('pointerup',e=>{if(!drag)return;drag=false;if(over)return;if(arm){if(same(arm,from)){arm=null;pick(null)}else tryIt(sel)}else if(sel?.length>1)tryIt(sel);else arm=from});
  F.addEventListener('pointercancel',()=>{drag=false;arm=null;pick(null)});
  F.addEventListener('keydown',e=>{const d={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];if(over)return;if(d){e.preventDefault();cur=cur?[0,1].map(i=>Math.max(0,Math.min(N-1,cur[i]+d[i]))):[0,0];if(arm)pick(line(arm,cur));else{S(at(cur));tapes()}}
   else if((e.key==='Enter'||e.key===' ')&&cur){e.preventDefault();if(arm&&!same(arm,cur))tryIt(line(arm,cur));else{arm=arm?null:cur;pick(arm&&[arm])}}else if(e.key==='Escape'){arm=null;pick(null)}})}
 $('.smgo button')?.addEventListener('click',start||(()=>{}));
 let iv=0;const stop=()=>clearInterval(iv),tick=()=>{if(!box.contains(F)){stop();return}const l=ends-Date.now();const t=$('.smt');t.textContent=clock(l);t.classList.toggle('low',l<=30000);if(l<=0&&!over){over=true;stop();onEnd()}};
 if(live){tick();iv=setInterval(tick,200)}clues();tapes();
 if(live&&innerWidth<=820&&$('.smg').getBoundingClientRect().bottom>innerHeight)$('.smtop').scrollIntoView();
 if(start)S('Five minutes');else if(done)S(esc(note||(count()===p.c.length?'Finish!':'Time!')))
}
root.Scramble={...api,LOGO,Board,clock};
if(!root.Daily)return;

/* ---------- on the site ----------
   There is a new board every day, named {date}-d, which daily.js unlocks and pays the points for. The host's page loads the coming days into Firebase:
   fences/{day} says when it opens, s/bag is the board with its clues, open to a player once their clock is running, and s/key is the answers, open once
   their own round is over. The bag holds each answer scrambled, so a word can only be recognised once you have it.
   scramble/{day}_{player} is one player's start time, finds and the time of the last one, by Firebase's clock. The rules check every find, and
   everyone's rounds open when the last league player has finished, or when the day closes */
let X=null,key='',go=null,goIn=false,gate=null,miss=false,bag=null,keys=null,err='',wait=0,stop=null,sig='',pick='',pend=[],busy=false,begun=0,starting=false;const got={},{spot,unseal}=root.Throw;
const here=()=>document.body.dataset.view==='scramble',player=()=>!!X.S.me&&!!X.M(X.S.me),refused=e=>e?.code==='permission-denied',doc=p=>X.db().doc(p),val=async p=>{const s=await doc(p).get();if(!s.exists&&s.metadata?.fromCache)throw new Error('offline');return s.exists?s.data():null};
/* the clock starts when the letters appear. Another phone, or one that lost its note, goes by Firebase's start time */
const ends=()=>(begun||go?.t?.toMillis?.()||0)+SECS*1000,mine=()=>[...(go?.f||[]),...pend.filter(w=>!go?.f.includes(w))],phase=()=>!go?'ready':mine().length>9||Date.now()>=ends()?'over':'play';
/* finds not saved yet are kept in this browser too, so closing the page loses nothing */
const pk=()=>`pfc-scramble-${key}-${X.S.me}`,keep=()=>{try{pend.length?localStorage.setItem(pk(),JSON.stringify(pend)):localStorage.removeItem(pk())}catch{}};
const entry=(n,p)=>[n,...p.split(',').map(Number)],board=b=>({...b,c:b.c.map((q,i)=>[q,b.n[i]])});
const look=w=>{const x=bag?.h[spot(key,w)];if(!x)return null;const[i,n,p]=unseal(key,w,x).split('|');return[+i,entry(n,p)]};

/* ---------- playing ---------- */
function watch(){const id=player()?root.Daily.at('scramble'):'';if(id!==key){stop?.();stop=null;key=id;go=gate=bag=keys=null;goIn=miss=false;err='';wait=begun=0;pend=[];sig='';if(!id)return;try{pend=JSON.parse(localStorage.getItem(pk()))||[];begun=+localStorage.getItem(pk()+'-at')||0}catch{}
  stop=doc(`scramble/${id}_${X.S.me}`).onSnapshot(s=>{if(key!==id||busy||starting)return;const d=s.exists?s.data():null;/* a round with no time on it is still on its way to Firebase */if(d&&!d.t)return;if(!s.metadata?.fromCache||d){goIn=true;if(d||!go)go=d}note();load();flush()},e=>{if(key!==id)return;err=refused(e)?'rules':'load';stop=null;setTimeout(()=>{if(key===id)key=''},45000);note()})}
 load();if(key&&go&&closed4me())need(key)}
const closed4me=()=>!!go&&(go.f.length>9||Date.now()>ends()+GRACE*1000);
/* what's open so far: when the day starts, the letters once the clock is running, and the answers once it's over */
let loading=false;async function load(){if(!key||loading||Date.now()<wait||keys||bag&&!closed4me()||gate&&!go)return;loading=true;const k=key;try{if(!gate){const o=await val('fences/'+k);if(k!==key)return;miss=!o||o.o>X.nowMs();if(!miss)gate=o;else wait=Date.now()+20000}
  if(gate&&go&&!bag){const b=await val(`fences/${k}/s/bag`);if(k===key&&b){bag=board({...b,h:JSON.parse(b.h)});pend=pend.filter(w=>look(w))}}
  if(bag&&closed4me()&&!pend.length){const a=await val(`fences/${k}/s/key`);if(k===key&&a)keys=a.a.map((n,i)=>entry(n,a.p[i]))}if(k===key)err=''}
  catch(e){if(k===key){if(!bag)err=refused(e)?'rules':'load';wait=Date.now()+5000}}finally{loading=false;if(k===key){note();flush()}}}
async function start(){if(starting)return;starting=true;const id=key,ref=doc(`scramble/${id}_${X.S.me}`);try{await ref.set({t:root.League.now(),e:root.League.now(),f:[]});const at=Date.now(),g=(await ref.get()).data();if(key!==id)return;
   for(let i=0;!bag;i++)try{const b=await val(`fences/${id}/s/bag`);bag=board({...b,h:JSON.parse(b.h)})}catch(e){if(i>8)throw e;await new Promise(r=>setTimeout(r,800))}
   begun=Math.min(Date.now(),at+(GRACE-5)*1000);try{localStorage.setItem(pk()+'-at',begun)}catch{}go=g;note()}
  catch(e){console.error(e);X.toast(refused(e)?'That isn’t allowed right now. Reload the page and try again.':'That didn’t load. Check your connection and try again.')}
 finally{starting=false}}
const note=()=>{X.games();draw()};
/* send the finds one at a time. The rules take each until a little after the clock runs out */
async function flush(){if(busy||!goIn||!go||!bag||!pend.length)return;busy=true;const id=key,ref=doc(`scramble/${id}_${X.S.me}`);
 try{while(key===id&&pend.length){const x=pend[0];if(go.f.includes(x)){pend.shift();keep();continue}const f=[...go.f,x];
  try{await ref.update({f,e:root.League.now()});if(key!==id)return;go={...go,f};pend.shift();keep()}
  catch(e){if(!refused(e))throw e;const now=(await ref.get()).data();if(key!==id)return;
   /* another phone got there first, so carry on from its finds. Otherwise this one came in too late */
   if(now.f.length>go.f.length){go=now;continue}go=now;pend.shift();keep();sig='';note()}}
  if(key===id&&phase()==='over'){go=(await ref.get()).data();load()}}
 catch(e){console.warn('scramble',e);setTimeout(flush,2000)}finally{busy=false}}

/* ---------- finished days ---------- */
const left=g=>SECS-(g.e.toMillis()-g.t.toMillis())/1000;
async function fetchDay(id){const o=await val('fences/'+id);if(!o)return null;const[b,k]=await Promise.all([val(`fences/${id}/s/bag`),val(`fences/${id}/s/key`)]),a={};await Promise.all(X.S.managers.map(async m=>{const g=await val(`scramble/${id}_${m.id}`);if(g)a[m.id]={f:g.f,l:left(g)}}));return{a,k,t:b.t,c:b.c}}
async function need(id){if(got[id]?.w||got[id]?.busy||got[id]?.wait>Date.now())return;got[id]={busy:true};try{const w=await fetchDay(id);got[id]=w?{w}:{none:true,wait:Date.now()+3e5}}catch(e){if(!refused(e))console.warn('scramble',e);got[id]={err:!refused(e),shut:refused(e),wait:Date.now()+30000}}if(got[id].shut)return;sig='';draw()}
/* one day's scores, for daily.js, which takes a refusal to mean that this game's rules aren't published. Any other refusal means try again */
const tally=async id=>{if(!await val('fences/'+id))return{};let w;try{w=await fetchDay(id)}catch(e){throw refused(e)?new Error('scramble: not open yet'):e}got[id]={w};return Object.fromEntries(Object.entries(w.a).map(([m,g])=>[m,score(g.f.length,g.l)]))};
/* what the host's page saves for one day, as a list for League.batch */
const put=(id,x)=>[[`fences/${id}`,{o:x.o}],[`fences/${id}/s/bag`,{t:x.t,g:x.g,c:x.c,n:x.n,h:JSON.stringify(x.h)}],[`fences/${id}/s/key`,{v:x.v,a:x.a,p:x.p}]];

/* ---------- drawing ---------- */
const HEAD=()=>`<div class="smtop"><h2 class="smh">${LOGO(68)}Scramble</h2></div>`,say=m=>`<div class="sms">${HEAD()}<p class="lg">${m}</p></div>`;
function past(){const l=[...new Set([...(got[key]?.w?[key]:[]),...root.Daily.closed()])].filter(id=>!got[id]?.none);if(!l.length)return'';const id=l.includes(pick)?pick:l[0],w=got[id]?.w,day=x=>root.Daily.dayName(x),head=l.length>1?`<label>Results<select id="smpick">${l.map(x=>`<option value="${x}" ${x===id?'selected':''}>${day(x)}</option>`).join('')}</select></label>`:`<h3>Results, ${day(id)}</h3>`;
 if(!w){need(id);return head+`<p class="soft">${got[id]?.err?'The results didn’t load. They’ll be tried again shortly.':'Loading…'}</p>`}
 const who=Object.entries(w.a).sort((a,b)=>score(b[1].f.length,b[1].l)-score(a[1].f.length,a[1].l));
 return head+(who.length?`<ol class="smx">${who.map(([m,g])=>{const k=X.skin(m);return`<li class="${k.cls}" style="--c:${k.c}">${k.el}${X.av(m,48)}<span><span class="nm">${X.plink(m)}</span><small>${g.f.length?`Last one at ${clock((SECS-g.l)*1000)}`:'None found'}</small></span><b class="pt num">${g.f.length}</b></li>`}).join('')}</ol>`:'<p>Nobody played this one.</p>')
  +`<details><summary>The answers: ${esc(w.t)}</summary><ul class="sma">${w.k.a.map((n,i)=>{const f=who.filter(([,g])=>g.f.includes(w.k.v[i])).map(([m])=>X.uname(m));return`<li><span><b>${esc(n)}</b><small>${esc(w.c[i]||'Main event: no clue')}</small></span><small>${f.length?'Found by '+f.join(', '):'Nobody found it'}</small></li>`}).join('')}</ul></details>`}
/* guests: boards of their own each day, checked here because nothing rides on them, and kept in this browser */
let gP=null,gS=null,gErr=false,gAsk=null;
const gLoad=()=>gAsk??=root.Daily.guestOf('scramble').then(d=>{const e=d.a.map(([,n,p])=>entry(n,p));gP={...board(d),e,m:new Map(d.a.map((x,i)=>[x[0],[i,e[i]]]))};const s=root.Guest.get('scramble');gS=s?.id===gP.id?s:{id:gP.id,at:0,got:[],end:false,last:0};gErr=false},e=>{console.error(e);gErr=true}).then(()=>{gAsk=null;X.games();draw()});
const gSave=()=>root.Guest.put('scramble',gS),gOn=()=>gS.at&&!gS.end&&Date.now()<gS.at+SECS*1000,gEnd=()=>{gS.end=true;gS.at=0;gSave()};
function gDraw(box){delete box.dataset.k;if(!gP&&!gErr||gP&&gP.id!==root.Daily.guestId()&&!gOn())gLoad();if(gP&&gS.at&&!gOn()&&!gS.end)gEnd();const s=JSON.stringify(['guest',gErr,gS?.id,gS?.end,gS?.at]);if(s===sig&&box.firstChild)return;sig=s;if(!gP){box.innerHTML=say(gErr?'The letters didn’t load. Reload the page to try again.':'Loading…');return}
 box.innerHTML='<div id="sm0"></div><p class="soft smnote" id="smf"></p>';X.$('smf').innerHTML=root.Daily.freeNote();const b=X.$('sm0'),found=Object.fromEntries(gS.got.map(i=>[i,gP.e[i]]));
 if(gS.end)Board(b,gP,{got:found,done:gP.e,note:gS.got.length>9?'All ten in '+clock(gS.last):'Time!',foot:'<button type="button" class="go" data-sm>Play again</button>'});
 else if(gS.at)Board(b,gP,{got:found,look:w=>gP.m.get(w),add:i=>{gS.got.push(i);gS.last=Date.now()-gS.at;gSave()},ends:gS.at+SECS*1000,onEnd:()=>{gEnd();draw()}});
 else Board(b,gP,{start:()=>{gS.got=[];gS.last=0;gS.at=Date.now();gSave();X.games();draw()}})}
function gTap(){gS.end=false;gS.got=[];gS.at=0;gSave();sig='';draw();scrollTo({top:0})}
function draw(){if(!X||!here())return;const box=X.$('sm');style();if(root.Daily.free())return gDraw(box);const ph=phase(),d=root.Daily;
 const msg=!X.S.synced?'Loading…':!d.today()?`The first board opens on ${d.dayName(d.FIRST)}.`:err==='rules'?'Scramble isn’t switched on yet. The host needs to publish the latest security rules in Firebase.':err?'Your letters didn’t load. Reload the page to try again.':miss?'Nearly ready. It opens once the host has visited the site.':!gate||!goIn||ph!=='ready'&&!bag?'Loading…':'';
 const res=X.S.synced&&player()?past():'',at=JSON.stringify([key,msg,ph,!!keys&&ph==='over']),s=at+res;if(s===sig&&box.firstChild)return;sig=s;
 if(box.dataset.k!==at||!box.firstChild){box.dataset.k=at;box.innerHTML=(msg?say(msg):'<div id="sm0"></div><p class="soft smnote" id="smf"></p>')+'<div class="sms" id="smr" style="margin-top:44px"></div>';
  if(!msg){const b=X.$('sm0'),found=Object.fromEntries(bag?mine().map(look).filter(Boolean):[]);if(ph==='ready')Board(b,null,{start});
   else if(ph==='play')Board(b,bag,{got:found,look,add:(i,e,w)=>{pend.push(w);keep();flush()},ends:ends(),onEnd:()=>{flush();X.games();draw()}});
   else Board(b,bag,{got:found,done:keys||[],note:mine().length>9?'All ten!':'Time!'})}}
 X.$('smr').innerHTML=res;X.$('smr').hidden=!res;const f=X.$('smf');if(f)f.textContent=`${ph!=='over'||got[key]?.w?'':`Everyone’s rounds show here once you’ve all played, or at ${d.opens(key)}. `}A new board at midnight.`}
/* the line and dot for the Games page */
const status=()=>{if(X&&root.Daily.free()){if(!gP){if(!gErr)gLoad();return{on:false,text:''}}return root.Daily.freeLine({on:true,text:gOn()?'Your clock is running':'Ready to play'},gS.end)}
 if(!X||!player())return{on:false,text:''};if(!root.Daily.today())return{on:false,text:'Starts at midnight'};if(err==='rules')return{on:false,text:'Not switched on yet'};if(!gate||!goIn)return{on:false,text:miss?'Nearly ready':'Loading…'};
 const ph=phase();return ph==='over'?{on:false,text:'Played'}:{on:true,text:ph==='play'?'Your clock is running':'Ready to play'}};
function init(x){X=x;const box=X.$('sm');box.addEventListener('click',e=>{if(e.target.closest('[data-sm]')&&gP)gTap()});box.addEventListener('change',e=>{if(e.target.id==='smpick'){pick=e.target.value;sig='';draw()}});
 setInterval(()=>{if(X.S.synced){watch();flush();draw()}},5000)}
function update(){if(!X?.S.synced)return;watch();X.games();draw()}
const show=()=>{if(!X)return;sig='';X.$('sm').innerHTML='';draw()};
Object.assign(root.Scramble,{tally,load:put,init,update,show,status});
})(typeof window!=='undefined'?window:globalThis);
