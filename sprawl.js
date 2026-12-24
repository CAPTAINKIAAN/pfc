/* Sprawl: the connections game. Each round has an easy, a medium and a hard puzzle. Sixteen tiles, four hidden groups of four,
   and a fourth mistake ends it. This file holds the rules and the board. The page that calls Board() decides who checks a guess: the preview
   does it itself, and the site asks Firebase, so the answers never reach a player early. */
(function(root){
const LIVES=4;
/* how hard each group is, easiest first, as jiu jitsu belts: name, cloth and lettering */
const LEVELS=[['White belt','#f3ead8','#0d0820'],['Blue belt','#1f5fd0','#ffffff'],['Purple belt','#7b35c0','#ffffff'],['Brown belt','#874c24','#ffffff']];
/* a guess is saved as its four tile numbers in order, like 0-3-7-12. Each verdict is one letter: h right, n three of the four, m wrong */
const code=a=>[...a].sort((x,y)=>x-y).join('-'),uncode=s=>s.split('-').map(Number);
const verdict=(groups,x)=>{const s=new Set(x.split('-')),n=Math.max(...groups.map(g=>g.split('-').filter(t=>s.has(t)).length));return n===4?'h':n===3?'n':'m'};
const count=(r,c)=>[...r||''].filter(x=>x===c).length,hits=r=>count(r,'h'),misses=r=>(r||'').length-hits(r);
/* three groups found leaves only the fourth, so that finishes it */
const solved=r=>hits(r)>2,over=r=>solved(r)||misses(r)>=LIVES,found=r=>solved(r)?4:hits(r);
/* the three puzzles and the league points for solving each. Mistakes don't change the points, and an unsolved puzzle earns nothing.
   Everyone scores for themselves. Each has its own belt and gi, in KIT */
const DIFF=[['Easy',1],['Medium',2],['Hard',3]];
/* a round's league points for each player, from its three puzzles' goes */
const award=ps=>{const o={};ps.forEach((p,d)=>{for(const[m,g]of Object.entries(p.a))if(solved(g.r))o[m]=(o[m]||0)+DIFF[d][1]});return o};
const api={LIVES,LEVELS,DIFF,code,uncode,verdict,hits,misses,solved,over,award};if(typeof module!=='undefined'){module.exports=api;return}

const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
/* the logo: an octagon in four pieces that don't quite line up */
const LOGO=n=>`<svg class="scl" width="${n}" height="${n}" viewBox="0 0 28 28" shape-rendering="crispEdges" aria-hidden="true"><path fill="#0d0820" d="M8 0h12v2h2v2h2v2h2v2h2v12h-2v2h-2v2h-2v2h-2v2H8v-2H6v-2H4v-2H2v-2H0V8h2V6h2V4h2V2h2z"/><path fill="#f3ead8" d="M9 2h3v10H2V9h2V7h2V5h2V3h1z"/><path fill="#3f82f5" d="M16 3h3v2h2v2h2v2h2v4H16z"/><path fill="#9a4fe6" d="M3 15h10v10h-3v-2H8v-2H6v-2H4v-2H3z"/><path fill="#b06a35" d="M15 16h11v3h-2v2h-2v2h-2v2h-1v1h-4z"/></svg>`;
/* easy is a white belt on a blue gi, medium a purple belt on a black gi, and hard a black belt on a white gi. gi, shade, light, belt, belt
   shade, the bar at the belt's end, lettering on the belt */
const KIT=[['#2558b8','#173c86','#4a80e0','#f3ead8','#c3b596','#17131f','#0d0820'],['#322c42','#1f1a2c','#4b4461','#8a3fd1','#5e2796','#0d0812','#ffffff'],['#efe6d4','#c2b498','#fffaf0','#1c1826','#3a3448','#d11f37','#fff1e0']];
/* a gi on its hanger with the belt tied, drawn a pixel at a time. n is its width */
const GI=(d,n,on=true)=>{const[C,S,L,B,D,E]=KIT[d],W=44,H=38,g=Array.from({length:H},()=>Array(W).fill('')),put=(x,y,c)=>{if(y>=0&&y<H&&x>=0&&x<W)g[y][x]=c},box=(x,y,w,h,c)=>{for(let j=0;j<h;j++)for(let i=0;i<w;i++)put(x+i,y+j,c)};
 for(let y=4;y<33;y++){const h=y<6?6+(y-4)*3:y>24?12:11;for(let x=22-h;x<22+h;x++)put(x,y,x>=22+h-3||y>31?S:C);
  if(y>5&&y<22){const o=Math.min(20,11+Math.round((y-5)*.75)),i=10+Math.max(0,Math.round((y-11)*.6));for(let k=i;k<o;k++){const c=y>19?L:k===i?S:C;put(21-k,y,c);put(22+k,y,c===C&&k>o-3?S:c)}}}
 for(let y=4;y<9;y++)for(let x=22-(8-y);x<22+(8-y);x++)put(x,y,'#0d0820');
 for(let y=3;y<33;y++){const a=Math.round(6-(y-3)*.42),l=[[21+a,S],[22+a,L],[23+a,L],[24+a,S]],m=[[22-a-3,S],[22-a-2,L],[22-a-1,L],[22-a,S]];if(y<18)for(const[x,c]of l)put(x,y,c);if(y<31)for(const[x,c]of m)if(Math.abs(x-22)<11)put(x,y,c)}
 if(on){box(11,21,22,4,B);box(11,24,22,1,D);for(let k=0;k<10;k++){const p=k>5&&k<9;box(17-(k>>1),25+k,4,1,p?E:B);box(23+(k>>1),25+k,4,1,p?E:B);if(p&&k===7){box(17-(k>>1),25+k,4,1,'#fff');box(23+(k>>1),25+k,4,1,'#fff')}}box(18,20,8,6,B);box(18,25,8,1,D);box(21,20,1,6,D);box(18,20,8,1,D)}
 for(let x=9;x<35;x++)if(!g[4][x]||x<15||x>28)put(x,3,'#b06a35');box(21,0,2,3,'#cfc6e6');
 const at=(x,y)=>g[y]?.[x],o=[];for(let y=0;y<H;y++)for(let x=0;x<W;x++)if(!g[y][x]&&(at(x-1,y)||at(x+1,y)||at(x,y-1)||at(x,y+1)))o.push([x,y]);for(const[x,y]of o)g[y][x]='#0d0820';
 let t='';g.forEach((l,y)=>{for(let x=0;x<W;){const c=l[x];let e=x+1;while(e<W&&l[e]===c)e++;if(c)t+=`<path fill="${c}" d="M${x} ${y}h${e-x}v1H${x}z"/>`;x=e}});
 return`<svg class="scgi" width="${n}" viewBox="0 0 ${W} ${H}" shape-rendering="crispEdges" aria-hidden="true">${t}</svg>`};
const kit=d=>{const k=KIT[d];return`--g:${k[0]};--gs:${k[1]};--gl:${k[2]};--k:${k[3]};--ks:${k[4]};--e:${k[5]};--kf:${k[6]}`};
const CSS=`.scl{display:block;flex:none}.sch{display:flex;align-items:center;gap:14px;font:400 clamp(24px,4.6vw,38px)/1.3 Press,VT,monospace;color:#fff1e0;text-shadow:4px 4px 0 #d11f37;margin:0}
.scp{max-width:860px;margin-inline:auto;display:grid;gap:16px}.scp p{margin:0;max-width:none}

.sctop{display:flex;justify-content:space-between;align-items:center;gap:12px 24px}.scn{font:400 clamp(15px,2.6vw,22px)/1.3 Press,VT,monospace;background:var(--k);color:var(--kf);padding:10px 14px;border:4px solid #0d0820;box-shadow:0 0 0 3px var(--ks)}
/* the gi the tiles are sewn on, and the belt round it: a strip of tape at the end of the belt is a mistake you can still make */
.scgp{display:grid;gap:14px;padding:16px 16px 26px;border:4px solid #0d0820;background:repeating-linear-gradient(45deg,#0000 0 4px,#0001 4px 8px),repeating-linear-gradient(-45deg,#0000 0 4px,#ffffff0d 4px 8px),var(--g);box-shadow:inset 0 0 0 5px var(--gs),inset 0 0 0 8px var(--gl)}
.scw{background:repeating-linear-gradient(0deg,#0000 0 6px,#0000002e 6px 8px),var(--b)}
.sclf{--b:var(--k);position:relative;height:44px;margin:4px -20px 0;border-block:4px solid #0d0820;display:flex;justify-content:flex-end}.sclf:before{content:"";position:absolute;left:calc(50% - 32px);top:-11px;width:56px;height:50px;border:4px solid #0d0820;background:linear-gradient(90deg,#0000 24px,var(--ks) 24px 30px,#0000 30px),repeating-linear-gradient(0deg,#0000 0 6px,#0000002e 6px 8px),var(--k)}
.sclt{background:var(--e);display:flex;gap:9px;padding:0 13px;margin-right:clamp(14px,5vw,44px);border-inline:4px solid #0d0820}.sclt i{width:11px;background:#fff}.sclt i.x{background:#0005}
.scm,.sct{display:grid;gap:8px}.sct{grid-template-columns:repeat(4,minmax(0,1fr))}
.sct button{container-type:inline-size;min-height:clamp(72px,13vw,108px);padding:4px;border:4px solid #0d0820;background:var(--k);color:var(--kf);outline:2px dashed color-mix(in srgb,var(--kf) 45%,#0000);outline-offset:-10px;box-shadow:0 5px 0 #0006;display:grid;place-items:center;text-align:center;touch-action:manipulation}
.sct button span{font-size:min(36px,calc(92cqw/(var(--n)*.43)));line-height:1.05;font-weight:700;overflow-wrap:normal}
.sct button[aria-pressed=true]{background:#ffb81f;color:#0d0820;outline-color:#0d0820;transform:translateY(-4px);box-shadow:0 9px 0 #0006}.sct button:focus-visible{outline:4px solid #4fd6e8;outline-offset:2px}.sct button:disabled{opacity:1;cursor:default}
.scr{min-height:clamp(72px,13vw,108px);border:4px solid #0d0820;display:grid;grid-template-columns:minmax(0,1fr) auto;background:repeating-linear-gradient(0deg,#0000 0 10px,#0000001f 10px 12px),var(--b);color:var(--f);text-align:center;line-height:1.12;box-shadow:0 5px 0 #0006}.scr>div{display:grid;align-content:center;gap:4px;padding:8px 12px}.scr>i{display:flex;gap:6px;align-items:stretch;justify-content:center;width:74px;margin-right:18px;background:#17131f;border-inline:4px solid #0d0820}.scr>i u{width:8px;background:#fff}.scr b{font-size:clamp(21px,3.4vw,30px)}.scr span{font-size:clamp(19px,2.8vw,24px)}.scr.no{filter:saturate(.45) brightness(.8)}
.scsay{min-height:1.3em;font-size:25px;line-height:1.3;text-align:center}.scsay b{color:#ffc93c}
.scb{display:grid;grid-template-columns:1fr 2fr 1fr;gap:8px}.scb button{min-height:58px;font-size:23px}
.scx{list-style:none;margin:0;padding:0;display:grid;gap:6px}.scx li{display:grid;grid-template-columns:auto minmax(0,1fr) auto 3ch;gap:14px;align-items:center;background:var(--c);padding:10px 14px;color:#fff}.scx .nm{font-size:25px;font-weight:700}.scx .pt{font-size:32px;font-weight:700;text-align:right}
.scqs{display:flex;gap:10px;align-items:start}.scq{display:grid;gap:2px;padding:3px;background:#0d0820;min-width:46px;min-height:20px;align-content:start}.scq div{display:grid;grid-template-columns:repeat(4,8.5px);gap:2px}.scq i{height:7px;background:var(--b)}

/* the changing room: three gis on a rail over the mat */
.scd{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));border:4px solid #0d0820;background:linear-gradient(#874c24 0 0) 0 14px/100% 10px no-repeat,linear-gradient(#5a2f14 0 0) 0 24px/100% 4px no-repeat,repeating-linear-gradient(90deg,#0d0820 0 4px,#0000 4px 33.4%) 0 100%/100% 92px no-repeat,linear-gradient(#0d0820 0 0) 0 calc(100% - 92px)/100% 4px no-repeat,repeating-linear-gradient(0deg,#0000 0 4px,#0002 4px 8px) 0 100%/100% 92px no-repeat,linear-gradient(#4f8f5b 0 0) 0 100%/100% 92px no-repeat,repeating-linear-gradient(90deg,#241a4a 0 28px,#2a1f56 28px 56px)}
.scd button{min-height:0;border:0;background:none;color:#fff;display:grid;grid-template-rows:auto 92px;justify-items:center;gap:12px;padding:18px 4px 0;box-shadow:none}.scd .scgi{width:min(88%,220px);height:auto;transform-origin:50% 0}.scd button>div{display:grid;gap:8px;align-content:center;text-shadow:3px 3px 0 #0d0820}.scd b{font:400 clamp(13px,3vw,24px)/1.2 Press,VT,monospace}.scd span{font-size:clamp(21px,3vw,27px);font-weight:700;line-height:1}.scd .won span,.scd .on span{color:#ffd65a}.scd .lost .scgi{opacity:.45}.scd button:hover:enabled,.scd button:focus-visible{background:#ffffff1c}
.scend{display:grid;justify-items:center;gap:8px}.scgo{justify-self:center;min-height:56px;padding-inline:30px;font-size:23px}
.scp details summary{cursor:pointer;color:#4fd6e8;text-align:center;padding:8px}.scp details p{margin-top:8px;font-size:21px}
@keyframes scsw{0%,100%{rotate:0deg}30%{rotate:3deg}70%{rotate:-3deg}}@keyframes scno{0%,100%{translate:0}20%,60%{translate:-7px}40%,80%{translate:7px}}@keyframes scup{from{scale:.9;opacity:.2}}
@media(prefers-reduced-motion:no-preference){.sct .bad{animation:scno .4s steps(8)}.scr.new,.scend .scgi{animation:scup .3s steps(5)}.scd button:hover:enabled .scgi{animation:scsw .8s steps(8)}}
@media(max-width:600px){.scm,.sct{gap:4px}.scgp{padding:9px 8px 20px;gap:12px}.sclf{margin-inline:-12px}.sct button{min-height:19vw;padding:0;border-width:2px;outline-offset:-5px;outline-width:1px}.scr{min-height:19vw;border-width:3px}.scr>div{padding:5px 6px}.scr>i{width:44px;gap:3px;margin-right:8px;border-inline-width:3px}.scr>i u{width:5px}.sch{font-size:22px;gap:10px}.sch .scl{width:46px;height:46px}.sclt i{width:8px}.sclt{gap:7px;padding-inline:9px}.scx li{grid-template-columns:auto minmax(0,1fr) 3ch;gap:8px 12px}.scx .scqs{grid-column:1/-1;grid-row:2}.scb button{padding-inline:4px}}`;
let styled=false;const style=()=>{if(styled)return;styled=true;document.head.append(Object.assign(document.createElement('style'),{textContent:CSS}))};
const vars=k=>`--b:${LEVELS[k][1]};--f:${LEVELS[k][2]}`;
const row=(g,cls='')=>`<div class="scr ${cls}" style="${vars(g.k)}" aria-label="${LEVELS[g.k][0]}"><div><b>${esc(g.n)}</b><span>${g.t.map(esc).join(', ')}</span></div><i aria-hidden="true">${'<u></u>'.repeat(g.k+1)}</i></div>`;
const HEAD=(d=-1)=>`<div class="sctop"><h2 class="sch">${LOGO(60)}Sprawl</h2>${d<0?'':`<span class="scn" style="${kit(d)}">${DIFF[d][0]}</span>`}</div>`;
const belt=l=>`<div class="sclf scw" role="img" aria-label="${l} mistake${l===1?'':'s'} left"><span class="sclt">${Array.from({length:LIVES},(_,k)=>`<i class="${k<l?'':'x'}"></i>`).join('')}</span></div>`;
/* the first screen: the three puzzles. states are '', on, won or lost, and busy is the one being opened */
const menu=(theme,states,busy=-1,foot='')=>`<div class="scp">${HEAD()}<p style="font-size:25px">${theme?`<b style="color:#ffc93c">${esc(theme)}.</b> `:''}Find four groups of four. Four mistakes and you’re out.</p><div class="scd">${DIFF.map(([n,p],d)=>{const s=states[d];return`<button type="button" data-d="${d}" class="${s}" ${busy>=0?'disabled':''}>${GI(d,220,s!=='lost')}<div><b>${n}</b><span>${busy===d?'Loading…':s==='won'?`Solved, +${p}`:s==='lost'?'Out, 0':s==='on'?'Carry on':`${p} point${p>1?'s':''}`}</span></div></button>`}).join('')}</div>${foot?`<p class="scsay" style="color:#bdb0e6">${foot}</p>`:''}</div>`;
/* the board. go = {tiles, g: guesses, r: verdicts, groups: the ones this player may see}, and guess(code) resolves to the same shape
   once the guess has been judged. d is the puzzle's place in DIFF, back() returns to the three puzzles and done() runs when it's over */
function Board(box,go,{guess,done,back,d=0}={}){
 style();const pts=DIFF[d][1];let pick=[],busy=false,say='',order=go.tiles.map((_,i)=>i),fresh=-1;const $=s=>box.querySelector(s);
 const known=()=>go.groups||[],gone=()=>new Set(known().flatMap(g=>g.i)),left=()=>LIVES-misses(go.r);
 const LEFT=['','one mistake left','two mistakes left','three mistakes left'];
 function draw(){const g=gone(),end=over(go.r),open=order.filter(i=>!g.has(i)),why=known().filter(x=>x.why).sort((a,b)=>a.k-b.k);
  box.innerHTML=`<div class="scp">${HEAD(d)}<div class="scgp" style="${kit(d)}"><div class="scm">${known().filter(x=>!x.late).map(x=>row(x,x.k===fresh?'new':'')).join('')}${end?known().filter(x=>x.late).map(x=>row(x,'no')).join(''):`<div class="sct" role="group" aria-label="Tiles">${open.map(i=>`<button type="button" data-i="${i}" aria-pressed="${pick.includes(i)}"><span style="--n:${Math.max(4,...go.tiles[i].split(' ').map(w=>w.length))}">${esc(go.tiles[i])}</span></button>`).join('')}</div>`}</div>${belt(left())}</div>
  ${end?`<div class="scend">${GI(d,150,solved(go.r))}`:''}<p class="scsay" role="status">${end?(solved(go.r)?`Solved. <b>+${pts} point${pts>1?'s':''}</b>`:'Four mistakes. No points this time.'):say}</p>${end?'</div>':''}
  ${end?(why.length?`<details><summary>Explain the groups</summary>${why.map(x=>`<p><b>${esc(x.n)}:</b> ${esc(x.why)}</p>`).join('')}</details>`:'')+'<button type="button" class="go scgo" data-a="back">Back to the puzzles</button>':'<div class="scb"><button type="button" data-a="mix">Shuffle</button><button type="button" class="go" data-a="lock">Lock in</button><button type="button" data-a="clear">Clear</button></div>'}</div>`;fresh=-1;
  if(!end)marks()}
 function marks(){for(const b of box.querySelectorAll('.sct button')){const on=pick.includes(+b.dataset.i);b.setAttribute('aria-pressed',on);b.disabled=busy}const l=$('[data-a=lock]');l.disabled=busy||pick.length!==4;l.textContent=busy?'Checking…':'Lock in';$('[data-a=clear]').disabled=busy||!pick.length;$('[data-a=mix]').disabled=busy}
 const tell=t=>{say=t;const p=$('.scsay');if(p)p.textContent=t};
 async function lock(){if(busy||pick.length!==4)return;const x=code(pick);if((go.g||[]).includes(x))return tell('You’ve already tried those four.');busy=true;marks();
  let n;try{n=await guess(x)}catch(e){console.error(e);busy=false;marks();return tell(e?.say||'That didn’t send. Check your connection and lock it in again.')}
  busy=false;const v=n.r.at(-1),was=new Set(known().map(g=>g.k));go=n;
  if(v==='h'){fresh=known().find(g=>!was.has(g.k))?.k??-1;pick=[];say=''}else say=`${v==='n'?'Three of those go together':'Not a group'}, ${LEFT[left()]}.`;
  draw();if(over(go.r))return done?.(go);if(v!=='h')for(const b of box.querySelectorAll('.sct [aria-pressed=true]'))b.classList.add('bad');$(v==='h'?'.sct button':'[data-a=lock]')?.focus({preventScroll:true})}
 box.onclick=e=>{const b=e.target.closest('button');if(!b||!box.contains(b))return;if(b.dataset.i){tell('');const i=+b.dataset.i;if(pick.includes(i))pick=pick.filter(x=>x!==i);else if(pick.length<4)pick.push(i);else return;marks()}
  else if(b.dataset.a==='lock')lock();else if(b.dataset.a==='back')back?.();else if(b.dataset.a==='clear'){pick=[];marks()}else if(b.dataset.a==='mix'){for(let i=order.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[order[i],order[j]]=[order[j],order[i]]}draw();$('[data-a=mix]').focus({preventScroll:true})}};
 draw()}

/* everyone's goes once a round has closed: a row each, with their guesses at the three puzzles. ps is [{a: goes, k: the four tile codes,
   easiest first}], and look(id) gives each player's box, picture and name */
function results(ps,look,pts=award(ps)){style();const who=[...new Set(ps.flatMap(p=>Object.keys(p.a)))].sort((a,b)=>(pts[b]||0)-(pts[a]||0));
 const grid=(p,g)=>{const lev={};p.k.forEach((c,k)=>uncode(c).forEach(i=>lev[i]=k));return`<span class="scq">${(g?.g||[]).map(c=>`<div>${uncode(c).map(i=>`<i style="--b:${LEVELS[lev[i]][1]}"></i>`).join('')}</div>`).join('')}</span>`};
 return`<ol class="scx">${who.map(m=>{const k=look(m);return`<li class="${k.cls}" style="--c:${k.c}">${k.el}${k.av}<span class="nm">${k.name}</span><span class="scqs" aria-label="${DIFF.map((d,i)=>`${d[0]} ${solved(ps[i].a[m]?.r)?'solved':'not solved'}`).join(', ')}">${ps.map(p=>grid(p,p.a[m])).join('')}</span><span class="pt">${pts[m]?'+'+pts[m]:'0'}</span></li>`}).join('')}</ol>`}
root.Sprawl={...api,LOGO,Board,menu,results,style};

/* ---------- on the site ----------
   data/sprawl.json lists the rounds, each with three puzzles locked with a key that only the host's account can read. The host's page unlocks
   them and saves each in Firebase as puzzles/{id}_t (tiles), _k (answers), _0 to _3 (group names) and _on. The rules open those a piece at a
   time, so nobody can read an answer before it's earned. sprawl/{id}_{player} is one player's go, and every guess is checked by the rules.
   A round is named after the Sunday it closes, and its puzzles are {round}-1, -2 and -3. Once it has closed, the host's page saves everyone's
   goes and the league points in league/sprawl */
let X=null,sets=null,setErr=false,loading=null,key='',P=[],cur=-1,ready=false,readyAt=0,sig='',pick='',holdTill=0,working=false,secret='';const got={};
const T=()=>root.Trivia,here=()=>document.body.dataset.view==='sprawl',player=()=>!!X.S.me&&!!X.M(X.S.me),closeOf=id=>T().closeOf(id),openOf=s=>{const[y,m,d]=s.open.split('-').map(Number);return Date.UTC(y,m-1,d)};
const current=()=>Object.keys(sets||{}).filter(id=>openOf(sets[id])<=X.nowMs()&&closeOf(id)>X.nowMs()).sort()[0]||'',closed=()=>Object.keys(sets||{}).filter(id=>closeOf(id)<=X.nowMs()).sort().reverse();
const loadSets=()=>loading??=fetch('data/sprawl.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(j=>{sets=j.sets||{};setErr=false},e=>{console.error(e);setErr=true;loading=null});
const doc=p=>X.db().doc(p),refused=e=>e?.code==='permission-denied',val=async p=>{const s=await doc(p).get();if(!s.exists&&s.metadata?.fromCache)throw new Error('offline');return s.exists?s.data():null};
/* a document the rules may still be keeping shut */
const peek=p=>val(p).catch(e=>{if(refused(e))return null;throw e}),cap=s=>s[0].toUpperCase()+s.slice(1),live=p=>P.includes(p);
/* league points this season from what the host's page saved */
const won=(d,sid)=>{const o={};for(const w of Object.values(d?.weeks||{}))if(w.s===sid)for(const[m,p]of Object.entries(w.w||{}))o[m]=(o[m]||0)+p;return o};

/* follow the player's own three goes at the current round. Each is {id, d: difficulty, ref, go, tiles, names, busy, catching, loaded, err} */
function watch(){const id=current(),k=id&&player()?id:'';if(k&&!ready&&Date.now()>readyAt){readyAt=Date.now()+20000;val(`puzzles/${k}-1_on`).then(d=>{if(d&&key===k){ready=true;note()}},()=>{})}
 if(k===key)return;P.forEach(p=>p.stop?.());key=k;P=[];cur=-1;ready=false;readyAt=0;if(!k)return;
 P=DIFF.map((_,d)=>{const p={id:`${k}-${d+1}`,d,go:null,tiles:null,names:{},busy:false,catching:false,loaded:false,err:''};p.ref=doc(`sprawl/${p.id}_${X.S.me}`);return p});
 for(const p of P)p.stop=p.ref.onSnapshot(s=>{if(!live(p))return;p.err='';if(!p.busy&&!p.catching){p.go=s.exists?s.data({serverTimestamps:'estimate'}):null;if(p.go)catchUp(p)}if(!s.metadata?.fromCache||s.exists)p.loaded=true;note()},e=>{if(!live(p))return;p.err=e.code||'error';note()});watch()}
const note=()=>{X.games();draw()};
/* everything this player is allowed to see so far */
async function open(p){if(!p.tiles)p.tiles=(await val(`puzzles/${p.id}_t`)).t;
 const want=[0,1,2,3].filter(i=>!p.names[i]),need=over(p.go.r)?want.length:hits(p.go.r)-Object.keys(p.names).length;
 if(need>0)(await Promise.all(want.map(i=>peek(`puzzles/${p.id}_${i}`)))).forEach((d,j)=>{if(d)p.names[want[j]]=d})}
/* the rules take only the true verdict, so try each until one is let through */
async function judge(p){const r=p.go.r;for(const v of['m','n','h'])try{await p.ref.update({r:r+v});p.go={...p.go,r:r+v};return}catch(e){if(!refused(e))throw e}
 p.go=(await p.ref.get()).data()}
async function catchUp(p){if(p.catching||p.busy)return;p.catching=true;try{if(p.go.g.length>p.go.r.length)await judge(p);await open(p)}catch(e){console.warn('sprawl',e);setTimeout(()=>live(p)&&p.go&&catchUp(p),5000)}finally{p.catching=false;note()}}
const view=p=>({tiles:p.tiles,g:p.go.g,r:p.go.r,groups:Object.entries(p.names).map(([i,d])=>({k:+i,n:d.n,why:over(p.go.r)?d.why:'',i:d.i,t:d.i.map(x=>p.tiles[x]),at:p.go.g.indexOf(code(d.i)),late:!solved(p.go.r)&&!p.go.g.includes(code(d.i))})).sort((a,b)=>(a.at<0)-(b.at<0)||a.at-b.at)});
async function start(p){if(p.busy)return;p.busy=true;draw();try{const now=root.League.now();await p.ref.set({t:now,e:now,g:[],r:''});p.go=(await p.ref.get()).data();await open(p);cur=p.d}catch(e){console.error(e);X.toast(refused(e)?'That isn’t allowed right now. Reload the page and try again.':'That didn’t load. Check your connection and try again.')}finally{p.busy=false;note()}}
async function guess(p,x){p.busy=true;
 try{try{await p.ref.update({g:[...p.go.g,x],e:root.League.now()})}catch(e){if(refused(e)){sig='';setTimeout(()=>p.ref.get().then(s=>{if(live(p)&&s.exists){p.go=s.data();catchUp(p)}},()=>{}),50);throw{say:'That guess didn’t count. The board has been brought up to date.'}}throw e}
  /* from here the guess is in, so keep going until its verdict is too */
  for(let i=0;;i++)try{p.go=(await p.ref.get()).data();if(p.go.g.length>p.go.r.length)await judge(p);await open(p);break}catch(e){if(i>4)throw{say:'Your guess is in, but the answer didn’t come back. Reload the page to carry on.'};await new Promise(r=>setTimeout(r,1500))}
  if(cur===p.d)sig=mark(p);return view(p)}finally{p.busy=false}}

/* ---------- closed rounds ---------- */
const saved=id=>X.S.sprawl?.weeks?.[id]||got[id]?.w;
/* the verdicts are worked out again from the guesses, so a page closed at the wrong moment costs nobody a group */
async function fetchSet(id){const l=await Promise.all(DIFF.map(async(_,d)=>{const q=`${id}-${d+1}`,k=await val(`puzzles/${q}_k`);if(!k)return null;const[t,...n]=await Promise.all(['t',0,1,2,3].map(x=>val(`puzzles/${q}_${x}`))),a={};
 await Promise.all(X.S.managers.map(async m=>{const g=await val(`sprawl/${q}_${m.id}`);if(g)a[m.id]={g:g.g,r:g.g.map(x=>verdict(k.g,x)).join('')}}));return{a,k:k.g,t:t.t,n:n.map(x=>x.n)}}));return l.every(Boolean)?{p:l}:null}
async function need(id){if(saved(id)||got[id]?.busy||got[id]?.wait>Date.now())return;got[id]={busy:true};try{const w=await fetchSet(id);got[id]=w?{w}:{none:true,wait:Date.now()+3e5}}catch(e){console.warn('sprawl',e);got[id]={err:true,wait:Date.now()+30000}}sig='';draw()}
/* host only: unlocks new rounds, and saves each closed one with its league points, once */
const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),unlock=async(s,k)=>{const b=un64(s),c=await crypto.subtle.importKey('raw',Uint8Array.from(k.match(/../g),x=>parseInt(x,16)),'AES-GCM',false,['decrypt']);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},c,b.slice(12))))};
async function host(){if(working||!X.S.owner||!X.hostFree()||Date.now()<holdTill||!sets)return;working=true;
 try{if(secret){const k=secret,l=Object.values(sets).at(-1);secret='';if(l&&await unlock(l.x,k).then(()=>true,()=>false)){await doc('secrets/sprawl').set({k});X.toast('Sprawl is set up and ready to play.')}else X.toast('That set-up link doesn’t match the puzzles. Ask Claude for a new one.')}
  const id=current();if(id&&!(await val(`puzzles/${id}-1_on`).catch(e=>{if(refused(e))throw{quiet:true};throw e}))){const k=(await val('secrets/sprawl'))?.k;if(k){const l=await unlock(sets[id].x,k);
   await root.League.batch(l.flatMap((p,d)=>{const b=`puzzles/${id}-${d+1}_`;return[[b+'t',{t:p.t}],[b+'k',{g:p.g.map(g=>code(g.i))}],...p.g.map((g,i)=>[b+i,{n:g.n,why:g.why||'',i:[...g.i].sort((x,y)=>x-y)}]),[b+'on',{at:Date.now()}]]}));ready=true;note()}}
  const c=X.cfg();if(c.season&&X.S.sprawlIn){const old=X.S.sprawl?.weeks||{},add={};for(const id of closed()){if(old[id]||id<c.season.start)continue;const w=await fetchSet(id);if(w)add[id]={s:X.sid(),...w,w:award(w.p)}}
   if(Object.keys(add).length&&X.hostFree())await doc('league/sprawl').set({weeks:{...X.S.sprawl?.weeks,...add}})}}
 catch(e){if(!e?.quiet)console.warn('sprawl',e);holdTill=Date.now()+60000}finally{working=false}}

