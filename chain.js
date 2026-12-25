/* Chain Wrestling: get from one person to another by clicking through their pages, in the fewest clicks.
   A person's page lists everyone they fought and the gyms they trained at, and a gym's page lists everyone who trained there. Those are the only links.
   data/chain.json holds the pages, from Wikipedia's fight records. A go is the list of pages clicked, by id, with '<' for going back and '!' for giving up, so anyone's go can be checked
   and counted again from the list alone. The page that calls Board() decides where a go is saved. */
(function(root){
/* ---------- the pages ---------- */
const flat=s=>s.replace(/[łŁ]/g,'l').replace(/[øØ]/g,'o').replace(/ı/g,'i').replace(/[đĐ]/g,'d').replace(/['’ʻ]/g,'').normalize('NFKD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
/* ids are the name in plain letters, such as royce-gracie, and a gym's starts with gym: */
function read(j){const by={},ids=j.people.map(p=>flat(p[0])),gs=j.gyms.map(g=>'gym:'+flat(g));
 j.people.forEach((p,i)=>{by[ids[i]]={id:ids[i],name:p[0],nick:p[1],nat:p[2],div:p[3],rec:p[4],from:p[5],to:p[6],won:p[7],gyms:p[8].map(g=>gs[g]),look:p[10],foes:{},links:new Set(p[8].map(g=>gs[g]))}});
 j.gyms.forEach((g,i)=>{by[gs[i]]={id:gs[i],name:g,gym:1,men:[],links:new Set()}});
 for(const p of ids)for(const g of by[p].gyms){by[g].men.push(p);by[g].links.add(p)}
 /* fights come oldest first: two people, who won (0 the first, 1 the second, 2 a draw, 3 no contest) and the month */
 for(const[a,b,r,d]of j.fights)for(const[x,y,w]of[[ids[a],ids[b],r===0?'W':'L'],[ids[b],ids[a],r===1?'W':'L']]){const f=by[x].foes[y]??={id:y,r:'',last:''};f.r+=r===2?'D':r===3?'N':w;f.last=d;by[x].links.add(y)}
 return by}
let DB=null,asking=null;const load=(url='data/chain.json')=>asking??=fetch(url).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(j=>DB=read(j)).catch(e=>{asking=null;throw e});
/* follows a go from its first page: where it is now, the pages behind it, the clicks, and whether every click was a real link */
function follow(from,to,path=[],db=DB){const back=[];let at=from,clicks=0,ok=true,quit=false;for(const x of path){if(x==='!'){quit=true;break}if(at===to){ok=false;break}if(x==='<'){if(back.length)at=back.pop();else ok=false;continue}if(!db[at]?.links.has(x)){ok=false;break}back.push(at);at=x;clicks++}return{at,back,clicks,ok,quit,done:ok&&!quit&&at===to}}
/* the fewest clicks between two pages, and one way of doing it. It goes by people with long records, who are the easiest to recognise */
function best(from,to,db=DB){const d={[to]:0},q=[to];for(const x of q){if(x===from)break;for(const y of db[x].links)if(!(y in d)){d[y]=d[x]+1;q.push(y)}}if(!(from in d))return null;const l=[from],size=x=>db[x].gym?-1:Object.keys(db[x].foes).length+(db[x].look?20:0)+(db[x].won.length?20:0);while(l.at(-1)!==to){const n=d[l.at(-1)]-1;l.push([...db[l.at(-1)].links].filter(y=>d[y]===n).sort((a,b)=>size(b)-size(a))[0])}return l}
/* for the league: higher is better, and 0 is not getting there */
const score=(from,to,path,db=DB)=>{const g=follow(from,to,path,db);return g.done?Math.max(1,1000-g.clicks):0};
const api={flat,read,follow,best,score};if(typeof module!=='undefined'){module.exports=api;return}

/* ---------- the drawings ---------- */
const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),INK='#0d0820',still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const svg=(g,n,cls='')=>{let t='';g.forEach((l,y)=>{for(let x=0;x<l.length;){const c=l[x];let e=x+1;while(e<l.length&&l[e]===c)e++;if(c)t+=`<path fill="${c}" d="M${x} ${y}h${e-x}v1H${x}z"/>`;x=e}});return`<svg class="${cls}" width="${n}" height="${n*g.length/g[0].length}" viewBox="0 0 ${g[0].length} ${g.length}" shape-rendering="crispEdges" aria-hidden="true">${t}</svg>`};
const grid=(w,h)=>Array.from({length:h},()=>Array(w).fill(''));
/* the logo: two gold links on a blue mat, with the octagon's edge round it */
const LOGO=(()=>{const N=36,g=grid(N,N),e=y=>y<10?10-y:y>25?y-25:0;for(let y=0;y<N;y++)for(let x=e(y);x<N-e(y);x++){const k=Math.min(x-e(y),N-1-e(y)-x,y,N-1-y);g[y][x]=k<1?INK:k<2?'#fff1e0':k<3?'#0f2f86':'#2558d8'}
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const r=Math.hypot(x-17.5,y-17.5);if(r>12.2&&r<13.3)g[y][x]='#ffc93c'}
 const link=(cx,cy,part)=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=((x-cx)+(y-cy))/1.414,v=((x-cx)-(y-cy))/1.414,s=Math.max(0,Math.abs(u)-4),r=Math.hypot(s,v);if(r<6.7&&r>1.3&&(!part||part(u,v)))g[y][x]=r>5.7||r<2.3?INK:v>0&&r>4?'#fff0a0':v<-1&&r>4?'#c47a12':'#ffc93c'}};
 link(13,13);link(22.5,22.5);link(13,13,(u,v)=>v>0&&u>1);return n=>svg(g,n,'cwl')})();
