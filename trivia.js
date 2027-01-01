/* Deep Cut: the daily UFC trivia game. Five rounds, 30 seconds each, and less famous right answers score more.
   A wrong guess costs nothing but time: the player keeps guessing until one is right or the clock runs out.
   data/daily/{date}.json is each day's set, named {date}-d (see daily.js). data/trivia.json holds the sets from before that, each named after the Sunday it
   closes, and only those pay league points of their own. data/trivia-names.json lists every UFC fighter, best known first.
   Each floor of the lift is a famous UFC moment, drawn in moments.js.
   trivia/{set}_{player} is one player's go, hidden from everyone else until every league player has
   finished, or the set closes. Points count from then on: each page works them out from the goes. The host's page also copies everyone's answers and the league points into league/trivia,
   and keeps the list of players in league/players, which the security rules check */
(function(root){
const ROUNDS=5,SECS=30,RANGE=['10 to 28','29 to 46','47 to 64','65 to 82','83 to 100'];

/* ---------- names ---------- */
const norm=s=>s.replace(/ł/g,'l').replace(/Ł/g,'L').replace(/ø/g,'o').replace(/đ/g,'d').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[.'’`]/g,'').replace(/[^a-z0-9]+/g,' ').trim();
const toks=s=>norm(s).split(' ').filter(t=>t&&!['jr','sr','ii','iii','the'].includes(t));
/* the same name written with its words in another order, or run together, still counts */
const forms=s=>{const t=toks(s);return[...new Set([t.join(''),[...t].sort().join(''),[...t.slice(1),t[0]||''].join(''),[t.at(-1)||'',...t.slice(0,-1)].join('')])].filter(Boolean)};
/* typing slips: a wrong, missing, extra or swapped letter each count as one */
function dist(a,b,max){if(Math.abs(a.length-b.length)>max)return max+1;let p2=[],p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const c=[i];let lo=i;for(let j=1;j<=b.length;j++){const k=a[i-1]===b[j-1]?0:1;let v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+k);if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);c[j]=v;if(v<lo)lo=v}if(lo>max)return max+1;p2=p;p=c}return p[b.length]}
const slack=n=>n<4?0:n<6?1:n<11?2:3;
/* gives a function from typed text to {hit}, one certain fighter, {ask}, a short list to pick from, or {} when nobody is close, which never costs the round */
function Finder(list){
 const full=new Map(),nick=new Map(),part=new Map(),N=list.map(x=>Array.isArray(x)?x[0]:x),add=(m,k,i)=>{if(!k)return;const l=m.get(k)||[];if(!l.includes(i)){l.push(i);m.set(k,l)}};
 list.forEach((x,i)=>{const[n,al,nk]=Array.isArray(x)?x:[x];for(const a of[n,...al||[]]){for(const f of forms(a))add(full,f,i);const t=toks(a);if(t.length>1){for(let k=1;k<t.length;k++)add(part,t.slice(k).join(''),i);add(part,t[0],i)}}for(const a of nk||[])add(nick,toks(a).join(''),i)});
 const out=l=>l.length===1?{hit:N[l[0]]}:{ask:l.map(i=>N[i])},ids=l=>[...new Set(l)].sort((a,b)=>a-b).slice(0,6);
 return text=>{const q=toks(text).join('');if(q.length<2)return{};let l=full.get(q);if(l)return out(ids(l));
  l=ids([...part.get(q)||[],...nick.get(q)||[]]);if(l.length)return out(l);
  const qs=forms(text),near=[],m=slack(q.length);if(!m)return{};
  for(const[map,pen]of[[full,0],[part,.5],[nick,.7]])for(const[k,v]of map){let d=m+1;for(const f of qs)d=Math.min(d,dist(f,k,m));if(d<=m)for(const i of v)near.push([d+pen,i])}
  near.sort((a,b)=>a[0]-b[0]||a[1]-b[1]);return near.length?{ask:[...new Set(near.filter(x=>x[0]<=near[0][0]+1).map(x=>x[1]))].slice(0,5).map(i=>N[i])}:{}}}

