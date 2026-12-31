/* The trophy cabinet on each profile. Draws the trophies from scratch and decides who has earned which.
   index.html works out the numbers: career(id) for each player, from the league's own results */
(()=>{
const W=40,H=46,R=Math.round,INK='#0d0820';
const METAL={gold:['#8a5a10','#e0a91f','#ffd95a','#fff6c9'],silver:['#4f5878','#9aa7c4','#d5dff2','#ffffff'],bronze:['#6b3014','#b8652e','#e79a5c','#ffdcb0']};
let s,D,M,L,Hi;
const r=(x,y,w,h,c)=>{s.fillStyle=c;s.fillRect(x,y,w,h)};
const el=(cx,cy,rx,ry,c)=>{s.fillStyle=c;for(let y=Math.ceil(-ry);y<=ry;y++){const w=R(rx*Math.sqrt(Math.max(0,1-(y/ry)**2)));if(w)s.fillRect(R(cx-w),R(cy+y),w*2,1)}};
const pg=(c,...p)=>{s.fillStyle=c;const ys=p.map(q=>q[1]);for(let y=Math.min(...ys);y<Math.max(...ys);y++){const xs=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length],m=y+.5;if((a[1]<=m)!==(b[1]<=m))xs.push(a[0]+(m-a[1])/(b[1]-a[1])*(b[0]-a[0]))});xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)s.fillRect(R(xs[i]),y,R(xs[i+1])-R(xs[i]),1)}};
/* rows of characters: D M L H are the metal's shades, k is ink, other letters are set per drawing */
const px=(x,y,rows,x2={})=>rows.forEach((t,j)=>[...t].forEach((c,i)=>{const k={D,M,L,H:Hi,k:INK,...x2}[c];if(k)r(x+i,y+j,1,1,k)}));
const star=(cx,cy,q,c)=>pg(c,...Array.from({length:10},(_,i)=>{const a=-Math.PI/2+i*Math.PI/5,z=i%2?q*.45:q;return[cx+Math.cos(a)*z,cy+Math.sin(a)*z]}));
/* everything stands on y 34, where the base starts */
const ART={
champ(){for(const d of[0,1]){const x=d?28:4;r(x,6,8,2,M);r(d?34:4,6,2,9,M);r(d?32:6,14,2,2,M);r(d?29:8,16,3,2,D)}pg(M,[9,3],[31,3],[30,15],[25,22],[15,22],[10,15]);pg(L,[9,3],[18,3],[17,21],[15,21],[10,15]);r(12,5,2,9,Hi);r(8,2,24,2,Hi);r(27,5,2,10,D);star(21,12,6,Hi);r(18,22,4,7,M);r(18,22,1,7,Hi);r(21,22,1,7,D);r(14,29,12,2,L);r(12,31,16,3,M)},
cut(){px(10,3,['.....HHHHHHHHH......','...HHLLLLLLLLLLM....','..HLLLLLLLLLLLLLMD..','.HLLLLLLMMMLLLLLLMD.','.HLLLLMD...DLLLLLMD.','HLLLLMD.....DLLLLLMD','HLLLLMD.....DLLLLLMD','DMMMMMD.....DLLLLLMD','............HLLLLMD.','...........HLLLLLMD.','.........HHLLLLLMD..','........HLLLLLMMD...','.......HLLLLMDD.....','.......HLLLMD.......','.......HLLLMD.......','.......HLLLMD.......','.......DMMMDD.......','....................','........HHHH........','.......HLLLLM.......','.......HLLLLM.......','.......HLLLMM.......','........MMMM........']);r(16,28,8,2,D);r(13,30,14,4,M);r(13,30,14,1,L)},
ko(){r(17,1,6,4,L);r(17,1,2,4,Hi);r(18,5,4,2,D);pg(M,[29,5],[33,9],[31,11],[27,7]);el(20,20,14,13,D);el(20,19,14,13,M);el(19,19,13,12,L);el(20,20,11,10,'#fff8e6');for(const[x,y]of[[19,11],[19,27],[10,19],[28,19]])r(x,y,2,2,INK);pg('#e2263c',[22,11],[15,21],[19,21],[17,29],[26,18],[21,18],[24,11]);r(15,32,10,2,M)},
streak(){pg(M,[21,1],[26,8],[27,13],[30,9],[33,18],[32,26],[27,33],[13,33],[8,26],[7,18],[11,11],[13,16],[17,10],[18,5]);pg('#c2342a',[21,6],[24,12],[26,17],[29,14],[31,20],[30,26],[26,32],[14,32],[10,26],[10,16],[14,19],[18,13]);pg('#ff8b4a',[21,11],[25,20],[28,22],[27,28],[25,32],[15,32],[12,26],[13,21],[16,21],[18,16]);pg(L,[20,18],[23,20],[26,24],[24,32],[16,32],[14,26],[17,22]);pg(Hi,[20,23],[22,27],[21,32],[18,32],[17,28])},
night(){el(19,18,15,15,L);el(17,18,13,13,Hi);el(19,18,13,14,L);for(const[x,y]of[[8,18],[11,25],[10,12],[17,29]]){r(x,y,3,2,M);r(x,y,2,1,D)}s.globalCompositeOperation='destination-out';el(26,14,12,12,'#000');s.globalCompositeOperation='source-over';star(27,13,8,M);star(26,12,6,Hi);r(17,32,6,2,D)},
star(){const c=L;el(20,7,4,5,c);r(17,3,3,4,Hi);r(18,11,4,3,M);pg(c,[13,13],[27,13],[25,23],[15,23]);r(15,14,3,7,Hi);r(23,15,2,7,M);r(18,17,4,1,D);r(18,20,4,1,D);pg(c,[14,13],[10,16],[5,8],[7,3],[11,3],[10,8]);pg(M,[26,13],[30,16],[35,8],[33,3],[29,3],[30,8]);r(5,1,6,5,'#e2263c');r(29,1,6,5,'#e2263c');r(6,1,2,2,'#ff8a80');r(30,1,2,2,'#ff8a80');r(14,22,12,5,'#2f62ff');r(14,22,12,1,Hi);r(14,27,5,7,c);r(21,27,5,7,M);r(14,27,2,7,Hi)},
buy(){pg(M,[14,2],[26,2],[24,9],[16,9]);r(17,2,2,6,L);r(22,2,1,6,D);r(14,9,12,2,'#e2263c');el(20,22,14,12,D);el(19,22,13,12,M);el(17,20,9,9,L);r(11,15,3,6,Hi);px(15,14,['....kk....','..kkkkkk..','.kkkkkkkk.','.kk.kk.kk.','.kk.kk....','.kkkkkkk..','..kkkkkkk.','....kk.kk.','.kk.kk.kk.','.kkkkkkkk.','..kkkkkk..','....kk....']);r(9,32,22,2,D)},
wins(){r(14,22,13,12,'#fff8e6');r(14,25,13,1,'#bdb0a0');r(14,29,13,1,'#bdb0a0');r(23,22,4,12,'#d8cdbb');pg(M,[9,8],[13,3],[27,3],[31,8],[31,19],[27,23],[13,23],[9,18]);pg(L,[10,8],[13,4],[24,4],[27,8],[26,15],[12,15]);r(13,5,7,2,Hi);r(12,8,2,5,Hi);for(const x of[16,21,26])r(x,8,1,7,D);pg(L,[7,13],[17,13],[20,16],[20,20],[9,20],[7,17]);r(9,14,7,1,Hi);r(9,19,11,1,D)},
fin(){const b=(q,z,c)=>pg(c,...Array.from({length:24},(_,i)=>{const a=i*Math.PI/12,k=i%2?z:q*(i%4?.88:1);return[20+Math.cos(a)*k*1.12,17+Math.sin(a)*k]}));b(17,11,M);b(14,9,L);r(8,11,24,12,INK);px(14,13,['HH..HH..HHHH','HH.HH..HHHHHH','HHHH...HH..HH','HHH....HH..HH','HHHH...HH..HH','HH.HH..HHHHHH','HH..HH..HHHH.']);r(17,31,6,3,D)},
title(){pg('#6b2436',[0,9],[12,7],[12,24],[0,20]);pg('#6b2436',[40,9],[28,7],[28,24],[40,20]);r(0,9,40,1,'#9c3a50');for(const x of[1,32]){r(x,10,7,9,D);r(x,10,6,8,M);r(x+1,11,4,5,L);r(x+1,11,2,2,Hi)}pg(D,[15,1],[26,1],[32,8],[32,23],[26,30],[15,30],[9,23],[9,8]);pg(M,[15,2],[25,2],[30,8],[30,22],[25,28],[15,28],[10,22],[10,8]);pg(L,[16,4],[24,4],[28,9],[28,21],[24,26],[16,26],[12,21],[12,9]);r(16,4,8,1,Hi);r(13,9,1,9,Hi);star(20,15,8,'#e2263c');star(20,15,4,Hi);r(16,30,8,4,D)},
dog(){pg(D,[5,4],[13,3],[14,17],[8,21],[4,15]);pg(D,[35,4],[27,3],[26,17],[32,21],[36,15]);pg(M,[12,3],[28,3],[31,11],[30,20],[25,26],[15,26],[10,20],[9,11]);pg(L,[13,4],[20,4],[20,24],[15,24],[11,19],[10,11]);r(13,10,4,4,Hi);r(24,10,4,4,Hi);r(14,11,3,3,INK);r(24,11,3,3,INK);el(20,20,7,6,Hi);r(17,15,6,4,INK);r(18,15,2,1,'#8b8fa8');r(19,19,2,3,INK);r(16,22,8,1,INK);r(18,23,5,4,'#ff6b7a');r(12,27,16,3,'#e2263c');r(18,28,4,5,L);r(13,30,14,4,M)},
bonus(){pg('#2563eb',[11,17],[19,19],[15,34],[11,30],[6,32]);pg('#e2263c',[29,17],[21,19],[25,34],[29,30],[34,32]);const q=Array.from({length:32},(_,i)=>{const a=i*Math.PI/16,z=i%2?11:13;return[20+Math.cos(a)*z*1.05,13+Math.sin(a)*z]});pg(M,...q);el(20,13,9,9,L);el(20,13,7,7,M);star(20,13,7,Hi);r(17,31,6,3,D)},
ppv(){for(let i=0;i<7;i++){r(18-i,8-i,2,1,L);r(20+i,8-i,2,1,L)}r(11,0,3,3,'#e2263c');r(26,0,3,3,'#e2263c');r(3,9,34,22,D);r(3,9,33,20,M);r(4,10,31,2,L);r(6,13,21,14,INK);r(7,14,19,12,'#4fd6e8');r(7,14,19,3,'#a8f1fa');r(14,18,3,7,'#8a1fa0');r(13,16,4,3,'#ffc93c');r(17,19,3,2,'#8a1fa0');r(20,20,3,5,'#e2263c');r(20,17,3,3,'#f6d2b0');el(31,16,2,2,Hi);el(31,22,2,2,Hi);r(8,31,5,3,D);r(27,31,5,3,D)},
card(){for(const[y,x]of[[27,8],[21,10],[15,7]]){r(x,y,24,6,D);r(x,y,24,4,M);r(x+1,y,8,2,L);for(const a of[2,9,16])r(x+a+1,y+1,4,4,'#fff8e6')}el(23,9,10,8,D);el(22,8,10,8,L);el(22,8,7,5,M);px(19,4,['..kk..','.kkkkk','kkk...','.kkkk.','...kkk','kkkkk.','..kk..']);r(9,33,22,1,D)},
shop(){for(const x of[14,24])r(x,3,2,8,D);r(14,2,12,2,D);pg(D,[8,9],[33,9],[35,34],[6,34]);pg(M,[8,9],[31,9],[33,33],[7,33]);pg(L,[8,9],[14,9],[13,33],[7,33]);r(8,9,24,2,Hi);pg('#4fd6e8',[23,13],[13,23],[19,23],[16,31],[28,20],[21,20],[25,13]);pg('#d9fbff',[23,13],[15,22],[18,22],[24,14])},
deal(){pg(D,[4,12],[24,12],[24,6],[37,15],[24,23],[24,18],[4,18]);pg(L,[4,10],[24,10],[24,4],[36,13],[24,21],[24,16],[4,16]);r(4,10,20,2,Hi);pg(INK,[36,25],[16,25],[16,18],[3,27],[16,35],[16,31],[36,31]);pg(M,[36,23],[17,23],[17,18],[4,26],[17,34],[17,29],[36,29]);r(17,23,19,2,L);r(17,28,19,1,D)}
};
const cache={};
/* kind: a trophy above. metal: gold, silver, bronze, or nothing for the dark outline of one still to win */
const url=(kind,metal)=>{const key=kind+metal;if(cache[key])return cache[key];const mk=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return[c,c.getContext('2d')]},[a,g]=mk(),[o,x]=mk();s=g;[D,M,L,Hi]=METAL[metal||'gold'];
 ART[kind]();r(9,34,22,3,M);r(9,34,22,1,Hi);r(9,36,22,1,D);r(6,37,28,7,'#2a1626');r(6,37,28,1,'#5a3448');r(14,39,12,3,metal?L:M);r(14,41,12,1,D);
 if(!metal){const t=mk(),q=t[1];q.drawImage(a,0,0);q.globalCompositeOperation='source-in';q.fillStyle='#5a4ca0';q.fillRect(0,0,W,H);for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])x.drawImage(t[0],i,j);q.fillStyle='#241a52';q.fillRect(0,0,W,H);x.drawImage(t[0],0,0)}
 else{const t=mk(),q=t[1];q.drawImage(a,0,0);q.globalCompositeOperation='source-in';q.fillStyle=INK;q.fillRect(0,0,W,H);for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]])x.drawImage(t[0],i,j);x.drawImage(a,0,0)}
 return cache[key]=o.toDataURL()};

