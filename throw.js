/* Throw: the spelling bee game. One go a day, 90 seconds, and the same seven letters in
   the same places for everyone; make words of four letters or more that use the gold one, and letters can repeat. Ordinary words count, UFC fighters and fight words count double. Every word is a throw on an ancient Greek vase, from the days when
   pankration, wrestling and boxing in one, was an Olympic sport. This file holds the scoring, the board and the drawing. The page that calls
   Board() decides which words are right and keeps the player's list. */
(function(root){
/* 90 seconds a go. The rules allow GRACE seconds more, for the last words to arrive on a slow connection */
const SECS=90,GRACE=15;
/* the ranks: name, share of the full score, and league points once reached. levels() turns a full score into the score each rank needs */
const RANKS=[['Athlete',.08,0],['Olympian',.2,1],['Demigod',.35,2],['God',.5,3]],levels=full=>RANKS.map(x=>Math.ceil(full*x[1]));
const every=(w,p)=>[...(p.c+p.l)].every(x=>w.includes(x));
/* four letters score 1, longer words a point a letter, all seven letters 7 more, and UFC words double */
const worth=(w,p,ufc)=>((w.length===4?1:w.length)+(every(w,p)?7:0))*(ufc?2:1);
/* what's wrong with a word before the list is even looked at, or '' */
const fault=(w,p,got)=>w.length<4?'Four letters or more':[...w].some(x=>!(p.c+p.l).includes(x))?'Not one of the letters':!w.includes(p.c)?`It needs the ${p.c.toUpperCase()}`:got.includes(w)?'Already thrown':'';
const rank=(n,r)=>r.reduce((a,x,k)=>n>=x?k:a,-1),league=(n,r)=>RANKS[rank(n,r)]?.[2]||0;
/* the letters come with their word list scrambled: each word is looked up by a number made from it, and what it's worth and who it is can only
   be read once you have the word. It keeps the answers from being seen by accident. The list that decides the points is kept shut by the rules */
const h53=(t,z=0)=>{let a=0xdeadbeef^z,b=0x41c6ce57^z;for(let i=0;i<t.length;i++){const c=t.charCodeAt(i);a=Math.imul(a^c,2654435761);b=Math.imul(b^c,1597334677)}a=Math.imul(a^a>>>16,2246822507)^Math.imul(b^b>>>13,3266489909);b=Math.imul(b^b>>>16,2246822507)^Math.imul(a^a>>>13,3266489909);return 4294967296*(2097151&b)+(a>>>0)};
const veil=(t,b)=>{let a=h53(t,7)>>>0;return b.map(x=>{a=a+0x6d2b79f5|0;let q=Math.imul(a^a>>>15,1|a);q=q+Math.imul(q^q>>>7,61|q)^q;return x^((q^q>>>14)>>>0)%256})};
const spot=(salt,w)=>h53(salt+':'+w).toString(36),seal=(salt,w,text)=>btoa(String.fromCharCode(...veil(salt+':'+w,new TextEncoder().encode(text)))),unseal=(salt,w,x)=>new TextDecoder().decode(veil(salt+':'+w,Uint8Array.from(atob(x),c=>c.charCodeAt(0))));
/* the one week played before the letters went daily, named after the Sunday it closes. It pays league points of its own */
const WEEK='2027-01-03';
const api={SECS,levels,RANKS,worth,every,fault,rank,league,spot,seal,unseal,WEEK};if(typeof module!=='undefined'){module.exports=api;return}

const esc=s=>String(s).replace(/[&<>"']/g,c=>`&#${c.charCodeAt(0)};`),cap=s=>s[0].toUpperCase()+s.slice(1);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
/* ---------- the vase ----------
   black-figure wrestlers, like the ones on ancient Greek pots: black bodies on fired clay, with the details scratched in. The one on the left
   is the player, in a kilt cut from his banner's print. Every word is a throw, and a new challenger walks in after each one */
const W=216,H=120,GY=107,CLAY='#cf6a34',DEEP='#a94c22',BLACK='#1a1110',CREAM='#f4dfb2',WINE='#8a2438';
const KEY=['#######.','#.....#.','#.###.#.','#.#...#.','#.#####.','#.......','########'];
const rad=a=>a*Math.PI/180,lerp=(a,b,k)=>a+(b-a)*k;
/* a pose is a list of angles in degrees, 0 hanging down and 90 straight ahead: [torso lean, head, near arm, forearm, far arm, forearm, near
   thigh, shin, far thigh, shin] */
const P={lock:[38,8,78,100,70,112,-18,-42,44,2],stand:[6,0,40,85,60,105,-12,-20,16,2],
 step:[20,0,95,85,85,75,48,4,-26,-40],drop:[52,10,70,95,82,60,46,-30,-34,-52],pull:[-14,-14,96,128,104,136,24,-14,-14,-22],arch:[-74,-40,150,186,158,190,30,-34,4,-46],
 lift:[0,-8,128,198,138,206,-24,-26,26,2],hug:[16,4,96,84,88,72,34,-6,-22,-34],walk:[4,0,18,40,-24,4,26,6,-22,-34],walk2:[4,0,-22,6,22,44,-22,-32,24,4],hurl:[34,6,118,96,126,104,-32,-40,38,6],win:[-4,-12,168,176,24,-6,-10,-14,14,4],
 fly:[10,-22,140,160,120,150,38,-18,8,-40],flat:[0,-6,150,120,20,40,30,-24,8,0],carry:[8,-30,130,170,20,60,40,-30,14,-20]};
/* one wrestler. r turns him about his hips, and with y left out he stands on the ground */
function wrestler(g,p,o){const{x,r=0,f=1,kilt,band=CREAM,beard=true,ink=BLACK,cut=CREAM,s=1,wreath}=o,L={t:25,ua:13,fa:13,th:18,sh:18};let y=o.y;
 const at=(a,l)=>[Math.sin(rad(a))*l,Math.cos(rad(a))*l],add=(a,b)=>[a[0]+b[0],a[1]+b[1]],leg=(u,v)=>{const k=at(u,L.th),q=add(k,at(v,L.sh));return[k,q]};
 const N=leg(p[6],p[7]),F=leg(p[8],p[9]);if(y===undefined)y=GY-(Math.max(N[1][1],F[1][1])+2.5)*s;
 const up=at(180-p[0],L.t),sh=up,neck=add(up,at(180-p[0]*.8-p[1],4)),hd=add(up,at(180-p[0]*.6-p[1]*1.4,11.5));
 const arm=(u,v,d)=>{const b=add(sh,d),e=add(b,at(u,L.ua));return[b,e,add(e,at(v,L.fa))]},ax=Math.cos(rad(p[0])),A1=arm(p[2],p[3],[-1.5*ax,2]),A2=arm(p[4],p[5],[2.5*ax,2.5]);
 const c=document.createElement('canvas');c.width=c.height=136;const k=c.getContext('2d',{willReadFrequently:true}),D=136,E=136,ox=Math.round(x)-68,oy=Math.round(y)-68,px=new Uint8Array(D*E);
 /* every shape is drawn soft, then cut to hard pixels. A shape with an edge gets a scratched line round it where it crosses the body */
 const lay=(n,fn,edge)=>{if(s<1&&n===2)return;k.setTransform(1,0,0,1,0,0);k.clearRect(0,0,D,E);k.translate(68,68);k.scale(f*s,s);k.rotate(rad(r));k.lineCap=k.lineJoin='round';k.fillStyle=k.strokeStyle='#000';fn();const a=k.getImageData(0,0,D,E).data,on=i=>a[i*4+3]>118;
  if(edge)for(let i=D;i<D*E-D;i++)if(!on(i)&&px[i]&&(on(i-1)||on(i+1)||on(i-D)||on(i+D)))px[i]=2;for(let i=0;i<D*E;i++)if(on(i)&&(n!==2||px[i]))px[i]=n};
 const limb=(a,b,w1,w2)=>{const an=Math.atan2(b[1]-a[1],b[0]-a[0])+Math.PI/2;k.beginPath();k.arc(a[0],a[1],w1,an,an+Math.PI);k.arc(b[0],b[1],w2,an+Math.PI,an+2*Math.PI);k.closePath();k.fill()},line=(w,...q)=>{k.lineWidth=w;k.beginPath();q.forEach(([u,v],i)=>i?k.lineTo(u,v):k.moveTo(u,v));k.stroke()};
 const foot=(q,v)=>{const d=at(v+88,6);limb(add(q,at(v,-1)),add(q,d),2.4,1.7)},legs=(l,v)=>{limb([0,0],l[0],6.6,4.3);limb(l[0],l[1],4.6,2.3);foot(l[1],v)},hand=(a)=>{limb(a[0],a[1],4,3);limb(a[1],a[2],3.2,2.2);limb(a[2],a[2],2.7,2.7)};
 lay(1,()=>hand(A2));lay(1,()=>legs(F,p[9]),true);
 lay(1,()=>{const n=[Math.cos(rad(p[0])),Math.sin(rad(p[0]))],q=(b,a,d)=>[b[0]+n[0]*a*0+n[0]*d,b[1]+n[1]*d],m=at(180-p[0],10);k.beginPath();for(const[b,d]of[[[0,1],-5.6],[m,-5],[add(sh,at(180-p[0],-3)),-8.6],[sh,-7],[sh,7.4],[add(sh,at(180-p[0],-5)),9],[m,5.6],[[0,1],6]]){const z=q(b,0,d);k.lineTo(z[0],z[1])}k.closePath();k.fill();k.lineWidth=2.4;k.stroke();limb(sh,hd,4,3.6)},true);
 /* the head: long nose, pointed beard, hair tied with a band */
 const tilt=rad(p[0]*.55+p[1]),head=fn=>()=>{k.save();k.translate(hd[0],hd[1]);k.rotate(tilt);fn();k.restore()};
 lay(1,head(()=>{k.beginPath();k.ellipse(-.6,-.6,6.2,6.6,0,0,7);k.fill();k.beginPath();k.moveTo(3,-5);k.lineTo(6.4,-2);k.lineTo(9.4,1.8);k.lineTo(6,2.6);k.lineTo(6.2,4.4);if(beard){k.lineTo(9.4,11.4);k.lineTo(1.6,8.4)}else k.lineTo(3,6.4);k.lineTo(-3,5);k.closePath();k.fill();k.beginPath();k.ellipse(-5.6,2.6,2.8,3.6,.3,0,7);k.fill()}));
 lay(4,head(()=>line(1.5,[-6.6,-1.4],[-1,-4.4],[4.6,-4.6])));lay(2,head(()=>{k.beginPath();k.ellipse(3.1,-.6,1.5,1.2,0,0,7);k.fill()}));
 if(wreath)for(let i=0;i<5;i++)lay(4,head(()=>{k.beginPath();k.ellipse(-6+i*2.7,-4-Math.sin(i*.8)*2.6,1.8,1,-.9+i*.35,0,7);k.fill()}));
 /* scratched muscle lines */
 const T=(d,a)=>add(at(180-p[0],a),[Math.cos(rad(p[0]))*d,Math.sin(rad(p[0]))*d]);lay(2,()=>{line(1,T(-2,17),T(2,15),T(6,17.5));line(1,T(1,13),T(1.6,6));line(.9,T(4,10.5),T(.6,10))});
 lay(1,()=>legs(N,p[7]),true);lay(2,()=>{const h=at(p[6],1);line(1,add(h,at(p[6]+18,8)),add(h,at(p[6]+7,15)));line(1,add(N[0],at(p[7]+16,4)),add(N[0],at(p[7]+6,11)))});
 const kl=a=>{const u=at(a,9.6);return u},kn=()=>{k.beginPath();const w1=T(-6.4,4),w2=T(6.6,4),a=add(kl(p[6]),[-6.4*Math.cos(rad(p[6])),6.4*Math.sin(rad(p[6]))]),b=add(kl(p[8]),[6*Math.cos(rad(p[8])),-6*Math.sin(rad(p[8]))]),m=add(at(p[6],10.5),[5*Math.cos(rad(p[6])),0]);k.moveTo(...w1);k.lineTo(...w2);k.lineTo(...b);k.lineTo(...m);k.lineTo(...a);k.closePath();k.fill();k.lineWidth=1.6;k.stroke()};
 k.setTransform(1,0,0,1,0,0);lay(6,kn,true);lay(4,()=>line(2,T(-6.4,4.4),T(6.6,4.4)));
 lay(1,()=>hand(A1),true);
 const I=g.getImageData(0,0,W,H),d=I.data,rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),C={1:rgb(ink),2:rgb(cut),3:rgb(WINE),4:rgb(band)},pr=kilt?.getContext?kilt.getContext('2d').getImageData(0,0,kilt.width,kilt.height):null,kc=rgb(typeof kilt==='string'?kilt:WINE);
 for(let j=Math.max(0,oy);j<Math.min(H,oy+E);j++)for(let i=Math.max(0,ox);i<Math.min(W,ox+D);i++){const n=px[(j-oy)*D+i-ox];if(!n)continue;let q=C[n];if(n===6){if(pr){const u=((i-Math.round(x)+56)%pr.width+pr.width)%pr.width,v=((j-Math.round(y)+8)%pr.height+pr.height)%pr.height,z=(v*pr.width+u)*4;q=[pr.data[z],pr.data[z+1],pr.data[z+2]]}else q=kc}const z=(j*W+i)*4;d[z]=q[0];d[z+1]=q[1];d[z+2]=q[2];d[z+3]=255}
 g.putImageData(I,0,0);return y}

/* the pictures drawn once: the vase behind the wrestlers, and the marble floor under the letters */
const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c},hash=(x,y)=>{const n=Math.sin(x*12.9898+y*78.233)*43758.5453;return n-Math.floor(n)};
const vase=()=>{const c=canvas(W,H),g=c.getContext('2d'),b=(f,x,y,w,h)=>{g.fillStyle=f;g.fillRect(x,y,w,h)};b(CLAY,0,0,W,H);for(let i=0;i<900;i++){const x=hash(i,1)*W|0,y=hash(i,2)*H|0;b(hash(i,3)<.5?'#c4602c':'#d97a42',x,y,hash(i,4)<.3?2:1,1)}
 /* the pot curves away at the sides */
 for(let x=0;x<14;x++)for(let y=0;y<H;y++)if(hash(x,y)>x/14)b(DEEP,x,y,1,1),b(DEEP,W-1-x,y,1,1);
 for(const y0 of[0,H-10]){b(BLACK,0,y0,W,10);for(let x=0;x<W;x++)for(let y=0;y<7;y++)if(KEY[y][x%8]==='#')b(CLAY,x,y0+1+y+(y0?1:0),1,1)}b(BLACK,0,GY,W,2);
 /* a column each side with a prize jar on top, as on the pots given to winners */
 for(const x of[17,W-17]){b(BLACK,x-7,GY-3,15,3);b(BLACK,x-5,48,11,GY-51);for(const d of[-3,0,3])b(CLAY,x+d,50,1,GY-55);b(BLACK,x-6,45,13,3);b(BLACK,x-8,42,17,3);
  b(BLACK,x-3,40,7,2);b(BLACK,x-1,38,3,2);b(BLACK,x-5,29,11,6);b(BLACK,x-4,27,9,10);b(BLACK,x-2,22,5,5);b(BLACK,x-4,20,9,2);b(BLACK,x-5,23,1,5);b(BLACK,x+5,23,1,5);b(CLAY,x-4,31,9,1);b(CREAM,x-1,33,3,1)}return c};
const floor=()=>{const N=172,c=canvas(N,N),g=c.getContext('2d'),I=g.createImageData(N,N),C=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),blk=C(BLACK),cl=C(CLAY),m1=C('#e9e2d6'),m2=C('#d9d0c4'),m3=C('#c3b7ab'),R=N/2,q=Math.SQRT1_2;
 for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x+.5-R,v=y+.5-R,e=[[v<0?-v:v,u*Math.sign(v||1)*-1],[u<0?-u:u,v*Math.sign(u||1)],[(Math.abs(u)+Math.abs(v))*q,(Math.abs(u)-Math.abs(v))*q*Math.sign(u*v||1)]].sort((a,b)=>b[0]-a[0])[0],d=R-e[0],o=(y*N+x)*4;if(d<0)continue;let k;
  if(d<2)k=blk;else if(d<13){const a=Math.floor(d-3.5),t=Math.floor(e[1]+400);k=a>=0&&a<7&&KEY[a][t%8]==='#'?cl:blk}else if(d<15)k=cl;else{const vein=Math.sin((x+y*.6)*.07+Math.sin(y*.09)*1.7+Math.sin(x*.05)*1.2);k=vein>.965?m3:hash(x>>1,y>>1)<.12?m2:m1;const rr=Math.hypot(u,v);if(rr>66&&rr<67.4)k=m3}
  I.data[o]=k[0];I.data[o+1]=k[1];I.data[o+2]=k[2];I.data[o+3]=255}g.putImageData(I,0,0);return c};