/* one link of the chain that grows with every click: face on, then side on */
const LINK=[(()=>{const g=grid(16,10);for(let y=0;y<10;y++)for(let x=0;x<16;x++){const s=Math.max(0,Math.abs(x-7.5)-3),r=Math.hypot(s,y-4.5);if(r<5&&r>1.2)g[y][x]=r>4.1||r<2?INK:y<3?'#fff0a0':y>6?'#c47a12':'#ffc93c'}return svg(g,32,'cwk')})(),(()=>{const g=grid(16,10);for(let y=3;y<7;y++)for(let x=0;x<16;x++)g[y][x]=y===3||y===6||!x||x===15?INK:y===4?'#ffe27a':'#d8921c';return svg(g,32,'cwk')})()];
const chain=n=>Array.from({length:n},(_,i)=>LINK[i%2]).join('');
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
/* a pair of gloves on a hook, for anyone the site hasn't drawn yet, so that nobody's face is guessed */
function gloves(g,x,y){const r=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(x+a,y+b,w,h)};r('#cfc6e6',-1,-16,2,8);for(const s of[-1,1]){const o=s<0?-16:2;for(let i=0;i<9;i++)r('#cfc6e6',s*i-(s<0?1:0),-8+i,2,1);r(INK,o-1,0,16,28);r(INK,o+1,-2,12,32);r('#1c1826',o,1,14,26);r('#d11f37',o,4,14,5);r('#fff1e0',o,9,14,1);r('#3a3448',o+1,12,12,3);r('#2b2540',o,16,14,1);for(let i=0;i<3;i++)r(INK,o+3+i*4,17,1,9);r('#6b6280',o+1,2,3,1)}}
/* a small head for the bar and the lists */
const headOf=(p,size=48)=>{const c=mk(40,40),g=c.getContext('2d');g.imageSmoothingEnabled=false;const draw=()=>{g.fillStyle='#2a1f56';g.fillRect(0,0,40,40);if(p.gym){g.fillStyle='#874c24';g.fillRect(0,3,40,3);bag(g,20,6,.6);return true}const ok=root.Emblem?.flag(g,p.nat,-6,0,52,40,0);if(p.look){g.fillStyle='#140c3266';g.fillRect(0,0,40,40);g.drawImage(root.Faceoff.sprite(p.look,'a',''),28,13,40,40,0,0,40,40)}else{g.save();g.translate(20,16);g.scale(.7,.7);gloves(g,0,0);g.restore()}return ok||!p.nat};again(draw);c.className='cwh';c.style.width=c.style.height=size+'px';c.setAttribute('aria-hidden','true');return c};
/* flags arrive a moment after the page, so a picture that needs one is drawn again until it's there */
const again=(f,n=0)=>{if(!f()&&n<20)setTimeout(()=>again(f,n+1),150)};
function bag(g,x,y,k=1){const r=(c,a,b,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x+a*k),Math.round(y+b*k),Math.ceil(w*k),Math.ceil(h*k))};for(let i=0;i<4;i++)r(i%2?'#8b8fa8':'#cfc6e6',-1,i*4,2,3);r(INK,-13,15,26,58);r('#b3202f',-12,16,24,56);r('#e2455a',-12,16,5,56);r('#7a1420',7,16,5,56);r('#fff1e0',-12,30,24,3);r('#fff1e0',-12,56,24,3);r(INK,-12,20,24,1)}
/* the big picture on a page */
function portrait(c,p){const g=c.getContext('2d');g.imageSmoothingEnabled=false;if(p.look)return root.Faceoff.portrait(c,p.look,p.nat);
 again(()=>{const r=(k,x,y,w,h)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};r('#140c32',0,0,108,158);let ok=true;
  if(p.gym){for(let y=0;y<112;y+=8)for(let x=(y/8%2)*-8;x<108;x+=16){r('#31265f',x,y,15,7)}r('#874c24',0,6,108,5);r('#5a2f14',0,11,108,2);bag(g,34,12,1.15);bag(g,80,12,.95)}
  else{ok=root.Emblem?.flag(g,p.nat,5,10,98,74,0)||!p.nat;gloves(g,54,100)}
  r('#3a3350',0,p.gym?111:132,108,1);r(p.gym?'#2558d8':'#cfc5e0',0,p.gym?112:133,108,46);if(p.gym){for(let i=0;i<108;i+=27)r('#1a46b4',i,112,1,46);r('#ffc93c',0,134,108,2)}return ok})}