/* ---- who has earned what ---- */
const n=(v,one,many=one+'s')=>`${v} ${v===1?one:many}`,ord=v=>v+(v%100>10&&v%100<14?'th':['th','st','nd','rd'][v%10]||'th');
const secs=t=>{const m=/^(\d+):(\d\d)$/.exec(t||'');return m?+m[1]*60+ +m[2]:null};
/* earlier round first, then the clock. A knockout with no time saved counts as the end of its round */
const speed=k=>k.r*1000+(secs(k.t)??999),fastest=l=>l.filter(k=>k?.r).sort((a,b)=>speed(a)-speed(b))[0]||null;
const when=k=>`Round ${k.r}${k.t?`, ${k.t}`:''}`;
/* where a value comes in the league, from 1. Ties share the better place, and players with nothing aren't counted.
   First is gold, second is silver and anyone lower is bronze */
const place=(v,l)=>v===null?0:1+l.filter(x=>x!==null&&x>v).length,medal=n=>['gold','silver'][n-1]||(n?'bronze':''),some=v=>v>0?v:null;
const PLACES='First in the league is gold, second is silver and third is bronze.';
/* ranked trophies: the medal is your place in the league. After the name: what it measures, then
   key: a number that puts players in order, higher is better, or null for nothing yet. text: on the shelf. about: more, when tapped */