/* ---------- rules ---------- */
/* answers run from best known to least known: 10 points for the first, 100 for the last */
const points=(q,n)=>{const k=n?q.a.indexOf(n):-1;return k<0?0:q.a.length<2?100:Math.round(10+90*k/(q.a.length-1))};
const total=(qs,a)=>qs.reduce((t,q,k)=>t+points(q,a?.[k]),0);
const floorOf=p=>p?Math.min(4,Math.floor((p-10)/18.01)):-1;
/* league points for the best totals: 5 for first, 3 for second, 1 for third. Tied players share the higher place and the next one is skipped. A total of 0 earns nothing */
const PLACES=[5,3,1];
const award=tot=>{const l=Object.entries(tot);return Object.fromEntries(l.map(([m,t])=>[m,t?PLACES[l.filter(x=>x[1]>t).length]||0:0]).filter(x=>x[1]))};
const winners=(qs,a)=>award(Object.fromEntries(Object.entries(a).map(([m,l])=>[m,total(qs,l)])));
/* league points this season, from what the host's page saved */
const won=(doc,sid)=>{const o={};for(const w of Object.values(doc?.weeks||{}))if(w.s===sid)for(const[m,p]of Object.entries(w.w||{}))o[m]=(o[m]||0)+p;return o};
/* a set closes at midnight UTC at the end of its Sunday, which is 1am on the Monday during British Summer Time. The security rules use the same moment */
const closeOf=id=>{const[y,m,d]=id.split('-').map(Number);return Date.UTC(y,m-1,d+1)};
const ukDay=ms=>new Date(ms).toLocaleDateString('en-GB',{timeZone:'Europe/London',weekday:'long',day:'numeric',month:'long'});
const closeText=id=>{const c=closeOf(id),h=+new Date(c).toLocaleString('en-GB',{timeZone:'Europe/London',hour:'numeric',hour12:false})%24;return h?`${ukDay(c)} at ${h}am`:`${ukDay(c-1)} at midnight`};
const read=j=>Object.fromEntries(Object.entries(j.sets||{}).map(([id,s])=>[id,{...s,q:JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(s.q),c=>c.charCodeAt(0))))}]));
const api={ROUNDS,SECS,Finder,points,total,floorOf,award,winners,won,closeOf,closeText,read};if(typeof module!=='undefined'){module.exports=api;return}

/* ---------- the page ---------- */
let X=null,sets=null,find=null,setErr=false,key='',stop=null,go=null,last=null,goErr='',loaded=false,busy='',shown=0,next=false,sig='',pick='',tick=0,holdTill=0,settling=false;const got={};
const now=()=>X.nowMs(),here=()=>document.body.dataset.view==='trivia',player=()=>!!X.S.me&&!!X.M(X.S.me);
/* guests get their own set each day, which sits in the same list under an id starting with guest. A go at one is saved in their own browser */
const isG=id=>id.startsWith('guest'),isD=id=>root.Daily.isDay(id),league=()=>Object.keys(sets||{}).filter(id=>!isG(id)&&!isD(id));
const scenes=s=>({...s,floors:s.floors.map(f=>[f,...root.Moments.LIST[f]])});
let gId='',gErr=false,gAsk=null;const gLoad=()=>gAsk??=root.Daily.guestDay().then(d=>{sets[d.id]=scenes(d.trivia);gId=d.id;gErr=false},e=>{console.error(e);gErr=true}).then(()=>{gAsk=null});
const ref=k=>isG(k.split('/')[1])?root.Guest.doc(k):X.db().doc(k);
const leagueSet=()=>root.Daily.at('trivia'),current=()=>X.guest()?gId:leagueSet();
/* one day's questions, fetched when they're needed */
const days={},loadDay=id=>days[id]??=json(`data/daily/${id.slice(0,10)}.json`).then(s=>{sets[id]=read({sets:{[id]:scenes(s)}})[id];setErr=false},e=>{delete days[id];throw e});
const ask=id=>{if(id&&isD(id)&&!sets[id]&&!days[id])loadDay(id).catch(e=>{console.error(e);setErr=true}).then(()=>{badge();draw()})};
/* sets every league player finished before the closing date, with everyone's answers and the day the last one played */
const early={},saved=id=>X.S.trivia?.weeks?.[id],over=id=>closeOf(id)<=now()||!!early[id]||!!saved(id);
/* finished sets, newest first: today's, once everyone has played, then the last two weeks' days, with the older sets among them */
const ended=()=>{const d=root.Daily.today('trivia');return[...new Set([...(d&&over(d)?[d]:[]),...root.Daily.closed(undefined,'trivia'),...league().filter(over)])].sort((a,b)=>closeOf(b)-closeOf(a))},dayOver=id=>saved(id)?.d||early[id]?.d||id.slice(0,10);
const json=async u=>{const r=await fetch(u);if(!r.ok)throw new Error(u);return r.json()};
let loadingSets=null;const loadSets=()=>loadingSets??=json('data/trivia.json').then(j=>{sets=read(j);setErr=false},e=>{console.error(e);setErr=true;loadingSets=null});
let loadingNames=null;const loadNames=()=>loadingNames??=json('data/trivia-names.json').then(l=>{find=Finder(l);draw()},e=>{console.error(e);loadingNames=null;X.toast('The fighter list didn’t load. Reload the page to try again.')});