/* the first and last picture: the two people on the mat with the chain between them. n is how many links, and done joins it up */
const SW=320,SH=176;
function scene(c,a,b,n,done){const g=c.getContext('2d');c.width=SW;c.height=SH;g.imageSmoothingEnabled=false;const r=(k,x,y,w,h)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
 again(()=>{let ok=true;r('#1b1240',0,0,SW,SH);
  /* the crowd, the lights and the mat */
  for(let y=0;y<9;y++)for(let x=0;x<54;x++){const h=Math.abs(Math.sin(x*12.9+y*78.2)*43758.5)%1;r(['#2a1f56','#32266a','#241a4a','#3b2d78'][h*4|0],x*6+(y%2)*3-2,34+y*7,5,6);r('#231848',x*6+(y%2)*3-1,34+y*7,3,1)}
  for(const x of[46,160,274]){r('#8b8fa8',x-14,0,28,5);r('#fff6d0',x-12,5,24,2);g.fillStyle='#fff6d012';g.beginPath();g.moveTo(x-12,7);g.lineTo(x+12,7);g.lineTo(x+62,112);g.lineTo(x-62,112);g.fill()}
  r(INK,0,97,SW,2);r('#1a46b4',0,99,SW,SH-99);r('#2558d8',0,101,SW,SH-101);
  for(let i=0;i<=360;i++){const t=i*Math.PI/180;for(const[k,q]of[['#ffc93c',0],['#ffc93c',1]])r(k,Math.round(160+Math.cos(t)*(150-q*2)),Math.round(141+Math.sin(t)*(30-q)),2,1);r('#ffc93c',Math.round(160+Math.cos(t)*34),Math.round(141+Math.sin(t)*8),2,1)}
  for(const[p,s]of[[a,0],[b,1]]){const x=s?SW-116:4;g.save();if(s){g.translate(SW,0);g.scale(-1,1)}
   g.fillStyle='#0d082055';g.beginPath();g.ellipse(58,164,44,7,0,0,7);g.fill();
   if(p.look)g.drawImage(root.Faceoff.sprite(p.look,'a',done?'win':''),4,12);g.restore();
   if(!p.look){r(INK,x+14,24,84,62);ok=(root.Emblem?.flag(g,p.nat,x+16,28,80,54,0)||!p.nat)&&ok;gloves(g,x+56,104)}}
  /* the chain hangs from one to the other. Links not made yet are grey */
  const N=9,x0=106,x1=214;for(let i=0;i<N;i++){const t=i/(N-1),x=Math.round(x0+(x1-x0)*t),y=Math.round(84+Math.sin(t*Math.PI)*(done?6:20)),on=done||i<n,A=on?'#ffc93c':'#4b3f86',B=on?'#fff0a0':'#6b5cb0',D=on?'#c47a12':'#352a66';if(i%2){r(INK,x-6,y-2,13,5);r(A,x-5,y-1,11,3);r(B,x-5,y-1,11,1)}else{r(INK,x-7,y-5,15,11);r(INK,x-8,y-4,17,9);r(A,x-6,y-4,13,9);r(A,x-7,y-3,15,7);r(B,x-6,y-4,13,1);r(D,x-6,y+4,13,1);r(INK,x-4,y-2,9,5);r(on?'#5a3608':'#1b1240',x-3,y-1,7,3)}}
  return ok})}

