/* Rewind: put seven fight tapes in order, oldest first, new every day. Each tape is a headline from a real fight, and three presses of Play check
   the order: a tape in its right place locks and shows its date. When it's over, every tape can be watched on the telly, as the arcade face-off with
   its real ending. This file holds the scoring, the board, the drawing and the part that talks to the site. */
(function(root){
const N=7,PLAYS=3,WORTH=[3,2,1],FULL=N*WORTH[0];
/* tapes are numbered 0 to 6 as they're first shown, which says nothing about their dates. An order is their numbers from top to bottom, such as
   3-0-6-1-5-2-4, and plays is the order at each press of Play. right is where tapes belong, {tape: place}, for the ones known so far */
const code=o=>o.join('-'),split=x=>x.split('-').map(Number),START=[...Array(N).keys()];
/* the press each tape locked on, 0 for not yet */
const hits=(plays,right)=>START.map(t=>right[t]===undefined?0:1+plays.findIndex(x=>split(x)[right[t]]===t));
const over=s=>s.n>=PLAYS||s.hit.every(Boolean),total=hit=>hit.reduce((a,h)=>a+(h?WORTH[h-1]:0),0);
/* the score of a finished go, from its plays and the right order */
const score=(plays,key)=>total(hits(plays,Object.fromEntries(split(key).map((t,i)=>[t,i]))));
/* moves a tape to another place. Locked tapes never move, so the others slide around them */
const move=(s,t,to)=>{const free=START.filter(i=>!s.hit[s.o[i]]),a=free.indexOf(s.o.indexOf(t)),b=free.indexOf(to);if(a<0||b<0||a===b)return s.o;const l=free.map(i=>s.o[i]);l.splice(b,0,...l.splice(a,1));const o=[...s.o];free.forEach((i,k)=>o[i]=l[k]);return o};
const swap=(s,t,u)=>s.o.map(x=>x===t?u:x===u?t:x);
const isOrder=o=>Array.isArray(o)&&o.length===N&&[...o].sort().every((x,i)=>x===i);
/* a go as the board needs it. info holds what's open about each tape, and draft an order that hasn't been played yet */
const state=(plays,info,draft)=>{const right=Object.fromEntries(Object.entries(info).map(([t,x])=>[t,x.i])),hit=hits(plays,right),s={hit,n:plays.length};
 const last=plays.length?split(plays.at(-1)):START,fits=o=>isOrder(o)&&START.every(t=>!hit[t]||o[right[t]]===t);s.o=fits(draft)?[...draft]:fits(last)?last:(()=>{const o=Array(N),left=last.filter(t=>!hit[t]);START.forEach(t=>{if(hit[t])o[right[t]]=t});return START.map(i=>o[i]??left.shift())})();return s};
/* what the host's page saves for one day, as a list for League.batch. entry is {t: theme, h: headlines, x: results, each with its right place i} */
const load=(id,e)=>{const d=id.slice(0,10),ms=Date.parse(d),o=root.Daily&&root.Daily.ukDate(ms-1)===d?ms-36e5:ms,k=[];e.x.forEach((x,t)=>k[x.i]=t);return[[`tapes/${id}`,{o}],[`tapes/${id}/s/list`,{t:e.t,h:e.h}],[`tapes/${id}/s/key`,{o:code(k)}],...e.x.map((x,t)=>[`tapes/${id}/d/${t}`,x])]};
const api={N,PLAYS,FULL,START,code,split,hits,over,total,score,move,swap,state,load};if(typeof module!=='undefined'){module.exports=api;return}

const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const date=(d,o)=>new Date(d+'T12:00:00Z').toLocaleDateString('en-GB',{timeZone:'UTC',...o}),wait=ms=>new Promise(r=>setTimeout(r,ms));
/* a tape going backwards */
const LOGO=n=>`<svg class="rwl" width="${n}" height="${n}" viewBox="0 0 36 36" shape-rendering="crispEdges" aria-hidden="true"><path fill="#0b0714" d="M1 6h34v25H1z"/><path fill="#3a3148" d="M2 7h32v23H2z"/><path fill="#5b5070" d="M2 7h32v1H2z"/><path fill="#f7ecd0" d="M5 9h26v9H5z"/><path fill="#e8432e" d="M5 9h26v2H5z"/><path fill="#ffb02e" d="M5 11h26v1H5z"/><path fill="#1c1430" d="M17 13v4h-1v-1h-2v-2h2v-1zM22 13v4h-1v-1h-2v-2h2v-1z"/><path fill="#0b0714" d="M8 20h20v8H8z"/><path fill="#f7ecd0" d="M11 21h4v1h1v4h-1v1h-4v-1h-1v-4h1zM21 21h4v1h1v4h-1v1h-4v-1h-1v-4h1z"/><path fill="#0b0714" d="M12 23h2v2h-2zM22 23h2v2h-2z"/><path fill="#8a4a2c" d="M17 22h2v4h-2z"/></svg>`;
/* the stickers: [paper, stripe, stripe]. Which tape gets which goes by where it starts, so it's no clue */
const STICK=[['#f7ecd0','#e8432e','#ffb02e'],['#f3f0e6','#1f6fd6','#53c7e8'],['#fbe3b8','#1f8a5b','#b9d64a'],['#f7ecd0','#7a3fc0','#f27bb0'],['#f3f0e6','#d92b6a','#2b1a44'],['#fbe3b8','#d8621f','#5a2a16'],['#f3f0e6','#14807c','#f2a33a']];

const style=()=>{if(document.getElementById('rwcss'))return;const e=document.createElement('style');e.id='rwcss';e.textContent=`
.rw{--led:#ff5a3c;display:grid;gap:12px 28px;grid-template-columns:minmax(0,1fr);max-width:1080px;margin:auto}
.rwtop{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.rwh{display:flex;align-items:center;gap:12px;font:400 clamp(20px,3vw,28px)/1.2 Press,VT,monospace;margin:0;color:#fff1e0}
.rwtop p{color:#bdb0e6;margin:0;flex:1 1 260px}
.rwl{flex:none}
.rwtv{background:#2b2536;padding:10px 10px 0;box-shadow:inset 0 3px 0 #574d6b,inset -4px 0 0 #1a1522,inset 4px 0 0 #3b334a,0 6px 0 #0a0616;min-width:0}
.rwscr{position:relative;background:#000;overflow:hidden;height:88px;border:4px solid #0b0714;transition:height .3s steps(6)}
.rwscr canvas{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;image-rendering:pixelated;display:block}
.rwscr::after{content:"";position:absolute;inset:0;pointer-events:none;background:repeating-linear-gradient(#0000 0 2px,#00000030 2px 4px);box-shadow:inset 0 0 34px #000a}
.rw.end .rwscr{height:auto;aspect-ratio:216/168}
.rwcap{color:#fff1e0;padding:8px 2px 10px;font-size:20px;line-height:1.2;min-height:64px}.rwcap b{display:block}.rwcap span{color:#cbbfe8}.rw:not(.end) .rwcap{display:none}.rw:not(.end) .rwtv{padding-bottom:10px}
.rwbox{background:#7b4a26;padding:0 10px;box-shadow:inset 0 3px 0 #b07a45,inset 5px 0 0 #96602f,inset -5px 0 0 #54301a,0 6px 0 #0a0616;min-width:0}
.rwend{font:400 13px/1 Press,VT,monospace;color:#ffe3b0;padding:9px 4px 7px;text-shadow:0 2px 0 #3a1f0e;margin:0}
.rwl0{--h:58px;list-style:none;margin:0;padding:0;position:relative;height:calc(var(--h)*${N});background:#2a1509;box-shadow:inset 0 5px 0 #180b04}
.rwl0 li{position:absolute;left:0;right:0;top:0;height:var(--h);padding:2px 5px;transform:translateY(calc(var(--h)*var(--y)));transition:transform .16s steps(5)}
.rwt{display:flex;align-items:stretch;width:100%;height:100%;min-height:0;padding:5px;gap:5px;background:#231c2e;border:0;box-shadow:inset 0 2px 0 #4a3f5e,inset 0 -3px 0 #110c19;color:#1c1430;font:600 20px/1 VT,ui-monospace,monospace;text-align:left;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none}
.rwt:active:not(:disabled){transform:none}
.rwt>span{pointer-events:none}
.rwp{flex:1;min-width:0;display:flex;align-items:center;padding:0 8px 0 20px;background:linear-gradient(90deg,var(--a) 7px,var(--b) 7px 12px,#0000 12px),var(--p)}
.rwg{flex:none;width:18px;background:repeating-linear-gradient(#5d5174 0 2px,#0000 2px 6px);margin:4px 1px}
.rwd{flex:none;width:58px;display:grid;place-content:center;text-align:center;background:#ffd83d;color:#1c1430;font:400 13px/1.35 Press,VT,monospace}
.rwl0 li.up{z-index:3;transition:none}.rwl0 li.up .rwt{cursor:grabbing;box-shadow:inset 0 2px 0 #4a3f5e,0 0 0 3px #ffd83d,0 10px 0 3px #0008}
.rwt[aria-pressed=true]{box-shadow:0 0 0 3px #ffd83d}.rwt:focus-visible{outline:3px solid #4fd6e8;outline-offset:0}
.lock .rwt{background:#0f6b46;box-shadow:inset 0 2px 0 #3fc78a,inset 0 -3px 0 #07402a;cursor:default}.miss .rwt{background:#8f1830;box-shadow:inset 0 2px 0 #ea5a72,inset 0 -3px 0 #520a1a}
.lock .rwt,.miss .rwt,.end .rwt{touch-action:auto}.end .rwt{cursor:pointer}
.now .rwt{outline:3px solid #ffd83d;outline-offset:0}
.no .rwt{background:#a01c36;animation:rwno .3s steps(4)}@keyframes rwno{25%{transform:translateX(-7px)}75%{transform:translateX(7px)}}
.rwvcr{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:10px 14px;background:#393245;padding:10px 12px;box-shadow:inset 0 3px 0 #655a7a,inset 0 -4px 0 #1d1726,0 6px 0 #0a0616}
.rwled{background:#12070a;color:var(--led);font:400 15px/1.3 Press,VT,monospace;padding:12px;box-shadow:inset 0 3px 0 #000;min-height:48px;text-shadow:0 0 8px #ff5a3c90}
.rwled i{font-style:normal;opacity:.22}
.rwvcr button.rwgo{font:400 17px/1 Press,VT,monospace;min-height:52px;padding:0 20px;background:#e8432e;color:#fff;border:0;box-shadow:inset 0 3px 0 #ff8b70,inset 0 -5px 0 #9c1f12;text-shadow:0 2px 0 #7a140a}.rwvcr button.rwgo:disabled{opacity:.5}
.rwfoot{display:flex;flex-wrap:wrap;gap:10px;grid-column:1/-1}.rwfoot:empty{display:none}.rwfoot button{flex:1 1 140px}
.rwsay{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}
@media(min-width:860px){.rw{grid-template-columns:minmax(0,1fr) minmax(0,1.12fr);grid-template-rows:auto auto 1fr}.rwtop{grid-column:1/-1}.rwtv{grid-column:1;grid-row:2}.rwvcr{grid-column:1;grid-row:3;align-self:start}.rwbox{grid-column:2;grid-row:2/4;align-self:start}.rwscr,.rw.end .rwscr{height:auto;aspect-ratio:216/168}.rwl0{--h:64px}.rwt{font-size:22px}.rwcap,.rw:not(.end) .rwcap{display:block}}
@media(max-width:859px){.rw{gap:10px}.rwtop{gap:2px 12px}.rwtop p{font-size:20px;flex-basis:300px}.rwl{width:40px;height:40px}.rwscr{height:74px}.rwend{padding:6px 4px 5px}.rwtv{padding-top:8px}.rw:not(.end) .rwtv{padding-bottom:8px}.lock .rwt,.end .rwt{font-size:19px;gap:4px}.lock .rwp,.end .rwp{padding:0 3px 0 17px}.rwd{width:42px;font:600 19px/1 VT,ui-monospace,monospace}.rwvcr{padding:8px 12px 10px}}
.rwft{max-width:1080px;margin:16px auto 0;text-align:center}.rw .lg{font-size:24px;color:#fff1e0}.rwpast{max-width:1080px;margin:40px auto 0}.rwpast h3{margin-top:22px}.rwpast label{display:block;max-width:420px}
.rwres,.rwlist{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:6px}
.rwres li{display:grid;grid-template-columns:minmax(0,1fr) auto 48px;gap:6px 14px;align-items:center;background:var(--c);color:#fff;padding:8px 12px}.rwres .who{display:flex;gap:10px;align-items:center;min-width:0}.rwres .nm{font-size:25px;font-weight:700}.rwres .num{font-size:32px;text-align:right}
.rwres .sq{display:flex;gap:4px}.rwres i{width:28px;height:28px;display:grid;place-items:center;font:600 20px/1 VT,ui-monospace,monospace;background:#8f1830;color:#fff;box-shadow:inset 0 0 0 2px #0005}.rwres .p1{background:#ffd83d;color:#1c1430}.rwres .p2{background:#dfe3ee;color:#1c1430}.rwres .p3{background:#d98a4a;color:#1c1430}
.rwlist li{display:flex;gap:12px;align-items:stretch;background:var(--card,#1e1545);padding:8px}.rwlist li>span:last-child{align-self:center;font-weight:600}.rwlist small{display:block;font-weight:400;font-size:18px;color:var(--soft,#bdb0e6)}
@media(max-width:600px){.rwres li{grid-template-columns:minmax(0,1fr) 44px}.rwres .sq{grid-area:2/1/3/-1}.rwres .num{grid-area:1/2}}
@media(prefers-reduced-motion:reduce){.rwl0 li,.rwscr{transition:none}.no .rwt{animation:none}}`;document.head.append(e)};

/* ---------- the telly ---------- */
const W=216,H=168;
function Telly(cv){const g=cv.getContext('2d');let mode='blue',o={},t=0,last=0;g.imageSmoothingEnabled=false;
 const text=(s,x,y,c,size=8,al='left')=>{g.font=size+'px Press';g.textAlign=al;g.textBaseline='top';g.fillStyle='#0b0714';for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1],[1,1]])g.fillText(s,x+u,y+v);g.fillStyle=c;g.fillText(s,x,y)};
 const lines=(s,max)=>{const l=[''];for(const w of s.split(' ')){const q=l.at(-1)?l.at(-1)+' '+w:w;if(q.length>max&&l.at(-1))l.push(w);else l[l.length-1]=q}return l};
 const noise=(n,a=1)=>{for(let i=0;i<n;i++){const v=40+Math.random()*200|0;g.fillStyle=`rgba(${v},${v},${v+12},${a})`;g.fillRect(Math.random()*W|0,Math.random()*H|0,2+Math.random()*7|0,1)}};
 const paint=()=>{g.clearRect(0,0,W,H);
  if(mode==='off')return;
  if(mode==='blue'||mode==='date'){g.fillStyle=mode==='date'?'#0c5a3c':'#1b2fc4';g.fillRect(0,0,W,H);for(let y=t*2%H;y<H;y+=H){g.fillStyle='#ffffff14';g.fillRect(0,y,W,9)}
   if(mode==='blue'){const l=lines((o.theme||'').toUpperCase(),16),y0=84-l.length*7;l.forEach((s,i)=>text(s,W/2,y0+i*14,'#fff',10,'center'));/* nobody ever set the clock */if(still||t%14<8)text('12:00',W-8,W>200?146:60,'#fff',8,'right');text('◀◀',8,146,'#fff')}
   else{text(o.a,W/2,64,'#ffd83d',10,'center');text(o.b,W/2,84,'#fff',16,'center')}}
  /* the fighters nobody has drawn an arcade figure for: the names on a title card */
  if(mode==='card'){g.fillStyle='#5a1330';g.fillRect(0,0,W,H);g.fillStyle='#7d1c43';g.fillRect(0,52,W,60);[[o.a,58,'#ffd83d'],['BEAT',78,'#fff'],[o.b,96,'#fff']].forEach(([s,y,c])=>text(s.toUpperCase(),W/2,y,c,s.length>24?7:8,'center'))}
  if(mode==='snow'){g.fillStyle='#15121c';g.fillRect(0,0,W,H);noise(900);if(o.x){g.fillStyle='#0b0714';g.fillRect(48,70,120,28);text(o.x,W/2,80,'#ff5a5a',8,'center')}}
  if(mode==='osd'||mode==='card'){text(o.d,8,150,'#fff');if(!still){const y=(t*3)%(H+60)-30;g.fillStyle='#ffffff18';g.fillRect(0,y,W,5);if(t%40<3)noise(26,.7)}}};
 const loop=n=>{if(!cv.isConnected)return;requestAnimationFrame(loop);if(n-last<80)return;last=n;t++;if(cv.getClientRects().length)paint()};
 document.fonts?.load?.('8px Press').then(paint,()=>{});paint();if(!still)requestAnimationFrame(loop);
 return(m,x={})=>{mode=m;o=x;paint()}}