/* the logo: a man held overhead, in the bowl of a cup. Drawn from the same wrestlers, then shrunk onto its own small grid */
let logo='';const LOGO=n=>{if(!logo){const N=56,c=canvas(N,N),g=c.getContext('2d'),big=canvas(W,H),k=big.getContext('2d',{willReadFrequently:true}),R=N/2;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x+.5-R,v=y+.5-R,d=Math.hypot(u,v);g.fillStyle=d>R?'#0000':d>R-3?BLACK:d>R-4.4?CREAM:d>R-5.6?BLACK:CLAY;g.fillRect(x,y,1,1)}
  wrestler(k,P.lift,{x:28,y:32,s:.5,cut:CLAY,kilt:WINE});wrestler(k,P.carry,{x:30,y:14,r:86,f:-1,s:.5,cut:CLAY,kilt:CREAM});g.drawImage(big,0,0);g.fillStyle=BLACK;g.fillRect(8,48,40,2);logo=c.toDataURL()}
 return`<img class="thl" src="${logo}" width="${n}" height="${n}" alt="">`};
/* a stepped, 8-bit circle: a discus */
const DISC=(()=>{const n=22,p=[];for(let q=0;q<4;q++)for(let i=0;i<=5;i++){const a=(q*90+i*18)*Math.PI/180,x=Math.round((Math.sin(a)*.5+.5)*n)/n*100,y=Math.round((.5-Math.cos(a)*.5)*n)/n*100,l=p.at(-1);if(l&&l[0]!==x&&l[1]!==y)p.push(q%2?[l[0],y]:[x,l[1]]);p.push([x,y])}return`polygon(${p.map(([x,y])=>`${x.toFixed(2)}% ${y.toFixed(2)}%`).join(',')})`})();
const CSS=`.thl{display:block;flex:none;image-rendering:pixelated}.twh{display:flex;align-items:center;gap:14px;font:400 clamp(24px,4.6vw,38px)/1.3 Press,VT,monospace;color:#f4dfb2;text-shadow:4px 4px 0 #a94c22;margin:0}
.twg{max-width:1080px;margin-inline:auto;display:grid;grid-template-columns:minmax(0,1.12fr) minmax(0,1fr);gap:14px 34px;grid-template-areas:"top top" "bag say" "bag pad" "list pad" "list ." ;grid-template-rows:auto auto auto auto 1fr;align-items:start}
.twtop{grid-area:top;display:flex;justify-content:space-between;align-items:center;gap:14px 24px}.twn{font:400 clamp(20px,3.4vw,30px)/1 Press,VT,monospace;color:#fff1e0;text-align:right;text-shadow:3px 3px 0 #0d0820}
/* the bag, with the ranks along the top like a power bar */
.twbag{grid-area:bag;border:4px solid #0d0820;box-shadow:0 0 0 3px #3d3270;background:#0d0820}.twbag canvas{display:block;width:100%;aspect-ratio:216/120;image-rendering:pixelated;object-fit:cover;object-position:50% 50%}
.twbar{position:relative;height:20px;background:#3b1c12;border-bottom:4px solid #0d0820}.twbar>i{position:absolute;inset:0 auto 0 0;background:linear-gradient(#fff0b8 0 4px,#eab54a 4px 12px,#b97f22 12px);transition:width .3s steps(6)}.twbar>u{position:absolute;top:0;bottom:0;width:4px;margin-left:-2px;background:#0d0820}
.twrk{display:grid;background:#0d0820;color:#8d80bd;font-size:19px;line-height:1.05;text-align:right}.twrk span{padding:6px 7px 7px 2px}.twrk b{display:block;font-size:20px}.twrk .on{color:#f3c04c}
/* the word being thrown */
.twsay{grid-area:say;display:grid;gap:4px;justify-items:center;text-align:center}.tww{font:400 clamp(21px,3.3vw,32px)/1.3 Press,VT,monospace;min-height:1.3em;color:#fff1e0;letter-spacing:.02em;max-width:100%;overflow-wrap:anywhere}.tww b{color:#f3c04c;font-weight:400}.tww:after{content:"";display:inline-block;width:4px;height:1em;background:#4fd6e8;vertical-align:-.12em;margin-left:5px}.twm{min-height:1.3em;font-size:25px;line-height:1.3;color:#bdb0e6;margin:0}.twm.ufc{color:#f3c04c}.twm b{color:#fff1e0}
/* the canvas from above, with a pad for each letter */
.twpad{grid-area:pad;display:grid;gap:14px;justify-items:center}.twoct{position:relative;width:min(100%,430px);aspect-ratio:1}.twoct canvas{position:absolute;inset:0;width:100%;height:100%;image-rendering:pixelated}
.twoct button{position:absolute;z-index:1;width:24%;height:24%;min-height:0;left:calc(50% + var(--x)*25.2%);top:calc(50% + var(--y)*25.2%);translate:-50% -50%;padding:0;border:0;background:#1a1110;clip-path:${DISC};box-shadow:none;touch-action:manipulation;-webkit-tap-highlight-color:transparent}
.twoct button span{position:absolute;inset:4.5%;clip-path:${DISC};background:radial-gradient(circle,#0000 0 56%,#5e2811 56% 60%,#0000 60%),linear-gradient(135deg,#d98a4c 0 30%,#b5622c 30% 74%,#8a4319 74%);color:#fff3da;text-shadow:2px 2px 0 #3b1a0c;display:grid;place-items:center;font:400 clamp(22px,6vw,34px)/1 Press,VT,monospace;padding:.1em 0 0 .1em}.twoct button.c span{background:radial-gradient(circle,#0000 0 56%,#b97f22 56% 60%,#0000 60%),linear-gradient(135deg,#fff0b8 0 30%,#f3c04c 30% 74%,#cf9427 74%);color:#1a1110;text-shadow:none}
.twoct button:active:not(:disabled){transform:none;scale:.92}.twoct button:focus-visible{outline:0;background:#1aa7c4}.twoct button:disabled{opacity:1}
.twt{font:400 clamp(24px,4.4vw,40px)/1 Press,VT,monospace;color:#f3c04c;text-shadow:3px 3px 0 #0d0820;margin-left:auto}.twt.low{color:#ff5a4e}.tww.off{display:none}.twb.one{grid-template-columns:1fr!important}.twb{display:grid;grid-template-columns:1fr 1.6fr;gap:8px;width:min(100%,430px)}.twb button{min-height:58px;font-size:23px;padding-inline:12px}
.twlist{grid-area:list;display:flex;flex-wrap:wrap;gap:6px;margin:0;padding:0;list-style:none}.twlist li{background:#1e1545;color:#fff1e0;padding:3px 9px 4px;font-size:22px;line-height:1.2}.twlist li.u{background:#f3c04c;color:#0d0820;font-weight:700}.twlist li.no{background:none;color:#a99cd6;box-shadow:inset 0 0 0 2px #3d3270}.twlist li.no.u{color:#f3c04c;box-shadow:inset 0 0 0 2px #8a6a1c;font-weight:400}.twlist .h{flex-basis:100%;background:none;color:#bdb0e6;padding:0}
.tws{max-width:860px;margin-inline:auto;display:grid;gap:16px}.tws p{margin:0;max-width:none}.twft{text-align:center;margin:20px auto 0;max-width:none}
.twx{list-style:none;margin:0;padding:0;display:grid;gap:6px}.twx li{display:grid;grid-template-columns:auto minmax(0,1fr) 3ch;gap:14px;align-items:center;background:var(--c);padding:10px 14px;color:#fff}.twx .nm{font-size:25px;font-weight:700}.twx small{display:block;font-size:20px}.twx .pt{font-size:32px;font-weight:700;text-align:right}.tws details summary{cursor:pointer;color:#4fd6e8;padding:8px 0}
@keyframes twno{0%,100%{translate:0}20%,60%{translate:-8px}40%,80%{translate:8px}}@media(prefers-reduced-motion:no-preference){.tww.bad{animation:twno .4s steps(8)}.tww:after{animation:twcu 1s steps(1) infinite}@keyframes twcu{50%{opacity:0}}}
@media(max-width:820px){.twb.one{order:-1}.twg{grid-template-columns:minmax(0,1fr);scroll-margin-top:8px;grid-template-areas:"top" "bag" "say" "pad" "list";grid-template-rows:none;gap:10px}.twh{font-size:22px;gap:10px}.twh .thl{width:46px;height:46px}.twbag canvas{aspect-ratio:216/98}.twrk{font-size:17px}.twrk b{font-size:18px}.twrk span{padding:4px 5px 5px 1px}.twoct{width:min(100%,304px,42vh)}.twb{width:min(100%,340px)}.twsay{gap:0}.tww{font-size:20px}.twm{font-size:20px}.twpad{gap:10px}.twb button{min-height:52px}}`;
let styled=false;const style=()=>{if(styled)return;styled=true;document.head.append(Object.assign(document.createElement('style'),{textContent:CSS}))};