/* ---------- drawing ---------- */
const mark=p=>JSON.stringify([p.id,p.go?.g,p.go?.r,Object.keys(p.names).length]),state=p=>!p.go?'':over(p.go.r)?(solved(p.go.r)?'won':'lost'):'on';
function past(){const l=closed().filter(id=>!got[id]?.none);if(!l.length)return'';if(!l.includes(pick))pick=l[0];const id=pick,w=saved(id),day=x=>new Date(closeOf(x)-1).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'long'}),head=l.length>1?`<label>Results<select id="scpick">${l.map(x=>`<option value="${x}" ${x===id?'selected':''}>${esc(cap(sets[x].theme))}, ${day(x)}</option>`).join('')}</select></label>`:`<h3>Results, ${day(id)}</h3>`;
 if(!w){need(id);return head+`<p class="soft">${got[id]?.err?'The results didn’t load. They’ll be tried again shortly.':'Loading…'}</p>`}
 const rec=X.S.sprawl?.weeks?.[id],s=X.cfg().season,pts=rec?rec.w||{}:s&&id>=s.start?award(w.p):{},look=m=>({...X.skin(m),av:X.av(m,48),name:X.plink(m)});
 return head+(w.p.some(p=>Object.keys(p.a).length)?results(w.p,look,pts):'<p>Nobody played this one.</p>')+w.p.map((p,d)=>`<details><summary>${DIFF[d][0]} answers</summary><div class="scm">${p.k.map((c,k)=>row({k,n:p.n[k],t:uncode(c).map(i=>p.t[i])})).join('')}</div></details>`).join('')}
