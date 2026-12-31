/* Champion predictions: before the season starts everyone picks who will hold each men's belt at the end of the year. The most right wins league points.
   No security rules of their own. A player's picks are saved as a hidden bid in a market window called belts-2027 (offers/belts-2027_{player}), because
   the rules for hidden bids do just what's needed: only you can read or change yours until the window closes, nobody else can, the host included, and
   after that the whole league can read them and nobody can change them. league/win_belts-2027 holds the window's times, and the host's page saves it.
   windowsOf in index.html only knows about markets after UFC cards, so nothing else ever settles or clears this one.
   league/belts keeps, in weeks as the games do, a copy of everyone's picks once they're open (2027p, so they're in the backups) and the final result
   (2027). The host confirms the final champions by hand, because the rankings file could be days old when the year ends.
   For another year: change the dates and START. */
(function(root){
const Y='2027',WIN='belts-'+Y,OPEN=Date.UTC(2026,11,31),SHUT=Date.UTC(2027,0,16),END=Date.UTC(2028,0,1),LASTDAY='2027-12-31',SHUTS='midnight on Friday 15 January';
/* who held each belt when picks closed. Picking anyone else is worth double. No title fights are booked before then */
const START={Heavyweight:'ciryl-gane','Light heavyweight':'carlos-ulberg',Middleweight:'sean-strickland',Welterweight:'islam-makhachev',Lightweight:'justin-gaethje',Featherweight:'alexander-volkanovski',Bantamweight:'petr-yan',Flyweight:'joshua-van'};
const DIVS=Object.keys(START);
/* a pick is {id, n}. end is {division: {id, n}}, with no entry for a vacant belt */
const worth=(d,p,end)=>p&&end[d]?.id===p.id?p.id===START[d]?1:2:0;
const total=(picks,end)=>DIVS.reduce((t,d)=>t+worth(d,picks?.[d],end),0);
/* the points go to the highest total. Players who are level share them, rounded down */
const settle=(picks,end,pts)=>{const s=Object.entries(picks).map(([m,p])=>[m,total(p,end)]),top=Math.max(0,...s.map(x=>x[1])),l=top?s.filter(x=>x[1]===top):[];return Object.fromEntries(l.map(([m])=>[m,Math.floor(pts/l.length)]).filter(x=>x[1]))};
const api={Y,WIN,OPEN,SHUT,END,START,DIVS,worth,total,settle};if(typeof module!=='undefined'){module.exports=api;return}

let X=null,ready=false,subbed=false,mine=null,mineIn=false,D={},asked=0,asking=false,fix=false,E={},hosting=false,hold=0;const isIn={};let read=null;
const doc=p=>X.db().doc(p),S=()=>X.S,me=()=>X.M(S().me)?S().me:null,refused=e=>e?.code==='permission-denied',key=()=>'pfc-belts-'+Y+'-'+S().me;
const closed=()=>X.nowMs()>=SHUT,over=()=>X.nowMs()>=END,rec=()=>S().belts?.weeks?.[Y],picks=()=>S().belts?.weeks?.[Y+'p']?.picks||read,P=()=>X.cfg().calls;
const same=(a,b)=>DIVS.every(d=>a?.[d]?.id===b?.[d]?.id),count=o=>DIVS.filter(d=>o[d]).length,find=n=>{const f=X.info(X.slug(n||''));return f&&{id:f.id,n:f.name}};
/* today's champions, from the UFC rankings. A vacant belt has nobody */
const champs=()=>Object.fromEntries(DIVS.map(d=>[d,(X.feed().rankings?.[d]||[]).find(x=>x[0]==='C')]).filter(x=>x[1]).map(([d,x])=>[d,{id:X.slug(x[1]),n:x[1]}]));

/* ---------- reading ---------- */
async function load(){const u=me();if(!u&&!S().owner||asking||Date.now()<asked)return;asking=true;asked=Date.now()+60000;
 try{if(u&&!mineIn){const s=await doc(`offers/${WIN}_${u}`).get();if(s.metadata?.fromCache&&!s.exists)throw new Error('offline');mine=s.exists?s.data().bids:null;mineIn=true;let d=null;try{d=JSON.parse(X.store(key())||'null')}catch{}D={...(d||mine)}}
  if(!closed())for(const m of S().managers){if(m.id===u||isIn[m.id])continue;/* asking for someone else's picks is refused once they exist, and that's how the page knows they're in */
   try{isIn[m.id]=(await doc(`offers/${WIN}_${m.id}`).get()).exists}catch(e){if(!refused(e))throw e;isIn[m.id]=true}}
  else if(!picks()){const o={};for(const m of S().managers){const s=await doc(`offers/${WIN}_${m.id}`).get();if(s.metadata?.fromCache)throw new Error('offline');if(s.exists)o[m.id]=s.data().bids}read=o}
 }catch(e){if(!refused(e))console.warn('belts',e);asked=Date.now()+20000}finally{asking=false}draw()}
/* the host's page opens the window, and keeps a copy of the picks once it has closed */
async function host(){if(!S().owner||hosting||!X.hostFree()||Date.now()<hold)return;hosting=true;
 try{if(!closed()){if(!ready){const s=await doc('league/win_'+WIN).get();if(!s.exists||s.data().close!==SHUT)await doc('league/win_'+WIN).set({open:OPEN,close:SHUT});ready=true;draw()}}
  else if(S().beltsIn&&read&&!S().belts?.weeks?.[Y+'p'])await doc('league/belts').set({weeks:{...S().belts?.weeks,[Y+'p']:{picks:read}}})}
 catch(e){console.warn('belts',e);hold=Date.now()+60000}finally{hosting=false}}

/* ---------- the page ---------- */
const $=i=>document.getElementById(i);
const strap=d=>`<h3 class="bls"><span>${d}</span></h3>`,face=p=>`<canvas width="96" height="88" ${p?`data-b="${X.esc(p.id)}"`:''} aria-hidden="true"></canvas>`;
const box=(d,k,o,now)=>`<article>${strap(d)}<div class="blb">${face(o[d])}<div><label>${k==='bl'?'':'Champion'}<input id="${k}-${d.replace(' ','-')}" data-bd="${d}" data-list="bl-l" autocomplete="off" maxlength="60" value="${X.esc(o[d]?.n||'')}" placeholder="${k==='bl'?'Pick a fighter':'Vacant'}" aria-label="${d} champion"></label>${k==='bl'?`<p class="soft">Now: ${X.esc(now[d]?.n||'vacant')}</p>`:''}</div></div></article>`;
const list=(l,s,w)=>`<ol class="blr">${l.map(m=>{const k=X.skin(m),n=1+l.filter(y=>s[y]>s[m]).length;return`<li class="${k.cls}" style="--c:${k.c}">${k.el}<span class="pos">${n}</span>${X.av(m,44)}<b class="nm">${X.plink(m)}${w?.[m]?`<small>+${w[m]} league points</small>`:''}</b><span class="num">${s[m]}</span></li>`}).join('')}</ol>`;
const right=n=>`<b class="ok" aria-label="Right, worth ${n}">✓ ${n}</b>`;
function board(ps,end,done){const ids=S().managers.map(m=>m.id).concat(Object.keys(ps).filter(m=>!X.M(m))),s=Object.fromEntries(ids.map(m=>[m,total(ps[m],end)])),l=ids.sort((a,b)=>s[b]-s[a]);
 return`<h3 style="margin-top:26px">${done?'Final result':'If the year ended today'}</h3>${list(l,s,done&&rec().w)}<div class="blg">${DIVS.map(d=>`<article>${strap(d)}<div class="blb">${face(end[d])}<div><p class="soft">${done?'Champion':'Champion now'}</p><p><b>${X.esc(end[d]?.n||'Vacant')}</b></p></div></div><ul>${l.map(m=>{const p=ps[m]?.[d],n=worth(d,p,end);return`<li class="${n?'hit':''}">${X.av(m,28)}<span><small>${X.uname(m)}</small>${p?X.esc(p.n):'<span class="soft">No pick</span>'}</span>${n?right(n):''}</li>`}).join('')}</ul></article>`).join('')}</div>`}
const HOWS=()=>`Each right pick counts 1, or 2 if he wasn’t champion when picks closed.`;
function draw(){if(!X||!S().synced)return;prompt();if($('blp').hidden)return;const u=me(),put=X.put;
 if(!S().league||!S().managers.length)return put('bl-h','<h2>'+Y+' champions</h2>');
 const f=rec(),conf=S().owner&&over()&&(!f||fix)&&picks(),head=`<div class="row" style="justify-content:space-between"><h2>${Y} champions</h2><a class="pl" href="#table">Back to the table</a></div>`;
 if(!closed()){const now=champs(),dirty=!same(D,mine),n=count(D);
  put('bl-h',head+`<p style="margin-top:14px">Who will hold each belt at the end of ${Y}? Whoever gets the most right wins <b class="gold">${P()} points</b>.</p><p class="soft">A right pick counts 1, or 2 if he isn’t the champion now. Picks close at ${SHUTS} and stay hidden until then.</p><div class="blw">${S().managers.map(m=>{const y=m.id===u?!!mine:isIn[m.id];return`<span class="${y?'in':''}">${X.av(m.id,32)}${X.uname(m.id)}<small>${y?'Picked':'Not yet'}</small></span>`}).join('')}</div>`);
  put('bl-g',u&&mineIn?`<div class="blg">${DIVS.map(d=>box(d,'bl',D,now)).join('')}</div>`:'');
  put('bl-f',!u||!mineIn?'<p class="soft">Loading…</p>':!ready?'<p class="soft">Nearly ready. This opens once the host has been on the site.</p>':`<button type="button" class="go" id="bl-save" ${n<DIVS.length||!dirty?'disabled':''}>${mine?'Save changes':'Save my picks'}</button><p>${n<DIVS.length?`${n} of ${DIVS.length} picked.`:dirty?mine?'Your changes aren’t saved yet.':'All picked. Save them to be in.':`You’re in. You can change your picks until ${SHUTS}.`}</p>`)}
 else{const ps=picks();put('bl-h',head+`<p style="margin-top:14px">${f&&!fix?`${Object.keys(f.w).length?`${Object.keys(f.w).map(X.uname).join(' and ')} called the most champions.`:'Nobody called a champion.'}`:over()?conf?'The year is over. Check who held each belt at the end of 31 December, then confirm. Leave a vacant belt empty.':'The year is over. The points go in once the host confirms the final champions.':`Whoever has the most right at the end of 31 December wins <b class="gold">${P()} points</b>.`}</p><p class="soft">${HOWS()}</p>`);
  if(conf&&!Object.keys(E).length)E=f?{...f.end}:champs();
  put('bl-g',!ps?'<p class="soft">Loading everyone’s picks…</p>':conf?`<div class="blg">${DIVS.map(d=>box(d,'be',E,{})).join('')}</div>`:board(ps,f?f.end:champs(),!!f));
  put('bl-f',conf?`<button type="button" class="go" id="bl-end">Confirm the champions</button><p class="soft">Rankings last checked ${X.esc(X.day(X.feed().checked||''))}.</p>`:f&&S().owner?'<button type="button" id="bl-fix">Correct the champions</button>':'')}
 paint()}
/* the way in: a strip on Home while there's something to do, and the button by the rules on the Table */
const todo=()=>me()&&!closed()&&ready&&mineIn&&!mine?'pick':S().owner&&over()&&S().beltsIn&&!rec()&&picks()?'end':'';
let told='';function prompt(){const t=todo(),e=$('blh');if(t!==told){told=t;X.inbox()}e.hidden=!t;$('blgo').hidden=!S().league||!S().managers.length;
 if(t)X.put('blh',t==='pick'?`<div><h3>Pick your ${Y} champions</h3><p>Name who will hold each belt at the end of the year, for ${P()} points. Closes at ${SHUTS}.</p></div><a class="btn" href="#champions">Make your picks</a>`:`<div><h3>Confirm the ${Y} champions</h3><p>The year is over. Check the final champions to give out the points.</p></div><a class="btn" href="#champions">Check them</a>`)}
/* head and shoulders in front of his flag */
function paint(){for(const c of $('blp').querySelectorAll('canvas')){const id=c.dataset.b||'-';if(c._p===id)continue;c._p=id;const g=c.getContext('2d'),f=X.info(id);g.imageSmoothingEnabled=false;g.fillStyle='#140c32';g.fillRect(0,0,96,88);
 if(id==='-'){g.fillStyle='#3d3270';for(const[x,y,w,h]of[[36,20,24,8],[28,28,10,10],[56,28,10,14],[48,42,12,8],[43,48,10,12],[43,66,10,9]])g.fillRect(x,y,w,h);continue}
 if(root.Emblem?.flag(g,f?.nat||f?.born||'',0,0,96,88,0)){g.fillStyle='#140c3266';g.fillRect(0,0,96,88)}
 try{const h=root.LOOKS?.[id]?.h||1;g.drawImage(root.Faceoff.sprite(id,'a',''),-4,-Math.round(150-136*h)+4)}catch(e){console.warn('belts',e)}}}

/* ---------- on the page ---------- */
const options=d=>{const l=X.pool(),r=X.feed().rankings?.[d]||[],ids=new Set(r.map(x=>X.slug(x[1]))),o=(n,s)=>`<option value="${X.esc(n)}" data-s="${X.esc(s)}">`;return r.map(([k,n])=>o(n,k==='C'?'Champion now':'#'+k)).join('')+[...l.filter(f=>f.div===d),...l.filter(f=>f.div!==d)].filter(f=>!ids.has(f.id)).map(f=>o(f.name,f.tag||f.div||'')).join('')};
function init(x){X=x;const e=$('blp');
 e.addEventListener('focusin',v=>{const d=v.target.dataset?.bd;if(d)$('bl-l').innerHTML=options(d)});
 e.addEventListener('change',v=>{const d=v.target.dataset?.bd;if(!d)return;const o=closed()?E:D,t=v.target.value.trim(),f=find(t);if(t&&!f){v.target.value=o[d]?.n||'';return X.toast('Choose a fighter from the list.')}if(f)o[d]=f;else delete o[d];if(o===D)X.store(key(),JSON.stringify(D));/* the page redraws itself when the pick changes, but not when the same one is typed again */v.target.value=f?.n||'';draw()});
 /* a name typed in full counts at once: picking it from the list then changes nothing, so no change event would come */
 e.addEventListener('input',v=>{const t=v.target,d=t.dataset?.bd,o=closed()?E:D,f=d&&find(t.value);if(!f||o[d]?.id===f.id)return;o[d]=f;if(o===D)X.store(key(),JSON.stringify(D));const i=t.id;draw();const n=$(i);n.value=f.n;n.setSelectionRange(99,99)});
 e.addEventListener('click',v=>{const b=v.target.closest('button');if(!b)return;
  if(b.id==='bl-save')X.run(async()=>{const u=me();if(!u||count(D)<DIVS.length)return;if(closed())return X.toast('Picks have closed.');const bids=X.clean(D);await doc(`offers/${WIN}_${u}`).set({w:WIN,m:u,at:X.nowMs(),bids});mine=bids;X.store(key(),'');X.toast('Your champions are saved');draw();X.redraw()});
  if(b.id==='bl-fix'){fix=true;E={};draw()}
  if(b.id==='bl-end')X.twice(b,'Tap again to confirm',()=>X.run(async()=>{const ps=picks();if(!ps||!S().beltsIn)return;const end=X.clean(E);await doc('league/belts').set({weeks:{...S().belts?.weeks,[Y+'p']:{picks:ps},[Y]:{s:rec()?.s||X.sid(),at:X.nowMs(),end,w:settle(ps,end,P())}}});fix=false;E={};X.toast('The champions are confirmed')}))});
 setInterval(()=>{if(S().synced&&S().league)update()},15000)}
function update(){if(!X||!S().synced||!S().league||S().out)return;if(!subbed){subbed=true;doc('league/win_'+WIN).onSnapshot(/* once it's open it stays open, so this never goes back to false */s=>{if(s.exists&&s.data().close===SHUT){ready=true;draw()}},()=>{subbed=false})}host();if(!rec())load();draw()}
/* the league points: one step on the title race, on the last day of the year */
const steps=(d,sid)=>{const x=d?.weeks?.[Y];return x&&x.s===sid&&Object.keys(x.w).length?[{d:LASTDAY,pts:{...x.w}}]:[]},won=(d,sid)=>steps(d,sid)[0]?.pts||{};
const news=()=>{const o=[],f=rec(),a={href:'#champions'};if(!X||!me())return o;if(todo()==='pick')o.push({k:'bl-'+Y+'-open',h:`Pick your ${Y} champions`,b:`For ${P()} points. Closes at ${SHUTS}.`,at:OPEN,...a});if(closed())o.push({k:'bl-'+Y+'-shut',h:`Everyone’s ${Y} champions are out`,b:'See who picked who.',at:SHUT,...a});if(f)o.push({k:'bl-'+Y+'-end',h:`${Y} champions confirmed`,b:Object.entries(f.w).map(([m,p])=>`${X.uname(m)} +${p}`).join(', ')||'Nobody scored.',at:f.at,...a});return o};
const rules=p=>[`Before the season starts, everyone picks who will hold each of the ${DIVS.length} men’s belts at the end of 31 December ${Y}.`,`Picks close at ${SHUTS}. You can change yours until then, and nobody else can see them, the host included. Anyone who hasn’t saved all ${DIVS.length} by then scores 0.`,'A right pick counts 1, or 2 if he wasn’t the champion when picks closed. An interim belt doesn’t count, and a vacant belt counts for nobody.',`The highest total wins ${p} league points. If it’s a tie, the players who are level share them.`,'The points go in the table when the host confirms the final champions, in the season being played at the time.'];
root.Belts={...api,init,update,show:()=>{asked=0;update()},steps,won,news,rules};
})(typeof window!=='undefined'?window:globalThis);