/* follow the player's own go at the current set */
function watch(){const id=current();ask(id);const k=!id?'':X.guest()?'trivia/'+id:player()?`trivia/${id}_${X.S.me}`:'';if(k===key)return;stop?.();stop=null;key=k;go=last=null;goErr='';loaded=false;shown=0;next=false;busy='';if(!k)return;
 stop=ref(k).onSnapshot(s=>{if(key!==k)return;goErr='';last=s.exists?s.data():null;if(!busy)go=last;if(!s.metadata?.fromCache||s.exists)loaded=true;badge();draw()},e=>{if(key!==k)return;goErr=e.code||'error';badge();draw()})}
const badge=()=>X.games();
/* the line and dot for the Games page */
const status=()=>{const id=sets?current():'';if(!player()&&!X?.guest()||!id||!loaded||goErr)return{on:false,text:goErr==='permission-denied'?'Not switched on yet':'Nothing on right now'};const n=(go?.a||[]).length;return n>=ROUNDS?{on:false,text:'Played'}:over(id)?{on:false,text:'Results are in'}:{on:true,text:go?'Carry on':'Ready to play'}};
const phase=()=>{const n=go?.n||0,a=(go?.a||[]).length;return n>a?'play':a&&shown===a?'after':a===ROUNDS?'done':a||next?'ready':'lobby'};
/* the clock runs from when the question appeared on this device, or from the saved start if the page was opened somewhere else */
const mark=n=>`${key}|${n}`,began=()=>{const[k,t]=(X.store('pfc-dc')||'').split('@');if(k===mark(go.n))return+t;const s=go.t?.toMillis?.()||Date.now();return Math.min(s,Date.now())},left=()=>Math.max(0,began()+SECS*1e3-Date.now());
const oops=e=>{console.error(e);X.toast(e?.code==='permission-denied'?'That isn’t allowed right now. Reload the page and try again.':'That didn’t save. Check your connection and try again.')};
async function begin(){if(busy)return;const k=key,n=(go?.n||0)+1,doc=ref(k);busy='start';draw();
 try{const a=go?.a||[];await(n===1?doc.set({n,t:root.League.now(),a}):doc.update({n,t:root.League.now()}));if(key!==k)return;go={n,a,t:null};X.store('pfc-dc',mark(n)+'@'+Date.now())}catch(e){oops(e);if(key===k)go=last}finally{if(key===k){busy='';next=false;draw();badge()}}}
/* the saved answer is the first right one, or whatever was typed when time ran out, which may be wrong or nothing */
async function answer(name){if(busy||phase()!=='play')return;const k=key,doc=ref(k),a=go.a||[];busy='save';clearInterval(tick);draw();const put=v=>doc.update({a:[...a,v]});
 try{let v=name;try{await put(v)}catch(e){if(e?.code!=='permission-denied'||!v)throw e;v='';await put(v);X.toast('That answer reached the league too late to count.')}if(key!==k)return;go={...go,a:[...a,v]};shown=a.length+1}catch(e){if(key!==k)return;holdTill=Date.now()+5000;if((last?.a||[]).length>a.length){go=last;shown=a.length+1}else oops(e)}finally{if(key===k){busy='';draw();badge()}}}
/* a guess that fits is saved and ends the round. A wrong one only says so, and the clock keeps running */
function guess(n){if(busy||phase()!=='play')return;const q=qs()[go.n-1];if(points(q,n))return answer(n);const i=X.$('dca'),b=[...X.$('dcask').querySelectorAll('button')].find(b=>b.dataset.n===n);b?.remove();
 if(!X.$('dcask').querySelector('button')){X.$('dcask').textContent='';i.value=''}X.$('dcno').textContent=why(q,n)+' Keep guessing.';i.focus({preventScroll:true});i.select()}
/* a headliner named in a question about who won can only be wrong because he didn't win */
const why=(q,n)=>/ won on .* headlined by /.test(q.q)&&q.q.split(' headlined by ')[1].slice(0,-1).split(' and ').includes(n)?`${n} was in that main event but didn’t win it.`:`${n} doesn’t fit this one.`;
function submit(text,timeUp){if(!find)return timeUp?answer(''):X.toast('Loading the fighter list. Try again in a second.');const r=find(text);if(r.hit)return timeUp?answer(r.hit):guess(r.hit);X.$('dcno').textContent='';
 /* out of time with one clear match typed in: it still counts */
 if(timeUp)return answer(r.ask?.length===1?r.ask[0]:'');
 X.$('dcask').innerHTML=r.ask?`<p>${r.ask.length>1?'Which one?':'Did you mean:'}</p>${r.ask.map(n=>`<button type="button" data-n="${X.esc(n)}">${X.esc(n)}</button>`).join('')}${r.ask.length>5?'<p class="soft">Someone else? Type the first name too.</p>':''}`:'<p>No UFC fighter by that name. Check the spelling and try again.</p>'}