function draw(){if(!X||!here())return;const box=X.$('sc');style();const id=sets?current():'',bad=P.find(p=>p.err);
 const msg=setErr?'The puzzles didn’t load. Reload the page to try again.':!X.S.synced||!sets?'Loading…':!player()?'Sprawl is for the league’s players.':!id?'Nothing on right now.':bad?.err==='permission-denied'?'Sprawl isn’t switched on yet. The host needs to publish the latest security rules in Firebase.':bad?'Your goes didn’t load. Reload the page to try again.':P.some(p=>!p.loaded)?'Loading…':!ready&&!P.some(p=>p.go)?'Nearly ready. It opens once the host has visited the site.':'';
 const p=msg?null:P[cur],up=p?.go&&p.tiles&&(p.busy||p.go.g.length===p.go.r.length);if(up&&p.busy)return;
 const res=!p&&sets&&X.S.synced&&player()?past():'',s=up?mark(p):JSON.stringify([msg,cur,P.map(q=>[state(q),q.busy]),res]);if(s===sig&&box.firstChild)return;sig=s;
 if(up){box.innerHTML='<div id="scb0"></div>';return Board(X.$('scb0'),view(p),{d:p.d,guess:x=>guess(p,x),back:()=>{cur=-1;draw()},done:()=>X.games()})}
 box.innerHTML=(msg?`<div class="scp">${HEAD()}<p class="lg">${msg}</p></div>`:p?`<div class="scp">${HEAD()}<p class="lg">Loading…</p></div>`:menu(cap(sets[id].theme),P.map(state),P.findIndex(q=>q.busy),P.every(q=>state(q)==='won'||state(q)==='lost')?`Everyone’s results show after ${T().closeText(id)}.`:''))+(res?`<div class="scp" style="margin-top:44px">${res}</div>`:'')}