/* ---------- the throws ----------
   each throw is a list of moments: [ticks to get there, the player's x and pose, the challenger's x, height, turn and pose]. A height of 0 is
   standing on the ground, and one marked with ! is where he hits it. The ring's owner stands on the left */
const AX=79,BX=139,LOW=GY-8;
const THROWS={
 trip:['TRIP',[[3,94,'step',140,0,-8,'pull'],[4,98,'drop',155,74,-58,'fly'],[3,98,'drop',164,LOW,-92,'flat','!']]],
 hip:['HIP THROW',[[4,104,'hug',130,0,6,'lock'],[4,102,'drop',100,42,95,'carry'],[4,98,'drop',56,58,190,'fly'],[2,94,'step',44,LOW,268,'flat','!']]],
 suplex:['SUPLEX',[[4,112,'hug',128,0,0,'pull'],[4,106,'pull',112,48,22,'carry'],[4,96,'arch',72,38,120,'fly'],[3,92,'arch',50,LOW,268,'flat','!']]],
 over:['BODY SLAM',[[4,110,'drop',126,60,30,'carry'],[5,98,'lift',98,21,86,'carry'],[4,96,'lift',95,20,88,'carry'],[4,104,'hurl',150,44,170,'fly'],[3,106,'hurl',168,LOW,268,'flat','!']]],
 olympus:['OVER OLYMPUS',[[4,110,'drop',126,60,30,'carry'],[5,98,'lift',98,21,86,'carry'],[5,95,'lift',94,22,90,'carry'],[3,104,'hurl',138,16,190,'fly'],[4,106,'win',176,-50,420,'fly','!']]]};