function clock(){const c=X.$('dcclock');if(!c||busy)return clearInterval(tick);const l=left();c.querySelector('i').style.width=100*l/SECS/1e3+'%';c.querySelector('b').textContent=Math.ceil(l/1e3);c.classList.toggle('low',l<8e3);if(!l&&Date.now()>holdTill)submit(X.$('dca').value,true)}

/* ---------- finished sets ---------- */
/* everyone's answers: from what the host's page saved, or straight from each player's go once the set is over */
const answersOf=id=>saved(id)?.a||early[id]?.a||got[id]?.a;
/* a is each player's answers. d is the day the last player finished, if everyone did before the closing date */
async function fetchSet(id){const a={};let t=0;await Promise.all(X.S.managers.map(async m=>{const s=await X.db().doc(`trivia/${id}_${m.id}`).get();if(s.metadata?.fromCache)throw new Error('offline');if(s.exists){const g=s.data();a[m.id]=g.a||[];t=Math.max(t,g.t?.toMillis?.()||0)}}));
 const all=X.S.managers.length>0&&X.S.managers.every(m=>a[m.id]?.length===ROUNDS),d=all&&t?new Date(t).toISOString().slice(0,10):'';return{a,d}}
async function need(id){if(!sets[id])return ask(id);if(answersOf(id)||got[id]?.busy||got[id]?.wait>Date.now())return;got[id]={busy:true};try{got[id]=await fetchSet(id)}catch(e){console.warn('trivia',e);got[id]={err:true,wait:Date.now()+30000}}sig='';draw()}
/* has everyone played? The rules refuse other players' goes until they all have, so a refusal means not yet. Asked again every 45 seconds */
let asking=false,askAt=0,askKey='';
async function check(){const id=leagueSet();if(!id||!sets[id]||asking||over(id)||!X.S.triviaIn||!(player()?(go?.a||[]).length===ROUNDS:X.S.owner))return;const k=id+'|'+X.S.me;if(k===askKey&&Date.now()<askAt)return;asking=true;askKey=k;askAt=Date.now()+45000;
 try{const f=await fetchSet(id);if(f.d){early[id]=f;sig='';X.redraw()}}catch(e){if(e?.code!=='permission-denied')console.warn('trivia',e)}finally{asking=false}}
/* each finished set's points in one season: [{d: day, pts}] */
const steps=(doc,sid)=>{const l=Object.entries(doc?.weeks||{}).filter(([,w])=>w.s===sid).map(([id,w])=>({d:w.d||id.slice(0,10),pts:{...w.w}})),c=X?.cfg().season;
 if(c&&sid===X.sid())for(const[id,f]of Object.entries(early))if(!isD(id)&&!doc?.weeks?.[id]&&f.d>=c.start)l.push({d:f.d,pts:winners(sets[id].q,f.a)});return l.filter(x=>Object.keys(x.pts).length)};
/* one day's totals, for daily.js */
const tally=async id=>{await loadSets();if(!sets)throw new Error('trivia');await loadDay(id);const{a}=await fetchSet(id);return Object.fromEntries(Object.entries(a).map(([m,l])=>[m,total(sets[id].q,l)]))};
const wonNow=(doc,sid)=>{const o={};for(const x of steps(doc,sid))for(const[m,p]of Object.entries(x.pts))o[m]=(o[m]||0)+p;return o};
/* host only: keeps league/players in step with who is in the league */
let listed='',listing=false,listAt=0;
async function roster(){const l=X.S.managers.map(m=>m.id).sort(),k=l.join();if(!X.S.owner||!l.length||k===listed||listing||!X.hostFree()||Date.now()<listAt)return;listing=true;
 try{const r=X.db().doc('league/players'),s=await r.get();if(s.metadata?.fromCache)throw new Error('offline');if((s.exists?s.data().l||[]:[]).join()!==k)await r.set({l});listed=k;askAt=0}catch(e){console.warn('trivia',e);listAt=Date.now()+60000}finally{listing=false}}