/* ---------- the board ----------
   p: {t: theme, h: the seven headlines}. s: the go, from state(). info: {tape: {i: right place, d: date, e: card, w and l: {id, n, nat}, how, r: result
   in words, champ, f for a women's fight}} for the tapes that are open. check(o) plays an order and resolves to the tapes it opened, in the same shape,
   and all of them once the go is over. draft(o) is called when a tape moves, foot is HTML for the buttons once it's over */
function Board(box,p,{s,info,check,draft=()=>{},done=()=>{},foot=''}){style();info={...info};let busy=false,pick=-1,drag=null,on=-1,sync=0;
 const sorted=()=>{const o=[];for(const t of START)if(info[t])o[info[t].i]=t;return o};
 const live=()=>box.contains(ul);
 box.innerHTML=`<div class="rw"><div class="rwtop"><h2 class="rwh">${LOGO(52)}Rewind</h2><p>Oldest at the top. Drag or tap to swap.</p></div>
<div class="rwtv"><div class="rwscr"><canvas class="rwa" width="${W}" height="${H}"></canvas><canvas class="rwb" width="${W}" height="${H}" role="img"></canvas></div><div class="rwcap"></div></div>
<div class="rwbox"><p class="rwend">Oldest</p><ol class="rwl0">${p.h.map((h,t)=>{const c=STICK[t];return`<li data-t="${t}"><button type="button" class="rwt"><span class="rwp" style="--p:${c[0]};--a:${c[1]};--b:${c[2]}">${esc(h)}</span><span class="rwg"></span><span class="rwd" hidden></span></button></li>`}).join('')}</ol><p class="rwend">Newest</p></div>
<div class="rwvcr"><div class="rwled"></div><button type="button" class="rwgo">▶ Play</button><div class="rwfoot"></div></div><div class="rwsay" role="status"></div></div>`;
 const $=q=>box.querySelector(q),wrap=$('.rw'),ul=$('.rwl0'),li=[...ul.children],go=$('.rwgo'),cap=$('.rwcap'),tv=Telly($('.rwb')),say=x=>{$('.rwsay').textContent=x};
 const lockedAt=i=>!!s.hit[s.o[i]];
 const led=()=>{const e=over(s)&&!busy;$('.rwled').innerHTML=e?`${total(s.hit)} of ${FULL}`:`Plays <span aria-hidden="true">${[...Array(PLAYS)].map((_,i)=>i<PLAYS-s.n?'▶':'<i>▶</i>').join('')}</span>`;$('.rwled').setAttribute('aria-label',e?`Score ${total(s.hit)} of ${FULL}`:`${PLAYS-s.n} plays left`)};
 /* the tapes' places on screen, and a moment later their order for keyboards and screen readers */
 const place=()=>{s.o.forEach((t,i)=>{const e=li[t],b=e.firstChild,x=info[t],end=over(s)&&!busy;e.style.setProperty('--y',i);const lk=!!s.hit[t]&&!e.classList.contains('hide');e.classList.toggle('lock',lk);e.classList.toggle('miss',end&&!s.hit[t]);e.classList.toggle('now',end&&on===t);
   b.setAttribute('aria-pressed',String(pick===t));b.setAttribute('aria-label',`${i+1} of ${N}. ${p.h[t]}${x&&(lk||end)?`. ${date(x.d,{month:'long',year:'numeric'})}${end?'. Watch it':''}`:''}`);const f=b.querySelector('.rwd');f.hidden=!(x&&(lk||end));if(x&&!f.firstChild)f.innerHTML=`${date(x.d,{month:'short'}).slice(0,3)}<br>${x.d.slice(0,4)}`;b.querySelector('.rwg').hidden=lk||end});
  clearTimeout(sync);sync=setTimeout(()=>{if(drag||!live())return;const f=document.activeElement;for(const t of s.o)if(ul.children[s.o.indexOf(t)]!==li[t])ul.insertBefore(li[t],ul.children[s.o.indexOf(t)]);if(ul.contains(f)||li.some(e=>e.contains(f)))f.focus({preventScroll:true})},260)};
 const draw=()=>{const end=over(s)&&!busy;wrap.classList.toggle('end',end);place();led();go.hidden=end;go.disabled=busy;$('.rwfoot').innerHTML=end?foot:'';if(!end&&!busy){tv('blue',{theme:p.t});$('.rwb').setAttribute('aria-label',p.t);cap.innerHTML=`<b>${esc(p.t)}</b><span>3 points a tape on the first play, then 2, then 1.</span>`}};
 /* a tape in the video: a burst of static, then the two men and the real ending */
 let run=0;const watch=async t=>{const x=info[t];if(!x)return;const me=++run,a=(t*7+x.d.charCodeAt(9))%2?'a':'b',b=a==='a'?'b':'a';on=t;place();cap.innerHTML=`<b>${esc(x.w.n)} beat ${esc(x.l.n)}</b><span>${esc(x.r[0].toUpperCase()+x.r.slice(1))}. ${esc(x.e)}, ${date(x.d,{day:'numeric',month:'long',year:'numeric'})}</span>`;$('.rwb').setAttribute('aria-label',`${x.w.n} beats ${x.l.n}`);
  if(!still){tv('snow');await wait(380)}if(me!==run||!live())return;
  const d=date(x.d,{day:'numeric',month:'short',year:'numeric'}).toUpperCase();if(x.f)return tv('card',{a:x.w.n,b:x.l.n,d});
  root.Faceoff?.show($('.rwa'),{[a]:x.w,[b]:x.l,champ:!!x.champ,state:'',win:a,end:a,how:x.how},true);tv('osd',{d})};
 /* one press of Play: the order is saved first, so leaving halfway doesn't give it back, and then the tapes go in one at a time */
 const press=async()=>{if(busy||over(s))return;const was=s;busy=true;pick=-1;draw();tv('snow',{x:'REWINDING'});let got;try{got=await check([...s.o])}catch(e){busy=false;if(live()){draw();say('That didn’t save. Try again.')}return}
  if(!live())return done();Object.assign(info,got);s={o:s.o,n:s.n+1,hit:s.hit.map((h,t)=>h||(info[t]&&s.o[info[t].i]===t?was.n+1:0))};const news=s.o.filter(t=>s.hit[t]&&!was.hit[t]);for(const t of news)li[t].classList.add('hide');place();led();
  for(let i=0;i<N;i++){const t=s.o[i];if(was.hit[t])continue;const good=!!s.hit[t],x=info[t];if(!still)await wait(good?200:160);if(!live())return done();
   if(good){li[t].classList.remove('hide');tv('date',{a:date(x.d,{month:'long'}).toUpperCase(),b:x.d.slice(0,4)});place()}else{li[t].classList.add('no');tv('snow',{x:'WRONG PLACE'})}if(!still)await wait(good?480:260);if(!live())return done()}
  if(!still)await wait(240);if(!live())return done();busy=false;for(const e of li)e.classList.remove('no','hide');const n=s.hit.filter(Boolean).length;
  if(over(s)){s={...s,o:sorted()};say(`Finished. ${total(s.hit)} of ${FULL}.`);draw();done();watch(news.at(-1)??s.o[0]);if(innerWidth<860)$('.rwtv').scrollIntoView({block:'center',behavior:still?'auto':'smooth'})}
  else{say(`${n} of ${N} in the right place. ${PLAYS-s.n} ${PLAYS-s.n===1?'play':'plays'} left.`);draw();draft(s.o);done()}};
 go.onclick=press;
 const put=o=>{if(o.every((t,i)=>t===s.o[i]))return false;s={...s,o};place();return true};
 ul.addEventListener('pointerdown',e=>{const l=e.target.closest('li');if(!l||busy||over(s)||drag||e.button)return;const t=+l.dataset.t;if(s.hit[t])return;drag={t,l,id:e.pointerId,y:e.clientY,top:s.o.indexOf(t)*l.offsetHeight,h:l.offsetHeight,moved:false,o:s.o};l.firstChild.setPointerCapture?.(e.pointerId)});
 ul.addEventListener('pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const d=e.clientY-drag.y;if(!drag.moved){if(Math.abs(d)<7)return;drag.moved=true;pick=-1;drag.l.classList.add('up')}
  const y=Math.max(-8,Math.min(drag.h*(N-1)+8,drag.top+d));drag.l.style.transform=`translateY(${y}px)`;const at=y/drag.h;let best=-1;for(let i=0;i<N;i++)if(!lockedAt(i)&&(best<0||Math.abs(i-at)<Math.abs(best-at)))best=i;if(s.o.indexOf(drag.t)!==best)put(move(s,drag.t,best))});
 let quiet=0;const drop=e=>{if(!drag||e.pointerId!==drag.id)return;const d=drag;drag=null;if(!d.moved)return;quiet=Date.now();if(e.type==='pointercancel')s={...s,o:d.o};d.l.classList.remove('up');d.l.style.transform='';place();draft(s.o);say(`Now ${s.o.indexOf(d.t)+1} of ${N}`)};
 ul.addEventListener('pointerup',drop);ul.addEventListener('pointercancel',drop);
 ul.addEventListener('click',e=>{const l=e.target.closest('li');if(!l||busy||Date.now()-quiet<80)return;const t=+l.dataset.t;if(over(s))return watch(t);if(s.hit[t])return;if(pick<0)pick=t;else if(pick===t)pick=-1;else{put(swap(s,pick,t));pick=-1;draft(s.o);say('Swapped')}place()});
 /* arrow keys move the tape that has the focus */
 ul.addEventListener('keydown',e=>{const l=e.target.closest('li'),d={ArrowUp:-1,ArrowDown:1}[e.key];if(!l||!d||busy||over(s))return;e.preventDefault();const t=+l.dataset.t;if(s.hit[t])return;let i=s.o.indexOf(t)+d;while(i>=0&&i<N&&lockedAt(i))i+=d;if(i<0||i>=N)return;put(move(s,t,i));draft(s.o);say(`Now ${i+1} of ${N}`)});
 if(over(s)){s={...s,o:sorted()};draw();watch(s.o[0])}else draw()}