/* ---------- the board ---------- */
const CSS=`.cwl,.cwk,.cwh{display:block;flex:none}.cwh{image-rendering:pixelated;border:3px solid var(--k,#0d0820);background:#2a1f56}
.cw{max-width:1040px;margin-inline:auto;display:grid;grid-template-columns:minmax(0,1fr);gap:16px}.cw p{margin:0;max-width:none}.cw [hidden]{display:none!important}
.cwt{display:flex;align-items:center;gap:14px;font:400 clamp(20px,4.2vw,36px)/1.25 Press,VT,monospace;color:#fff1e0;text-shadow:4px 4px 0 #1f5fd0;margin:0}
.cwsay{font-size:25px;line-height:1.25}.cwsay b{color:#ffc93c}
/* the two people: the first wears the red band and the one to reach the green, as a wrestling referee has them */
.cwsc{border:4px solid #0d0820;background:#1a46b4}.cwsc{width:min(100%,max(320px,80vh));margin-inline:auto}.cwsc canvas{display:block;width:100%;image-rendering:pixelated}
.cwvs{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:0}.cwvs>div{background:#c3193a;color:#fff;padding:10px 14px 12px;display:grid;gap:2px;align-content:start;border-top:4px solid #0d0820}.cwvs>div+div{background:#12804a;text-align:right;border-left:4px solid #0d0820}.cwvs b{font-size:clamp(23px,4.4vw,34px);line-height:1.05}.cwvs span{font-size:20px;line-height:1.15}
.cwgo{justify-self:center;min-height:60px;padding-inline:52px!important;font-size:27px!important}
/* the bar that stays in view: how far you are and who you need */
.cwbar{position:sticky;top:var(--cwtop,0px);z-index:5;display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:8px 14px;align-items:center;background:#0d0820;border:4px solid #0d0820;box-shadow:0 0 0 3px #3d3270;padding:8px 10px}
.cwbar .cwgoal{display:flex;gap:12px;align-items:center;min-width:0}.cwgoal .cwh{--k:#1fae66}.cwgoal div{display:grid;min-width:0}.cwgoal span{font-size:19px;line-height:1.1;color:#8fe0b4}.cwgoal b{font-size:clamp(22px,3.4vw,29px);line-height:1.05}
.cwbar button{min-height:52px;padding:4px 14px}
/* the flip scorer from the side of the mat */
.cwn{display:grid;justify-items:center;background:#c3193a;color:#fff;border:3px solid #fff1e0;min-width:68px;padding:2px 8px 4px;background-image:linear-gradient(#0000 49%,#0d082099 49% 53%,#0000 53%)}.cwn b{font:400 24px/1.3 Press,VT,monospace}.cwn span{font-size:17px;line-height:1}
.cwch{grid-column:1/-1;display:flex;flex-wrap:wrap;align-items:center;min-height:20px;background:#1e1545;padding:5px 8px}.cwch .cwk{margin-right:-7px}.cwch i{width:10px;height:10px;background:#1fae66;margin-left:auto}.cwch:before{content:"";width:10px;height:10px;background:#c3193a;margin-right:6px}
/* a page is a sheet of paper on the mat */
.cwm{padding:clamp(8px,2.4vw,24px);border:4px solid #0d0820;background:radial-gradient(circle at 50% 340px,#0000 0 300px,#ffc93c 301px 309px,#0000 310px),repeating-linear-gradient(90deg,#0000 0 236px,#1a46b4 236px 240px),#2558d8}
.cws{background:#fff1e0;color:#1a1030;border:4px solid #0d0820;box-shadow:8px 8px 0 #0d082066;padding:clamp(10px,2.2vw,22px);display:grid;grid-template-columns:216px minmax(0,1fr);gap:16px 24px;align-items:start}
.cws>canvas{width:216px;height:316px;image-rendering:pixelated;border:4px solid #0d0820;display:block}.cws h3{font:400 clamp(17px,2.9vw,27px)/1.3 Press,VT,monospace;margin:0;overflow-wrap:anywhere}.cws h3:focus{outline:none}
.cwi{display:grid;gap:10px;align-content:start}.cwi p{font-size:23px;line-height:1.2}.cwi .cwq{color:#6a4a10;font-weight:700}
.cws h4{font-size:24px;line-height:1.1;margin:0;font-weight:700;border-bottom:4px solid #1a1030;padding-bottom:4px}
.cwg{display:flex;flex-wrap:wrap;gap:8px}.cwf{grid-column:1/-1;display:grid;gap:10px}.cwa{display:grid;grid-template-columns:repeat(auto-fill,minmax(216px,1fr));gap:8px}
.cws button{background:#fff;color:#1a1030;border:3px solid #1a1030;box-shadow:inset -3px -3px 0 #0002;padding:5px 10px;min-height:48px;text-align:left;font-weight:700;font-size:23px;line-height:1.05;touch-action:manipulation}
.cwa button{display:flex;justify-content:space-between;align-items:center;gap:8px}.cwg button{background:#dbe6ff}.cws button:hover{background:#ffe08a}.cws button:focus-visible{outline:4px solid #1f5fd0;outline-offset:1px}.cws button:active{transform:translate(2px,2px)}
.cwr{display:flex;flex-wrap:wrap;gap:3px;justify-content:flex-end;flex:none;max-width:78px}.cwr i{font-style:normal;font-size:18px;line-height:20px;width:18px;text-align:center;background:#12804a;color:#fff}.cwr .L{background:#c3193a}.cwr .D,.cwr .N{background:#6b6280}
.cwx{justify-self:center;background:none!important;border:0!important;box-shadow:none!important;color:#bdb0e6!important;text-decoration:underline;font-size:21px!important}
.cwft{text-align:center;color:#bdb0e6}#cwr{margin-top:44px}#cwr h3{font-size:27px}#cwr label{display:grid;gap:6px;max-width:420px}#cwr summary{cursor:pointer;color:#4fd6e8;padding:8px 0}.cwres{list-style:none;margin:0;padding:0;display:grid;gap:6px}.cwres li{display:grid;grid-template-columns:4ch auto minmax(0,1fr) auto;gap:12px;align-items:center;padding:9px 14px;background:var(--c);color:#fff}.cwres .nm{font-size:25px;font-weight:700;overflow-wrap:anywhere}.cwres b{font-size:24px}
.cwend{text-align:center;display:grid;gap:4px}.cwend b{font:400 clamp(20px,4.6vw,34px)/1.35 Press,VT,monospace;color:#ffc93c;font-weight:400}.cwend span{font-size:26px}
.cwways{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:16px;align-items:start}.cwway{background:#1e1545;border:3px solid #3d3270;padding:14px;display:grid;gap:12px}.cwway h4{margin:0;font-size:26px;line-height:1.1}.cwway ol{list-style:none;margin:0;padding:0;display:grid;gap:0}.cwway li{display:grid;grid-template-columns:52px minmax(0,1fr);gap:12px;align-items:center;font-size:25px;line-height:1.1}.cwway li+li{margin-top:22px;position:relative}.cwway li+li:before{content:"";position:absolute;left:20px;top:-22px;width:12px;height:22px;background:linear-gradient(90deg,#0d0820 0 2px,#ffe27a 2px 5px,#d8921c 5px 10px,#0d0820 10px)}.cwway li:first-child .cwh{--k:#e2263c}.cwway li.to .cwh{--k:#1fae66}.cwway li small{display:block;font-size:19px;color:#bdb0e6}
@keyframes cwin{from{translate:0 14px;opacity:.3}}@keyframes cwpop{from{scale:1.5}}
@media(prefers-reduced-motion:no-preference){.cws{animation:cwin .22s steps(5)}.cwn.up b,.cwch.up .cwk:nth-last-child(2){animation:cwpop .25s steps(4)}}
@media(max-width:640px){.cwt{gap:10px}.cwt .cwl{width:48px;height:48px}.cwsay{font-size:23px}.cwbar{gap:6px 9px;padding:6px 7px}.cwbar button{padding:4px 9px;min-height:48px}.cwn{min-width:56px;padding-inline:4px}.cwn b{font-size:20px}.cwgoal{gap:8px!important}.cwgoal .cwh{width:42px!important;height:42px!important}.cwch .cwk{width:24px;height:15px;margin-right:-5px}.cwm{padding:8px 6px 14px}.cws{grid-template-columns:108px minmax(0,1fr);gap:12px;padding:10px 9px;box-shadow:4px 4px 0 #0d082066}.cws>canvas{width:114px;height:164px;border-width:3px}.cwi{gap:7px}.cwi p{font-size:21px}.cwgy{grid-column:1/-1}.cwa{grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.cws button{font-size:21px;padding:4px 7px;border-width:2px}.cwa button{gap:5px}.cwr{max-width:39px;gap:2px}.cwvs>div{padding:8px 9px 10px}}`;
let styled=false;const style=()=>{if(styled)return;styled=true;document.head.append(Object.assign(document.createElement('style'),{textContent:CSS}))};
const cap=s=>s[0].toUpperCase()+s.slice(1),list=l=>l.length<2?l.join(''):l.slice(0,-1).join(', ')+' and '+l.at(-1),num=(n,w)=>`${n} ${w}${n===1?'':'s'}`;
const about=p=>[p.div.length?cap(list(p.div)):'',`${p.from} to ${p.to}`].filter(Boolean).join(', ');
const byName=(a,b)=>DB[a].name.localeCompare(DB[b].name,'en');
/* day = {from, to}, go = {p: the pages clicked so far, on: whether they've pressed start}. save(p) keeps a go as it grows, start() marks it begun,
   and foot is what goes under a finished one. The board looks after everything else */
