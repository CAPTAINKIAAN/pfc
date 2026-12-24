/* A one-off fight outside the UFC that the league can put card money on. Everything about it is in data/oneoff.json, and with no file there nothing shows.
   - Everyone gets a separate pool of card money for it ("pool" in the file, otherwise the same as a UFC card), paid in league points. UFC cards pay market money instead. Unused money isn't banked.
   - It opens by itself once on each device before the fight, and once more when the result is in. A strip under the header brings it back until the result.
     After that the fight is with the previous cards on the Events tab.
   - Stakes are ordinary stakes/{id}_{player} documents. The Firebase rules only allow one while its card's day hasn't begun, so the host's page saves
     a marker card dated the day after. The real cut-off is "closes" in the file: a stake saved later than that never counts.
   - The live box on the Events tab comes from "feed": a small file on its own branch, so an update doesn't wait for the site to be rebuilt. It's written by hand
     during the fight from written live blogs, as no data feed covers boxing: {state,round,at,log:[{r,x}],card:[...],res}. state is pre, walk, on, rest, dec or over
   - The result goes in "res": {"w":"a","m":"ko","r":5}. w is a, b, draw or nc; m is ko, dec or dq. Points are worked out from it on every page.
     Copy the finished "log" and "card" from the live file in beside it, as the live file isn't read once there's a result */