root.Rewind={...api,LOGO,Board,style};
/* ---------- on the site ----------
   A day is named {date}-d. daily.js unlocks it into Firebase and pays its points: tapes/{day} says when it opens, s/list has the headlines, s/key the right
   order and d/{tape} each fight's date and result. The rules open a tape's date only once a play has had it in the right place, or when the go is over,
   so nobody can look the order up. rewind/{day}_{player} is one player's go, {p: the order at each press of Play}, which can only grow, and stays hidden
   from everyone else until the day closes. An order that hasn't been played yet is only kept in this browser */
let X=null,key='',go=null,goIn=false,list=null,info={},known=-1,miss=false,err='',retry=0,stop=null,sig='',pick='',playing=false,turn=0;const got={};
const here=()=>document.body.dataset.view==='rewind',player=()=>!!X.S.me&&!!X.M(X.S.me),refused=e=>e?.code==='permission-denied',doc=p=>X.db().doc(p);
const val=async p=>{const s=await doc(p).get();if(!s.exists&&s.metadata?.fromCache)throw new Error('offline');return s.exists?s.data():null},open1=p=>val(p).catch(e=>{if(refused(e))return null;throw e});
const dk=()=>`pfc-rewind-${key}-${X.S.me}`,saved=()=>{try{return JSON.parse(localStorage.getItem(dk()))}catch{return null}},keep=o=>{try{localStorage.setItem(dk(),JSON.stringify(o))}catch{}};
const plays=()=>go?.p||[],now=()=>state(plays(),info,saved()),ended=()=>over(now());
/* the tapes of a day that are open to this player and not here yet */
const reveal=async(k,have)=>{const l=await Promise.all(START.map(t=>have[t]?null:open1(`tapes/${k}/d/${t}`)));return Object.fromEntries(l.flatMap((x,t)=>x?[[t,x]]:[]))};
const note=()=>{X.games();draw()};
function watch(){const id=player()?root.Daily.at('rewind'):'';if(id!==key){stop?.();stop=null;key=id;go=list=null;goIn=miss=playing=false;info={};known=-1;err='';retry=0;sig='';if(!id)return;
  stop=doc(`rewind/${id}_${X.S.me}`).onSnapshot(s=>{if(key!==id||playing)return;const d=s.exists?s.data():null;if(!s.metadata?.fromCache||d){goIn=true;if((d?.p.length||0)>plays().length){go=d;turn++}}fetchNow();note()},e=>{if(key!==id)return;err=refused(e)?'rules':'load';stop=null;setTimeout(()=>{if(key===id)key=''},45000);note()})}
 fetchNow()}