function Board(box,day,go,{save=()=>{},start=()=>{},done=()=>{},foot='',intro=''}={}){
 style();const A=DB[day.from],B=DB[day.to];let p=[...go.p||[]],on=go.on||p.length>0,sure=false,moved=false;const $=s=>box.querySelector(s),now=()=>follow(day.from,day.to,p);
 const HEAD=`<h2 class="cwt">${LOGO(72)}<span>Chain Wrestling</span></h2>`,vs=`<div class="cwvs"><div><span>From</span><b>${esc(A.name)}</b><span>${esc(about(A))}</span></div><div><span>To</span><b>${esc(B.name)}</b><span>${esc(about(B))}</span></div></div>`;
 const pic=(n,d)=>`<div class="cwsc"><canvas role="img" aria-label="${esc(A.name)} and ${esc(B.name)} on a wrestling mat, ${d?'joined by':'with'} a chain ${d?'':'between them'}" data-n="${n}"></canvas>${vs}</div>`;
 function first(){box.innerHTML=`<div class="cw">${HEAD}<p class="cwsay">Get from <b>${esc(A.name)}</b> to <b>${esc(B.name)}</b> in the fewest clicks. Everyone’s page links to the people they fought and the gyms they trained at.</p>${intro}${pic(0,0)}<button type="button" class="go cwgo" data-a="start">Start</button></div>`;scene($('canvas'),A,B,0,false)}
 function sheet(x,s){const k=x.gym;if(k){const l=[...x.men].sort(byName);return`<section class="cws"><canvas width="108" height="158" aria-hidden="true"></canvas><div class="cwi"><h3 tabindex="-1">${esc(x.name)}</h3><p>Gym, ${num(l.length,'fighter')}</p></div><div class="cwf"><h4>Trained here</h4><div class="cwa">${l.map(i=>`<button type="button" data-to="${i}"><span>${esc(DB[i].name)}</span></button>`).join('')}</div></div></section>`}
  const f=Object.values(x.foes).sort((a,b)=>b.last.localeCompare(a.last)),W={W:'win',L:'loss',D:'draw',N:'no contest'};
  return`<section class="cws"><canvas width="108" height="158" aria-hidden="true"></canvas><div class="cwi"><h3 tabindex="-1">${esc(x.name)}</h3>${x.nick?`<p>“${esc(x.nick)}”</p>`:''}${x.won.length?`<p class="cwq">Won the UFC ${list(x.won)} title${x.won.length>1?'s':''}</p>`:''}<p>${[x.nat,x.div.length?cap(list(x.div)):'',`${x.rec}, ${x.from} to ${x.to}`].filter(Boolean).map(esc).join('<br>')}</p></div>${x.gyms.length?`<div class="cwf cwgy"><h4>Gyms</h4><div class="cwg">${x.gyms.map(g=>`<button type="button" data-to="${g}">${esc(DB[g].name)}</button>`).join('')}</div></div>`:''}<div class="cwf"><h4>Fought, newest first</h4><div class="cwa">${f.map(o=>`<button type="button" data-to="${o.id}"><span>${esc(DB[o.id].name)}</span><span class="cwr" role="img" aria-label="${[...o.r].map(r=>W[r]).join(', ')}">${[...o.r].map(r=>`<i class="${r}">${r==='N'?'–':r}</i>`).join('')}</span></button>`).join('')}</div></div></section>`}
 function play(){const s=now(),x=DB[s.at];box.innerHTML=`<div class="cw">${HEAD}<div class="cwbar"><button type="button" data-a="back" ${s.back.length?'':'disabled'}>Back</button><div class="cwgoal"><div><span>Get to</span><b>${esc(B.name)}</b></div></div><div class="cwn ${moved?'up':''}" role="status" aria-label="${num(s.clicks,'click')}"><b>${s.clicks}</b><span>${s.clicks===1?'click':'clicks'}</span></div><div class="cwch ${moved?'up':''}" aria-hidden="true">${chain(s.clicks)}<i></i></div></div><div class="cwm">${sheet(x,s)}</div><button type="button" class="cwx" data-a="quit">${sure?'Yes, give up and show me the way':'Give up'}</button></div>`;
  $('.cwgoal').prepend(headOf(B,52));portrait($('.cws>canvas'),x)}
 const way=(t,l)=>`<div class="cwway"><h4>${t}</h4><ol data-w="${l.join(' ')}">${l.map((i,k)=>`<li class="${i===day.to?'to':''}"><span></span><span>${esc(DB[i].name)}${DB[i].gym?'<small>Gym</small>':k&&!DB[l[k-1]].gym?`<small>Fought ${esc(DB[l[k-1]].name)}</small>`:k?'<small>Trained there</small>':''}</span></li>`).join('')}</ol></div>`;
 function last(){const s=now(),b=best(day.from,day.to),par=b.length-1,same=s.done&&s.clicks===par,mine=[...s.back,s.at],lost=s.clicks-(mine.length-1);
  box.innerHTML=`<div class="cw">${HEAD}<div class="cwend" role="status"><b>${s.done?`${num(s.clicks,'click')}!`:'You gave up'}</b><span>${s.done?(same?'That’s the shortest there is.':`The shortest way is ${par}.${lost?` You went back on ${num(lost,'click')}.`:''}`):`The shortest way is ${num(par,'click')}.`}</span></div>${pic(9,s.done)}<div class="cwways">${s.done?way('Your way',mine):''}${same&&mine.join()===b.join()?'':way(same?'Another way in '+par:'A shortest way',b)}</div>${typeof foot==='function'?foot():foot}</div>`;
  scene($('canvas'),A,B,s.done?9:Math.min(8,s.clicks),s.done);for(const o of box.querySelectorAll('.cwway ol')){const l=o.dataset.w.split(' ');o.querySelectorAll('li>span:first-child').forEach((e,i)=>e.replaceWith(headOf(DB[l[i]],52)))}}
 const over=()=>{const s=now();return s.done||s.quit},draw=()=>over()?last():on?play():first();
 /* a new page starts at its top, just under the bar */
 function top(){const m=$('.cwm'),r=$('.cwbar');if(!m)return box.scrollIntoView({block:'start'});const y=m.getBoundingClientRect().top+scrollY-r.offsetHeight-(parseFloat(getComputedStyle(r).top)||0)-8;if(scrollY>y)scrollTo({top:y});$('h3')?.focus({preventScroll:true})}
 box.onclick=e=>{const b=e.target.closest('button');if(!b||!box.contains(b))return;const a=b.dataset.a;moved=false;
  if(b.dataset.to){if(!on||over()||!DB[now().at].links.has(b.dataset.to))return;p.push(b.dataset.to);moved=true;sure=false;save([...p]);draw();if(over()){done([...p]);box.scrollIntoView({block:'start'})}else top()}
  else if(a==='start'){on=true;start();draw();top()}
  else if(a==='back'){if(!now().back.length)return;p.push('<');sure=false;save([...p]);draw();top()}
  else if(a==='quit'){if(!sure){sure=true;b.textContent='Yes, give up and show me the way';return}p.push('!');save([...p]);draw();done([...p]);box.scrollIntoView({block:'start'})}};
 draw();
 /* another phone may have got further */
 return{sync:l=>{p=[...l];on=on||p.length>0;moved=sure=false;draw()}}}