/* host only: saves each finished set's answers and league points, once. If a list of right answers or the points are changed later, they're worked out again */
const sum1=o=>Object.entries(o||{}).map(x=>x.join()).sort().join('|');
async function settle(){if(settling||!X.S.owner||!X.S.triviaIn||!X.hostFree()||Date.now()<holdTill)return;const c=X.cfg();if(!c.season)return;settling=true;
 try{await loadSets();if(!sets)return;const old=X.S.trivia?.weeks||{},add={};
  for(const id of league().filter(over)){const w=old[id];if(w){if(w.s===X.sid()){const v=winners(sets[id].q,w.a||{});if(sum1(v)!==sum1(w.w))add[id]={...w,w:v}}continue}
   if(id<c.season.start)continue;const{a,d}=early[id]||await fetchSet(id);if(d&&d<c.season.start)continue;add[id]={s:X.sid(),a,w:winners(sets[id].q,a),...(d?{d}:{})}}
  if(Object.keys(add).length&&X.hostFree())await X.db().doc('league/trivia').set({weeks:{...X.S.trivia?.weeks,...add}})}
 catch(e){console.warn('trivia',e);holdTill=Date.now()+60000}finally{settling=false}}

/* ---------- drawing ---------- */
const CSS=`#dc h2{font-size:clamp(28px,5vw,44px);color:#ffc93c;text-shadow:4px 4px 0 #a83d6e}#dc .dct{display:flex;align-items:center;gap:18px}.dct img{flex:none;border:3px solid #fff1e0;image-rendering:pixelated}#dc h3{font:clamp(18px,2.6vw,23px)/1.4 Press,VT,monospace}
.dcg{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:36px;align-items:start}#dcp{display:grid;gap:16px;align-content:start}#dcp .lg{font-size:26px}#dcp .gd1{color:#ffc93c}
#dcq{font-size:clamp(26px,3.6vw,34px);line-height:1.2}#dcclock{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:14px;align-items:center}#dcclock div{height:22px;border:3px solid var(--soft);background:#0d0820}#dcclock i{display:block;height:100%;background:#ffc93c}#dcclock b{font:400 22px Press,monospace;min-width:2.2em;text-align:right}#dcclock.low i{background:#ff6b7d}#dcclock.low b{color:#ff6b7d}
#dcf{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:10px}#dcask{display:grid;gap:8px}#dcask:empty,#dcno:empty{display:none}#dcno{color:#ff6b7d}#dcask button{text-align:left}.dcs{font:400 clamp(38px,7vw,60px)/1.1 Press,monospace}
.dcr li{padding:9px 0;border-bottom:1px solid var(--line)}
#dcsh{position:relative;container-type:inline-size;width:100%;max-width:clamp(320px,60vh - 120px,470px);justify-self:end;border:4px solid var(--line);background:#0d0820}#dcsh canvas{display:block;width:100%;image-rendering:pixelated}#dcfl{position:absolute;inset:0;margin:0;padding:0;list-style:none;display:grid;grid-template-rows:repeat(5,minmax(0,1fr))}
#dcfl li{margin-left:24%;overflow:hidden;line-height:1.05;display:flex;flex-direction:column;justify-content:space-between}#dcfl p{height:32%;padding:0 6px;display:grid;grid-template-columns:minmax(0,1fr) auto;align-content:center;gap:0 8px;font-size:clamp(13px,4.2cqw,20px)}#dcfl b{font-weight:400;white-space:nowrap}#dcfl em{font-style:normal;color:#ffc93c}#dcfl span{grid-column:1/-1;color:var(--soft);font-size:.9em}#dcfl div{display:flex;flex-wrap:wrap;gap:3px;padding:0 4px 5px}#dcfl small{max-width:100%;font-size:clamp(14px,4cqw,18px);background:#ffc93c;color:#0d0820;padding:0 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#dcres{margin-top:36px;display:grid;gap:20px}.dck{padding:0;margin:0;list-style:none}.dck li{display:flex;flex-wrap:wrap;gap:4px 12px;align-items:center;background:var(--c);padding:10px 12px;margin-bottom:4px}.dck .nm{flex:1}.dck b{font-size:28px}.dck li.win{outline:3px solid #ffc93c;outline-offset:-3px}
.dcd{border-top:3px solid var(--line);padding-top:12px}.dcd li{display:grid;grid-template-columns:9em minmax(0,1fr) 3em;gap:10px;padding:5px 0}.dcd li b{text-align:right}.dcd li.z{color:var(--soft)}.dcd li.top{color:#ffc93c}.dcd summary{cursor:pointer;color:var(--blue);padding:10px 0}.dcd details p{font-size:19px;color:var(--soft);max-width:90ch}
@media(max-width:760px){.dcg{grid-template-columns:minmax(0,1fr);gap:22px}#dcsh{justify-self:center;max-width:470px}.dcd li{grid-template-columns:minmax(0,1fr) 3em}.dcd li span:first-child{grid-column:1/-1;color:var(--soft);font-size:19px;margin-bottom:-6px}}`;
const qs=()=>sets[current()].q,sum=()=>total(qs(),go?.a);
const HEAD=`<h2 class="dct"><img src="deepcut.png?v=0e2bbcaa" alt="" width="84" height="84">Deep Cut</h2>`;
/* the word that decides who fits stands out, because fighting on a card and winning on it are easy to mix up */
const asked=q=>X.esc(q).replace(/\b(won|lost|beat|fought)\b/,'<b class="gd1">$1</b>');
const V={
 lobby:()=>{const id=current();return`${HEAD}<p class="lg gd1">${isD(id)||isG(id)?'Today':'This set'}: ${X.esc(sets[id].theme)}</p>${sets[id].note?`<p class="lg">${X.esc(sets[id].note)}</p>`:''}<p class="lg">Everyone can name the headliner. Can you name the guy from the early prelims?</p><button type="button" class="go" data-dc="next">Play</button>
  <ul class="dcr"><li>${ROUNDS} rounds, ${SECS} seconds each. Name one UFC fighter who fits.</li><li>The less famous your fighter, the deeper the lift goes: 10 points at the top, 100 at the bottom. Each floor is a famous UFC moment.</li><li>Wrong guesses are free. Keep going until you get one right or the clock runs out. Your first right answer is the one that counts.</li>${X.guest()?'':isD(id)?`<li>One go a day, with new questions at midnight. It counts towards the day’s <a href="#games">games points</a>.</li>`:`<li>First place wins <b class="gd1">5 league points</b>, second wins 3 and third wins 1. If you tie, you both get the higher place’s points.</li><li>You get one go, with no replays until the next set of questions. </li><li>Results and points come in as soon as everyone in the league has played. If someone doesn’t, they come in on ${closeText(id)}, UK time.</li>`}</ul>${X.guest()?`<p class="soft">${X.guestNote()}</p>`:''}`},
 ready:()=>`<h3>Round ${(go?.a||[]).length+1} of ${ROUNDS}</h3><p class="lg">The clock starts when you see the question. Leaving or reloading the page won’t stop it.</p><button type="button" class="go" data-dc="start" ${busy?'disabled':''}>${busy?'Getting the question…':'Show the question'}</button>`,
 play:()=>`<h3>Round ${go.n} of ${ROUNDS}</h3><p id="dcq">${asked(qs()[go.n-1].q)}</p>${busy?'<p class="lg">Saving your answer…</p>':`<div id="dcclock"><div><i></i></div><b></b></div><form id="dcf"><input id="dca" aria-label="Fighter’s name" placeholder="Fighter’s name" autocomplete="off" autocapitalize="words" autocorrect="off" spellcheck="false" enterkeyhint="go" maxlength="60"><button class="go">Guess</button></form><p id="dcno" class="lg" role="status"></p><div id="dcask"></div>`}`,
 after:()=>{const k=shown-1,q=qs()[k],n=go.a[k],p=points(q,n),f=floorOf(p),last=shown===ROUNDS;return`<h3>${p?X.esc(sets[current()].floors[f][1]):'Out of time'}</h3><div class="dcs ${p?'gd1':''}">${p}</div><p class="lg">${!n?'No right answer this time.':p?`${X.esc(n)} counts. ${f===4?'That’s a deep cut.':f===0?'Everyone knows that one.':''}`:X.esc(why(q,n))}</p><p class="soft">${asked(q.q)}</p><p>Total so far: <b class="gd1">${sum()}</b></p><button type="button" class="go" data-dc="on">${last?'See your total':'Next round'}</button>`},
 done:()=>X.guest()?`${HEAD}<h3>That’s your total</h3><div class="dcs gd1">${sum()}</div><p>out of ${ROUNDS*100}</p><p class="lg">New questions at midnight, UK time.</p><p class="soft">${X.guestNote()}</p>`:`${HEAD}<h3>You’ve had your go</h3><div class="dcs gd1">${sum()}</div><p>out of ${ROUNDS*100}</p>${isD(current())?`<p class="lg">${over(current())?'Everyone has played, so the results are in.':'Everyone’s scores and answers show here once the whole league has played, or at '+root.Daily.opens(current())+'.'} New questions at midnight.</p>`:`<p class="lg">It’s one go each, so you can’t play again until there’s a new set of questions.</p><p class="lg">${over(current())?'Everyone has played, so the results and points are in.':`Everyone’s scores and answers show here, and the points count, as soon as everyone in the league has played. If someone doesn’t, that happens on ${closeText(current())}, UK time.`}</p>`}`};