let loading=false;async function fetchNow(){if(!key||!goIn||loading||playing||list&&known===plays().length||Date.now()<retry)return;loading=true;const k=key,n=plays().length;try{
  if(!list){const o=await val('tapes/'+k);if(k!==key)return;miss=!o||o.o>X.nowMs();if(miss){retry=Date.now()+20000;return}const l=await val(`tapes/${k}/s/list`);if(k===key)list=l}
  if(list&&known!==n){const x=n?await reveal(k,info):{};if(k!==key||playing)return;Object.assign(info,x);known=n}err=''}
 catch(e){if(k===key){err=refused(e)?'rules':'load';retry=Date.now()+5000}}finally{loading=false;if(k===key)note()}}
/* one press of Play. A refusal can mean that another phone got there first, so the board starts again from what Firebase has */
async function check(o){const k=key,ref=doc(`rewind/${k}_${X.S.me}`),p=[...plays(),code(o)];playing=true;
 try{await(go?ref.update({p}):ref.set({p}))}
 catch(e){playing=false;if(refused(e)){const s=await ref.get().catch(()=>null);if(k===key&&s?.exists&&s.data().p.length>plays().length){go=s.data();known=-1;turn++;fetchNow()}else X.toast('That isn’t allowed right now. Reload the page and try again.')}else X.toast('That didn’t save. Check your connection and try again.');throw e}
 if(k===key)go={p};
 for(let i=0;;i++)try{const x=await reveal(k,info);if(k===key){Object.assign(info,x);known=p.length}return x}catch(e){if(i>8){playing=false;known=-1;turn++;throw e}await wait(800)}}