root.Chain={...api,load,Board,LOGO,style,head:headOf,page:id=>DB?.[id]};

/* ---------- the league. routes/{day} says a day is in and when it opens, routes/{day}/s/ends holds the two people, and chain/{day}_{player} is one
   player's go. The rules only let a go grow, one click at a time, and hide it from everyone else until the day closes ---------- */
let X=null,key='',gate=null,ends=null,go=null,goIn=false,err='',miss=false,wait=0,busy=false,mine=[],on=false,stop=null,sig='',board=null,pick='';const got={};
const refused=e=>e?.code==='permission-denied',doc=p=>X.db().doc(p),val=async p=>{const s=await doc(p).get();if(!s.exists&&s.metadata?.fromCache)throw new Error('offline');return s.exists?s.data():null};
const player=()=>X.S.me&&X.M(X.S.me),here=()=>document.body.dataset.view==='chain',starts=(l,a)=>a.every((x,i)=>l[i]===x);
/* clicks are kept on this device too until they've been saved */
const spot=()=>`pfc-chain-${key}-${X.S.me}`,keep=()=>{try{localStorage.setItem(spot(),JSON.stringify(mine))}catch{}},kept=()=>{try{const l=JSON.parse(localStorage.getItem(spot()));return Array.isArray(l)?l:[]}catch{return[]}};
const day=()=>({from:ends.a,to:ends.b}),where=(e,p)=>follow(e.a,e.b,p,DB),over=()=>{const s=where(ends,mine);return s.done||s.quit};
/* gets today's route, and follows this player's own go */
async function watch(){const k=root.Daily.at('chain');if(k!==key){stop?.();stop=null;key=k;gate=ends=go=null;goIn=on=false;err='';miss=false;wait=0;mine=[];sig=''}
 if(!key||!player()||busy||Date.now()<wait||ends&&stop)return;busy=true;const id=key;
 try{gate??=await val('routes/'+id);if(id!==key)return;miss=!gate;if(!gate){wait=Date.now()+15000;return}
  if(X.nowMs()<gate.o){wait=Date.now()+2000;return}
  const e=ends||await val(`routes/${id}/s/ends`);await load();if(id!==key)return;ends=e;err='';
  if(!stop){const me=X.S.me;stop=doc(`chain/${id}_${me}`).onSnapshot(s=>{if(id!==key||!s.exists&&s.metadata?.fromCache)return;const first=!goIn;goIn=true;go=s.exists?s.data():null;const l=go?.p||[];if(first){const k=kept();mine=k.length>l.length&&starts(k,l)?k:[...l];on=!!go;sig=''}else if(!starts(mine,l)){mine=[...l];keep();board?.sync(mine)}else if(go&&!on){on=true;sig=''}
   flush();X.games();draw()},e=>{stop=null;err=refused(e)?'rules':'net';wait=Date.now()+30000;draw()})}}
 catch(e){if(!refused(e))console.warn('chain',e);err=refused(e)?'rules':'net';wait=Date.now()+(gate?5000:30000)}finally{busy=false;X.games();draw()}}