const played=c=>(c.games||0)+(c.trivia||0)+(c.sprawl||0)+(c.throw||0);
const REC=[
['cut','Daily games','Times first across all the games: by the day up to 15 January 2027, then by the week. If that’s level, the most league points from them.',c=>some((c.sets||0)*1e5+played(c)),c=>c.sets?n(c.sets,'win'):n(played(c),'pt'),c=>`${n(c.sets||0,'win')}, ${n(played(c),'league point')} from the games.`,c=>`${n(c.sets||0,'win')}, ${n(played(c),'pt')}`],
['ko','Fastest KO','The fastest knockout by a fighter you owned on the night.',c=>c.fast?-speed(c.fast):null,c=>c.fast.t?`R${c.fast.r}, ${c.fast.t}`:`Round ${c.fast.r}`,c=>`${c.fast.name}, ${when(c.fast).toLowerCase()}${c.fast.ev?`, at ${c.fast.ev}`:''}.`],
['streak','Win streak','The longest run of wins, two or more, that one of your fighters has been on.',c=>c.streak?.n||null,c=>`${c.streak.n} wins`,c=>`${c.streak.name} won ${c.streak.n} in a row.`],
['night','Best night','The most points your team has scored from one card.',c=>some(c.night?.n),c=>n(c.night.n,'pt'),c=>`${n(c.night.n,'point')} at ${c.night.name}.`],
['star','Star man','The most points one fighter has earned you in a season.',c=>some(c.best?.v),c=>n(c.best.v,'pt'),c=>`${c.best.name} earned ${n(c.best.v,'point')} in a season.`],
['buy','Big spender','The total you’ve paid for fighters, in the draft and the market.',c=>some(c.spent),c=>`$${c.spent}`,c=>c.big?`Dearest fighter: ${c.big.name}, $${c.big.v}.`:'']];
/* milestones: the totals that earn bronze, silver and gold */
const MILE=[
['wins','Wins',[5,25,75],'Wins by your fighters',c=>c.w,c=>{const t=c.w+c.l+c.d;return t?`Record: ${c.w}-${c.l}${c.d?'-'+c.d:''}, ${Math.round(c.w/t*100)}% won.`:''}],
['fin','Finishes',[3,12,40],'Knockouts and submissions by your fighters',c=>c.fin,c=>c.fin?`${c.r1} in the first round.`:''],
['title','Title wins',[1,3,10],'Title fights won by your fighters',c=>c.title],
['dog','Underdogs',[2,8,25],'Wins by your fighters as underdogs',c=>c.dog],
['bonus','Bonuses',[2,8,25],'Fight night bonuses won by your fighters',c=>c.bonus],
['ppv','PPV picks',[20,75,250],'Points from your PPV picks',c=>c.ppv],
['card','Card money',[3,10,30],'Card money picks you’ve won',c=>c.hits,c=>c.bets?`${c.hits} of ${n(c.bets,'pick')} won, for ${[c.cash&&'$'+c.cash,c.card&&n(c.card,'point')].filter(Boolean).join(' and ')||'nothing yet'}.`:''],
['shop','Shop',[10,40,120],'Points won with boosts and bounties',c=>c.shop+(c.shoplost||0),c=>c.shoplost?`${n(c.shoplost,'point')} lost on ones that failed.`:''],
['deal','Deals',[3,10,30],'Market signings and trades',c=>c.signs+c.trades,c=>c.signs+c.trades?`${n(c.signs,'signing')} and ${n(c.trades,'trade')}.`:'']];
const TIER=['bronze','silver','gold'];
const LIST=[
 {k:'champ',name:'Champion',how:'Seasons won, then your best finish. Finish first for gold, second for silver or third for bronze.',key:c=>c.fin1?(c.champ||0)*1e3+99-c.fin1.pos:null,get(c){const f=c.fin1,m=c.champ?'gold':f?TIER[3-f.pos]||'':'';return{m,v:c.champ?n(c.champ,'title'):f?ord(f.pos):'',about:f?`Best finish: ${ord(f.pos)} of ${f.of}, ${f.name}.`:'No season has finished yet.',cmp:c.champ?n(c.champ,'title'):f?`${ord(f.pos)} of ${f.of}`:''}}},
 ...REC.map(([k,name,what,key,text,about,cmp])=>({k,name,how:`${what} ${PLACES}`,rec:true,key,get(c,all){const v=key(c);if(v===null)return{m:'',v:'',about:'',cmp:''};return{m:medal(place(v,all.map(key))),v:text(c),about:about(c),cmp:(cmp||text)(c)}}})),
 ...MILE.map(([k,name,at,what,val,about])=>({k,name,how:`${what}. ${at[0]} is bronze, ${at[1]} is silver and ${at[2]} is gold.`,key:c=>some(val(c)),get(c){const v=val(c),i=at.filter(x=>v>=x).length;return{m:TIER[i-1]||'',v:i?String(v):`${Math.max(0,v)} of ${at[0]}`,about:about?.(c)||'',cmp:String(v),next:i<3?{v:Math.max(0,v),of:at[i],m:TIER[i]}:null}}}))];