/* ---------- finished days ---------- */
async function fetchDay(id){if(!await val('tapes/'+id))return null;const[l,k]=await Promise.all([val(`tapes/${id}/s/list`),val(`tapes/${id}/s/key`)]),d=await reveal(id,{}),a={};await Promise.all(X.S.managers.map(async m=>{const g=await val(`rewind/${id}_${m.id}`);if(g)a[m.id]=g.p}));return{l,k:k.o,d,a}}
async function need(id){if(got[id]?.w||got[id]?.busy||got[id]?.wait>Date.now())return;got[id]={busy:true};try{const w=await fetchDay(id);got[id]=w?{w}:{none:true,wait:Date.now()+3e5}}catch(e){if(!refused(e))console.warn('rewind',e);got[id]={err:true,wait:Date.now()+30000}}draw()}
/* one day's scores, for daily.js */
const tally=async id=>{const w=await fetchDay(id);if(!w)return{};got[id]={w};return Object.fromEntries(Object.entries(w.a).map(([m,p])=>[m,score(p,w.k)]))};
const PLAY=['first','second','third'];
function past(){const l=root.Daily.closed().filter(id=>!got[id]?.none);if(!l.length)return'';if(!l.includes(pick))pick=l[0];const id=pick,w=got[id]?.w,day=x=>root.Daily.dayName(x),head=l.length>1?`<label>Results<select id="rwpick">${l.map(x=>`<option value="${x}" ${x===id?'selected':''}>${day(x)}</option>`).join('')}</select></label>`:`<h3>Results, ${day(id)}</h3>`;
 if(!w){need(id);return head+`<p class="soft">${got[id]?.err?'The results didn’t load. They’ll be tried again shortly.':'Loading…'}</p>`}
 const o=split(w.k),right=Object.fromEntries(o.map((t,i)=>[t,i])),who=Object.entries(w.a).map(([m,p])=>({m,h:hits(p,right),n:score(p,w.k)})).sort((a,b)=>b.n-a.n);
 return head+(who.length?`<ol class="rwres">${who.map(({m,h,n})=>{const k=X.skin(m);return`<li class="${k.cls}" style="--c:${k.c}">${k.el}<span class="who">${X.av(m,40)}<span class="nm">${X.plink(m)}</span></span><span class="sq" role="img" aria-label="${o.map((t,i)=>`Tape ${i+1}: ${h[t]?PLAY[h[t]-1]+' play':'missed'}`).join(', ')}">${o.map(t=>`<i class="p${h[t]}">${h[t]?WORTH[h[t]-1]:''}</i>`).join('')}</span><b class="num">${n}</b></li>`}).join('')}</ol>`:'<p>Nobody played this one.</p>')
  +`<h3 class="rwth">${esc(w.l.t)}</h3><ol class="rwlist">${o.map(t=>`<li><span class="rwd">${date(w.d[t].d,{month:'short'}).slice(0,3)}<br>${w.d[t].d.slice(0,4)}</span><span>${esc(w.l.h[t])}<small>${esc(w.d[t].w.n)} beat ${esc(w.d[t].l.n)}. ${esc(w.d[t].r[0].toUpperCase()+w.d[t].r.slice(1))}</small></span></li>`).join('')}</ol>`}