const KIND={4:'trip',5:'hip',6:'suplex'};
function Ring(cv,{print,rank=-1}={}){const g=cv.getContext('2d',{willReadFrequently:true});cv.width=W;cv.height=H;const wall=vase(),kilt=print&&root.Prints?.has(print)?root.Prints.cut(print):'#1f6f8b';
 let t=0,q=[],now=null,k=0,n=0,out=0,walk=0,fx=null,on=false,last=0,lv=rank,foe=0;
 const FOE=[WINE,CREAM,'#5b3423','#1f6f8b'],mixp=(a,b,z)=>a.map((v,i)=>lerp(v,b[i],z));
 const word=(m,col,x,y)=>{g.font='8px Press,monospace';g.textAlign='center';g.textBaseline='top';g.fillStyle=BLACK;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[-1,1],[1,-1],[-1,-1]])g.fillText(m,x+a,y+b);g.fillStyle=col;g.fillText(m,x,y)};
 const START=[0,AX,'lock',BX,0,0,'lock'],hipAt=p=>{const f=(u,v)=>Math.cos(rad(u))*18+Math.cos(rad(v))*18;return GY-Math.max(f(p[6],p[7]),f(p[8],p[9]))-2.5};
 function paint(){g.drawImage(wall,0,0);const jolt=fx&&fx.n>fx.max-4&&!still?(t%2?1:-1):0;
  if(lv>2){g.save();g.beginPath();g.rect(0,10,W,GY-10);g.clip();for(let i=0;i<12;i++){const a=i*Math.PI/6+(still?0:t/60);g.fillStyle='#f3c04c55';g.beginPath();g.moveTo(AX,66);g.lineTo(AX+Math.cos(a-.09)*150,66+Math.sin(a-.09)*150);g.lineTo(AX+Math.cos(a+.09)*150,66+Math.sin(a+.09)*150);g.fill()}g.restore()}
  const bob=still?0:Math.sin(t/5)*1.6,me={kilt,wreath:lv>=1,band:lv>1?'#f3c04c':CREAM},him={f:-1,kilt:FOE[foe%4]};let A,B;
  if(now){const s=now.s,a=k?s[k-1]:START,b=s[Math.min(k,s.length-1)],z=k<s.length?Math.min(1,n/b[0]):1,pa=mixp(P[a[2]],P[b[2]],z),pb=mixp(P[a[6]],P[b[6]],z),h=(m,p)=>m[4]||hipAt(p);
   A=[pa,{...me,x:lerp(a[1],b[1],z)}];B=[pb,{...him,x:lerp(a[3],b[3],z),y:lerp(h(a,pa),h(b,pb),z),r:lerp(a[5],b[5],z)}];if(k>=s.length){const e=s.at(-1),y=out/10;A[0]=mixp(P[e[2]],P[now.ko?'win':'stand'],Math.min(1,y));if(!now.ko&&out>12&&out%2)B=null}}
  else if(walk){const z=walk/16;A=[mixp(P.lock,P.stand,z),{...me,x:AX}];B=[mixp(P.walk,P.walk2,Math.sin(walk/1.6)*.5+.5),{...him,x:BX+z*96}]}
  else{const p=mixp(P.lock,P.step,.12+bob*.06);A=[p,{...me,x:AX+bob}];B=[p,{...him,x:BX+bob}]}
  /* the man on top is drawn last */
  const low=B&&B[1].y>80,l=low?[B,A]:[A,B];for(const v of l)if(v)wrestler(g,v[0],{...v[1],x:v[1].x+jolt});
  if(fx){const m=fx.max-fx.n;if(fx.ko){if(m<6&&!still){g.fillStyle=m%2?'#fff3da':'#f3c04c';g.beginPath();[[176,10],[158,44],[170,44],[150,86],[190,36],[177,36],[196,10]].forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()}}
    else if(m<7&&!still)for(let i=0;i<9;i++){const d=(i-4)*(3+m*1.6);g.fillStyle=i%2?CREAM:DEEP;g.fillRect(Math.round(fx.x+d),Math.round(GY-3-hash(i,7)*m*2.2),3,3)}
   word(fx.say,fx.ufc?'#ffd666':CREAM,108-fx.gap,15);word('+'+fx.pts,'#fff',108+fx.say.length*4+4,15)}}
 const hitAt=()=>{const e=now.s.at(-1);fx={say:now.say,pts:now.pts,ufc:now.ufc,ko:now.ko,gap:4+String(now.pts).length*4,x:e[3],n:now.ko?34:26,max:now.ko?34:26}};
 const idle=()=>!now&&!walk&&!fx&&!q.length;
 function tick(){t++;if(fx&&--fx.n<1)fx=null;const rush=q.length?2:1;
  if(walk){walk=Math.max(0,walk-rush);return}
  if(!now){if(q.length){now=q.shift();k=n=out=0}else return}
  if(k<now.s.length){if(++n>=now.s[k][0]){n=0;if(++k===now.s.length)hitAt()}}else if((out+=rush)>18){now=null;foe++;walk=16}}
 const loop=m=>{if(!on)return;if(!cv.isConnected||!cv.getClientRects().length){on=false;return}requestAnimationFrame(loop);if(m-last<45)return;last=m;const z=idle();tick();if(!z||t%3===0)paint()};
 paint();document.fonts?.load('8px Press').then(()=>paint());if(!still){on=true;requestAnimationFrame(loop)}
 return{rank:x=>{lv=x;if(still)paint()},hit(w,pts,ufc,ko){const[say,s]=THROWS[ko?'olympus':KIND[w.length]||'over'],o={say,s,pts,ufc,ko};if(still){now=o;k=s.length;out=0;hitAt();paint();return}if(q.length>1)q.shift();q.push(o)},step:m=>{on=false;for(let i=0;i<m;i++)tick();paint()}}}

