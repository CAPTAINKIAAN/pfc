/* Walkout: guess the hidden fighter. Each week the site hides a fighter at the end of the tunnel. Everyone gets their own go at naming him: ten yes-or-no
   questions, answered from UFC.com's facts in data/walkout/, and three guesses. This file holds the rules, the drawing and the board, then the site's part.
   The page that calls Board() decides who answers: the preview does it itself, and the site asks Firebase, so the name never reaches a player early. */
(function(root){
const ASKS=10,TRIES=3;
/* a question is saved by its id, or as vs_ and a fighter for "have they fought". A guess is is_ and a fighter */
const norm=s=>s.replace(/ł/g,'l').replace(/Ł/g,'L').replace(/ø/g,'o').replace(/đ/g,'d').replace(/ı/g,'i').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[.'’`]/g,'').replace(/[^a-z0-9]+/g,' ').trim(),slug=s=>norm(s).replace(/ /g,'-');
/* the facts file lists the men who can be hidden first (G), all of them drawn in looks.js, then the ones who are only there to be asked about. Each fighter's answers are the bits of one hex number, in the order of the questions */
function read(j){const Q=j.q.map(([id,g,t,full],i)=>({id,g,t,full,i})),n=Q.length,F=j.f.map(([name,hex,vs,nat,rec,div,al,look],i)=>({i,name,id:slug(name),vs,nat,rec,div,al:al||[[],[]],look:look||slug(name),b:[...hex].map(c=>parseInt(c,16).toString(2).padStart(4,'0')).join('').padStart(n,'0').slice(-n)}));
 return{v:j.v,Q,F,G:F.slice(0,j.n),q:Object.fromEntries(Q.map(q=>[q.id,q])),f:Object.fromEntries(F.map(f=>[f.id,f]))}}
const kind=t=>t.startsWith('is_')?'is':t.startsWith('vs_')?'vs':'q';
const answer=(D,f,t)=>kind(t)==='is'?t.slice(3)===f.id:kind(t)==='vs'?f.vs.includes(D.f[t.slice(3)]?.i):f.b[D.q[t]?.i]==='1';
/* every answer that isn’t a plain no, which is all that needs saving */
const sheet=(D,f)=>[...D.Q.filter(q=>f.b[q.i]==='1').map(q=>q.id),...f.vs.map(i=>'vs_'+D.F[i].id),'is_'+f.id];
const label=(D,t)=>kind(t)==='is'?D.f[t.slice(3)]?.name||'?':kind(t)==='vs'?'Fought '+(D.f[t.slice(3)]?.name||'?'):D.q[t]?.t||t,full=(D,t)=>kind(t)==='is'?`Is it ${label(D,t)}?`:kind(t)==='vs'?`Have they fought ${D.f[t.slice(3)].name} in the UFC?`:D.q[t].full;
/* who still fits: q is what's been asked and guessed, a its answers in step, null while one is on its way */
const left=(D,q,a)=>D.G.filter(f=>q.every((t,i)=>a[i]==null||answer(D,f,t)===a[i]));
/* what's saved is a scramble of the week and the id, so nobody looking through Firebase reads a name by accident. Guesses start with g and questions with q, which is how the rules tell them apart */
const code=(w,t)=>{let a=0xdeadbeef,b=0x41c6ce57;for(const c of w+'|'+t){const n=c.codePointAt(0);a=Math.imul(a^n,2654435761);b=Math.imul(b^n,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return(t.startsWith('is_')?'g':'q')+(4294967296*(2097151&b)+(a>>>0)).toString(36)};
const codes=(D,w)=>new Map([...D.Q.map(q=>q.id),...D.F.flatMap(f=>['vs_'+f.id,'is_'+f.id])].map(t=>[code(w,t),t]));
/* league points for a closed week. a is everyone's goes and f the fighter: 3 for naming him in the fewest questions and guesses, 2 for second and 1 for third,
   with ties sharing the higher place. Anyone else who played, finished or not, gets 1 */
const turns=g=>g.q.length+g.g.length,named=(g,f)=>g.g.includes('is_'+f);
const award=(a,f)=>{const l=Object.values(a).filter(g=>named(g,f)).map(turns),o={};for(const[m,g]of Object.entries(a))if(turns(g))o[m]=named(g,f)?Math.max(1,3-l.filter(n=>n<turns(g)).length):1;return o};
const api={ASKS,TRIES,turns,named,award,norm,slug,read,answer,sheet,label,full,left,code,codes,kind};if(typeof module!=='undefined'){module.exports=api;return}

const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`);
/* the logo: a figure in the light at the end of the tunnel */
const LOGO=n=>`<svg class="wkl" width="${n}" height="${n}" viewBox="0 0 28 28" shape-rendering="crispEdges" aria-hidden="true"><path fill="#0d0820" d="M0 0h28v28H0z"/><path fill="#5b1530" d="M2 2h24v24H2z"/><path fill="#a3203f" d="M4 5h20v21H4z"/><path fill="#ff9d2e" d="M6 8h16v18H6z"/><path fill="#ffe9a8" d="M8 10h12v16H8z"/><path fill="#0d0820" d="M12 11h4v4h-4zM10 15h8v5h-8zM9 16h1v4H9zM18 16h1v4h-1zM11 20h2v6h-2zM15 20h2v6h-2z"/></svg>`;

/* ---------- the tunnel, drawn a pixel at a time ---------- */
const W=320,H=212,CX=160,FL=186,DW=52,DT=34;
const rnd=(x,y,s=0)=>{const n=Math.sin(x*12.9898+y*78.233+s*37.7)*43758.5453;return n-Math.floor(n)};
let bg=null;
function tunnel(){if(bg)return bg;bg=document.createElement('canvas');bg.width=W;bg.height=H;const g=bg.getContext('2d'),r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 /* walls, ceiling and floor run from the edges to the doorway */
 const L=CX-DW,R=CX+DW,I=g.createImageData(W,H),d=I.data;
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const u=x<L?(L-x)/L:x>=R?(x-R+1)/(W-R):0,v=y<DT?(DT-y)/DT:0,w=y>=FL?(y-FL)/(H-FL):0,m=Math.max(u,v,w);if(!m)continue;
  let c;const z=1/(.16+m),band=Math.floor(z*5.2);
  if(w===m)c=[46,20,44].map((q,i)=>q+(1-w)*[120,52,14][i]*(Math.abs(x-CX)<70+w*60?1:.35));
  else if(v===m)c=band%2?[24,12,40]:[31,16,50];
  else{c=band%2?[70,19,44]:[84,24,52];const k=(y-DT)/(FL-DT);if(k>.72)c=[34,14,40];if(k>.7&&k<.73)c=[214,150,46];const f=Math.max(0,1-u*1.5);c=c.map((q,i)=>q+f*[96,44,10][i])}
  const n=(x+y)%2?0:3,i=(y*W+x)*4;d[i]=Math.min(255,c[0]+n);d[i+1]=Math.min(255,c[1]+n);d[i+2]=Math.min(255,c[2]+n);d[i+3]=255}
 g.putImageData(I,0,0);
 /* the door frame */
 r('#0d0820',L-5,DT-6,DW*2+10,6);r('#0d0820',L-5,DT-6,5,FL-DT+6);r('#0d0820',R,DT-6,5,FL-DT+6);r('#d6962e',L-3,DT-4,DW*2+6,2);r('#d6962e',L-3,DT-4,2,FL-DT+4);r('#d6962e',R+1,DT-4,2,FL-DT+4);
 return bg}
/* where the ten lamps hang: five down each wall, the nearest biggest */
const LAMP=k=>{const s=k%2,n=k>>1,z=[1,.8,.62,.47,.35][n],x=CX+(s?1:-1)*(DW+8+(CX-DW-24)*[1,.72,.48,.27,.08][n]),y=DT+34-26*z;return[Math.round(x),Math.round(y+4),Math.max(3,Math.round(9*z))]};
let S=null,on=false,tick=0,last=0;const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const sil=new Map,sprite=(id,dark,pose='')=>{const k=id+dark+pose;if(sil.has(k))return sil.get(k);const s=root.Faceoff?.sprite(id,'a',pose);if(!s)return null;if(!dark){sil.set(k,s);return s}
 const c=document.createElement('canvas');c.width=s.width;c.height=s.height;const g=c.getContext('2d');g.drawImage(s,0,0);g.globalCompositeOperation='source-in';g.fillStyle=dark;g.fillRect(0,0,c.width,c.height);sil.set(k,c);return c};
function paint(){const{cv,lamps,show,mood}=S,g=cv.getContext('2d'),r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)},t=still?6:tick,L=CX-DW,n=still?99:S.rev,y0q=FL-98;g.imageSmoothingEnabled=false;
 /* the light behind him: gold, white when he's named, red when he gets away */
 const G=mood==='won'?['#ff9d2e','#ffc93c','#ffe9a8','#fffbe8']:mood==='lost'?['#5a0c22','#8f1230','#c81e3e','#ff5a5a']:['#a3341f','#e0701f','#ffa836','#ffdc82'];
 r(G[0],L,DT,DW*2,FL-DT);for(const[i,w]of[[1,43],[2,33],[3,22]])for(let y=DT;y<FL;y++){const q=Math.round(w+Math.sin(y/9+t/7+i)*1.6);if(y>DT+(3-i)*0+i*5)r(G[i],CX-q,y,q*2,1)}
 /* his flag fills the doorway behind him */
 if(show&&n>5&&root.Emblem?.flag(g,S.nat,L,DT+6,DW*2,80,t))r(mood==='lost'?'#2a061870':'#1c0a3040',L,DT,DW*2,90);
 g.drawImage(tunnel(),0,0);
 /* beams thrown down the tunnel */
 g.globalAlpha=.1;g.fillStyle=G[2];for(const a of[-1,1]){g.beginPath();g.moveTo(CX+a*DW,DT);g.lineTo(CX+a*150,H);g.lineTo(CX+a*(74+Math.sin(t/13)*8),H);g.closePath();g.fill()}g.globalAlpha=1;
 for(let k=0;k<ASKS;k++){const[x,y,z]=LAMP(ASKS-1-k),v=lamps[k],c=v==null?'#3a2350':v?'#3ddc84':'#ff4d5e',h=v==null?'#4d3168':v?'#c6ffdc':'#ffc2c4';if(v!=null){g.globalAlpha=.16+(still?0:.05*Math.sin(t/4+k));r(c,x-z*2,y-z*2,z*4+z,z*4+z);g.globalAlpha=.22;r(c,x-z,y-z,z*3,z*3);g.globalAlpha=1}
  r('#0d0820',x-2,y-2,z+4,z+4);r(c,x,y,z,z);r(h,x+1,y+1,Math.max(1,z>>1),Math.max(1,z>>2))}
 /* him. Until the go is over he is always the same dark shape, so the shape gives nothing away. Then the lights drop and he walks out as himself */
 const fig=(c,z,foot,dx=0)=>g.drawImage(c,Math.round(CX-50*z+dx),Math.round(foot-150*z),Math.round(112*z),Math.round(156*z)),rim=(c,z,foot,dx=0)=>{for(const[u,v]of[[-1,0],[1,0],[0,-1]])fig(c,z,foot+v,dx+u)},shadow=(z,y)=>{r('#0d082080',CX-34*z,y+1,68*z,3);r('#0d0820a0',CX-26*z,y+3,52*z,2)};
 const bob=still?0:Math.round(Math.sin(t/7));
 if(!show||n<6){const s=sprite('','#12081f'),e=sprite('','#ffdc82');shadow(.74,FL-1);if(s){if(!show)rim(e,.74,FL-1+bob);fig(s,.74,FL-1+bob)}
  if(!show){const m=['.####.','##..##','##..##','...##.','..##..','..##..','......','..##..','..##..'];m.forEach((l,j)=>[...l].forEach((c,i)=>c==='#'&&r('#ffdc82',CX-7+i*2,y0q+bob+j*2,2,2)))}}
 else{const k=Math.min(1,(n-6)/20),z=.74+.26*k,foot=FL-1+17*k,step=k<1?Math.round(Math.abs(Math.sin(n*.8))*-3):bob,sway=k<1?Math.round(Math.sin(n*.8)*2):0,pose=k===1&&mood==='won'?'win':'',s=sprite(show,'',pose),e=sprite(show,mood==='lost'?'#ff6a6a':'#fff6c8',pose);shadow(z,foot+1);
  if(s){rim(e,z,foot+step,sway);fig(s,z,foot+step,sway);if(k<.55){g.globalAlpha=1-k/.55;fig(sprite(show,'#12081f',pose),z,foot+step,sway);g.globalAlpha=1}}}
 if(show&&n<9){r(`rgba(8,3,20,${n<6?.45+n*.08:.9-(n-6)*.3})`,0,0,W,H)}
 if(show&&n>5&&n<30)for(let i=0;i<14;i++){const a=(n-5)*(2+rnd(i,11)*3),sd=i%2?1:-1;g.globalAlpha=Math.max(0,.5-(n-5)/50);r('#fff0d8',CX+sd*(40+rnd(i,12)*20)+sd*a*.4-9,FL+8-a*2-rnd(i,13)*20,18-n*.3,12);g.globalAlpha=1}
 /* smoke along the floor */
 for(let i=0;i<26;i++){const w=22+rnd(i,1)*44,sp=.25+rnd(i,2)*.6,x0=((rnd(i,3)*(W+90)+t*sp*(i%2?1:-1))%(W+90)+W+90)%(W+90)-60,y0=FL-7+rnd(i,4)*30;g.globalAlpha=.1+rnd(i,5)*.12;r(show&&mood==='won'?'#fff0c8':mood==='lost'?'#d8607a':'#e8a878',x0,y0,Math.round(w),3+(i%3)*2);r('#fff0d8',x0+6,y0-2,Math.round(w*.6),2)}g.globalAlpha=1;
 /* the crowd over the barriers, some of them filming */
 for(const a of[0,1])for(let i=0;i<7;i++){const w=13+(i%3)*2,x0=a?W-10-i*13:-4+i*13,h=30-i*3.4+rnd(i,a,7)*5,b=still?0:Math.round(Math.sin(t/3+i*1.7+a)*(mood==='won'?2.4:.7)),y0=H-h+b;if(h<9)continue;r('#0a0518',x0,y0,w-3,h+4);r('#0a0518',x0-3,y0+11,w+3,h);if(mood==='won'||i%3===1){const q=x0+(a?-1:w-5);r('#0a0518',q,y0-9,3,14);if(i%3===1){r('#0a0518',q-2,y0-15,7,8);r(rnd(i,t>>4,a)>.7?'#fff':'#7fd8ff',q-1,y0-14,5,5)}}}
 if(mood==='won'&&!still&&n>25)for(let i=0;i<34;i++){const y0=(rnd(i,9)*H+t*(1.4+rnd(i,8)*1.6))%H;r(['#ffc93c','#ff4d5e','#4fd6e8','#fff1e0'][i%4],rnd(i,6)*W+Math.sin(t/6+i)*5,y0,3,i%2?2:4)}
 if(S.flash>0){r(`rgba(255,250,225,${S.flash/6})`,0,0,W,H);S.flash--}}
const loop=n=>{if(!S?.cv.isConnected){on=false;return}requestAnimationFrame(loop);if(n-last<80||!S.cv.getClientRects().length)return;last=n;tick++;if(S.show&&S.rev<99&&++S.rev===26)S.flash=5;paint()};
function stage(cv,o){const was=S;S={cv,flash:0,rev:o.show&&was&&!was.show&&!still?0:99,...o};paint();if(!on&&!still){on=true;requestAnimationFrame(loop)}}

const CSS=`.wk{display:grid;gap:18px}.wk p{margin:0;max-width:none}.wkl{display:block;flex:none;border:3px solid #fff1e0}.wkh{display:flex;align-items:center;gap:14px;font:400 clamp(24px,4.6vw,38px)/1.3 Press,VT,monospace;color:#fff1e0;text-shadow:4px 4px 0 #d8431f;margin:0}
.wkg{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:18px 28px;align-items:start}.wkc,.wkr{display:grid;gap:14px;align-content:start}
.wks{border:4px solid #0d0820;box-shadow:0 0 0 3px #d6962e}.wks canvas{display:block;width:100%;image-rendering:pixelated}
.wkn{background:#0d0820;border-top:3px solid #d6962e;padding:10px 12px;text-align:center;line-height:1.15}.wkn b{display:block;font:400 clamp(17px,3vw,26px)/1.3 Press,VT,monospace;color:#ffc93c}.wkn span{font-size:21px}.wkn.lost b{color:#ff8a94}
.wkt{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px;font-size:21px;line-height:1.1;color:#e6cfa8;text-align:center}.wkt b{display:block;font:400 clamp(24px,3.6vw,32px)/1.2 Press,VT,monospace;color:#ffc93c}.wkt span:nth-child(2){display:flex;gap:8px}.wkgl{width:36px;height:36px}.wkgl.x{opacity:.28;filter:grayscale(1)}
.wka{display:flex;flex-wrap:wrap;gap:7px;list-style:none;margin:0;padding:0}.wka li{display:flex;align-items:center;gap:8px;padding:5px 11px 5px 6px;border:3px solid #0d0820;background:#4a1626;font-size:21px;line-height:1.15}.wka li.y{background:#0f5a3a}.wka li.new{animation:wkin .3s steps(4)}.wka b{font:400 14px/1 Press,VT,monospace;padding:7px 6px;background:#ff4d5e;color:#0d0820}.wka .y b{background:#3ddc84}
.wkm{display:grid;grid-template-columns:1fr 1fr}.wkm button{min-height:56px;font:400 clamp(13px,2.4vw,17px)/1.3 Press,VT,monospace;background:#0d0820;border:4px solid #d6962e;color:#ffdc82;box-shadow:none}.wkm button[aria-pressed=true]{background:#ffc93c;color:#0d0820}.wkm button+button{border-left:0}
.wkb{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:12px;align-items:center;background:#3a1230;border:4px solid #0d0820;padding:10px 10px 10px 14px;min-height:84px;font-size:24px;line-height:1.15}.wkb .go{min-width:92px;min-height:56px;font-size:24px}
.wkx{display:flex;flex-wrap:wrap;gap:6px}.wkx button{min-height:46px;padding:5px 11px;font-size:21px}.wkq button{background:#241440;border-color:#6a4a9c;text-align:left}.wkq button[aria-pressed=true]{background:#ffc93c;color:#0d0820;border-color:#ffc93c}.wkq button:disabled{opacity:1;background:#4a1626;border-color:#0d0820;color:#ffd5d5}.wkq button.y:disabled{background:#0f5a3a;color:#d9ffe9}
.wkx.tabs button{background:none;border-color:#0000;border-bottom-color:#6a4a9c;box-shadow:none;color:#e6cfa8;padding-inline:9px}.wkx.tabs button[aria-pressed=true]{color:#ffc93c;border-bottom-color:#ffc93c}
.wki{width:100%;font:inherit;font-size:24px;min-height:54px;padding:8px 12px;border:4px solid #d6962e;background:#0d0820;color:#fff1e0;border-radius:0}.wko{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:6px}.wko button{text-align:left;font-size:21px;line-height:1.1}.wko p{grid-column:1/-1}
.wkf{font-size:21px;line-height:1.2;color:#e6cfa8}.wkp{font:400 clamp(22px,4vw,34px)/1.3 Press,VT,monospace;color:#ffc93c}.wkp.lost{color:#ff8a94}
.wkz{display:grid;grid-template-columns:minmax(0,260px) minmax(0,1fr);gap:18px;align-items:start;margin-top:14px}.wkz ol{list-style:none;margin:0;padding:0;display:grid;gap:6px}.wkz li{display:grid;grid-template-columns:auto minmax(0,1fr) 3ch;gap:14px;align-items:center;background:var(--c);padding:10px 14px;color:#fff}.wkz .nm{font-size:25px;font-weight:700}.wkz .nm small{display:block;font-size:20px;font-weight:400}.wkz .pt{font-size:32px;font-weight:700;text-align:right}.wkz .wkn b{font-size:17px}.wkpast{margin-top:44px;display:grid;gap:6px}
@keyframes wklate{from{opacity:0;translate:0 14px}}.wkn.late{animation:wklate .3s steps(4) 2.2s both}@keyframes wkin{from{scale:.7;opacity:.2}}@media(prefers-reduced-motion:reduce){.wka li.new{animation:none}}
@media(max-width:760px){.wkz{grid-template-columns:minmax(0,1fr)}.wkg{grid-template-columns:minmax(0,1fr);gap:14px}.wkh{font-size:22px;gap:10px}.wkl{width:46px;height:46px}.wk,.wkc,.wkr{gap:12px}.wkx button{font-size:20px;padding:4px 9px}.wka li{font-size:20px}}`;
let styled=false;const style=()=>{if(styled)return;styled=true;document.head.append(Object.assign(document.createElement('style'),{textContent:CSS}))};
const HEAD=`<h2 class="wkh">${LOGO(60)}Walkout</h2>`;
/* names as they're typed: every fighter in the game with a word that starts that way, best known first. Typing slips go to Deep Cut's finder */
function search(D,L,text,skip=()=>false){const q=norm(text);if(q.length<2)return[];const hit=n=>{const s=norm(n);return s.startsWith(q)||s.includes(' '+q)},l=L.filter(f=>!skip(f)&&[f.name,...f.al[0],...f.al[1]||[]].some(hit));if(l.length)return l.slice(0,8);
 D.find??=root.Trivia?.Finder(D.F.map(f=>[f.name,f.al[0],f.al[1]||[]]));const r=D.find?.(text)||{};return(r.hit?[r.hit]:r.ask||[]).map(n=>D.f[slug(n)]).filter(f=>f&&L.includes(f)&&!skip(f))}
const picks=(l,cur)=>l.map(f=>`<button type="button" data-f="${f.id}" aria-pressed="${f.id===cur}">${esc(f.name)}</button>`).join('');

/* a boxing glove for each guess left */
const GLOVE=on=>`<svg class="wkgl ${on?'':'x'}" viewBox="0 0 14 14" shape-rendering="crispEdges" aria-hidden="true"><path fill="#0d0820" d="M4 0h7v1h1v1h1v7h-1v2h-1v3H3v-3H2V9H1V5h2V2h1z"/><path fill="#e2263c" d="M5 1h6v1h1v7h-1v1H4V8H3V6h2z"/><path fill="#ff7a86" d="M6 2h3v1H6zM5 3h1v2H5z"/><path fill="#8f1128" d="M6 6h1v2H6zM7 8h4v1H7z"/><path fill="#fff1e0" d="M4 11h6v2H4z"/></svg>`;

/* ---------- the board ---------- st() gives the go as it stands: q asked and g guessed, with their answers qa and ga in step (null while one is on its way), end once it's over
   and hidden, the fighter's id once this player may see him. go(id) spends a question or a guess. foot() is what goes under a finished go,
   and free leaves out the league points */
function Board(box,D,{st,go,foot=()=>'',free=false}){style();let mode='ask',tab=D.Q[0].g,sel='',text='',busy=false,seen=0;const $=s=>box.querySelector(s);
 function draw(){const s=st(),fresh=!still&&!!s.hidden&&!!S&&!S.show&&S.cv.isConnected,h=s.hidden&&D.f[s.hidden],hit=s.ga.includes(true),all=[...s.q,...s.g],ans=[...s.qa,...s.ga],n=ASKS-s.q.length,m=TRIES-s.g.length,fit=left(D,all,ans).length;if(!n)mode='name';
  const tag=(t,a)=>`<li class="${a?'y':''} ${all.length>seen&&(t===s.q.at(-1)||t===s.g.at(-1))?'new':''}"><b>${a==null?'…':a?'YES':'NO'}</b>${esc(label(D,t))}</li>`;
  const ask=()=>`<div class="wkb"><span>${sel?esc(full(D,sel)):'Pick a question'}</span><button type="button" class="go" data-a="go" ${sel&&!busy?'':'disabled'}>${busy?'…':'Ask'}</button></div><div class="wkx tabs">${[...new Set(D.Q.map(q=>q.g)),'Fought'].map(g=>`<button type="button" data-g="${g}" aria-pressed="${g===tab}">${g}</button>`).join('')}</div>${tab==='Fought'?`<input class="wki" id="wki" placeholder="Have they fought…" aria-label="Have they fought" value="${esc(text)}" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="40"><div class="wko" id="wko"></div>`:`<div class="wkx wkq">${D.Q.filter(q=>q.g===tab).map(q=>{const k=s.q.indexOf(q.id);return`<button type="button" data-q="${q.id}" aria-pressed="${sel===q.id}" class="${k>=0&&s.qa[k]?'y':''}" ${k>=0?'disabled':''}>${esc(q.t)}</button>`}).join('')}</div>`}`;
  const name=()=>`<div class="wkb"><span>${sel?esc(full(D,sel)):'Who is it?'}</span><button type="button" class="go" data-a="go" ${sel&&!busy?'':'disabled'}>${busy?'…':'Guess'}</button></div><input class="wki" id="wki" placeholder="Fighter’s name" aria-label="Fighter’s name" value="${esc(text)}" autocomplete="off" autocorrect="off" spellcheck="false" maxlength="40"><div class="wko" id="wko"></div>`;
  box.innerHTML=`<div class="wk">${HEAD}<div class="wkg"><div class="wkc"><div class="wks"><canvas width="${W}" height="${H}" role="img" aria-label="${s.end&&h?esc(h.name)+' in the tunnel':'A fighter in the dark at the end of the tunnel'}"></canvas>${h?`<p class="wkn ${hit?'':'lost'} ${fresh?'late':''}"><b>${esc(h.name)}</b><span>${esc(h.div)}, ${h.rec} in the UFC</span></p>`:''}</div>${all.length?`<ul class="wka">${s.q.map((t,i)=>tag(t,s.qa[i])).join('')}${s.g.map((t,i)=>tag(t,s.ga[i])).join('')}</ul>`:''}</div>
  <div class="wkr">${s.end?`<p class="wkp ${hit?'':'lost'}">${hit?`Named in ${all.length}`:free?'Got away':'Got away. +1 point'}</p>`:`<div class="wkt"><span><b>${n}</b> question${n===1?'':'s'}</span><span role="img" aria-label="${m} guess${m===1?'':'es'} left">${Array.from({length:TRIES},(_,i)=>GLOVE(i<m)).join('')}</span><span><b>${fit}</b> still fit${fit===1?'s':''}</span></div>${n?`<div class="wkm"><button type="button" data-m="ask" aria-pressed="${mode==='ask'}">Ask</button><button type="button" data-m="name" aria-pressed="${mode==='name'}">Guess</button></div>`:''}${mode==='ask'?ask():name()}${all.length?'':`<p class="wkf">${free?'Name him in as few questions and guesses as you can.':'Fewest questions and guesses wins 3 points, then 2 and 1.'}</p>`}`}${s.end?foot(s):''}</div></div></div>`;seen=all.length;
  stage($('canvas'),{lamps:s.qa.slice(),show:h?h.look:'',nat:h?.nat||'',mood:s.end&&h?hit?'won':'lost':''});opts()}
 function opts(){const o=$('#wko');if(!o)return;const s=st(),pre=mode==='name'?'is_':'vs_',l=search(D,mode==='name'?D.G:D.F,text,f=>s.q.includes(pre+f.id)||s.g.includes(pre+f.id)),cur=sel.startsWith(pre)?sel.slice(3):'';o.innerHTML=l.length?picks(l,cur):norm(text).length>1?'<p>Not in the game. Try another name.</p>':''}
 function bar(){const b=$('.wkb');if(!b)return;b.firstElementChild.textContent=sel?full(D,sel):mode==='name'?'Who is it?':tab==='Fought'?'Pick a fighter':'Pick a question';b.querySelector('.go').disabled=!sel||busy;for(const x of box.querySelectorAll('[data-q]'))x.setAttribute('aria-pressed',x.dataset.q===sel);opts()}
 box.onclick=async e=>{const b=e.target.closest('button');if(!b||!box.contains(b)||busy)return;const d=b.dataset;
  if(d.m){mode=d.m;sel=text='';return draw()}if(d.g){tab=d.g;sel=text='';return draw()}if(d.q){sel=sel===d.q?'':d.q;return bar()}if(d.f){sel=(mode==='name'?'is_':'vs_')+d.f;return bar()}
  if(d.a==='go'&&sel){busy=true;b.disabled=true;b.textContent='…';try{if(await go(sel)!==false)sel=text=''}finally{busy=false;if(box.contains(b))draw()}}};
 box.oninput=e=>{if(e.target.id==='wki'){text=e.target.value;sel='';bar()}};
 draw();return()=>{if(!busy&&document.activeElement?.id!=='wki')draw()}}

root.Walkout={...api,LOGO,Board,style};

/* everyone's goes once a week has closed: him, then a row each. w is what the host's page saved, D the facts, and look(id) gives each player's box, picture and name */
function results(w,look){const hit=m=>named(w.a[m],w.f),who=Object.keys(w.a).sort((a,b)=>hit(b)-hit(a)||turns(w.a[a])-turns(w.a[b])),n=(k,s)=>`${k} ${s}${k===1?'':s==='guess'?'es':'s'}`;
 return`<div class="wkz"><div class="wks"><canvas width="200" height="150" role="img" aria-label="${esc(w.n)}"></canvas><p class="wkn"><b>${esc(w.n)}</b></p></div>${who.length?`<ol>${who.map(m=>{const k=look(m),g=w.a[m];return`<li class="${k.cls}" style="--c:${k.c}">${k.el}${k.av}<span class="nm">${k.name}<small>${hit(m)?`Named in ${turns(g)}`:'Didn’t name him'}: ${n(g.q.length,'question')}, ${n(g.g.length,'guess')}</small></span><span class="pt">${w.w[m]?'+'+w.w[m]:'0'}</span></li>`}).join('')}</ol>`:'<p>Nobody played this one.</p>'}</div>`}
/* the still in the results: him in front of his flag */
function poster(cv,f,k=0){const g=cv.getContext('2d'),s=root.Faceoff?.sprite(f.look,'a','win');g.imageSmoothingEnabled=false;g.fillStyle='#1e1545';g.fillRect(0,0,200,150);const ok=root.Emblem?.flag(g,f.nat,0,3,200,144,20);g.fillStyle='#1c0a3055';g.fillRect(0,0,200,150);if(s)g.drawImage(s,44,-2,112,156);if(!ok&&k<20)setTimeout(()=>cv.isConnected&&poster(cv,f,k+1),300)}

/* ---------- on the site ----------
   data/walkout.json is the list of who is hidden each week, locked with a key that only the host's account can read, and data/walkout/{v}.json holds the
   facts. The host's page unlocks the list and saves the coming weeks in Firebase: mystery/{week} says it's ready, mystery/{week}/s/pick is the fighter and
   mystery/{week}/a/{code} is there for every answer that's yes. The rules open an answer only once it's been paid for with a question or a guess, so nobody
   can look ahead. walkout/{week}_{player} is one player's go. A week is named after the Sunday it closes and opens the Monday before. Once it has closed,
   the host's page saves everyone's goes and the league points in league/walkout */
const AHEAD=6,DAY=864e5;
let X=null,L=null,bad=false,loading=null,key='',gen=0,ref=null,stop=null,facts=null,C=null,mark=null,markAt=0,go=null,loaded=false,err='',busy=false,catching=false,A={},hid='',redraw=null,sig='',pick='',holdTill=0,working=false;const got={},put=new Set,FX={};
const T=()=>root.Trivia,closeOf=w=>T().closeOf(w),here=()=>document.body.dataset.view==='walkout',player=()=>!!X.S.me&&!!X.M(X.S.me),iso=t=>new Date(t).toISOString().slice(0,10);
const week=(n=0)=>{const t=X.nowMs(),d=new Date(t).getUTCDay();return iso(t+((7-d)%7+n*7)*DAY)},live=w=>!!L&&w>=L.from&&w<=L.to;
const closed=()=>{const l=[];if(L)for(let w=week(-1);w>=L.from;w=iso(Date.parse(w)-7*DAY))if(w<=L.to)l.push(w);return l};
const json=u=>fetch(u).then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}),load=()=>loading??=json('data/walkout.json').then(j=>{L=j;bad=false},e=>{console.error(e);bad=true;loading=null});
const factsOf=v=>FX[v]??=json(`data/walkout/${encodeURIComponent(v)}.json`).then(read).catch(e=>{delete FX[v];throw e});
const doc=p=>X.db().doc(p),refused=e=>e?.code==='permission-denied',val=async p=>{const s=await doc(p).get();if(!s.exists&&s.metadata?.fromCache)throw new Error('offline');return s.exists?s.data():null},nap=n=>new Promise(r=>setTimeout(r,n));
const won=(d,sid)=>{const o={};for(const w of Object.values(d?.weeks||{}))if(w.s===sid)for(const[m,p]of Object.entries(w.w||{}))o[m]=(o[m]||0)+p;return o};
const over=()=>!!go&&(go.g.length>=TRIES||go.g.some(c=>A[c])),note=()=>{X.games();draw()};

/* follow the player's own go this week */
function watch(){const w=week(),k=live(w)&&player()?w+'_'+X.S.me:'';
 if(k!==key){stop?.();gen++;key=k;stop=mark=go=redraw=null;loaded=false;err=hid=sig='';A={};markAt=0;busy=catching=false;if(k){const n=gen;ref=doc('walkout/'+k);
  stop=ref.onSnapshot(s=>{if(n!==gen)return;err='';if(!busy)go=s.exists?s.data():null;if(!s.metadata?.fromCache||s.exists){if(go&&!busy)catchUp();else loaded=true}note()},e=>{if(n!==gen)return;err=e.code||'error';note()})}}
 if(k&&!mark&&!err&&Date.now()>markAt){markAt=Date.now()+20000;const n=gen;val('mystery/'+w).then(async d=>{if(!d||n!==gen)return;const f=await factsOf(d.v);if(n!==gen)return;facts=f;C=codes(f,w);mark=d;note();if(go)catchUp()}).catch(e=>{if(n===gen&&refused(e)){err=e.code;note()}else markAt=0})}}
/* the answers to everything asked so far, and him once the go is over */
async function answers(){const w=key.slice(0,10),n=gen,l=[...go.q,...go.g].filter(c=>!(c in A));await Promise.all(l.map(async c=>{const d=await val(`mystery/${w}/a/${c}`);if(n===gen)A[c]=!!d}));
 if(n===gen&&over()&&!hid){const f=C.get((await val(`mystery/${w}/s/pick`)).f);if(n===gen)hid=f?.slice(3)||''}}
async function catchUp(){if(catching||busy||!mark)return;catching=true;const n=gen;try{await answers();if(n===gen)loaded=true}catch(e){console.warn('walkout',e);setTimeout(()=>n===gen&&go&&catchUp(),4000)}finally{if(n===gen){catching=false;note()}}}
async function turn(t){if(!mark||busy)return false;busy=true;const n=gen,c=code(key.slice(0,10),t),is=kind(t)==='is',old=go||{q:[],g:[]},next={q:is?old.q:[...old.q,c],g:is?[...old.g,c]:old.g};
 try{await ref.set(next)}catch(e){console.warn('walkout',e);busy=false;if(refused(e)){const s=await ref.get().catch(()=>null);if(n===gen&&s){go=s.exists?s.data():null;catchUp()}X.toast('That one didn’t count. Your go has been brought up to date.')}else X.toast('That didn’t send. Check your connection and try again.');return false}
 /* from here it's spent, so keep going until its answer is back */
 if(n===gen)go=next;for(let i=0;n===gen;i++)try{await answers();break}catch(e){if(i>4){X.toast('Your turn is in, but the answer didn’t come back. Reload the page to carry on.');break}await nap(1500)}
 if(n===gen){busy=false;X.games()}return true}
const st=()=>{const id=c=>C.get(c)||'',ans=c=>c in A?A[c]:null,q=go?.q||[],g=go?.g||[];return{q:q.map(id),g:g.map(id),qa:q.map(ans),ga:g.map(ans),end:over(),hidden:over()?hid:''}};

/* ---------- closed weeks ---------- */
const saved=w=>X.S.walkout?.weeks?.[w]||got[w]?.w;
/* worked out again from the facts, so a page closed at the wrong moment costs nobody a point */
async function fetchWeek(w){const m=await val('mystery/'+w);if(!m)return null;const[D,p]=await Promise.all([factsOf(m.v),val(`mystery/${w}/s/pick`)]),map=codes(D,w),f=D.f[map.get(p.f).slice(3)],a={};
 await Promise.all(X.S.managers.map(async x=>{const g=await val(`walkout/${w}_${x.id}`);if(!g)return;const q=g.q.map(c=>map.get(c)).filter(Boolean),n=g.g.map(c=>map.get(c)).filter(Boolean);a[x.id]={q,g:n,y:q.map(t=>+answer(D,f,t)).join('')}}));return{f:f.id,n:f.name,v:m.v,a,w:award(a,f.id)}}
async function need(w){if(saved(w)||got[w]?.busy||got[w]?.wait>Date.now())return;got[w]={busy:true};try{const d=await fetchWeek(w);got[w]=d?{w:d}:{none:true,wait:Date.now()+3e5}}catch(e){console.warn('walkout',e);got[w]={err:true,wait:Date.now()+30000}}sig='';draw()}
/* host only: saves the coming weeks, a few at a time, and each closed one with its league points, once */
const unlock=async(s,k)=>{const b=Uint8Array.from(atob(s),c=>c.charCodeAt(0)),c=await crypto.subtle.importKey('raw',Uint8Array.from(k.match(/../g),x=>parseInt(x,16)),'AES-GCM',false,['decrypt']);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},c,b.slice(12))))};
async function host(){if(working||!L||!X.S.owner||!X.hostFree()||Date.now()<holdTill)return;working=true;
 try{let list=null;for(let i=0;i<AHEAD;i++){const w=week(i);if(!live(w)||put.has(w))continue;if(!(await val('mystery/'+w).catch(e=>{throw refused(e)?{quiet:true}:e}))){
    if(!list){const k=(await val('secrets/sprawl'))?.k;if(!k)break;list=await unlock(L.x,k)}const D=await factsOf(L.v),f=D.f[list[w]];if(!f)continue;
    await root.League.batch([[`mystery/${w}/s/pick`,{f:code(w,'is_'+f.id)}],...sheet(D,f).map(t=>[`mystery/${w}/a/${code(w,t)}`,{v:true}]),['mystery/'+w,{v:L.v}]]);if(!i){markAt=0;watch()}}put.add(w)}
  const c=X.cfg();if(c.season&&X.S.walkoutIn){const old=X.S.walkout?.weeks||{},add={};for(const w of closed()){if(old[w]||w<c.season.start||got[w]?.none)continue;const d=await fetchWeek(w);if(d)add[w]={s:X.sid(),...d};else got[w]={none:true,wait:Infinity}}
   if(Object.keys(add).length&&X.hostFree())await doc('league/walkout').set({weeks:{...X.S.walkout?.weeks,...add}})}}
 catch(e){if(!e?.quiet)console.warn('walkout',e);holdTill=Date.now()+60000}finally{working=false}}

/* ---------- drawing ---------- */
const starts=()=>new Date(Date.parse(L.from)-6*DAY).toLocaleDateString('en-GB',{timeZone:'UTC',weekday:'long',day:'numeric',month:'long'});
function past(){const l=closed().filter(w=>!got[w]?.none);if(!l.length)return'';if(!l.includes(pick))pick=l[0];const id=pick,w=saved(id),day=x=>new Date(closeOf(x)-1).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'long'}),head=l.length>1?`<label>Results<select id="wkpick">${l.map(x=>`<option value="${x}" ${x===id?'selected':''}>${saved(x)?.n?esc(saved(x).n)+', ':''}${day(x)}</option>`).join('')}</select></label>`:`<h3>Results, ${day(id)}</h3>`;
 if(!w){need(id);return head+`<p class="soft">${got[id]?.err?'The results didn’t load. They’ll be tried again shortly.':'Loading…'}</p>`}
 return head+results(w,m=>({...X.skin(m),av:X.av(m,48),name:X.plink(m)}))}
/* guests: a fighter picked at random each time, answered here because nothing rides on it. The go is saved in this browser */
let gD=null,gS=null,gErr=false,gAsk=null;
const gNew=()=>({q:[],g:[],f:gD.G[Math.floor(Math.random()*gD.G.length)].id}),gOk=x=>!!x&&gD.G.includes(gD.f[x.f])&&Array.isArray(x.q)&&Array.isArray(x.g)&&[...x.q,...x.g].every(t=>kind(t)==='q'?gD.q[t]:gD.f[t.slice(3)]);
const gLoad=()=>gAsk??=load().then(()=>{if(!L)throw new Error('walkout');return factsOf(L.v)}).then(D=>{gD=D;const x=root.Guest.get('walkout');gS=gOk(x)?x:gNew();gErr=false},e=>{console.error(e);gErr=true}).then(()=>{gAsk=null;note()});
const gSt=()=>{const on=t=>answer(gD,gD.f[gS.f],t),qa=gS.q.map(on),ga=gS.g.map(on),end=ga.includes(true)||ga.length>=TRIES;return{q:gS.q,g:gS.g,qa,ga,end,hidden:end?gS.f:''}};
async function gTurn(t){gS[kind(t)==='is'?'g':'q'].push(t);root.Guest.put('walkout',gS);X.games();return true}
function gDraw(){if(!gD&&!gErr)gLoad();const s='guest'+(gD?1:0)+gErr;if(s===sig)return;sig=s;redraw=null;const b=X.$('wob'),o=X.$('wor');o._h=o.innerHTML=`<p class="soft" style="margin-top:26px">${X.guestNote()}</p>`;
 if(gD)Board(b,gD,{st:gSt,go:gTurn,free:true,foot:()=>'<button type="button" class="go" data-next>Next fighter</button>'});else{b.innerHTML=`<div class="wk">${HEAD}<p class="lg">${gErr?'The game didn’t load. Reload the page to try again.':'Loading…'}</p></div>`;b.onclick=b.oninput=null}}
function draw(){if(!X||!here())return;const box=X.$('wo');style();if(!box.firstChild)box.innerHTML='<div id="wob"></div><div id="wor"></div>';if(X.guest())return gDraw();const w=week();
 const msg=bad?'The game didn’t load. Reload the page to try again.':!X.S.synced||!L?'Loading…':w<L.from?`The first fighter walks out on ${starts()}.`:!live(w)?'Nothing on right now.':err==='permission-denied'?'Walkout isn’t switched on yet. The host needs to publish the latest security rules in Firebase.':err?'Your go didn’t load. Reload the page to try again.':!loaded?'Loading…':!mark?'Nearly ready. It opens once the host has visited the site.':'';
 const b=X.$('wob'),s=msg||JSON.stringify([key,go,A,hid]);if(s!==sig){sig=s;if(msg){redraw=null;b.innerHTML=`<div class="wk">${HEAD}<p class="lg">${msg}</p></div>`;b.onclick=b.oninput=null}else if(redraw)redraw();else redraw=Board(b,facts,{st,go:turn,foot:()=>`<p class="lg">Results and points show after ${T().closeText(w)}.</p>`})}
 const r=L&&X.S.synced&&player()?past():'',o=X.$('wor');if(o._h!==r){o._h=r;o.innerHTML=r&&`<div class="wkpast">${r}</div>`;const cv=o.querySelector('canvas'),d=saved(pick);if(cv)factsOf(d.v).then(D=>cv.isConnected&&poster(cv,D.f[d.f]),()=>{})}}
/* the line and dot for the Games page */
const status=()=>{if(X?.guest()){if(!gD){if(!gErr)gLoad();return{on:false,text:''}}return{on:true,text:gS.q.length+gS.g.length&&!gSt().end?'Carry on':'Ready to play'}}
 if(!L||!X||!player())return{on:false,text:''};const w=week();if(w<L.from)return{on:false,text:'Starts '+starts()};if(!live(w))return{on:false,text:'Nothing on right now'};if(err)return{on:false,text:err==='permission-denied'?'Not switched on yet':''};if(!loaded)return{on:false,text:''};if(!mark)return{on:false,text:'Nearly ready'};
 return over()?{on:false,text:'Played'}:{on:true,text:go?'Carry on':'Ready to play'}};
/* last weeks' fighters and who named them, best first, for the inbox */
const news=()=>Object.entries(X?.S.walkout?.weeks||{}).map(([w,d])=>({id:w,at:closeOf(w),name:d.n,who:Object.keys(d.a||{}).filter(m=>named(d.a[m],d.f)).sort((x,y)=>turns(d.a[x])-turns(d.a[y]))}));
function init(x){X=x;X.$('wo').addEventListener('click',e=>{if(e.target.closest('[data-next]')){gS=gNew();root.Guest.put('walkout',gS);sig='';draw();X.games();scrollTo({top:0})}});X.$('wo').addEventListener('change',e=>{if(e.target.id==='wkpick'){pick=e.target.value;draw()}});setInterval(()=>{if(X.S.synced&&L){watch();host();draw()}},5000)}
/* called whenever the league's data changes */
function update(){if(!X?.S.synced)return;load().then(()=>{if(L)watch();X.games();draw();host()})}
const show=()=>{if(!X)return;sig='';redraw=null;load().then(draw);draw()};
Object.assign(root.Walkout,{init,update,show,status,won,news});
})(typeof window!=='undefined'?window:globalThis);