/* ---------- guests ---------- */
/* a day's tapes of their own, checked here because nothing rides on them, and kept in this browser */
let gP=null,gS=null,gErr=false,gAsk=null;const gSave=()=>root.Guest.put('rewind',gS);
const gLoad=()=>gAsk??=root.Daily.guestOf('rewind').then(p=>{gP=p;const s=root.Guest.get('rewind');gS=s?.id===p.id&&Array.isArray(s.p)?s:{id:p.id,p:[]};gErr=false},e=>{console.error(e);gErr=true}).then(()=>{gAsk=null;X.games();draw()});
const gSeen=()=>{const all=Object.fromEntries(gP.x.map((x,t)=>[t,x])),s=state(gS.p,all);return over(s)?all:Object.fromEntries(Object.entries(all).filter(([t])=>s.hit[t]))},gOver=()=>over(state(gS.p,gSeen()));
const HEAD=()=>`<div class="rwtop"><h2 class="rwh">${LOGO(52)}Rewind</h2></div>`,plain=m=>`<div class="rw end">${HEAD()}<p class="lg">${m}</p></div>`;
function gDraw(box){delete box.dataset.k;if(!gP&&!gErr||gP&&gP.id!==root.Daily.guestId()&&!gS.p.length)gLoad();const s=JSON.stringify(['guest',gErr,gS?.id,turn]);if(s===sig&&box.firstChild)return;sig=s;if(!gP){box.innerHTML=plain(gErr?'The tapes didn’t load. Reload the page to try again.':'Loading…');return}
 box.innerHTML='<div id="rw0"></div><p class="soft rwft" id="rwf"></p>';X.$('rwf').innerHTML=root.Daily.freeNote();const seen=gSeen();
 Board(X.$('rw0'),gP,{s:state(gS.p,seen,gS.o),info:seen,check:async o=>{gS.p=[...gS.p,code(o)];gSave();return gSeen()},draft:o=>{gS.o=o;gSave()},done:X.games,foot:'<button type="button" class="go" data-rw>Play again</button>'})}