/* the board. p = {c: gold letter, l: the other six}, r = the score each rank needs, got = words landed. look(word) says whether a word is on the list:
   null, or {u: who or what it is, if it's a UFC word}. add(word) keeps it. ends is when the clock runs out, and then onEnd() is called.
   pays says whether the ranks are worth league points of their own. With start, the letters are still covered and the only button starts the clock. With done, the go is over, and done lists the words to show as missed */
const inView=box=>{const b=box.querySelector('.twb').getBoundingClientRect(),t=box.getBoundingClientRect();return t.top>=0&&b.bottom<=innerHeight};
const clock=ms=>{const n=Math.max(0,Math.ceil(ms/1000));return`${n/60|0}:${String(n%60).padStart(2,'0')}`};
function Board(box,p,{r,got=[],look=()=>null,add,foot='',done=null,print='',ends=0,onEnd,start=null,pays=false}={}){
 style();const live=!done&&!start,top=r.at(-1);let cur='',say='',ring=null,over=!live;const $=s=>box.querySelector(s),val=w=>worth(w,p,look(w)?.u),score=()=>got.reduce((a,w)=>a+val(w),0);
 const pos=[[0,-1],[.866,-.5],[.866,.5],[0,1],[-.866,.5],[-.866,-.5]],edge=[0,...r.map(x=>x/top)];
 box.innerHTML=`<div class="twg"><div class="twtop"><h2 class="twh">${LOGO(72)}Throw</h2><div class="twt" role="timer">${done?'':clock(SECS*1000)}</div><div class="twn"></div></div>
 <div class="twbag"><div class="twbar"><i></i>${r.slice(0,-1).map(x=>`<u style="left:${x/top*100}%"></u>`).join('')}</div><div class="twrk" style="grid-template-columns:${r.map((x,k)=>Math.max(.2,edge[k+1]-edge[k]).toFixed(3)+'fr').join(' ')}">${RANKS.map(([n,,l])=>`<span>${n}${pays?`<b>${l?'+'+l:'&nbsp;'}</b>`:''}</span>`).join('')}</div><canvas role="img" aria-label="Two wrestlers on an ancient Greek vase"></canvas></div>
 <div class="twsay"><div class="tww ${live?'':'off'}" aria-live="off"></div><p class="twm" role="status"></p></div>
 <div class="twpad"><div class="twoct" role="group" aria-label="Letters"></div>${start?'<div class="twb one"><button type="button" class="go" data-a="start">Start the clock</button></div>':live?'<div class="twb"><button type="button" data-a="del">Delete</button><button type="button" class="go" data-a="hit">Throw</button></div>':''}${foot}</div><ul class="twlist"></ul></div>`;
 $('.twoct').append(floor());$('.twoct').insertAdjacentHTML('beforeend',[[p?.c||'',0,0],...pos.map(([a,b],i)=>[p?.l[i]||'',a,b])].map(([x,a,b],i)=>`<button type="button" ${x?`data-l="${x}"`:''} class="${i?'':'c'}" style="--x:${a};--y:${b}" ${live?'':'disabled'}${i||!x?'':` aria-label="${x.toUpperCase()}, in every word"`}><span>${x.toUpperCase()}</span></button>`).join(''));
 const typed=()=>{$('.tww').innerHTML=[...cur].map(x=>x===p.c?`<b>${x.toUpperCase()}</b>`:x.toUpperCase()).join('')},tell=(t,c='')=>{say=t;const m=$('.twm');m.className='twm '+c;m.innerHTML=t};
 /* a UFC name keeps its own capitals, like MacDonald */
 const show=w=>look(w)?.u?.split(' ').find(x=>x.normalize('NFD').replace(/[^a-z]/gi,'').toLowerCase()===w&&x!==w)||cap(w),list=()=>{const li=(w,c)=>`<li class="${c} ${look(w)?.u?'u':''}">${esc(show(w))}</li>`,miss=(done||[]).filter(w=>!got.includes(w));$('.twlist').innerHTML=(got.length?`<li class="h">${got.length} word${got.length===1?'':'s'}</li>`:'')+[...got].sort().map(w=>li(w,'')).join('')+(miss.length?`<li class="h">Missed</li>${miss.map(w=>li(w,'no')).join('')}`:'')};
 const bar=()=>{const n=score(),k=rank(n,r);$('.twn').textContent=start?'':n;$('.twn').setAttribute('aria-label',n+' points');$('.twbar>i').style.width=Math.min(100,n/top*100)+'%';box.querySelectorAll('.twrk span').forEach((s,i)=>s.classList.toggle('on',i<=k));ring?.rank(k);return k};
 function hit(){if(over||!cur)return;const w=cur;let no=fault(w,p,got);const f=no?null:look(w);if(!no&&!f)no='Not on the list';cur='';
  if(no){typed();const e=$('.tww');e.textContent=w.toUpperCase();e.classList.remove('bad');void e.offsetWidth;e.classList.add('bad');setTimeout(()=>{e.classList.remove('bad');if(!cur)typed()},450);return tell(esc(no))}
  const was=rank(score(),r),n=val(w),ko=every(w,p);got.push(w);add?.(w);typed();list();const k=bar();ring.hit(w,n,!!f.u,ko);
  const up=k>was?`<b>${RANKS[k][0]}!</b> `:'';tell(up+(f.u?`${esc(f.u)}, double points`:ko?'All seven letters':up?'':`${cap(w)}, +${n}`),f.u?'ufc':'')}
 const press=a=>{if(a==='del'){cur=cur.slice(0,-1);typed()}else if(a==='hit')hit();else if(a==='start'){const b=$('[data-a=start]');b.disabled=true;b.textContent='Starting…';Promise.resolve(start()).catch(()=>{}).then(()=>{if(b.isConnected){b.disabled=false;b.textContent='Start the clock'}})}},type=x=>{if(cur.length<16){cur+=x;$('.tww').classList.remove('bad');typed();if(say)tell('')}};
 box.onclick=e=>{const b=e.target.closest('button');if(!b||b.disabled||over&&b.dataset.a!=='start')return;if(b.dataset.l)type(b.dataset.l);else if(b.dataset.a)press(b.dataset.a)};
 const key=e=>{if(!box.isConnected||!$('.twg')||box.twKey!==key)return removeEventListener('keydown',key);if(over||e.ctrlKey||e.metaKey||e.altKey||!box.getClientRects().length||e.target.closest?.('input,textarea,select'))return;
  if(/^[a-z]$/i.test(e.key)){e.preventDefault();type(e.key.toLowerCase())}else if(e.key==='Backspace'){e.preventDefault();press('del')}else if(e.key==='Enter'){e.preventDefault();press('hit')}};
 box.twKey=key;addEventListener('keydown',key);
 /* the clock is running, so make sure the whole board is in view */
 if(live&&!inView(box))box.firstChild.scrollIntoView();
 if(live){const tick=()=>{if(!box.isConnected||box.twKey!==key)return clearInterval(iv);const ms=ends-Date.now(),t=$('.twt'),x=clock(ms);if(t.textContent!==x)t.textContent=x;t.classList.toggle('low',ms<=10000);if(ms<=0){clearInterval(iv);over=true;onEnd?.()}},iv=setInterval(tick,200);tick()}
 if(p)typed();list();ring=Ring($('.twbag canvas'),{print,rank:rank(score(),r)});const k=bar(),l=pays?league(score(),r):0;
 tell(start?'One go, 90 seconds. Always use the gold letter. UFC words ×2':done?(k<0?'Time!':`Time! You finished on <b>${RANKS[k][0]}</b>${l?`, +${l} league point${l>1?'s':''}`:''}`):got.length?'':'Go!');
 /* words that arrived from somewhere else, such as the player's other phone, or one that wasn't accepted */
 return{sync(l){if(l.length===got.length&&l.every(w=>got.includes(w)))return;got.splice(0,got.length,...l);list();bar()}}}