/* a guest sees the answers as soon as they've finished */
const gResults=()=>qs().map((q,k)=>{const n=go.a[k],p=points(q,n);return`<div class="dcd"><p class="lg">${X.esc(q.q)}</p><ul><li class="${p?'':'z'}"><span>You</span><span>${n?X.esc(n):'No answer'}</span><b class="num">${p}</b></li><li class="top"><span>Deepest cut</span><span>${X.esc(q.a.at(-1))}</span><b class="num">100</b></li></ul><details><summary>All ${q.a.length} answers</summary><p>${q.a.map(n=>`${X.esc(n)} ${points(q,n)}`).join(', ')}</p></details></div>`}).join('');
let newest='';function results(){const l=ended(),said=id=>`${closeOf(id)>now()||dayOver(id)<id.slice(0,10)?'finished':'closed'} ${ukDay(Date.parse(dayOver(id)+'T12:00:00Z'))}`;if(!l.length)return'';/* a set that has just finished opens by itself */if(l[0]!==newest||!l.includes(pick))pick=newest=l[0];const id=pick,a=sets[id]&&answersOf(id),Q=sets[id]?.q,day=x=>root.Daily.dayName(x),head=`<div class="split"><h3>Results${sets[id]?': '+X.esc(sets[id].theme):''}</h3><span class="soft">${isD(id)?day(id):said(id).replace(/^./,c=>c.toUpperCase())}</span></div>${l.length>1?`<label>Pick a set<select id="dcpick">${l.map(x=>`<option value="${x}" ${x===id?'selected':''}>${isD(x)?day(x):`${X.esc(sets[x].theme)}, ${said(x)}`}</option>`).join('')}</select></label>`:''}`;
 if(!a){need(id);return head+`<p class="soft">${got[id]?.err?'The results didn’t load. They’ll be tried again shortly.':'Loading the results…'}</p>`}
 const who=Object.keys(a).map(m=>({m,a:a[m],t:total(Q,a[m])})).sort((x,y)=>y.t-x.t),rec=saved(id),w=isD(id)?{}:rec?rec.w||{}:X.cfg().season&&dayOver(id)>=X.cfg().season.start?winners(Q,a):{};
 if(!who.length)return head+'<p>Nobody played this one.</p>';
 return head+`<ol class="dck">${who.map(x=>{const k=X.skin(x.m);return`<li class="${x.t&&x.t===who[0].t?'win':''} ${k.cls}" style="--c:${k.c}">${k.el}${X.av(x.m,40)}<span class="nm">${X.plink(x.m)}</span>${w[x.m]?`<span>+${w[x.m]} league point${w[x.m]>1?'s':''}</span>`:''}<b class="num">${x.t}</b></li>`}).join('')}</ol>${Q.map((q,k)=>`<div class="dcd"><p class="lg">${X.esc(q.q)}</p><ul>${who.map(x=>{const n=x.a[k],p=points(q,n);return`<li class="${p?'':'z'}"><span>${X.esc(X.mname(x.m))}</span><span>${n?X.esc(n):'No answer'}</span><b class="num">${p}</b></li>`}).join('')}<li class="top"><span>Deepest cut</span><span>${X.esc(q.a.at(-1))}</span><b class="num">100</b></li></ul><details><summary>All ${q.a.length} answers</summary><p>${q.a.map(n=>`${X.esc(n)} ${points(q,n)}`).join(', ')}</p></details></div>`).join('')}`}