function gAgain(){gS={id:gP.id,p:[]};gSave();if(gP.id!==root.Daily.guestId())gP=null;turn++;X.games();draw();scrollTo({top:0})}

/* ---------- drawing ---------- */
const foot=()=>{const f=here()&&X.$('rwf');if(!f||!list||root.Daily.free())return;const h=`${ended()?`Everyone’s results show here at ${root.Daily.opens(key)}. `:''}New tapes at midnight.`;if(f.textContent!==h)f.textContent=h};
function draw(){if(!X||!here())return;const box=X.$('rwb');style();if(root.Daily.free())return gDraw(box);
 const msg=!X.S.synced?'Loading…':err==='rules'?'Rewind isn’t switched on yet. The host needs to publish the latest security rules in Firebase.':err&&!list?'The tapes didn’t load. Reload the page to try again.':miss?'Nearly ready. It opens once the host has visited the site.':!goIn||!list||known!==plays().length&&!playing?'Loading…':'';
 const res=X.S.synced&&player()?past():'',at=[key,msg,turn].join('|');if(box.dataset.k!==at||!box.firstChild){box.dataset.k=at;sig='';box.innerHTML=(msg?plain(msg):'<div id="rw0"></div><p class="soft rwft" id="rwf"></p>')+'<div class="rwpast" id="rwr"></div>';
  if(!msg)Board(X.$('rw0'),list,{s:now(),info,check,draft:keep,done:()=>{playing=false;note();foot()}})}
 if(sig!==res){sig=res;X.$('rwr').innerHTML=res;X.$('rwr').hidden=!res}foot()}