/* everyone's scores, best first. With pays, each rank's league points are the number at the end, otherwise it's the score. rows = [{m, n: score, c: words}], and look(id) gives each player's box, picture and name */
function results(rows,r,look,pays){style();return`<ol class="twx">${[...rows].sort((a,b)=>b.n-a.n).map(x=>{const k=look(x.m),z=rank(x.n,r),l=league(x.n,r);return`<li class="${k.cls}" style="--c:${k.c}">${k.el}${k.av}<div><span class="nm">${k.name}</span><small>${z<0?'':RANKS[z][0]+', '}${pays?`${x.n} point${x.n===1?'':'s'} from `:''}${x.c} word${x.c===1?'':'s'}</small></div><span class="pt">${!pays?x.n:l?'+'+l:'0'}</span></li>`}).join('')}</ol>`}
root.Throw={...api,LOGO,Board,Ring,style,results};

/* ---------- on the site ----------
   There are new letters every day, named {date}-d, which daily.js unlocks and pays the points for. data/throw.json holds the one week from before that,
   which pays league points of its own. Both are locked with Sprawl's key, which only the host's account can read. The host's page
   unlocks them into Firebase: letters/{day} says when it opens and what each rank needs, s/bag is the letters with their
   scrambled list, open to a player once their clock is running, and s/list is the plain list.
   A go is timed by Firebase's clock, and so is the end of it. Everyone's words, and the list, open when the last league player has finished, or when
   the day closes.
   throw/{day}_{player} is one player's start time, words and score. The rules check every word against the list and add up the score themselves.
   laurels/{week}/p/{1 to 3}_{player} is one league point each, for reaching Olympian, Demigod and God, and the rules only accept one that has been
   earned. Once a week has closed, the host's page saves it in league/throw, and that record is used from then on, so nothing counts twice */
let X=null,key='',go=null,goIn=false,bag=null,err='',wait=0,stop=null,board=null,sig='',pick='',pend=[],busy=false,working=false,hold=0,miss=false,filled=false,gate=null,begun=0,starting=false;const got={},laurels={},claimed=new Set();
/* the clock starts when the letters appear. Another phone, or one that lost its note, goes by Firebase's start time */
const atKey=()=>`pfc-throw-${key}-${X.S.me}-at`,ends=()=>(begun||go?.t?.toMillis?.()||0)+SECS*1000,phase=()=>!go?'ready':Date.now()<ends()?'play':'over';
const T=()=>root.Trivia,here=()=>document.body.dataset.view==='throw',player=()=>!!X.S.me&&!!X.M(X.S.me),closeOf=id=>T().closeOf(id),refused=e=>e?.code==='permission-denied',doc=p=>X.db().doc(p);
const val=async p=>{const s=await doc(p).get();if(!s.exists&&s.metadata?.fromCache)throw new Error('offline');return s.exists?s.data():null};
const isD=id=>root.Daily.isDay(id),closed=()=>closeOf(WEEK)<=X.nowMs()?[WEEK]:[];
/* words thrown but not saved yet are kept in this browser too, so closing the page loses nothing */
const pk=()=>`pfc-throw-${key}-${X.S.me}`,keep=()=>{try{pend.length?localStorage.setItem(pk(),JSON.stringify(pend)):localStorage.removeItem(pk())}catch{}},mine=()=>[...(go?.w||[]),...pend.filter(w=>!go?.w.includes(w))];
const look=w=>{const x=bag?.h[spot(key,w)];if(!x)return null;const[,u]=unseal(key,w,x).split('|');return{u}};

/* ---------- league points ---------- */
const add=(o,m,p)=>{o[m]=(o[m]||0)+p};
/* a saved week: w is the points for season s, o any earned in an earlier season, d the day of the last one, and n and c each player's score and
   number of words */
const totals=l=>{const by={};let at=0;for(const x of l){add(by[x.s]??={},x.m,1);at=Math.max(at,x.t)}return{by,d:at?new Date(at).toISOString().slice(0,10):''}};
const read=s=>s.docs.map(x=>{const[,k,m]=/^([1-3])_(.+)$/.exec(x.id),d=x.data({serverTimestamps:'estimate'});return{k:+k,m,s:d.s,t:d.t?.toMillis?.()||Date.now()}});
const steps=(d,sid)=>{const weeks=d?.weeks||{},l=[];for(const[id,w]of Object.entries(weeks))l.push({d:w.d||id.slice(0,10),pts:{...(w.s===sid?w.w:w.o?.[sid])}});
 for(const[id,x]of Object.entries(laurels))if(!weeks[id]){const c=totals(x.l);l.push({d:c.d,pts:{...c.by[sid]}})}return l.filter(x=>Object.keys(x.pts).length)};
const won=(d,sid)=>{const o={};for(const x of steps(d,sid))for(const[m,p]of Object.entries(x.pts))add(o,m,p);return o};
/* follow the points of that first week, until the host's page has saved it */
function follow(){if(!X.S.throwIn||!(X.S.owner||player()))return;for(const id of[WEEK])if(!laurels[id]&&!X.S.throw?.weeks?.[id]){const c=laurels[id]={l:[],in:false};
 X.db().collection(`laurels/${id}/p`).onSnapshot(s=>{c.l=read(s);if(!s.metadata?.fromCache)c.in=true;X.redraw();claim();foot()},e=>{if(!refused(e))console.warn('throw',e);setTimeout(()=>{if(laurels[id]===c){delete laurels[id];follow()}},45000)})}}
