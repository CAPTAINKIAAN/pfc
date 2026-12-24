/* The Table tab's graphs: title race, tale of the tape and division control. Draws only; index.html works out the numbers.
   d = {players:[{id,name,font,col,skin,pic}], cards:[{name,when,pts:{id:n}}], tape:{id:{pts,w,...}}, divs:[{name,pts:{id:n}}], me, next} */
(()=>{
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
/* team colours are made for filling boxes, so lines and bars use a brighter shade of each, checked against the dark background */
const LINE={'#1238c9':'#2f6bff','#8a1a9b':'#d873ee','#0b6b62':'#0fa08f','#b04a00':'#ff6b00','#3d3d3d':'#a3a3a3','#9c1450':'#ff4a98','#4a6100':'#82aa00','#006a9e':'#00abff','#6b3f1d':'#bb6e33','#5a3fd1':'#9a80ff','#7a0f14':'#e8484f','#2d5f2f':'#4fa652'};
const ink=c=>LINE[c]||'#fff1e0',pt=n=>`${n} ${Math.abs(n)===1?'point':'points'}`,and=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1);
const face=(p,n)=>`<img class="av" src="${p.pic}" width="${n}" height="${n}" alt="" style="width:${n}px;height:${n}px">`;
/* a player's name in the lettering they bought. In the title race it's cut to the room beside the graph */
const nm=p=>p.font?`<span class="nf nf_${p.font}">${esc(p.name)}</span>`:esc(p.name);let pen;
const cut=(p,narrow)=>{if(!p.font)return p.name.length>(narrow?5:11)?p.name.slice(0,narrow?4:10)+'…':p.name;pen??=document.createElement('canvas').getContext('2d');pen.font=`18px nf-${p.font}`;const fits=t=>pen.measureText(t).width<=(narrow?46:112);let t=p.name;if(fits(t))return t;while(t.length>1&&!fits(t+'…'))t=t.slice(0,-1);return t+'…'};
const TABS=[['race','Title race'],['tape','Tale of the tape'],['divs','Divisions']];
/* running totals: one row a card, starting from nothing */
const totals=d=>{const t=Object.fromEntries(d.players.map(p=>[p.id,0]));return[{...t},...d.cards.map(c=>{for(const p of d.players)t[p.id]+=c.pts[p.id]||0;return{...t}})]};
const leaders=(d,t)=>{const m=Math.max(...d.players.map(p=>t[p.id]));return d.players.filter(p=>t[p.id]===m)};
let box=null,D=null,tab='race',pick=[];

/* ---- title race ---- */
const step=m=>{for(const s of[5,10,20,25,50,100,200,250,500,1000])if(m/s<=5)return s;return Math.ceil(m/5000)*1000};
/* a line made of square stairs, so it looks drawn in pixels */
const stairs=(p,q)=>{const G=4,n=Math.max(1,Math.round(Math.max(Math.abs(q[0]-p[0]),Math.abs(q[1]-p[1]))/G)),l=[];for(let i=0;i<=n;i++)l.push([Math.round((p[0]+(q[0]-p[0])*i/n)/G)*G,Math.round((p[1]+(q[1]-p[1])*i/n)/G)*G]);return l};
/* each player has a shape as well as a colour */
const MARK=[(x,y)=>`M${x-6} ${y-6}h12v12h-12z`,(x,y)=>`M${x-2} ${y-8}h4v4h4v4h4v0v0h0v0h0v4h-4v4h-4v4h-4v-4h-4v-4h-4v-4h4v-4h4z`,(x,y)=>`M${x-3} ${y-8}h6v5h5v6h-5v5h-6v-5h-5v-6h5z`,(x,y)=>`M${x-2} ${y-8}h4v4h3v5h3v6h-16v-6h3v-5h3z`];
function race(w){
 const T=totals(D),n=D.cards.length,narrow=w<520,L=44,Rr=narrow?104:170,Tt=16,B=34,H=narrow?300:380,iw=w-L-Rr,ih=H-Tt-B;
 const all=T.flatMap(t=>Object.values(t)),st=step(Math.max(10,...all)-Math.min(0,...all)),hi=Math.max(1,Math.ceil(Math.max(...all)/st))*st,lo=Math.floor(Math.min(0,...all)/st)*st;
 const X=i=>L+iw*i/Math.max(1,n),Y=v=>Tt+ih*(hi-v)/(hi-lo);let s='';
 for(let v=lo;v<=hi;v+=st)s+=`<rect x="${L}" y="${Math.round(Y(v))-1}" width="${iw}" height="${v?1:2}" fill="${v?'#2b2257':'#5a4ca0'}"/><text x="${L-8}" y="${Y(v)+6}" text-anchor="end">${v}</text>`;
 const every=Math.ceil(n/Math.max(1,Math.floor(iw/62)));for(let i=0;i<=n;i++)if(i===0?every<2||n>every:(n-i)%every===0)s+=`<text x="${X(i)}" y="${H-10}" text-anchor="middle">${i?esc(D.cards[i-1].when):'Start'}</text>`;
 const end=D.players.map((p,i)=>({p,i,y:Y(T[n][p.id])})).sort((a,b)=>a.y-b.y),gap=narrow?44:42;
 for(let k=1;k<end.length;k++)end[k].y=Math.max(end[k].y,end[k-1].y+gap);let over=end.at(-1).y-(H-B-6);for(let k=end.length-1;k>=0&&over>0;k--){end[k].y=Math.min(end[k].y,(k===end.length-1?H-B-6:end[k+1].y-gap))}
 const lead=new Set(leaders(D,T[n]).map(p=>p.id)),order=[...D.players.keys()].sort((a,b)=>T[n][D.players[a].id]-T[n][D.players[b].id]);
 for(const i of order){const p=D.players[i],pts=[];for(let k=0;k<n;k++)pts.push(...stairs([X(k),Y(T[k][p.id])],[X(k+1),Y(T[k+1][p.id])]));let path=`M${pts[0][0]} ${pts[0][1]}`;for(const[x,y]of pts.slice(1))path+=`H${x}V${y}`;
  s+=`<path d="${path}" fill="none" stroke="#120c2b" stroke-width="8"/><path d="${path}" fill="none" stroke="${ink(p.col)}" stroke-width="4"/>`;for(let k=1;k<=n;k++)s+=`<path d="${MARK[i%4](Math.round(X(k)),Math.round(Y(T[k][p.id])))}" fill="${ink(p.col)}" stroke="#120c2b" stroke-width="2"/>`}
 for(const{p,y}of end){const x=X(n)+14,yy=Y(T[n][p.id]);s+=`<path d="M${X(n)+8} ${Math.round(yy)}H${x}V${Math.round(y)}" fill="none" stroke="${ink(p.col)}" stroke-width="2" opacity=".6"/><rect x="${x}" y="${y-18}" width="36" height="36" fill="${ink(p.col)}"/><image href="${p.pic}" x="${x+3}" y="${y-15}" width="30" height="30" style="image-rendering:pixelated"/><text class="nm${p.font?` nf nf_${p.font}`:''}" x="${x+43}" y="${y-2}">${esc(cut(p,narrow))}</text><text class="v" x="${x+43}" y="${y+16}">${T[n][p.id]}</text>`;
  if(lead.has(p.id)&&lead.size===1)s+=`<path d="M${x+6} ${y-20}v-10h4v4h4v-6h8v6h4v-4h4v10z" fill="#ffc93c" stroke="#120c2b" stroke-width="2"/>`}
 /* gold diamonds: points won in the games */
 const tv=D.cards.some(c=>c.trivia);D.cards.forEach((c,k)=>{if(c.trivia)for(const p of D.players)if(c.pts[p.id])s+=`<path d="M${Math.round(X(k+1))} ${Math.round(Y(T[k+1][p.id]))-9}l9 9l-9 9l-9 -9z" fill="#ffc93c" stroke="#120c2b" stroke-width="2"/>`});
 /* who has been in front, card by card */
 const tl=leaders(D,T[n]),rest=D.players.filter(p=>!tl.includes(p)).map(p=>T[n][p.id]);let now=null,ch=[];for(let k=1;k<=n;k++){const l=leaders(D,T[k]);if(l.length===1&&l[0]!==now){ch.push([l[0],D.cards[k-1]]);now=l[0]}}
 const FC=D.cards.filter(c=>!c.trivia),big=Math.max(0,...FC.flatMap(c=>D.players.map(p=>c.pts[p.id]||0))),bc=FC.find(c=>D.players.some(p=>(c.pts[p.id]||0)===big)),bp=bc&&D.players.find(p=>(bc.pts[p.id]||0)===big);
 const li=[ch.length>1?`The lead has changed hands ${ch.length===2?'once':ch.length===3?'twice':`${ch.length-1} times`}. ${nm(ch.at(-1)[0])} took it at ${esc(ch.at(-1)[1].name)}.`:ch.length?`${nm(ch[0][0])} has led since ${esc(ch[0][1].name)}.`:'',big>0?`Biggest night: ${nm(bp)}, ${pt(big)} at ${esc(bc.name)}.`:''].filter(Boolean);
 return`<p class="gh">${tl.length>1?`${and(tl.map(nm))} are level on ${T[n][tl[0].id]}`:rest.length?`${nm(tl[0])} leads by ${T[n][tl[0].id]-Math.max(...rest)}`:`${nm(tl[0])} has ${pt(T[n][tl[0].id])}`}</p><p class="soft">Total points after each card${tv?`. <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true" style="display:inline;vertical-align:-3px"><path d="M9 0l9 9l-9 9l-9 -9z" fill="#ffc93c"/></svg> shows points won in the games`:""}</p><div class="gp" tabindex="0" role="img" aria-label="Line graph of total points after each card. The same numbers are in the table below."><svg width="${w}" height="${H}" viewBox="0 0 ${w} ${H}" shape-rendering="crispEdges" data-l="${L}" data-iw="${iw}" data-n="${n}">${s}<rect class="cx" y="${Tt}" width="2" height="${ih}" fill="#fff1e0" opacity="0"/></svg><div class="gt" hidden></div></div>${li.map(x=>`<p class="soft">${x}</p>`).join('')}
 <details class="gd"><summary>Show the numbers</summary><div style="overflow-x:auto"><table><thead><tr><th>Card</th>${D.players.map(p=>`<th>${nm(p)}</th>`).join('')}</tr></thead><tbody>${D.cards.map((c,k)=>`<tr><td>${esc(c.name)}</td>${D.players.map(p=>`<td>${T[k+1][p.id]} <small>${(c.pts[p.id]||0)<0?'':'+'}${c.pts[p.id]||0}</small></td>`).join('')}</tr>`).join('')}</tbody></table></div></details>`}
function hover(){const g=box.querySelector('.gp');if(!g)return;const s=g.querySelector('svg'),t=g.querySelector('.gt'),cx=g.querySelector('.cx'),L=+s.dataset.l,iw=+s.dataset.iw,n=+s.dataset.n,T=totals(D);let at=n;
 const show=k=>{at=Math.max(1,Math.min(n,k));const c=D.cards[at-1],x=L+iw*at/n;cx.setAttribute('x',x-1);cx.setAttribute('opacity','.7');t.hidden=false;t.innerHTML=`<b>${esc(c.name)}</b>${[...D.players].sort((a,b)=>T[at][b.id]-T[at][a.id]).map(p=>`<span><i style="background:${ink(p.col)}"></i>${nm(p)}<em>${T[at][p.id]} <small>${(c.pts[p.id]||0)<0?'':'+'}${c.pts[p.id]||0}</small></em></span>`).join('')}`;const w=t.offsetWidth,W=g.clientWidth;t.style.left=Math.max(0,Math.min(W-w,x>W/2?x-w-12:x+12))+'px'},hide=()=>{t.hidden=true;cx.setAttribute('opacity','0')};
 const mv=e=>show(Math.round((e.clientX-s.getBoundingClientRect().left-L)/iw*n));s.onpointermove=mv;s.onpointerdown=mv;g.onpointerleave=e=>{if(e.pointerType==='mouse')hide()};g.onblur=hide;g.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(t.hidden?n:at+(e.key==='ArrowLeft'?-1:1))}}}

/* ---- tale of the tape ---- */
const ROWS=[['pts','Total points'],['w','Wins'],['fin','Finishes'],['r1','First-round finishes'],['dog','Underdog wins'],['title','Title fight wins'],['bonus','Fight night bonuses'],['card','Points from card money'],['shop','Points from the shop'],['trivia','Points from Deep Cut'],['sprawl','Points from Sprawl'],['walkout','Points from Walkout'],['best','Best night']];
function tape(){const[a,b]=pick.map(id=>D.players.find(p=>p.id===id)),A=D.tape[a.id],B=D.tape[b.id];let wa=0,wb=0;
 const rows=ROWS.map(([k,t])=>{const x=A[k]||0,y=B[k]||0,m=Math.max(1,x,y);if(x>y)wa++;if(y>x)wb++;const bar=(v,c)=>`<i><u style="width:${Math.max(0,v)/m*100}%;background:${ink(c)}"></u></i>`;return`<li><span class="tl">${t}</span><b class="num ${x>y?'up':''}">${x}</b>${bar(x,a.col)}${bar(y,b.col)}<b class="num ${y>x?'up':''}">${y}</b></li>`}).join('');
 const sel=(i,o)=>`<label class="tp ${o.skin.cls}" style="--c:${o.skin.c}">${o.skin.el}${face(o,72)}<select data-i="${i}" aria-label="${i?'Second':'First'} player">${D.players.map(p=>`<option value="${esc(p.id)}" ${p.id===o.id?'selected':''} ${p.id===pick[1-i]&&D.players.length<3?'disabled':''}>${esc(p.name)}</option>`).join('')}</select></label>`;
 return`<div class="tw">${sel(0,a)}<b class="vs">VS</b>${sel(1,b)}</div><p class="gh" style="text-align:center">${wa===wb?`All square, ${wa} each`:`${nm(wa>wb?a:b)} wins the tape ${Math.max(wa,wb)}-${Math.min(wa,wb)}`}</p><ul class="tt">${rows}</ul>`}

/* ---- division control ---- */
function divs(){const own=D.players.map(p=>({p,n:0}));
 const cells=D.divs.map(d=>{const r=D.players.map(p=>({p,v:d.pts[p.id]||0})).sort((x,y)=>y.v-x.v),top=r.filter(x=>x.v===r[0].v),has=r[0].v>0,one=has&&top.length===1;if(one)own.find(o=>o.p===top[0].p).n++;
  return`<li class="${one?top[0].p.skin.cls:'no'}" style="--c:${one?top[0].p.skin.c:'#1e1545'}">${one?top[0].p.skin.el:''}<h4>${esc(d.name)}</h4>${one?`<div class="dl">${face(top[0].p,44)}<b>${nm(top[0].p)}</b></div>`:`<div class="dl"><b>${has?'Level':'Up for grabs'}</b></div>`}<div class="dr">${r.map(({p,v})=>`<span><em>${nm(p)}</em><b class="num">${v}</b></span>`).join('')}</div></li>`}).join('');
 own.sort((a,b)=>b.n-a.n);const t=own.filter(o=>o.n===own[0].n);
 return`<p class="gh">${!own[0].n?'Every division is up for grabs':t.length>1?`${and(t.map(o=>nm(o.p)))} control ${own[0].n} each`:`${nm(own[0].p)} controls ${own[0].n} of ${D.divs.length} divisions`}</p><p class="soft">Whoever’s fighters have scored the most in a weight class holds it. Card money and bounties aren’t counted.</p><ul class="dg">${cells}</ul>`}

function draw(){if(!box||!D)return;const w=box.clientWidth;let h;
 if(!D.players.length)h='<p class="soft">Graphs appear once players have joined the league.</p>';
 else if(tab==='race')h=D.cards.length?race(w):`<p class="gh">The race hasn’t started</p><p class="soft">${D.next?`It begins with the first results from ${esc(D.next)}.`:'It begins with the first results.'}</p>`;
 else if(tab==='tape')h=D.players.length<2?'<p class="soft">This needs two players.</p>':tape();
 else h=divs();
 box.innerHTML=`<div class="gb" role="group" aria-label="Choose a graph">${TABS.map(([k,t])=>`<button type="button" data-t="${k}" aria-pressed="${k===tab}">${t}</button>`).join('')}</div>${h}`;
 box.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{tab=b.dataset.t;draw();box.querySelector(`[data-t="${tab}"]`).focus({preventScroll:true})});
 box.querySelectorAll('select[data-i]').forEach(s=>s.onchange=()=>{const i=+s.dataset.i;if(pick[1-i]===s.value)pick[1-i]=pick[i];pick[i]=s.value;draw();box.querySelector(`select[data-i="${i}"]`).focus({preventScroll:true})});
 if(tab==='race'&&D.cards.length)hover()}
let rw=0;addEventListener('resize',()=>{if(box?.clientWidth&&box.clientWidth!==rw){rw=box.clientWidth;draw()}});
/* the tape starts with you against the best of the others */
window.Graphs={totals,show(el,d){box=el;D=d;const ids=d.players.map(p=>p.id),t=totals(d).at(-1),best=[...ids].sort((a,b)=>t[b]-t[a]);if(pick.length<2||!pick.every(x=>ids.includes(x))){const a=ids.includes(d.me)?d.me:best[0];pick=[a,best.find(x=>x!==a)]}rw=el.clientWidth;draw()}};
})();