/* saves the clicks one at a time, in order */
let sending=false;async function flush(){if(sending||!goIn||!go||go.p.length>=mine.length)return;sending=true;const id=key,ref=doc(`chain/${id}_${X.S.me}`);
 try{while(id===key&&go&&go.p.length<mine.length){const p=mine.slice(0,go.p.length+1);try{await ref.update({p});if(id===key&&(go?.p.length||0)<p.length)go={p}}
  catch(e){if(!refused(e))throw e;/* the day has closed, or another phone got there first: what was saved is what counts */const s=await ref.get();if(id!==key)return;go=s.exists?s.data():null;mine=[...go?.p||[]];keep();board?.sync(mine);X.games();return}}}
 catch(e){console.warn('chain',e);setTimeout(flush,2000)}finally{sending=false}}
async function begin(){on=true;const id=key;try{await doc(`chain/${id}_${X.S.me}`).set({p:[]});if(id===key){go??={p:[]};flush();X.games()}}catch(e){if(id!==key)return;if((await doc(`chain/${id}_${X.S.me}`).get().catch(()=>0))?.exists)return;console.warn('chain',e);on=false;sig='';draw();X.toast?.('That didn’t start. Check your connection and try again.')}}

/* ---------- closed days ---------- */
async function fetchDay(id){if(!await val('routes/'+id))return null;const e=await val(`routes/${id}/s/ends`);await load();const a={};await Promise.all(X.S.managers.map(async m=>{const g=await val(`chain/${id}_${m.id}`);if(g?.p.length)a[m.id]=g.p}));return{e,a}}
async function need(id){if(got[id]?.w||got[id]?.busy||got[id]?.wait>Date.now())return;got[id]={busy:true};try{const w=await fetchDay(id);got[id]=w?{w}:{none:true,wait:Date.now()+3e5}}catch(e){if(!refused(e))console.warn('chain',e);got[id]=refused(e)?{none:true,wait:Date.now()+3e5}:{err:true,wait:Date.now()+30000}}draw()}
/* one day's scores, for daily.js */
const tally=async id=>{const w=await fetchDay(id);if(!w)return{};got[id]={w};return Object.fromEntries(Object.entries(w.a).map(([m,p])=>[m,score(w.e.a,w.e.b,p,DB)]))};
/* what the host's page saves for one day, as a list for League.batch */
const put=(id,x)=>[[`routes/${id}`,{o:x.o}],[`routes/${id}/s/ends`,{a:x.a,b:x.b}]];
const steps=l=>l.map(i=>i==='<'?'back':i==='!'?'gave up':esc(DB[i]?.name||i)).join(', ');
function past(){const l=root.Daily.closed().filter(id=>!got[id]?.none);if(!l.length)return'';if(!l.includes(pick))pick=l[0];const id=pick,w=got[id]?.w,dn=x=>root.Daily.dayName(x),head=l.length>1?`<label>Results<select id="cwpick">${l.map(x=>`<option value="${x}" ${x===id?'selected':''}>${dn(x)}</option>`).join('')}</select></label>`:`<h3>Results, ${dn(id)}</h3>`;
 if(!w){need(id);return head+`<p class="soft">${got[id]?.err?'The results didn’t load. They’ll be tried again shortly.':'Loading…'}</p>`}
 const{a,b}=w.e,best1=best(a,b,DB),who=Object.entries(w.a).map(([m,p])=>({m,p,...where(w.e,p)})).sort((x,y)=>(x.done?x.clicks:999)-(y.done?y.clicks:999)),name=i=>esc(DB[i].name);
 return head+`<p><b>${name(a)}</b> to <b>${name(b)}</b>. The shortest way was ${num(best1.length-1,'click')}: ${best1.slice(1).map(name).join(', ')}.</p>`+(who.length?`<ol class="cwres">${who.map(x=>{const k=X.skin(x.m),n=who.filter(y=>y.done&&y.clicks<x.clicks).length;return`<li class="${k.cls}" style="--c:${k.c}">${k.el}<b>${x.done?['1st','2nd','3rd'][n]||n+1+'th':'–'}</b>${X.av(x.m,48)}<span class="nm">${X.plink(x.m)}</span><b>${x.done?num(x.clicks,'click'):x.quit?'Gave up':'Not there'}</b></li>`}).join('')}</ol>`+who.map(x=>`<details><summary>${X.uname(x.m)}’s way</summary><p>${steps(x.p)}</p></details>`).join(''):'<p>Nobody played this one.</p>')}