async function claim(){const c=laurels[key];if(!c?.in||!go||!gate)return;const id=key;for(const k of[1,2,3]){const t=id+k;if(go.n<gate.r[k]||claimed.has(t)||c.l.some(x=>x.k===k&&x.m===X.S.me))continue;claimed.add(t);
 try{await doc(`laurels/${id}/p/${k}_${X.S.me}`).set({s:X.sid(),t:root.League.now()})}catch(e){console.warn('throw point',e);setTimeout(()=>{claimed.delete(t);claim()},refused(e)?45000:10000)}}}
const foot=()=>{const f=here()&&X.$('twf');if(!f||!gate)return;if(isD(key)){const h=`${phase()!=='over'||got[key]?.w?'':`Everyone’s words show here once you’ve all played, or at ${root.Daily.opens(key)}. `}New letters at midnight.`;if(f.textContent!==h)f.textContent=h;return}const n=league(go?.n||0,gate.r),m=(laurels[key]?.l||[]).filter(x=>x.m===X.S.me).length,h=`${!n?'':m>=n?`Your ${n} point${n>1?'s are':' is'} in the league table. `:'Adding your points to the league table… '}${phase()!=='over'?'':got[key]?.w?'':'Everyone’s words show here once you’ve all played. '}New letters after ${T().closeText(key)}.`;if(f.textContent!==h)f.textContent=h};

/* ---------- playing ---------- */
function watch(){const id=player()?root.Daily.at('throw'):'';if(id!==key){stop?.();stop=null;key=id;go=gate=bag=null;goIn=miss=false;err='';wait=begun=0;pend=[];sig='';if(!id)return;try{pend=JSON.parse(localStorage.getItem(pk()))||[];begun=+localStorage.getItem(atKey())||0}catch{}
  stop=doc(`throw/${id}_${X.S.me}`).onSnapshot(s=>{if(key!==id||busy||starting)return;const d=s.exists?s.data():null;/* a go with no time on it is still on its way to Firebase */if(d&&!d.t)return;if(!s.metadata?.fromCache||d){goIn=true;if(!go||d&&d.w.length>=go.w.length)go=d}note();load();flush()},e=>{if(key!==id)return;err=refused(e)?'rules':'load';stop=null;setTimeout(()=>{if(key===id)key=''},45000);note()})}
 load();if(key&&go&&phase()==='over'&&Date.now()>ends()+GRACE*1000)need1(key)}
/* what's open so far: when the day starts, and the letters once the clock is running */
let loading=false;async function load(){if(!key||loading||bag||gate&&!go||Date.now()<wait)return;loading=true;const k=key;try{if(!gate){const o=await val('letters/'+k);if(k!==key)return;miss=!o||o.o>X.nowMs();if(!miss)gate=o;else wait=Date.now()+20000}
  if(gate&&go){const b=await val(`letters/${k}/s/bag`);if(k===key&&b){bag={...b,h:JSON.parse(b.h)};pend=pend.filter(w=>look(w))}}err=''}catch(e){if(k===key){err=refused(e)?'rules':'load';wait=Date.now()+5000}}finally{loading=false;if(k===key){note();flush()}}}
async function start(){if(starting)return;starting=true;const id=key,ref=doc(`throw/${id}_${X.S.me}`);try{await ref.set({t:root.League.now(),w:[],n:0});const at=Date.now(),g=(await ref.get()).data();if(key!==id)return;
   for(let i=0;!bag;i++)try{const b=await val(`letters/${id}/s/bag`);bag={...b,h:JSON.parse(b.h)}}catch(e){if(i>8)throw e;await new Promise(r=>setTimeout(r,800))}
   begun=Math.min(Date.now(),at+(GRACE-5)*1000);try{localStorage.setItem(atKey(),begun)}catch{}go=g;note()}
  catch(e){console.error(e);X.toast(refused(e)?'That isn’t allowed right now. Reload the page and try again.':'That didn’t load. Check your connection and try again.')}
 finally{starting=false}}
const note=()=>{X.games();draw();foot();claim()};
/* send the words one at a time: the rules take each with its own points, until a little after the clock runs out */
async function flush(){if(busy||!goIn||!go||!bag||!pend.length)return;busy=true;const id=key,ref=doc(`throw/${id}_${X.S.me}`);
 try{while(key===id&&pend.length){const x=pend[0];if(go.w.includes(x)){pend.shift();keep();continue}const f=look(x),d={w:[...go.w,x],n:go.n+worth(x,bag,f?.u)};
  try{await ref.update(d);if(key!==id)return;go={...go,...d};pend.shift();keep();foot();claim()}
  catch(e){if(!refused(e))throw e;const now=(await ref.get()).data();if(key!==id)return;
   /* another phone got there first, so carry on from its words. Otherwise this word can't count */
   if(now.w.length>go.w.length){go=now;continue}go=now;pend.shift();keep();note()}}}
 catch(e){console.warn('throw',e);setTimeout(flush,2000)}finally{busy=false}}

/* ---------- closed weeks ---------- */
async function fetchWeek(id,full){const o=await val('letters/'+id);if(!o)return null;const l=await val(`letters/${id}/s/list`),b=full?await val(`letters/${id}/s/bag`):null,a={};await Promise.all(X.S.managers.map(async m=>{const g=await val(`throw/${id}_${m.id}`);if(g)a[m.id]=g}));return{a,l,b,r:o.r}}
async function need1(id){if(got[id]?.w||got[id]?.busy||got[id]?.wait>Date.now())return;got[id]={busy:true};try{const w=await fetchWeek(id,true);got[id]=w?{w}:{none:true,wait:Date.now()+3e5}}catch(e){if(!refused(e))console.warn('throw',e);got[id]={err:!refused(e),shut:refused(e),wait:Date.now()+30000}}if(got[id].shut)return;sig='';draw();foot()}
const un64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0)),unlock=async(s,k)=>{const b=un64(s),c=await crypto.subtle.importKey('raw',Uint8Array.from(k.match(/../g),x=>parseInt(x,16)),'AES-GCM',false,['decrypt']);return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},c,b.slice(12))))};
/* one day's scores, for daily.js */
const tally=async id=>{const w=await fetchWeek(id,true);if(!w)return{};got[id]={w};return Object.fromEntries(Object.entries(w.a).map(([m,g])=>[m,g.n]))};
/* what the host's page saves for one day or week, as a list for League.batch */
const put=(id,x)=>[[`letters/${id}`,{o:x.o,r:x.r}],[`letters/${id}/s/bag`,{c:x.c,l:x.l,h:JSON.stringify(x.h)}],[`letters/${id}/s/list`,{v:x.v,u:x.u,b:x.b}]];
/* host only: loads that first week if it isn't in yet, and saves it with its league points once it has closed */
async function host(){if(working||!X.S.owner||!X.S.throwIn||!X.hostFree()||Date.now()<hold)return;working=true;hold=Date.now()+60000;
 try{if(!filled){if(closeOf(WEEK)<=X.nowMs()||await val('letters/'+WEEK))filled=true;else{const k=(await val('secrets/sprawl'))?.k;if(k){const file=await fetch('data/throw.json').then(r=>{if(!r.ok)throw new Error(r.status);return r.json()}).then(j=>unlock(j.x,k));
   await root.League.batch(put(WEEK,file[WEEK]));filled=true;wait=0;watch()}}}
  const c=X.cfg(),old=X.S.throw?.weeks||{},add1={};if(c.season)for(const id of closed()){if(old[id])continue;const q=await X.db().collection(`laurels/${id}/p`).get();if(q.metadata?.fromCache)throw new Error('offline');const p=read(q);if(id<c.season.start&&!p.length)continue;
   const w=await fetchWeek(id);if(!w)continue;const{by,d}=totals(p),sid=X.sid(),n={},k={};for(const[m,g]of Object.entries(w.a)){n[m]=g.n;k[m]=g.w.length;if(id>=c.season.start)for(const z of[1,2,3])if(g.n>=w.r[z]&&!p.some(x=>x.k===z&&x.m===m))add(by[sid]??={},m,1)}
   const{[sid]:me={},...o}=by;add1[id]={s:sid,w:me,n,c:k,...(Object.keys(o).length?{o}:{}),...(d?{d}:{})}}
  if(Object.keys(add1).length&&X.hostFree())await doc('league/throw').set({weeks:{...X.S.throw?.weeks,...add1}})}
 catch(e){if(!refused(e))console.warn('throw',e)}finally{working=false}}