/* the line and dot for the Games page */
const status=()=>{const id=sets?current():'',off=P.some(p=>p.err==='permission-denied');if(!player()||off||!id||P.some(p=>!p.loaded)||!(ready||P.some(p=>p.go)))return{on:false,text:off?'Not switched on yet':id&&P.length&&P.every(p=>p.loaded)?'Nearly ready':'Nothing on right now'};const n=P.filter(p=>p.go&&over(p.go.r)).length;return n===3?{on:false,text:'Played'}:{on:true,text:P.some(p=>p.go)?`${3-n} to play`:'Ready to play'}};
function init(x){X=x;const m=/^#sprawl-setup-([0-9a-f]{32})$/.exec(location.hash);if(m){secret=m[1];history.replaceState(null,'','#games')}
 X.$('sc').addEventListener('click',e=>{const b=e.target.closest('[data-d]'),p=b&&P[+b.dataset.d];if(!p)return;if(p.go){cur=p.d;draw()}else start(p)});X.$('sc').addEventListener('change',e=>{if(e.target.id==='scpick'){pick=e.target.value;sig='';draw()}});
 setInterval(()=>{if(X.S.synced&&sets){watch();host();draw()}},5000)}
/* called whenever the league's data changes */
function update(){if(!X?.S.synced)return;if(secret&&!X.S.owner){secret='';X.toast('Sign in as the host first, then open the set-up link again.')}loadSets().then(()=>{if(sets)watch();X.games();draw();host()})}
const show=()=>{if(!X)return;sig='';cur=-1;loadSets().then(draw);draw()};
Object.assign(root.Sprawl,{init,update,show,status,won});
})(typeof window!=='undefined'?window:globalThis);