/* ---------- guests: a route of their own each day, kept in this browser ---------- */
let gP=null,gS=null,gErr=false,gAsk=null;const gLoad=()=>gAsk??=Promise.all([root.Daily.guestOf('chain'),load()]).then(([d])=>{gP=d;const s=root.Guest.get('chain');gS=s?.id===gP.id&&Array.isArray(s.p)&&follow(gP.a,gP.b,s.p,DB).ok?s:{id:gP.id,p:[],on:false};gErr=false},e=>{console.error(e);gErr=true}).then(()=>{gAsk=null;sig='';X.games();draw()});
const gSave=()=>root.Guest.put('chain',gS),gOver=()=>{const s=where(gP,gS.p);return s.done||s.quit};
function gDraw(box){if(!gP&&!gErr||gP&&gP.id!==root.Daily.guestId()&&(!gS.on||gOver()))gLoad();const s=JSON.stringify(['guest',gErr,gP?.id]);if(s===sig&&box.firstChild)return;sig=s;
 if(!gP){box.innerHTML=note(gErr?'The route didn’t load. Reload the page to try again.':'Loading…');return}
 box.innerHTML='<div id="cw0"></div><p class="soft cwft"></p>';box.querySelector('.cwft').innerHTML=root.Daily.freeNote();Board(X.$('cw0'),{from:gP.a,to:gP.b},gS,{start:()=>{gS.on=true;gSave()},save:p=>{gS.p=p;gSave();X.games()},foot:'<button type="button" class="go cwgo" data-cw>Play again</button>'})}

/* ---------- on the page ---------- */
const note=t=>`<div class="cw"><h2 class="cwt">${LOGO(72)}<span>Chain Wrestling</span></h2><p class="cwsay">${t}</p></div>`;
function draw(){if(!X||!here())return;const box=X.$('cw');style();if(root.Daily.free())return gDraw(box);
 const msg=!X.S.synced?'Loading…':!key?`The first route opens on ${root.Daily.dayName(root.Daily.FIRST)}.`:err==='rules'?'Chain Wrestling isn’t switched on yet. The host needs to publish the latest security rules in Firebase.':err?'Today’s route didn’t load. Reload the page to try again.':miss?'Nearly ready. It opens once the host has visited the site.':!ends||!goIn?'Loading…':'';
 const res=X.S.synced&&player()?past():'',top=msg||key+on;
 if(top!==sig||!box.firstChild){sig=top;board=null;box.innerHTML=(msg?note(msg):'<div id="cw0"></div>')+'<div class="cw" id="cwr"></div>';
  if(!msg)board=Board(X.$('cw0'),day(),{p:mine,on},{start:begin,save:p=>{mine=p;keep();flush();X.games()},foot:()=>`<p class="cwsay cwft">Everyone’s goes show at ${root.Daily.opens(key)}. A new route opens at midnight.</p>`})}
 const r=X.$('cwr');if(r.dataset.h!==res){r.dataset.h=res;r.innerHTML=res}r.hidden=!res}
/* the line and dot for the Games page. The dot goes once you've finished */
const status=()=>{if(X&&root.Daily.free()){if(!gP){if(!gErr)gLoad();return{on:false,text:''}}const s=where(gP,gS.p);return root.Daily.freeLine({on:true,text:gS.on&&!s.done&&!s.quit?`Carry on, ${num(s.clicks,'click')} so far`:'Ready to play'},s.done||s.quit)}
 if(!player()||!key||err||!ends||!goIn)return{on:false,text:!player()||!key?'':err==='rules'?'Not switched on yet':miss?'Nearly ready':err?'Didn’t load':'Loading…'};const s=where(ends,mine);return s.done?{on:false,text:`Played, ${num(s.clicks,'click')}`}:s.quit?{on:false,text:'Played, gave up'}:{on:true,text:on?`Carry on, ${num(s.clicks,'click')} so far`:'Ready to play'}};
function init(x){X=x;const s=X.$('cw');s.addEventListener('click',e=>{if(e.target.closest('[data-cw]')){gS.p=[];gS.on=false;gSave();sig='';draw();scrollTo({top:0})}});s.addEventListener('change',e=>{if(e.target.id==='cwpick'){pick=e.target.value;draw()}});setInterval(()=>{if(X.S.synced&&!root.Daily.free()){watch();flush();draw()}},5000)}
/* called whenever the league's data changes */
function update(){if(!X?.S.synced)return;if(!root.Daily.free())watch();X.games();draw()}
const show=()=>{if(!X)return;sig='';draw()};
Object.assign(root.Chain,{tally,load:put,pages:load,init,update,show,status});
})(typeof window!=='undefined'?window:globalThis);