/* ---------- drawing ---------- */
const HEAD=()=>`<div class="twtop"><h2 class="twh">${LOGO(72)}Throw</h2></div>`;
function past(){const l=[...new Set([...(got[key]?.w?[key]:[]),...[...root.Daily.closed(undefined,'throw'),...closed()].sort((a,b)=>closeOf(b)-closeOf(a))])].filter(id=>!got[id]?.none);if(!l.length)return'';if(!l.includes(pick))pick=l[0];const id=pick,w=got[id]?.w,day=x=>new Date(closeOf(x)-1).toLocaleDateString('en-GB',{timeZone:'UTC',day:'numeric',month:'long'}),head=l.length>1?`<label>Results<select id="twpick">${l.map(x=>`<option value="${x}" ${x===id?'selected':''}>${day(x)}</option>`).join('')}</select></label>`:`<h3>Results, ${day(id)}</h3>`;
 if(!w){need1(id);return head+`<p class="soft">${got[id]?.err?'The results didn’t load. They’ll be tried again shortly.':'Loading…'}</p>`}
 const who=Object.entries(w.a),u=w.l.u,chip=(x,c='')=>`<li class="${c} ${u[x]?'u':''}">${esc(cap(x))}</li>`,seen=new Set(who.flatMap(([,g])=>g.w)),rest=Object.keys(w.l.v).filter(x=>!seen.has(x)&&!w.l.b.includes(x)).sort();
 return head+`<p>The letters were <b>${[w.b.c,...w.b.l].join(' ').toUpperCase()}</b>.</p>`+(who.length?results(who.map(([m,g])=>({m,n:g.n,c:g.w.length})),w.r,m=>({...X.skin(m),av:X.av(m,48),name:X.plink(m)}),!isD(id)):'<p>Nobody played this one.</p>')+who.map(([m,g])=>`<details><summary>${X.uname(m)}’s words</summary><ul class="twlist">${[...g.w].sort().map(x=>chip(x)).join('')}</ul></details>`).join('')+(rest.length?`<details><summary>Words nobody found</summary><ul class="twlist">${rest.map(x=>chip(x,'no')).join('')}</ul></details>`:'')}
/* guests: practice letters each day, checked here because nothing rides on them, and kept in this browser */
let gP=null,gS=null,gErr=false,gAsk=null;
const gLoad=()=>gAsk??=root.Daily.guestDay().then(d=>{gP={id:d.id,...d.throw,m:new Map(d.throw.w.map(x=>[x.w,x]))};const s=root.Guest.get('throw');gS=s?.id===gP.id?s:{id:gP.id,at:0,got:[],end:false};gErr=false},e=>{console.error(e);gErr=true}).then(()=>{gAsk=null;X.games();draw()});
const gSave=()=>root.Guest.put('throw',gS),gOn=()=>gS.at&&!gS.end&&Date.now()<gS.at+SECS*1000;
function gDraw(box){if(!gP&&!gErr||gP&&gP.id!==root.Daily.guestId()&&!gOn())gLoad();const go=gP&&gOn(),s=JSON.stringify(['guest',gErr,gS?.id,gS?.end,gS?.at]);if(s===sig&&box.firstChild)return;sig=s;if(!gP){box.innerHTML=`<div class="tws">${HEAD()}<p class="lg">${gErr?'The letters didn’t load. Reload the page to try again.':'Loading…'}</p></div>`;return}
 const p=gP;if(gS.at&&!go&&!gS.end){gS.end=true;gS.at=0;gSave();return gDraw(box)}const end=gS.end;box.innerHTML='<div id="tw0"></div><p class="soft twft" id="twf"></p>';X.$('twf').innerHTML=X.guestNote();const look=w=>p.m.get(w)||null,r=levels(p.full);
 if(end)Board(X.$('tw0'),p,{r,got:gS.got,look,done:p.w.filter(x=>!x.b).map(x=>x.w),foot:'<div class="twb one"><button type="button" class="go" data-tw>Play again</button></div>'});
 else if(go)Board(X.$('tw0'),p,{r,got:gS.got,look,add:gSave,ends:gS.at+SECS*1000,onEnd:()=>{gS.end=true;gS.at=0;gSave();draw()}});
 else Board(X.$('tw0'),null,{r,start:()=>{gS.got=[];gS.at=Date.now();gSave();draw()}})}
function gTap(){gS.end=false;gS.got=[];gS.at=0;gSave();sig='';draw();scrollTo({top:0})}
function draw(){if(!X||!here())return;const box=X.$('tw');style();if(X.guest())return gDraw(box);const ph=phase();
 const msg=!X.S.synced?'Loading…':err==='rules'?'Throw isn’t switched on yet. The host needs to publish the latest security rules in Firebase.':err?'Your letters didn’t load. Reload the page to try again.':miss?'Nearly ready. It opens once the host has visited the site.':!gate||!goIn||ph!=='ready'&&!bag?'Loading…':'';
 const res=X.S.synced&&player()?past():'',s=JSON.stringify([key,msg,ph,res]);if(s===sig&&box.firstChild){board?.sync(mine());return}
 const at=[key,msg,ph].join('|'),same=box.dataset.k===at&&box.firstChild;sig=s;
 if(!same){board=null;box.dataset.k=at;box.innerHTML=(msg?`<div class="tws">${HEAD()}<p class="lg">${msg}</p></div>`:'<div id="tw0"></div><p class="soft twft" id="twf"></p>')+'<div class="tws" id="twr" style="margin-top:44px"></div>';const print=X.print(X.S.me),pays=!isD(key);
  if(!msg)if(ph==='ready')Board(X.$('tw0'),null,{r:gate.r,start,print,pays});else board=Board(X.$('tw0'),bag,{r:gate.r,got:mine(),look,pays,add:w=>{pend.push(w);keep();flush()},print,...(ph==='over'?{done:[]}:{ends:ends(),onEnd:()=>{flush();X.games();draw()}})})}
 X.$('twr').innerHTML=res;X.$('twr').hidden=!res;foot()}
/* the line and dot for the Games page. The dot goes once you've had a go at the letters */
const status=()=>{if(X?.guest()){if(!gP){if(!gErr)gLoad();return{on:false,text:''}}return{on:true,text:'Ready to play'}}
 if(!player()||err==='rules'||!gate||!goIn)return{on:false,text:err==='rules'?'Not switched on yet':miss?'Nearly ready':'Loading…'};const ph=phase();return ph==='over'?{on:false,text:'Played'}:{on:true,text:ph==='play'?'Your clock is running':'Ready to play'}};
function init(x){X=x;X.$('tw').addEventListener('click',e=>{const b=e.target.closest('[data-tw]');if(b&&gP)gTap()});X.$('tw').addEventListener('change',e=>{if(e.target.id==='twpick'){pick=e.target.value;sig='';draw()}});
 setInterval(()=>{if(X.S.synced){watch();follow();claim();flush();host();draw()}},5000)}
function update(){if(!X?.S.synced)return;watch();follow();X.games();draw();host()}
const show=()=>{if(!X)return;sig='';board=null;X.$('tw').innerHTML='';draw()};
Object.assign(root.Throw,{tally,load:put,init,update,show,status,won,steps});
})(typeof window!=='undefined'?window:globalThis);