/* the line and dot for the Games page */
const line=s=>over(s)?{on:false,text:'Played'}:{on:true,text:s.n?`${PLAYS-s.n} ${PLAYS-s.n===1?'play':'plays'} left`:'Ready to play'};
const status=()=>{if(X&&root.Daily.free()){if(!gP){if(!gErr)gLoad();return{on:false,text:''}}const o=gOver();return root.Daily.freeLine(o?{on:true,text:'Ready to play'}:line(state(gS.p,gSeen())),o)}
 if(!player()||!key||err==='rules'||!goIn||!list)return{on:false,text:!player()||!key?'':err==='rules'?'Not switched on yet':miss?'Nearly ready':'Loading…'};return line(now())};
function init(x){X=x;X.$('rwb').addEventListener('click',e=>{if(e.target.closest('[data-rw]')&&gP)gAgain()});X.$('rwb').addEventListener('change',e=>{if(e.target.id==='rwpick'){pick=e.target.value;draw()}});setInterval(()=>{if(X.S.synced){watch();draw()}},5000)}
function update(){if(!X?.S.synced)return;watch();X.games();draw()}
const show=()=>{if(!X||playing)return;sig='';X.$('rwb').innerHTML='';draw()};
Object.assign(root.Rewind,{tally,init,update,show,status});
})(typeof window!=='undefined'?window:globalThis);