/* everyone in order for one trophy, best first. Players with nothing yet come last */
const ranked=(t,players)=>{const all=players.map(p=>p.c),keys=all.map(t.key),low=k=>k===null?-Infinity:k;return players.map((p,i)=>({p,key:keys[i],at:place(keys[i],keys),g:t.get(p.c,all)})).sort((a,b)=>low(b.key)===low(a.key)?0:low(b.key)-low(a.key))};
/* players: everyone to compare with, each {id, name, font, pic, c}, where c is career(id). me: whose cabinet it is. sel: the trophy that's open */
const html=({players,me,sel,esc})=>{const all=players.map(p=>p.c),own=players.find(p=>p.id===me),got=LIST.map(t=>({t,...t.get(own.c,all)})),num=m=>got.filter(g=>g.m===m).length;
 const open=({t,m,v,about,next})=>{const l=ranked(t,players),mine=l.find(x=>x.p.id===me),joint=l.filter(x=>x.at===mine.at).length>1;return`<div class="tcd" id="tc-open"><img src="${url(t.k,m)}" alt="" width="${W*3}" height="${H*3}"><div><h4>${t.name}</h4><p class="tcm ${m}">${m?`${m[0].toUpperCase()+m.slice(1)}${t.rec&&players.length>1?`, ${joint?'joint ':''}${ord(mine.at)} in the league`:''}`:'Not won yet'}</p>${about?`<p>${esc(about)}</p>`:''}${next?`<p class="tcp"><span class="tcb"><i style="width:${Math.min(100,next.v/next.of*100)}%"></i></span>${next.v} of ${next.of} for ${next.m}</p>`:''}<p class="soft">${t.how}</p></div>${players.length>1?`<ol>${l.map(({p,at,g})=>`<li${p.id===me?' class="me"':''}><em>${at?ord(at):''}</em><img class="av" src="${p.pic}" alt="" width="28" height="28"><span>${p.font?`<span class="nf nf_${p.font}">${esc(p.name)}</span>`:esc(p.name)}</span><b>${esc(g.cmp||'None yet')}</b><i class="${g.m}"${g.m?` role="img" aria-label="${g.m}"`:''}></i></li>`).join('')}</ol>`:''}</div>`};
 return`<section class="tc" aria-label="Trophy cabinet"><div class="tch"><h3>Trophy cabinet</h3><p>${got.some(g=>g.m)?['gold','silver','bronze'].filter(num).map(m=>`<span class="${m}"><i></i>${num(m)} ${m}</span>`).join(''):'Empty for now'}</p></div><div class="tcs">${got.map(g=>`<button type="button" id="tc-${g.t.k}" data-tc="${g.t.k}" aria-expanded="${g.t.k===sel}" class="${g.m}" aria-label="${esc(`${g.t.name}, ${g.m||'not won yet'}${g.v?', '+g.v:''}`)}"><img src="${url(g.t.k,g.m)}" alt=""><b>${g.t.name}</b><small>${esc(g.v||'None yet')}</small></button>${g.t.k===sel?open(g):''}`).join('')}</div></section>`};
window.Trophies={html,url,fastest,LIST,ranked};
})();