function draw(){if(!X||!here())return;const box=X.$('dc');if(!box._on){box._on=true;const s=document.createElement('style');s.textContent=CSS;document.head.append(s)}
 const id=sets?current():'',msg=setErr?'The questions didn’t load. Reload the page to try again.':!X.S.synced||!sets?'Loading…':X.guest()&&!id?gErr?'The questions didn’t load. Reload the page to try again.':'Loading…':!id?'No game is on right now.':!sets[id]?'Loading…':goErr==='permission-denied'?'Deep Cut isn’t switched on yet. The host needs to publish the latest security rules in Firebase.':goErr?'Your game didn’t load. Reload the page to try again.':!loaded||!find?'Loading…':over(id)&&!go&&!isD(id)?'This set is over. A new set of questions will show up here when it’s ready.':'';
 const p=msg?'':phase(),res=!msg&&X.guest()?p==='done'?gResults():'':sets&&X.S.synced&&player()&&!['play','after','ready'].includes(p)?results():'',g=JSON.stringify([msg,p,busy,shown,go?.n,go?.a,id,res,X.S.me&&X.pic(X.S.me)]);if(g===sig&&box.firstChild)return;sig=g;clearInterval(tick);
 box.innerHTML=`<p style="margin-bottom:14px"><a href="#games">All games</a></p>`+(msg?`${HEAD}<p class="lg" style="margin-top:12px">${msg}</p>`:`<div class="dcg"><div id="dcp">${V[p]()}</div><div id="dcsh"><canvas id="dccv" width="300" height="500" role="img" aria-label="A lift going down past five moments, with your profile picture in it"></canvas><ol id="dcfl">${sets[id].floors.map((f,k)=>`<li><p><b>${X.esc(f[1])}</b><em>${RANGE[k]}</em><span>${X.esc(f[2])}</span></p><div>${(go?.a||[]).map((n,i)=>[n,points(sets[id].q[i],n)]).filter(x=>floorOf(x[1])===k).slice(-3).map(x=>`<small>${X.esc(x[0])} ${x[1]}</small>`).join('')}</div></li>`).join('')}</ol></div></div>`)+(res?`<div id="dcres">${res}</div>`:'');
 if(p==='play'&&!busy){X.$('dca').focus({preventScroll:true});tick=setInterval(clock,200);clock()}
 if(p){const x=p==='after'?points(sets[id].q[shown-1],go.a[shown-1]):0;target=x?(x-10)/90:p==='done'?1:0;lift()}}