(()=>{
let X,D=null,L=null,lvBad=0,lvAt=0,dr=null,busy=false,opening=false,fresh=false,shown='',tick=0,raw='',synced=false;
const $=i=>document.getElementById(i),t=k=>Date.parse(D[k]),done=()=>!!D.res?.w,shut=()=>done()||X.nowMs()>=t('closes');
const going=()=>!!L&&!done()&&['walk','on','rest','dec'].includes(L.state);
const live=()=>!!D&&X.nowMs()<t('until'),ready=()=>(X.S.raw||[]).some(e=>e.id===D.id),mine=m=>X.S.stakes.find(k=>k.e===D.id&&k.m===m);
const book=()=>({...X.cfg(),card:D?.pool??X.cfg().card});
/* what one player has on: one fighter, saved in time, no more than the pool, at the odds in the file */
const bet=(k,c=book())=>{const l=Object.entries(k?.on||{});if(!D||!k||k.at>=t('closes')||l.length!==1)return null;const[id,x]=l[0],s=['a','b'].find(s=>D[s].id===id),amt=+x?.amt;return s&&amt>0&&amt<=c.card?{s,amt,pts:X.cardPts(amt,D[s].odds,c)}:null};
const inIt=()=>!!(X.S.me&&X.M(X.S.me)&&X.cfg().season&&book().card);
const uk=ms=>new Intl.DateTimeFormat('en-GB',{timeZone:'Europe/London',hour:'2-digit',minute:'2-digit'}).format(ms);
const HOW={ko:'KO/TKO',dec:'Decision',dq:'Disqualification'},pl=n=>`${n} ${n===1?'point':'points'}`;

const CSS=`<style>
#ofs{background:#8f1128;border-block:4px solid #ffc93c;color:#fff}#ofs .band{padding-block:10px;display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;justify-content:space-between}#ofs b{font-size:24px}#ofs button{background:#ffc93c;color:#0d0820;border-color:#fff1e0}
#dof{width:min(620px,calc(100vw - 20px));padding:16px;border:4px solid #ffc93c}#dof .split button{flex:none}#of-t{font-size:16px;color:#ffc93c}#of-c{display:block;width:100%;height:auto;image-rendering:pixelated;border:4px solid #0d0820;margin-top:12px;background:#0d0820}
#of-n{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr)}#of-n>div{padding:10px 12px;color:#fff}#of-n .a{background:#8f1128}#of-n .b{background:#1a37a8;text-align:right}#of-n b{display:block;font:20px/1.3 Press,monospace;text-transform:uppercase}#of-n small{display:block;font-size:18px}#of-n i{display:grid;place-items:center;background:#ffc93c;color:#0d0820;font:normal 18px/1 Press,monospace;padding:0 9px}
#of-s{font:17px/1.5 Press,monospace;color:#ffc93c;text-align:center;margin:14px 0;max-width:none}#of-s small{display:block;font:20px/1.3 VT,monospace;color:var(--soft)}#dof .cm{margin-bottom:0}#dof .lvr td{overflow-wrap:anywhere;font-size:20px;width:36%}#dof .lvr th{width:28%}
@media(max-width:520px){#dof{padding:10px}#of-n b{font-size:16px}#of-n>div{padding:9px 8px}#of-n i{padding:0 5px;font-size:14px}#of-s{font-size:14px}#of-t{font-size:13px}#ofs button{flex:1 1 100%}}
</style>`;

/* ---------- drawing ---------- */
const mineNow=()=>{const b=bet(mine(X.S.me));if(!dr||dr.m!==X.S.me)dr={m:X.S.me,s:b?.s||'',amt:b?.amt||0,dirty:false};else if(!dr.dirty){dr.s=b?.s||'';dr.amt=b?.amt||0}return dr};
const left=()=>{const s=Math.max(0,Math.ceil((t('closes')-X.nowMs())/1e3)),p=n=>String(n).padStart(2,'0'),h=s/3600|0;return`${h?h+':':''}${p((s/60|0)%60)}:${p(s%60)}`};
function status(){const r=D.res;let m,s;
 if(done()){m=r.w==='a'||r.w==='b'?`${D[r.w].name} wins`:r.w==='draw'?'Draw':'No contest';s=howText()}
 else if(going()){m=say();s='Bets are closed. Follow it on the Events tab'}
 else if(shut()){m='Bets are closed';s='The result and points show here after the fight'}
 else{m=`Bets close in ${left()}`;s=`${uk(t('closes'))} UK time, when they’re due to walk out`}
 X.put('of-s',X.esc(m)+`<small>${X.esc(s)}</small>`)}
function box(){const c=book(),S=X.S;
 if(shut()){const l=S.managers.map(m=>({m,b:bet(mine(m.id),c)}));return`<div class="cm"><h4>Card money</h4><ul class="lst">${l.map(({m,b})=>{const w=D.res?.w,won=b&&w===b.s;return`<li>${X.av(m.id,24)}<span class="nm">${X.uname(m.id)}<small>${b?`$${b.amt} on ${X.esc(D[b.s].name)} ${X.amer(D[b.s].odds)}${!w?'':won?', won':w==='a'||w==='b'?', lost':', no result'}`:'No bet'}</small></span><b class="num">${!b?'':!w?`worth ${b.pts}`:won?`+${b.pts} pts`:'0 pts'}</b></li>`}).join('')}</ul></div>`}
 if(!ready())return'<div class="cm"><h4>Card money</h4><p>Bets open as soon as the host opens the site.</p></div>';
 const d=mineNow(),had=!!bet(mine(S.me),c),pay=d.amt?X.cardPts(d.amt,D[d.s].odds,c):0,inn=S.managers.filter(m=>bet(mine(m.id),c)).map(m=>X.uname(m.id));
 const cell=s=>{const on=d.s===s&&d.amt>0,o=X.amer(D[s].odds),n=X.esc(D[s].name);return`<div><button type="button" class="bk ${on?'on':''}" id="of-b${s}" data-of="${s}" aria-label="Put $10 more on ${n}, odds ${o}"><span>${n}</span><b class="num">${on?`$${d.amt} at `:''}${o}</b></button>${on?`<button type="button" class="ls" id="of-l${s}" data-ofl="${s}" aria-label="Take $10 off ${n}">−</button>`:''}</div>`};
 return`<div class="cm"><div class="split"><h4>Card money</h4><b class="num">$${c.card-d.amt} of $${c.card} left</b></div><p>A separate $${c.card} for this fight only. Tap a fighter to put $10 on him. The full $${c.card} earns ${pl(X.cardPts(c.card,D.a.odds,c))} if ${X.esc(D.a.name.split(' ').pop())} wins, ${X.cardPts(c.card,D.b.odds,c)} if ${X.esc(D.b.name.split(' ').pop())} does. Losing costs nothing.</p><div class="cmf">${cell('a')}${cell('b')}</div><div class="row"><button type="button" class="go" id="of-save" ${d.dirty&&!busy?'':'disabled'}>${busy?'Saving…':d.dirty||!had?'Save bet':'Saved'}</button><span class="num">${pay?`Worth ${pl(pay)} if he wins`:''}</span></div>${inn.length?`<p class="soft" style="margin-top:8px">Saved so far: ${inn.join(', ')}. Everyone’s bets show once this closes.</p>`:''}</div>`}
function body(){if(!$('dof')?.open)return;const w=D.res?.w,nm=s=>{const p=D[s].name.split(' '),l=p.pop();return`<div class="${s}"><small>${X.esc(p.join(' '))}</small><b>${X.esc(l)}</b></div>`};
 $('of-t').textContent=done()?'The result':'One night only';X.put('of-n',nm('a')+'<i>VS</i>'+nm('b'));status();X.put('of-b',box());
 const row=(n,k)=>`<tr><td>${X.esc(D.a[k])}</td><th scope="row">${n}</th><td>${X.esc(D.b[k])}</td></tr>`;
 X.put('of-x',`<table class="lvr">${row('Boxing','rec')}${row('Knockouts','ko')}${row('Height','height')}${row('Reach','reach')}${row('Age','age')}${row('From','nat')}</table><p class="soft" style="margin-top:12px;font-size:18px">${X.esc(D.info)}. Odds from ${X.esc(D.book)}.</p>`);
 $('of-c').setAttribute('aria-label',`Pixel art of ${D.a.name} and ${D.b.name} ${w==='a'||w==='b'?`after the fight. ${D[w].name} has won`:'face to face in a boxing ring'}`);
 const k=JSON.stringify([D.res,going()&&L.state]);if(fresh||shown!==k){window.Faceoff?.show($('of-c'),{a:{id:D.a.id,nat:D.a.nat},b:{id:D.b.id,nat:D.b.nat},champ:false,ring:true,state:going()?L.state:'',win:w==='a'||w==='b'?w:null,end:w||'',how:D.res?.m||''},fresh);fresh=false;shown=k}}
/* ---------- the live box on the Events tab ---------- */
const say=()=>({walk:'Walking out',on:`Round ${L.round} of ${D.rounds}`,rest:`End of round ${L.round}`,dec:'Waiting for the judges'})[L.state];
const howText=()=>[HOW[D.res.m],(D.res.m==='ko'||D.res.m==='dq')&&D.res.r&&'round '+D.res.r].filter(Boolean).join(', ');
const rounds=l=>l.length?`<ul class="lvl">${l.map(x=>`<li style="margin-bottom:8px">${x.r?`<b>Round ${+x.r}.</b> `:''}${X.esc(x.x)}</li>`).join('')}</ul>`:'',under=l=>`<ul class="lvl">${l.map(x=>`<li>${X.esc(x)}</li>`).join('')}</ul>`;
/* both men, each with the players who backed him */
function sides(){const c=book(),w=D.res?.w,who=s=>{const l=shut()?X.S.managers.map(m=>({m,b:bet(mine(m.id),c)})).filter(x=>x.b?.s===s):[];return`<div><b class="n">${X.esc(D[s].name)}</b>${l.length?l.map(({m,b})=>`<span class="ow">${X.av(m.id,22)}${X.uname(m.id)} $${b.amt}${w===s?`, +${b.pts}`:''}</span>`).join('<br>'):`<small class="soft">${shut()?'Nobody’s money':X.amer(D[s].odds)}</small>`}</div>`};return`<div class="lvf">${who('a')}<span class="v">vs</span>${who('b')}</div>`}
function liveTab(){const on=live()&&!done()&&inIt()&&(ready()||shut()||!!L);document.querySelector('nav a[href="#events"]').classList.toggle('on',on&&going()||!!X.ufcLive());if(!on)return X.put('ofl','');
 const g=going(),log=[...(L?.log||[])].reverse(),head=g?say():`Main event due about ${uk(t('closes'))} UK time`;
 X.put('ofl',`<div class="lvb"><div class="lvt"><span class="lvd ${g?'':'off'}"><i></i>${g?'LIVE':'TONIGHT'}</span>${L?.at?`<span class="soft" style="margin:0">Updated ${uk(Date.parse(L.at))}</span>`:''}</div>${sides()}<p class="lvs">${head}</p>${rounds(log)}${L?.card?.length?`<details style="margin-top:10px"><summary style="cursor:pointer;color:var(--blue);font-weight:700;padding:8px 0">Undercard results</summary>${under(L.card)}</details>`:''}<div class="row" style="margin-top:12px"><button type="button" id="ofl-go">See the face-off</button></div><p class="soft">Updates are written round by round from live reports, so they can run a few minutes behind.</p></div>`)}
/* once there's a result the fight sits with the previous cards on the Events tab for good, with its rounds from "log" and "card" in the file. o is the set of parts left open */
function past(o){if(!X||!D||!done()||!inIt())return null;const w=D.res.w,log=D.log||L?.log||[],card=D.card||L?.card||[],how=howText(),fold=(id,n,h)=>`<details id="${id}" ${o.has(id)?'open':''}><summary>${n}</summary>${h}</details>`;
 return{d:D.day,h:`<article id="ofp"><h3>${X.esc(D.name)}</h3><span class="soft">${X.esc(new Date(D.day+'T12:00Z').toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'}))}. ${X.esc(D.info)}</span>${sides()}<p class="lvs">${w==='a'||w==='b'?`${X.esc(D[w].name)} wins`:w==='draw'?'Draw':'No contest'}</p>${how?`<p class="soft" style="text-align:center;max-width:none">${how}</p>`:''}<div class="row" style="margin:12px 0"><button type="button" id="ofp-go">See the ending and bets</button></div>${log.length?fold('ofp-r','Round by round',rounds(log)):''}${card.length?fold('ofp-u','Undercard results',under(card)):''}</article>`}}
/* from 90 minutes before the walk-out until the result. GitHub allows 60 checks an hour from one connection */
async function loadLive(){if(!D?.feed||done()||!live()||document.hidden||X.nowMs()<t('closes')-54e5||!X.S.synced||!inIt()||Date.now()<lvBad)return;lvAt=Date.now();
 try{const r=await fetch(D.feed,{cache:'no-store',headers:{accept:'application/vnd.github.raw'}});if(!r.ok){lvBad=Date.now()+3e5;return}const d=await r.json();if(JSON.stringify(d)===JSON.stringify(L))return;L=d;
  if(d.closes&&Date.parse(d.closes)<t('closes'))D.closes=d.closes;if(d.res?.w)D.res=d.res;X.redraw()}catch{lvBad=Date.now()+6e4}}

function open(){fresh=true;$('dof').showModal();body();clearInterval(tick);tick=setInterval(()=>{if(!$('dof').open)return clearInterval(tick);const was=$('dof')._shut;if(was!==shut()){$('dof')._shut=shut();strip();liveTab();body()}else status()},1e3);$('dof')._shut=shut()}
function strip(){const e=$('ofs'),on=live()&&!done()&&inIt()&&(ready()||shut());e.hidden=!on;if(!on)return;const b=bet(mine(X.S.me)),on1=b?`$${b.amt} on ${X.esc(D[b.s].name)}`:'';
 X.put('ofs',`<div class="band"><span><b>${X.esc(D.short)}</b><br>${shut()?`Bets are closed.${b?` You have ${on1}.`:''}`:b?`You have ${on1}. Bets close at ${uk(t('closes'))} UK time.`:`One night only. Bets close at ${uk(t('closes'))} UK time.`}</span><button type="button" id="of-go">${shut()?'See the bets':b?'Change your bet':'Put your money on it'}</button></div>`)}
/* once before the fight and once after it, never on top of something else */
function auto(){const k=done()?'res':shut()||!ready()?'':'bet';if(!k||!live()||!inIt()||X.live()||document.hidden||document.querySelector('dialog[open]')||X.store('pfc-'+D.id+'-'+k))return;X.store('pfc-'+D.id+'-'+k,'1');open()}
/* host only: the marker card that lets stakes through the Firebase rules */
async function openBook(){if(opening||!X.S.owner||!live()||shut()||ready()||!X.hostFree())return;opening=true;try{await X.db().doc('events/'+D.id).set({date:D.date,name:D.name,venue:'',bouts:[],oneoff:true})}catch(e){console.warn('oneoff',e);setTimeout(()=>{opening=false},6e4);return}opening=false}

/* ---------- betting ---------- */
function tap(s,by){if(shut()||!ready())return;const d=mineNow(),c=book(),was=d.s===s?d.amt:0,moved=was?0:d.amt,amt=Math.max(0,Math.min(c.card,was?was+by:moved||by));if(was&&by>0&&amt===was)return X.toast('That’s all your money for this fight.');dr={m:d.m,s:amt?s:'',amt,dirty:true};body()}
async function save(){const d=mineNow();if(busy||!d.dirty)return;if(shut()){X.toast('Bets have closed.');return body()}busy=true;body();
 await X.run(async()=>{await X.db().doc(`stakes/${D.id}_${d.m}`).set({e:D.id,m:d.m,on:d.amt?{[D[d.s].id]:{n:D[d.s].name,amt:d.amt,o:D[d.s].odds}}:{},at:X.nowMs()});d.dirty=false;X.toast(d.amt?`Saved: $${d.amt} on ${D[d.s].name}`:'Bet removed')});busy=false;strip();body()}

/* the file is read again every two minutes until the result is in, so open pages get it by themselves */
async function load(){if(D&&(done()||!live()))return;try{const r=await fetch('data/oneoff.json?t='+Math.floor(Date.now()/6e4),{cache:'no-store'});if(!r.ok)return;const d=await r.json();const j=JSON.stringify(d);if(!d?.id||j===raw)return;raw=j;if(L?.closes&&Date.parse(L.closes)<Date.parse(d.closes))d.closes=L.closes;d.res??=L?.res||null;D=d;X.redraw();loadLive()}catch{}}

window.OneOff={past,open,
 init(x){X=x;const e=document.createElement('div');e.innerHTML=CSS+'<dialog id="dof" aria-labelledby="of-t"><div class="split"><h2 id="of-t"></h2><button type="button" data-ofx>Close</button></div><canvas id="of-c" width="216" height="168" role="img"></canvas><div id="of-n"></div><p id="of-s"></p><div id="of-b"></div><div id="of-x"></div></dialog>';document.body.append(e);
  $('ofl').onclick=e=>{if(e.target.id==='ofl-go')open()};setInterval(loadLive,75e3);
  $('ofs').onclick=e=>{if(e.target.id==='of-go')open()};
  $('dof').onclick=e=>{const b=e.target.closest('button');if(e.target===$('dof')||b&&'ofx'in b.dataset)return $('dof').close();if(!b)return;if(b.id==='of-save')save();else if(b.dataset.of)tap(b.dataset.of,10);else if(b.dataset.ofl)tap(b.dataset.ofl,-10)};
  load();setInterval(()=>{if(!document.hidden)load()},12e4);document.addEventListener('visibilitychange',()=>{if(!document.hidden){load();if(Date.now()-lvAt>6e4)loadLive()}})},
 /* points by player. Only while a season is on, and only once there's a result */
 won(stakes,c){const o={};if(!X||!D||!done()||!c.season||c.season.start>D.day)return o;for(const k of stakes)if(k.e===D.id){const b=bet(k);if(b&&b.s===D.res.w)o[k.m]=b.pts}return o},
 /* its own step on the title race */
 step:()=>({d:D.day,name:D.short,trivia:true,when:new Date(D.day+'T12:00Z').toLocaleDateString('en-GB',{day:'numeric',month:'short'})}),
 update(){if(!D||!X.S.synced)return;if(!synced){synced=true;loadLive()}openBook();strip();liveTab();body();auto()}};
})();
