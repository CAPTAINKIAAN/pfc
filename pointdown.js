/* Point Down: when two players' fighters meet, both put something up (fighters, money or both) and the winner takes it all.
   An offer is a private message with p:{s,e,am,bm,af,bf,ac,bc}: season, card, the two men who fight, then the fighters and money each side puts up. Side a sent it.
   Agreeing makes one document, bets/{card}/l/{season_man_man}, and the same save adds each side's men to held/{player}, which stops them being traded or staked again.
   Offers are between the two players. Once agreed, the whole league can see the bet and what's at stake.
   The host's page pays out with a move, league/moves/items/b-{card}_{man}_{man}, after saving every card up to that night, so points stay with whoever owned him then. A bet with a move is settled */
(function(root){
/* ---- rules, with no page code in them ---- */
const pair=(x,y)=>[x,y].sort().join('_'),betId=(s,x,y)=>s+'_'+pair(x,y),keyOf=b=>b.e+'/'+betId(b.s,b.am,b.bm),moveId=b=>`b-${b.e}_${pair(b.am,b.bm)}`,other=s=>s==='a'?'b':'a';
/* everyone a side has tied up: the men he staked and the one in the fight */
const menOf=(b,s)=>[...new Set([...b[s+'f'],b[s+'m']])];
/* each fighter won brings his roster spot with him until the next auction, when the moves are cleared */
const spots=moves=>{const o={won:{},lost:{}};for(const x of moves)if(x.type==='point'&&x.men?.length){o.won[x.m]=(o.won[x.m]||0)+x.men.length;o.lost[x.l]=(o.lost[x.l]||0)+x.men.length}return o};
/* how a bet stands once its fight is looked up. a or b won, "back" hands everything back, and null means wait */
const verdict=(bet,ev,td,plus,slug)=>{if(!ev)return null;const l=ev.bouts||[],b=l.find(y=>pair(slug(y.a||''),slug(y.b||''))===pair(bet.am,bet.bm)),w=b?.res?.w;
 if(w==='a'||w==='b')return slug(b[w])===bet.am?'a':'b';if(w)return'back';
 /* he fell off the card, or it was never fought. A card with no results at all is given a week */
 const some=l.some(y=>y.res?.w);return some&&ev.date<(b?plus(td,-2):td)||ev.date<plus(td,-7)?'back':null};
const api={pair,betId,keyOf,moveId,menOf,spots,verdict};if(typeof module!=='undefined'){module.exports=api;return}

let X,S,$,esc;const held={f:[],b:[]},mine={},cards={};let on=null,heldFor=null,heldStop=null,heldIn=false,checkAt=0,loading=null,D=null,drawn='',arm='',armT=0,tidying=false,first=false;
const td=()=>X.today(),me=()=>X.M(S.me)?S.me:null,ev=id=>S.events.find(e=>e.id===id),boutOf=(e,x,y)=>(e?.bouts||[]).find(b=>pair(X.slug(b.a),X.slug(b.b))===pair(x,y));
const opened=e=>X.nowMs()<X.shut(e),begun=e=>X.nowMs()>=(S.ppv[e.id]||X.dayUTC(e)+864e5);
/* every agreed bet this page has loaded: its own player's, and everyone's */
const known=()=>{const o={};for(const l of[mine,...Object.values(cards)])for(const[k,b]of Object.entries(l||{}))if(b&&b.s===X.sid())o[k]={...b,key:k};return Object.values(o)};
const moveOf=b=>S.moves.find(x=>x.id===moveId(b)),active=b=>b.st!=='undone'&&!moveOf(b),party=b=>!!me()&&(b.a===S.me||b.b===S.me),sideOf=b=>b.a===S.me?'a':'b';
const offers=()=>me()?S.managers.filter(m=>m.id!==S.me).flatMap(m=>(S.chats[X.pairOf(S.me,m.id)]||[]).filter(x=>x.p&&x.p.s===X.sid()).map(x=>({...x,o:m.id}))):[];
const betFor=(e,x,y)=>known().find(b=>b.e===e&&pair(b.am,b.bm)===pair(x,y)&&b.st!=='undone');
const pending=x=>!x.st&&!known().some(b=>b.msg===x.id)&&!betFor(x.p.e,x.p.am,x.p.bm)&&!!ev(x.p.e)&&opened(ev(x.p.e));
/* money a player has riding on agreed bets, and his fighters in them */
const staked=m=>known().filter(b=>active(b)&&(b.a===m||b.b===m)).reduce((t,b)=>t+b[(b.a===m?'a':'b')+'c'],0),inBet=(m,id)=>m===S.me&&held.f.includes(id)||known().some(b=>active(b)&&(b.a===m&&menOf(b,'a').includes(id)||b.b===m&&menOf(b,'b').includes(id)));
/* this player can't spend what's in his own unanswered offers either. Nobody else can see those */
const tied=but=>staked(S.me)+offers().filter(x=>x.f===S.me&&x.id!==but&&pending(x)).reduce((t,x)=>t+x.p.ac,0);
const free=but=>X.wallet(S.me)-tied(but),spare=(m,but)=>m===S.me?free(but):X.wallet(m)-staked(m);
/* why a player can't trade, drop or spend these, or '' */
const clash=(m,ids,cash=0)=>{if(!me()||!on)return'';const h=ids.find(id=>inBet(m,id));if(h)return`${X.fname(h)} is in a Point Down, so he can’t go anywhere until it’s settled.`;const f=spare(m);return cash>0&&cash>f&&f<X.wallet(m)?`${m===S.me?'You only have':X.mname(m)+' only has'} $${Math.max(0,f)} free. The rest is riding on a Point Down.`:''};
const dealing=id=>S.deals.some(d=>!d.st&&d.s===X.sid()&&(d.ag.includes(id)||d.bg.includes(id)));
const bidding=id=>Object.values(S.offer?.bids||{}).some(b=>b.out===id);
/* why this fighter can't be staked, or ''. fights: he's only the man in the fight */
const stuck=(m,id,fights)=>{const x=S.sales.find(y=>y.id===id);return inBet(m,id)?'In another Point Down':dealing(id)?'In a trade that’s going through':m===S.me&&bidding(id)?'You’d drop him in a market bid':x&&!fights&&X.lockedTo(x)?'Signed recently, so he has to stay':''};
/* q is an offer with a and b filled in as players. '' if it can be sent or agreed right now */
const issue=(q,but)=>{const e=ev(q.e),b=boutOf(e,q.am,q.bm),you=m=>m===S.me;if(!X.cfg().season)return'Point Downs open when the season starts.';if(!b||b.res?.w)return'That fight isn’t on the card any more.';if(!opened(e))return'The card has started.';
 if(betFor(q.e,q.am,q.bm))return'You’ve already pointed down on this fight.';
 for(const s of['a','b']){const m=q[s],n=X.mname(m),own=id=>S.sales.find(y=>y.id===id)?.m===m;
  if(!own(q[s+'m']))return`${you(m)?'You no longer have':n+' no longer has'} ${X.fname(q[s+'m'])}.`;
  const g=q[s+'f'].find(id=>!own(id));if(g)return`${you(m)?'You no longer have':n+' no longer has'} ${X.fname(g)}.`;
  const t=menOf(q,s).find(id=>stuck(m,id,!q[s+'f'].includes(id)));if(t)return`${X.fname(t)}: ${stuck(m,t).replace(/^[A-Z]/,c=>c.toLowerCase())}.`;
  const c=q[s+'c'];if(!Number.isInteger(c)||c<0)return'Money must be a whole number.';const f=Math.max(0,spare(m,but)-(you(m)?Object.values(S.offer?.bids||{}).reduce((t,b)=>t+b.p,0):0));if(c>f)return`${you(m)?'You only have':n+' only has'} $${f} free.`;
  if(q[s+'f'].length>12)return'Twelve fighters a side is the most.'}
 for(const s of['a','b'])if(!q[s+'f'].length&&!q[s+'c'])return`${you(q[s])?'You haven’t':X.mname(q[s])+' hasn’t'} put anything up yet.`;return''};

/* ---- loading ---- */
/* reading a bet that doesn't exist is only allowed once these rules are published, so this tells us whether they are */
const check=()=>X.db().doc('bets/check/l/check').get().then(()=>{on=true},e=>{if(e.code!=='permission-denied')throw e;on=false});
const NONE=()=>'pfc-pd0-'+X.sid();
/* bets on cards still to come, as they're agreed. Rules older than version 13 refuse this, and then others' bets appear once the card starts */
const watching=new Set,watch=()=>{for(const e of S.events)if(!watching.has(e.id)&&(e.bouts||[]).length&&!begun(e)&&X.cfg().season&&e.date>=X.cfg().season.start){watching.add(e.id);
 X.db().collection(`bets/${e.id}/l`).onSnapshot(s=>{if(s.metadata?.fromCache)return;const had=cards[e.id];cards[e.id]=Object.fromEntries(s.docs.map(d=>[e.id+'/'+d.id,d.data()]));if(had||s.docs.length)X.draw()},()=>{})}};
/* bets on cards that have started. Nothing can be added to a started card, so each is read once, and an old card with none is remembered on this device */
const load=()=>loading||=(async()=>{try{if(on===null)await check();if(!on||!X.cfg().season)return;let none;try{none=new Set(JSON.parse(X.store(NONE())||'[]'))}catch{none=new Set}
 const l=S.events.filter(e=>!cards[e.id]&&!none.has(e.id)&&e.date>=X.cfg().season.start&&(e.bouts||[]).length&&begun(e)),old=plus(td(),-2);let add=false;
 await Promise.all(l.map(async e=>{try{const s=await X.db().collection(`bets/${e.id}/l`).get();if(s.metadata?.fromCache)throw new Error('offline');cards[e.id]=Object.fromEntries(s.docs.map(d=>[e.id+'/'+d.id,d.data()]));if(!s.docs.length&&e.date<old){none.add(e.id);add=true}}
  /* refused means the server's clock says it hasn't started, or the card isn't saved yet */
  catch(x){if(x.code!=='permission-denied')throw x}}));if(add)X.store(NONE(),JSON.stringify([...none]));first=true;if(l.length)X.draw()}finally{setTimeout(()=>loading=null,l0)}})(),l0=1500;
const plus=(d,n)=>X.plusDays(d,n);
const loaded=()=>on===false||first;
/* this player's own locks, and the bets behind them */
function listen(){const m=on&&S.synced&&X.cfg().season?me():null;if(m===heldFor)return;heldStop?.();heldStop=null;heldFor=m;heldIn=false;held.f=[];held.b=[];if(!m)return;
 heldStop=X.db().doc('held/'+m).onSnapshot(async s=>{if(heldFor!==m)return;const d=s.exists?s.data():{};held.f=d.f||[];held.b=d.b||[];
  try{await Promise.all(held.b.filter(k=>!mine[k]).map(async k=>{const[e,id]=k.split('/'),x=await X.db().doc(`bets/${e}/l/${id}`).get();if(x.exists)mine[k]=x.data()}))}catch(x){console.warn('point down',x)}
  if(heldFor===m&&!s.metadata?.fromCache)heldIn=true;X.draw()},
 /* newly published rules reach Firebase's servers one at a time, so a refusal here is tried again */
 e=>{console.warn('point down',e);if(heldFor===m)setTimeout(()=>{if(heldFor===m){heldFor=null;X.draw()}},15000)})}
/* agreeing a bet can leave older offers of this player's asking for the same men or money. They're taken back so nobody can accept one that can't happen */
async function tidy(){if(tidying||!on||!heldIn||!me()||S.chatErr)return;const w=X.wallet(S.me)-staked(S.me),l=[];
 for(const m of S.managers)if(m.id!==S.me)for(const x of S.chats[X.pairOf(S.me,m.id)]||[]){if(x.f!==S.me||x.st)continue;
  if(x.p){if(x.p.s===X.sid()&&!known().some(b=>b.msg===x.id)&&(betFor(x.p.e,x.p.am,x.p.bm)||menOf(x.p,'a').some(id=>held.f.includes(id))||x.p.ac>w))l.push([m.id,x.id])}
  else if(x.t&&x.t.s===X.sid()&&held.b.length&&!S.deals.some(d=>d.id===x.id)&&(x.t.ag.some(id=>held.f.includes(id))||x.t.ac>w))l.push([m.id,x.id])}
 if(!l.length)return;tidying=true;try{for(const[m,id]of l)await X.db().doc(`dms/${X.pairOf(S.me,m)}/msgs/${id}`).update({st:'off'})}catch(e){console.warn('point down',e)}finally{setTimeout(()=>tidying=false,5000)}}

/* ---- paying out, on the host's page only ---- */
/* a won man can only move once his own results up to that night are in, or their points would be lost */
const waitsFor=(id,last)=>S.events.find(e=>{if(e.date>last||e.date<X.cfg().season.start)return false;const b=(e.bouts||[]).find(y=>X.slug(y.a)===id||X.slug(y.b)===id);return b&&!b.res?.w&&!(e.date<plus(td(),-2)&&e.bouts.some(y=>y.res?.w))&&e.date>=plus(td(),-7)});
const paid=new Set,open=()=>Object.values(cards).flatMap(c=>Object.values(c)).filter(b=>b.s===X.sid()&&active(b)&&!paid.has(keyOf(b))&&ev(b.e)).map(b=>{const e=ev(b.e),w=verdict(b,e,td(),plus,X.slug),l=w==='a'||w==='b'?other(w):null,late=l&&b[l+'f'].find(id=>waitsFor(id,e.date));return{bet:b,w:late?null:w,day:plus(e.date,1),at:X.dayMs(plus(e.date,1))}}).sort((x,y)=>x.at-y.at||(moveId(x.bet)<moveId(y.bet)?-1:1));
/* the next bet to pay out, or null. It counts as happening at the end of the card's day, in line with trades and signings */
const due=()=>on?open().find(x=>x.w)||null:null;
/* a bet still waiting for its result holds back the cards after it, so a won man's next fight is saved under his new owner */
const hold=()=>on?open().find(x=>!x.w&&x.day<=td())?.day||null:null;
async function pay({bet:b,w,day}){const won=w!=='back'&&X.M(b.a)&&X.M(b.b),s=won?w:null,l=won?other(w):null,win=won?b[s]:null,lose=won?b[l]:null,men=won?b[l+'f'].filter(id=>S.sales.find(y=>y.id===id)?.m===lose):[],c=won?b[l+'c']:0,strip=x=>{const{id:_,...y}=x;return y},sale=id=>S.sales.find(y=>y.id===id);
 await X.saveCards(day);
 await X.batch([['league/moves/items/'+moveId(b),X.clean({type:'point',e:b.e,en:ev(b.e)?.name||'',s:b.s,msg:b.msg||'',a:b.a,b:b.b,am:b.am,bm:b.bm,amn:X.fname(b.am),bmn:X.fname(b.bm),af:b.af,bf:b.bf,ac:b.ac,bc:b.bc,w,m:win,l:lose,men,names:men.map(X.fname),c,cash:c?{[win]:c,[lose]:-c}:{},at:X.nowMs(),prev:Object.fromEntries(men.map(id=>[id,strip(sale(id))]))})],
  ...men.map(id=>['sales/'+id,X.clean({...strip(sale(id)),m:win,from:day})]),
  ...['a','b'].map(k=>['held/'+b[k],{f:League.lift(menOf(b,k)),b:League.lift([keyOf(b)])},true])]);paid.add(keyOf(b))}
/* the host undoing a payout calls the bet off, so it isn't paid out again */
const undo=async x=>{const id=betId(x.s,x.am,x.bm);await X.db().doc(`bets/${x.e}/l/${id}`).update({st:'undone'});for(const l of[mine,cards[x.e]])if(l?.[x.e+'/'+id])l[x.e+'/'+id].st='undone'};

/* ---- words ---- */
const names=(f,c,n=X.fname)=>f.map(n).concat(c?['$'+c]:[]).join(', ').replace(/, ([^,]*)$/,' and $1')||'nothing',last=id=>X.fname(id).split(' ').slice(1).join(' ')||X.fname(id),link=(e,x,y)=>`#pointdown/${e}/${pair(x,y)}`;
const live=(e,b)=>{const L=X.liveNow();return L&&L.e.id===e.id?L.by[b.id]?.f||null:null};
const moveText=(x,n=X.mname)=>`Point Down, ${x.amn} vs ${x.bmn}: ${x.m?`${n(x.m)} won ${names(x.names,x.c,y=>y)} from ${n(x.l)}`:`${n(x.a)} and ${n(x.b)} got their stakes back`}`;
/* where one of this player's offers stands: words, and whether it can still be answered */
const offerSt=x=>{const b=known().find(y=>y.msg===x.id&&y.st!=='undone')||S.moves.find(y=>y.type==='point'&&y.msg===x.id);if(b?.type)return[b.m?`${b.m===S.me?'You':X.mname(b.m)} won ${names(b.names,b.c,y=>y)}`:'Both stakes went back'];if(b)return['Locked in'];
 if(x.st)return[x.st==='no'?'Turned down':'Taken back'];if(!pending(x)||!X.cfg().season)return['Expired'];return['',true]};
const card=(x,o)=>{const m=x.f===S.me,p=x.p,[t,op]=offerSt(x),li=(f,c)=>`<ul class="lst">${[...f.map(k=>esc(X.fname(k))),...(c?['$'+c]:[])].map(y=>`<li>${y}</li>`).join('')}</ul>`,g=m?['a','b']:['b','a'];
 return`<div class="ms tr ${m?'me':''}"><h4>${m?'You pointed down':`${X.uname(x.f)} points down`}</h4><p>${esc(X.fname(p.am))} vs ${esc(X.fname(p.bm))}</p><div class="sw"><div><b>You risk</b>${li(p[g[0]+'f'],p[g[0]+'c'])}</div><div><b>${X.uname(o)} risks</b>${li(p[g[1]+'f'],p[g[1]+'c'])}</div></div><p class="st">${esc(t||(m?'Waiting for an answer':'Winner takes it all'))}</p><div class="row"><a class="pdl" href="${link(esc(p.e),esc(p.am),esc(p.bm))}">${op?m?'Open':'Answer it':'Open'}</a></div><small>${X.when(x.at)}</small></div>`};
/* lines for the inbox */
function news(){const l=[],w=S.me;if(!on||!w)return l;const vs=b=>`${esc(X.fname(b.am))} vs ${esc(X.fname(b.bm))}`,add=(k,h,b,at,o)=>l.push({k,h,b,at,...o});
 for(const x of offers()){const q=x.p,href=link(q.e,q.am,q.bm),m=X.uname(x.o),b=known().find(y=>y.msg===x.id),sw=x.f===w?`You risk ${esc(names(q.af,q.ac))} for ${esc(names(q.bf,q.bc))}.`:`You risk ${esc(names(q.bf,q.bc))} for ${esc(names(q.af,q.ac))}.`;
  if(b||S.moves.some(y=>y.type==='point'&&y.msg===x.id)){if(b&&!moveOf(b))add(x.id+':on',x.f===w?`${m} agreed your Point Down`:`You agreed a Point Down with ${m}`,`${vs(q)}. ${sw}`,b.at,{m:x.o,href,own:x.f!==w})}
  else if(x.f===w){if(x.st==='no')add(x.id+':no',`${m} turned down your Point Down`,`${vs(q)}.`,x.at,{m:x.o,href,late:true})}
  else if(pending(x))add(x.id+':in',`${m} pointed down on you`,`<em>Waiting for your answer.</em> ${vs(q)}. ${sw}`,x.at,{m:x.o,href,chat:X.pairOf(w,x.o)})}
 for(const x of S.moves)if(x.type==='point'){const v=`${esc(x.amn)} vs ${esc(x.bmn)}`,href=link(x.e,x.am,x.bm),got=esc(names(x.names,x.c,y=>y));if(x.a!==w&&x.b!==w){if(x.m)add(x.id,`${X.uname(x.m)} won a Point Down against ${X.uname(x.l)}`,`${v}. ${got} changed hands.`,x.at,{m:x.m,href});continue}
  const o=x.a===w?x.b:x.a;add(x.id,!x.m?'Your Point Down was called off':x.m===w?`You won ${got} from ${X.uname(o)}`:`You lost ${got} to ${X.uname(o)}`,x.m?`Point Down, ${v}.`:`${v}. Both stakes went back.`,x.at,{m:o,href})}
 for(const b of known())if(!party(b)&&active(b))add(keyOf(b)+':live',`${X.uname(b.a)} and ${X.uname(b.b)} pointed down`,`${vs(b)}. ${X.uname(b.a)} risks ${esc(names(b.af,b.ac))}. ${X.uname(b.b)} risks ${esc(names(b.bf,b.bc))}.`,b.at,{m:b.a,href:link(b.e,b.am,b.bm)});
 return l}
/* the button on a fight between two players' men, on the Events tab */
const chip=(e,b)=>{if(!on||!X.cfg().season)return'';const x=X.slug(b.a),y=X.slug(b.b),bet=betFor(e.id,x,y),mv=S.moves.find(m=>m.id===moveId({e:e.id,am:x,bm:y})),btn=(t,hot)=>`<br><button type="button" class="pdb ${hot?'hot':''}" data-pd="${esc(link(e.id,x,y))}">${t}</button>`;
 if(mv||bet)return btn('Point Down',!mv);const f=mineIn(e,b);if(!f||!opened(e)||b.res?.w)return'';const o=lastOffer(f);return btn(o?o.f===S.me?'Point Down sent':'Answer Point Down':'Point down',o&&o.f!==S.me)};

/* ---- pages ---- */
const owner=id=>S.sales.find(x=>x.id===id)?.m;
/* a fight between this player's man and someone else's, his side first */
const mineIn=(e,b)=>{const x=X.slug(b.a),y=X.slug(b.b),p=owner(x),q=owner(y);if(!me()||!p||!q||p===q||!X.M(p)||!X.M(q)||p!==S.me&&q!==S.me)return null;return p===S.me?{e,b,my:x,his:y,o:q}:{e,b,my:y,his:x,o:p}};
const mineAll=()=>S.events.filter(opened).sort((a,b)=>a.date<b.date?-1:1).flatMap(e=>(e.bouts||[]).filter(b=>!b.res?.w).map(b=>mineIn(e,b)).filter(Boolean));
/* fights between two other players' men, for looking at only. Ones with an agreed bet are listed under In play instead */
const theirs=()=>S.events.filter(opened).sort((a,b)=>a.date<b.date?-1:1).flatMap(e=>(e.bouts||[]).filter(b=>!b.res?.w).map(b=>{const x=X.slug(b.a),y=X.slug(b.b),p=owner(x),q=owner(y);return p&&q&&p!==q&&X.M(p)&&X.M(q)&&!mineIn(e,b)&&!betFor(e.id,x,y)?{e,x,y,p,q}:null}).filter(Boolean));
const lastOffer=f=>offers().filter(x=>x.o===f.o&&x.p.e===f.e.id&&pair(x.p.am,x.p.bm)===pair(f.my,f.his)&&pending(x)).sort((a,b)=>b.at-a.at)[0];
const face=(id,k)=>`<canvas data-b="${esc(id)}" data-s="${k}" width="44" height="44" aria-hidden="true"></canvas>`;
const tiles=(f,c,k,n)=>`<ul>${f.map((id,i)=>`<li>${face(id,k)}<span>${esc(n?n[i]:X.fname(id))}</span></li>`).join('')}${c?`<li class="m">$${c}</li>`:''}${f.length||c?'':'<li class="m">Nothing</li>'}</ul>`;
const pot=(t,h)=>`<div class="pot"><h3>${t}</h3>${h}</div>`,risks=(b,s)=>pot(b[s]===S.me?'You risk':`${X.uname(b[s])} risks`,tiles(b[s+'f'],b[s+'c'],s));
const usable=()=>on&&(heldIn||!me()),why=()=>on===false?'Point Down isn’t switched on yet. The host needs to publish the latest security rules in Firebase.':!X.cfg().season&&S.synced?'Point Downs open when the season starts.':'Loading…';
const off=()=>`<h2>Point Down</h2><p class="soft" style="margin-top:12px">${why()}</p>`;
function list(){const l=mineAll(),ok=usable(),bets=known().filter(active),mv=S.moves.filter(x=>x.type==='point').sort((a,b)=>b.at-a.at),t=tied(),sp=spots(S.moves),n=(sp.won[S.me]||0)-(sp.lost[S.me]||0);
 const box=(e,x,y,mx,my,st,btn,hot)=>`<section class="ft ${hot?'hot':''}"><canvas data-f="${esc(x)}|${esc(y)}" ${btn?'':'data-look'} width="216" height="168" role="img" aria-label="${esc(X.fname(x))} and ${esc(X.fname(y))}${btn?' pointing at the floor':''}"></canvas><div><div class="pdv"><div><h3>${esc(X.fname(x))}</h3><small>${mx===S.me?'You':X.uname(mx)}</small></div><b>vs</b><div><h3>${esc(X.fname(y))}</h3><small>${my===S.me?'You':X.uname(my)}</small></div></div><p>${st}</p><small>${esc(e.name)}, ${esc(X.cardWhen(e.date).split('. ')[0])}</small>${btn?`<a class="pdl ${hot?'hot':''}" href="${link(esc(e.id),esc(x),esc(y))}">${btn}</a>`:''}</div></section>`,look=theirs();
 const mineH=l.map(f=>{const b=betFor(f.e.id,f.my,f.his),o=!b&&lastOffer(f);return box(f.e,f.my,f.his,S.me,f.o,b?'Locked in.':!ok?'You’re both in this one.':o?o.f===S.me?'Waiting for their answer.':`${X.uname(f.o)} has pointed down on you.`:'Nobody has pointed down yet.',!ok?'':b?'Open':o?o.f===S.me?'Open':'See what they want':'Point down',b||o&&o.f!==S.me)}).join(''),
  others=bets.filter(b=>!l.some(f=>f.e.id===b.e&&pair(f.my,f.his)===pair(b.am,b.bm))).map(b=>{const s=party(b)?sideOf(b):'a',o=other(s);return box(ev(b.e),b[s+'m'],b[o+'m'],b[s],b[o],verdict(b,ev(b.e),td(),plus,X.slug)?'The result is in. It’s paid out when the host’s page is next open.':'Winner takes it all.','Open',true)}).join('');
 return`<h2>Point Down</h2><p style="margin-top:10px">When your fighter meets another player’s, point at the floor. You each put something up, and the winner takes it all.</p>${ok?'':`<p class="pdw">${why()}</p>`}${me()&&t?`<p class="soft">$${t} of your money is tied up in Point Downs.</p>`:''}${n?`<p class="soft">You have ${Math.abs(n)} ${Math.abs(n)===1?'roster spot':'roster spots'} ${n>0?'more':'fewer'} than usual until the next auction.</p>`:''}
${others?`<h3>In play</h3><div class="fl">${others}</div>`:''}<h3>Your fights</h3>${mineH?`<div class="fl">${mineH}</div>`:`<p class="soft">${me()?'None of your fighters is matched with another player’s right now. When a card puts two of you together, it shows up here.':'You aren’t logged in as one of the league’s players on this device, so you can only look.'}</p>`}
${look.length?`<h3>${me()?'Other players’ fights':'Every fight'}</h3><p class="soft">Only the two players in a fight can point down on it. Once they agree, you can see what’s at stake here.</p><div class="fl" style="margin-top:12px">${look.map(f=>box(f.e,f.x,f.y,f.p,f.q,`Between ${X.uname(f.p)} and ${X.uname(f.q)}.`)).join('')}</div>`:''}
${mv.length?`<h3>Settled</h3><ul class="lst">${mv.map(x=>`<li><span class="nm"><a class="pl" href="${link(esc(x.e),esc(x.am),esc(x.bm))}">${esc(x.amn)} vs ${esc(x.bmn)}</a><small>${x.m?`${X.uname(x.m)} won ${esc(names(x.names,x.c,y=>y))} from ${X.uname(x.l)}`:`${X.uname(x.a)} and ${X.uname(x.b)} got their stakes back`}. ${esc(x.en)}</small></span></li>`).join('')}</ul>`:''}`}
/* what's being built on the open page. It starts from the other player's latest offer, and a new one from them replaces it */
const draft=(f,o)=>{const k=`${f.e.id}/${pair(f.my,f.his)}/${o?.id||''}`;if(D?.k!==k){const s=o?o.f===S.me?'a':'b':'',t=s&&other(s);D={k,af:new Set(o?.p[s+'f']),bf:new Set(o?.p[t+'f']),ac:o?.p[s+'c']||0,bc:o?.p[t+'c']||0}}return D};
const query=f=>({e:f.e.id,a:S.me,b:f.o,am:f.my,bm:f.his,af:[...D.af],bf:[...D.bf],ac:D.ac,bc:D.bc});
/* unchanged from what the other player offered, so it can be agreed as it is */
const asSent=o=>o&&o.f!==S.me&&o.p.ac===D.bc&&o.p.bc===D.ac&&[...o.p.af].sort().join()===[...D.bf].sort().join()&&[...o.p.bf].sort().join()===[...D.af].sort().join();
const room=m=>Math.max(0,spare(m)),DIV=x=>[X.rank(x.id),(x.div||'').toLowerCase()].filter(Boolean).join(', ');
const picker=(k,m,own)=>{const z=X.skin(m);return`<section class="side"><h3 class="${z.cls}" style="background:${z.c}">${z.el}<span>${m===S.me?'You put up':`${X.uname(m)} puts up`}</span></h3><div>${S.sales.filter(x=>x.m===m).sort((a,b)=>(b.id===own)-(a.id===own)||(a.name<b.name?-1:1)).map(x=>{const no=stuck(m,x.id);return`<button type="button" class="man" id="pm-${k}-${esc(x.id)}" data-k="${k}" data-man="${esc(x.id)}" aria-pressed="false" ${no?'disabled':''}>${face(x.id,k)}<span>${esc(x.name)}<small>${no||(x.id===own?'In this fight':esc(DIV(x)))}</small></span></button>`}).join('')}</div><div class="cash"><label for="pc-${k}">Money, up to $${room(m)}</label><div><button type="button" data-c="${k}" data-by="-5" aria-label="Five dollars less">−</button><input id="pc-${k}" data-k="${k}" inputmode="numeric" maxlength="4"><button type="button" data-c="${k}" data-by="5" aria-label="Five dollars more">+</button></div></div></section>`};
const foot=(f,o)=>{const q=query(f),bad=issue(q),any=q.af.length||q.bf.length||q.ac||q.bc,yes=asSent(o);return`<p><b>You risk</b> ${esc(names(q.af,q.ac))}. <b>${X.uname(f.o)} risks</b> ${esc(names(q.bf,q.bc))}.</p><p class="bad" role="status">${any?esc(bad):''}</p><div class="row">${yes?`<button type="button" class="gold" id="pd-yes" data-do="yes" ${bad?'disabled':''}>Accept and lock it in</button>`:`<button type="button" class="gold" id="pd-send" data-do="send" ${bad?'disabled':''}>${o?'Send this instead':'Point down'}</button>`}${o?`<button type="button" id="pd-no" data-do="no">Turn it down</button>`:''}</div>`};
const back='<a class="pl" href="#pointdown">All Point Downs</a>',spotText=(k,w,l)=>k?`<p>${w===S.me?'You gain':X.uname(w)+' gains'} ${k>1?`${k} roster spots`:'a roster spot'} and ${l===S.me?'you lose':X.uname(l)+' loses'} ${k>1?'them':'it'}, until the next auction.</p>`:'';
/* the page for one fight: what goes above and below the picture, the bar at the bottom, and what the two men are doing */
function page(eid,k){const e=ev(eid),b=(e?.bouts||[]).find(x=>pair(X.slug(x.a),X.slug(x.b))===k),mv=S.moves.find(x=>x.id===`b-${eid}_${k}`),bet=mv||(b?betFor(eid,X.slug(b.a),X.slug(b.b)):known().find(x=>x.e===eid&&pair(x.am,x.bm)===k&&x.st!=='undone')),f=b&&!bet?mineIn(e,b):null,top=n=>`<div class="split">${back}<span class="soft">${esc((n||e?.name||'').replace(/^(UFC \d+):.*/,'$1'))}${b?.title?', title fight':''}</span></div>`;
 if(mv){const s=mv.b===S.me?'b':'a',o=other(s),w=mv.w==='back'?null:mv.w,mine=mv.a===S.me||mv.b===S.me,win=w&&(w===s?'a':'b'),t=!mv.m?'Everyone gets their stakes back':mv.m===S.me?'You take everything':`${X.uname(mv.m)} takes everything`;
  return{top:top(mv.en),ring:{x:mv[s+'m'],y:mv[o+'m'],b,o:{state:'on',end:win||'draw',win,how:b?.res?.m||''}},h:`<h2>${t}</h2>${mv.m?`${pot(mv.m===S.me?'You won':mv.l===S.me?'You lost':`${X.uname(mv.m)} won`,tiles(mv.men,mv.c,s,mv.names))}<p>${mv.m===S.me?'It’s all yours now, to trade, drop or spend.':`It belongs to ${X.uname(mv.m)} now.`}${mv.men.length?` Points scored up to that night stay with ${mv.l===S.me?'you':X.uname(mv.l)}.`:''}</p>${spotText(mv.men.length,mv.m,mv.l)}`:`<p>${b?.res?.w?'There was no winner':'The fight didn’t happen'}, so nothing changes hands.</p>`}${mine?'':`<p class="soft">${X.uname(mv.a)} and ${X.uname(mv.b)} pointed down on ${esc(mv.amn)} vs ${esc(mv.bmn)}.</p>`}`}}
 if(bet){const s=party(bet)?sideOf(bet):'a',o=other(s),go=b&&e&&begun(e)?live(e,b):null,r=e&&verdict(bet,e,td(),plus,X.slug),p=party(bet),w=r==='a'||r==='b'?(r===s?'a':'b'):null;
  return{top:top(),ring:{x:bet[s+'m'],y:bet[o+'m'],b,o:r?{state:'on',end:w||'draw',win:w,how:b?.res?.m||''}:{state:go&&go.state==='on'?'on':'',point:go&&go.state==='on'?'go':'hold'}},h:`<h2>${r?'The result is in':go&&go.state!=='up'?'The fight is on':'Locked in'}</h2><p>${r?`${w?`${bet[r]===S.me?'You take':X.uname(bet[r])+' takes'} everything.`:'Everyone gets their stakes back.'} It’s paid out when the host’s page is next open.`:p?`Nobody can back out now. The fighters below can’t be traded or dropped, and the money can’t be spent.`:`${X.uname(bet.a)} and ${X.uname(bet.b)} pointed down. The winner takes everything.`}</p><div class="two">${risks(bet,s)}${risks(bet,o)}</div>`}}
 if(!f||!b||b.res?.w||!opened(e))return{top:top(),h:`<h2>Point Down</h2><p>${!b?'That fight isn’t on the card.':b.res?.w||!opened(e)?'It’s too late to point down on this fight. That closes when the card’s first fight starts.':'Only the two players whose fighters are in it can point down on this fight.'}</p>`};
 const o=lastOffer(f),wait=o?.f===S.me;draft(f,o);
 return{top:top(),ring:{x:f.my,y:f.his,b,o:{state:'',point:'hold'}},wait,f,o,h:wait?`<h2>${esc(last(f.my))} vs ${esc(last(f.his))}</h2><p>You pointed down. Waiting for ${X.uname(f.o)} to answer.</p><div class="two">${pot('You risk',tiles(o.p.af,o.p.ac,'a'))}${pot(`${X.uname(f.o)} risks`,tiles(o.p.bf,o.p.bc,'b'))}</div><div class="row"><button type="button" id="pd-off" data-do="no">Take it back</button></div>`
  :`<h2>${esc(last(f.my))} vs ${esc(last(f.his))}</h2><p>${o?`${X.uname(f.o)} has pointed down on you. Accept it as it is, or change it and send it back.`:`Pick what each of you puts up. ${X.uname(f.o)} can accept it or ask for something else.`} Closes at ${esc(X.shutText(e))}.</p><p class="soft">Lose a fighter and his roster spot goes too, until the next auction. Once it’s agreed, the whole league can see it.</p><div class="two">${picker('a',S.me,f.my)}${picker('b',f.o,f.his)}</div>`}}

/* ---- pictures ---- */
const still=matchMedia('(prefers-reduced-motion:reduce)').matches,natOf=id=>{const f=X.info(id);return f?.nat||f?.born||''};
/* a head and shoulders cut from the arcade figure */
const bust=c=>{const id=c.dataset.b,g=c.getContext('2d'),h=root.LOOKS?.[id]?.h||1;c.width=c.height=44;g.imageSmoothingEnabled=false;if(c.dataset.s==='b'){g.translate(44,0);g.scale(-1,1)}g.drawImage(Faceoff.sprite(id,c.dataset.s,''),30,Math.max(0,Math.round(113-100.5*h)),42,44,0,0,42,44)};
let cage=null,ticking=false,tick=0,lastT=0;const warm=new Set;
const floor=()=>{if(cage)return cage;cage=document.createElement('canvas');cage.width=216;cage.height=168;const g=cage.getContext('2d'),r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};r('#241650',0,0,216,168);r('#0e0828',0,74,216,52);for(let v=74;v<126;v++)for(let u=0;u<216;u++)if((u+v)%8===0||(u-v+800)%8===0)r('#453a86',u,v,1,1);r('#cfc5e0',0,126,216,42);r('#a99cc4',0,126,216,2);for(let i=-6;i<7;i++){r('#e2263c',108+i*2,155+Math.round(i*.8),3,2);r('#e2263c',108-i*2,155+Math.round(i*.8),3,2)}return cage};
/* both men on the list jab at the floor, round and round. Each pose is drawn once, one a tick, and he holds still until his are ready */
const jabs=()=>{let drew=false;const pose=(id,k)=>{for(let i=3;i>=0;i--)if(!warm.has(id+k+i)){if(!drew||i===3){drew=true;Faceoff.sprite(id,k,'point'+i);warm.add(id+k+i)}return'point3'}return still?'point3':Faceoff.jab(tick,k)};
 for(const c of $('pd').querySelectorAll('canvas[data-f]')){const q=c.getBoundingClientRect();if(c._p&&(q.bottom<0||q.top>innerHeight))continue;c._p=1;const g=c.getContext('2d'),[x,y]=c.dataset.f.split('|'),at=(id,k)=>'look'in c.dataset?'':pose(id,k);g.imageSmoothingEnabled=false;g.drawImage(floor(),0,0);g.drawImage(Faceoff.sprite(x,'a',at(x,'a')),17,11);g.save();g.translate(216,0);g.scale(-1,1);g.drawImage(Faceoff.sprite(y,'b',at(y,'b')),17,11);g.restore()}};
const loop=n=>{if($('pd').hidden||!$('pd').querySelector('canvas[data-f]')){ticking=false;return}requestAnimationFrame(loop);if(n-lastT<72)return;lastT=n;tick++;jabs()};
const paint=()=>{if(!root.Faceoff)return;for(const c of $('pd').querySelectorAll('canvas[data-b]'))if(!c._p){c._p=1;bust(c)}if($('pd').querySelector('canvas[data-f]')){jabs();if(!still&&!ticking){ticking=true;requestAnimationFrame(loop)}}};
/* the pickers are only redrawn when a team changes, so choices are put back on them here */
const marks=()=>{for(const b of $('pd').querySelectorAll('[data-man]'))b.setAttribute('aria-pressed',D[b.dataset.k+'f'].has(b.dataset.man));for(const k of['a','b']){const i=$('pc-'+k);if(i&&document.activeElement!==i)i.value=D[k+'c']}};

let cur=null;
/* the tap-again on Accept only counts for the offer it was pressed on */
const disarm=()=>{clearTimeout(armT);if(arm){arm='';$('pd-f')._h=null}};
function show(){if(!X||document.body.dataset.view!=='pointdown')return;const[,e,k]=location.hash.slice(1).split('/').map(decodeURIComponent),p=!S.synced||!X.cfg().season?{h:off()}:!e||!k?{h:list()}:usable()?page(e,k):{h:off()};cur=p;
 X.put('pd-t',p.top||'');X.put('pd-b',p.h);const c=$('pd-c');c.hidden=!p.ring;if(p.f&&!p.wait){marks();bar()}else{$('pd-f').hidden=true;D=null}
 if(p.ring){const r=p.ring,o={a:{id:r.x,nat:natOf(r.x)},b:{id:r.y,nat:natOf(r.y)},champ:!!r.b?.title,...r.o},key=[e,k].join(),sig=JSON.stringify(o);c.setAttribute('aria-label',`${X.fname(r.x)} and ${X.fname(r.y)}${r.o.point?' pointing at the floor':''}`);if(drawn!==key+sig||!c._on){const fresh=!drawn.startsWith(key);drawn=key+sig;c._on=1;root.Faceoff?.show(c,o,fresh)}}else{drawn='';c._on=0}
 paint()}
const bar=()=>{if(!cur?.f)return;$('pd-f').hidden=false;if(arm&&arm===cur.o?.id)return;disarm();X.put('pd-f',foot(cur.f,cur.o))};
/* saving */
const msg=(o,id)=>X.db().doc(`dms/${X.pairOf(S.me,o)}/msgs/${id}`);
const send=()=>{const{f,o}=cur,q=query(f),bad=issue(q);if(bad)return X.toast(bad);X.run(async()=>{const{a,b,...p}=q;if(o)await msg(f.o,o.id).update({st:'no'}).catch(e=>{if(e.code!=='permission-denied')throw e});await msg(f.o,X.rid()).set({f:S.me,at:X.nowMs(),x:'',p:{s:X.sid(),...p}});X.toast(`Sent. ${X.mname(f.o)} can accept it or change it`)})};
const agree=()=>{const{f,o}=cur,p=o.p,q={...p,a:o.f,b:S.me},bad=issue(q);if(bad)return X.toast(bad);X.run(async()=>{const bet={...p,pair:X.pairOf(o.f,S.me),msg:o.id,a:o.f,b:S.me,at:X.nowMs()},id=betId(p.s,p.am,p.bm),key=p.e+'/'+id;
  try{await X.batch([[`bets/${p.e}/l/${id}`,bet],...['a','b'].map(k=>['held/'+bet[k],{f:League.union(menOf(bet,k)),b:League.union([key]),e:p.e,id},true])])}
  catch(e){if(e.code!=='permission-denied')throw e;return X.toast(`That can’t be locked in. Ask ${X.mname(f.o)} to send a new offer.`)}mine[key]=bet;X.toast('Locked in. Point down.');X.draw();scrollTo(0,0)})};

function click(e){const t=e.target.closest('button');if(!t||t.disabled||!cur)return;const d=t.dataset;
 if(d.man){const s=D[d.k+'f'];s.has(d.man)?s.delete(d.man):s.add(d.man);disarm();marks();return bar()}
 if(d.c){const m=d.c==='a'?S.me:cur.f.o;D[d.c+'c']=Math.max(0,Math.min(room(m),D[d.c+'c']+ +d.by));disarm();$('pc-'+d.c).value=D[d.c+'c'];return bar()}
 if(d.do==='send')return send();
 if(d.do==='yes'){if(arm===cur.o.id){disarm();return agree()}arm=cur.o.id;t.textContent='No backing out. Tap again';armT=setTimeout(()=>{disarm();bar()},4000);return}
 if(d.do==='no'){const{o,f}=cur,p=o.p,k=o.f===S.me;return X.run(async()=>{await msg(f.o,o.id).update({st:k?'off':'no'});X.toast(k?'Taken back':'Turned down. Either of you can still point down until the card starts');
  /* his own terms stay filled in, ready to change */
  if(k){D={k:`${f.e.id}/${pair(f.my,f.his)}/`,af:new Set(p.af),bf:new Set(p.bf),ac:p.ac,bc:p.bc};show()}})}}
const CSS=`#pd>*+*{margin-top:14px}#pd h2+p{margin-top:8px}#pd-b h3{margin:26px 0 12px}#pd-b p+p{margin-top:8px}
#pd canvas{image-rendering:pixelated;display:block}#pd-c{border:3px solid #ffc93c;width:100%;max-width:560px;margin-inline:auto;height:auto;background:#140c32}#pd-c[hidden]{display:none}
#pd .fl{display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,380px),1fr));gap:16px}.ft{background:var(--card);border:3px solid var(--line);display:grid;align-content:start}.ft.hot{border-color:#ffc93c}.ft>div{padding:14px;display:grid;gap:10px}.ft canvas{width:100%;height:auto}
#pd .pdv{display:grid;grid-template-columns:minmax(0,1fr) auto minmax(0,1fr);gap:10px;align-items:start}#pd .pdv>:last-child{text-align:right}#pd .pdv h3{margin:0;font-size:26px;line-height:1.15}#pd .ft small,.man small{display:block;color:var(--soft);font-size:18px;line-height:1.15}
.pdl{display:inline-flex;align-items:center;justify-content:center;min-height:46px;border:3px solid var(--soft);background:#0d0820;color:var(--ink);padding:6px 14px;font-weight:600;text-decoration:none;box-shadow:inset -3px -3px 0 #0006}.pdl.hot,#pd button.gold{background:#ffc93c;color:#0d0820;border-color:transparent}
#pd .two{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:12px;margin-top:14px}#pd .side{background:var(--card);border:3px solid var(--line);align-self:start}#pd .side>h3{margin:0;padding:10px;font-size:24px;min-height:52px}
.man{display:flex;gap:8px;align-items:center;width:100%;text-align:left;border:0;border-top:2px solid var(--line);background:none;box-shadow:none;padding:6px 8px;font-weight:400;line-height:1.1;min-height:62px;overflow-wrap:anywhere}.man:active:not(:disabled){transform:none}.man canvas{flex:none;width:44px;height:44px;background:#0d0820;border:2px solid var(--line)}.man span{flex:1;min-width:0}.man[aria-pressed=true]{background:#5a3d0c}.man[aria-pressed=true] canvas{border-color:#ffc93c}.man[aria-pressed=true] small{color:#ffe2a0}
#pd .cash{display:grid;gap:6px;border-top:2px solid var(--line);padding:10px}#pd .cash>div{display:grid;grid-template-columns:44px minmax(0,1fr) 44px}#pd .cash button{padding:0}#pd .cash input{width:100%;text-align:center;border-inline:0;padding:4px 0;font-size:26px}
.pot{border:3px solid #ffc93c;background:#2c1c0c;padding:14px;margin-top:14px}#pd .two .pot{margin:0}#pd .pot h3{margin:0 0 10px}.pot ul{list-style:none;margin:0;padding:0;display:flex;flex-wrap:wrap;gap:10px}.pot li{display:flex;gap:8px;align-items:center;background:#0d0820;padding:4px 12px 4px 4px;min-height:52px;line-height:1.1}.pot li.m{padding-left:12px;font-size:28px;color:#ffc93c}.pot canvas{width:44px;height:44px}.pot+p{margin-top:12px}
.pdw{border-left:6px solid #ffc93c;background:var(--card);padding:10px 14px}#pd-f{position:sticky;bottom:0;z-index:3;background:#0d0820;border:3px solid #ffc93c;padding:12px;display:grid;gap:8px}#pd-f[hidden]{display:none}#pd-f .bad{color:#ffb0a0}#pd-f .bad:empty{display:none}
.pdb{min-height:40px;padding:2px 10px;margin-top:6px;font-size:18px;line-height:1.1}.pdb.hot{background:#ffc93c;color:#0d0820;border-color:transparent}
@media(max-width:480px){.man{padding:6px;gap:6px;font-size:19px}.man small{font-size:17px}.man canvas{width:36px;height:36px}#pd .side>h3{font-size:21px}#pd-f{padding:10px;font-size:19px}}`;
const update=()=>{if(!S.synced)return;if(on===null){if(Date.now()>checkAt){checkAt=Date.now()+3e4;check().then(X.draw,()=>{})}}else if(on){listen();watch();tidy()}show()};
root.PointDown={...api,
 init(x){X=x;({S,$,esc}=x);$('pd').innerHTML=`<style>${CSS}</style><div id="pd-t"></div><canvas id="pd-c" width="216" height="168" role="img" hidden></canvas><div id="pd-b"></div><div id="pd-f" hidden></div>`;$('pd').addEventListener('click',click);
  $('pd').addEventListener('input',e=>{const i=e.target;if(!i.dataset.k||!D)return;i.value=i.value.replace(/\D/g,'');D[i.dataset.k+'c']=+i.value||0;disarm();bar()});$('pd').addEventListener('focusin',e=>{if(e.target.matches?.('.cash input'))e.target.select()});
  addEventListener('hashchange',disarm);
  /* a card starting is what opens its bets, and nothing else on the page changes then */
  setInterval(()=>{if(on===false&&!document.hidden&&document.body.dataset.view==='pointdown')check().then(()=>{if(on)X.draw()},()=>{});if(on&&S.synced&&!document.hidden&&S.events.some(e=>!cards[e.id]&&e.date>=plus(td(),-2)&&begun(e)))load().catch(()=>{})},2e4)},
 update,show,load,loaded,due,hold,pay,undo,clash,free:()=>me()&&on?free():null,news,card,chip,moveText,
 /* whether the face-off should show both men pointing */
 pose:(e,b)=>{const x=on&&betFor(e.id,X.slug(b.a),X.slug(b.b));return!!x&&active(x)},on:()=>on};
})(typeof window!=='undefined'?window:globalThis);