/* the arena, floor by floor, with the player's own profile picture in the lift */
let target=0,pos=0,raf=0,bg=null,bgOf='',g=null,face=null,faceOf='';const H=50,R=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
function rooms(floors){R('#0d0820',0,0,150,250);floors.forEach((f,k)=>{R('#241a45',36,k*H,114,16);R('#4a3b80',36,k*H+15,114,1)})}
function lift(){const cv=X.$('dccv');if(!cv)return;const ctx=c=>{const q=c.getContext('2d');q.scale(2,2);q.imageSmoothingEnabled=false;return q};const id=current();if(bgOf!==id){bgOf=id;bg=document.createElement('canvas');bg.width=300;bg.height=500;g=ctx(bg);const f=sets[id].floors;rooms(f);const q=bg.getContext('2d');q.setTransform(1,0,0,1,0,0);f.forEach((x,k)=>root.Moments.draw(q,x[0],72,k*100+32))}g=ctx(cv);
 const u=root.Pixel.url(X.pic(X.S.me||'Guest'));if(u!==faceOf){faceOf=u;face=new Image();face.onload=()=>paint();face.src=u}
 cancelAnimationFrame(raf);const still=matchMedia('(prefers-reduced-motion:reduce)').matches,step=()=>{if(!cv.isConnected)return;const d=target-pos;if(still||Math.abs(d)<.004)pos=target;else pos+=d*.06;paint();if(pos!==target)raf=requestAnimationFrame(step)};step()}
function paint(){if(!g||!bg)return;g.clearRect(0,0,150,250);g.drawImage(bg,0,0,150,250);R('#080516',0,0,36,250);for(let y=0;y<250;y+=8){R('#2a2150',2,y,2,5);R('#2a2150',32,y,2,5)}const y=10+pos*(250-H);for(let q=0;q<y;q+=3)R(q%2?'#8f86b8':'#5f5688',17,q,2,2);
 R('#ffc93c',2,y,32,3);R('#0d0820',4,y+3,28,25);if(face?.complete)g.drawImage(face,6,Math.round(y)+3,24,24);R('#ffc93c',2,y+27,32,3);for(const x of[2,31])R('#c98f1e',x,y+3,3,24)}

/* X holds the parts of the page this file needs */
function init(x){X=x;const box=X.$('dc');
 box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.n)return guess(b.dataset.n);const d=b.dataset.dc;if(d==='next'){next=true;draw()}else if(d==='start')begin();else if(d==='on'){shown=0;draw()}});
 box.addEventListener('submit',e=>{e.preventDefault();const t=X.$('dca').value;if(t.trim())submit(t)});box.addEventListener('input',e=>{if(e.target.id==='dca')X.$('dcask').textContent=''});box.addEventListener('change',e=>{if(e.target.id==='dcpick'){pick=e.target.value;draw()}});
 setInterval(()=>{if(X.S.synced&&sets){if(X.guest()&&gId&&gId!==root.Daily.guestId())gLoad().then(()=>watch());watch();check();if(here()&&phase()!=='play')draw()}},5000)}
/* called whenever the league's data changes */
function update(){if(!X.S.synced)return;badge();loadSets().then(async()=>{if(sets&&X.guest()&&gId!==root.Daily.guestId())await gLoad();if(sets){watch();check()}badge();draw();roster();settle()})}
const show=()=>{if(!X)return;loadNames();loadSets().then(draw);sig='';draw()};
root.Trivia={...api,won:wonNow,steps,tally,init,update,show,status};
})(typeof window!=='undefined'?window:globalThis);
