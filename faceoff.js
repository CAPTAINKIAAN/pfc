/* The face-off: two fighters nose to nose in profile, drawn here from scratch in pixels.
   A fighter in LOOK gets his own hair, beard, build and shorts. Anyone else is lit in his corner's colour, so nobody is guessed at. */
(()=>{
const W=204,H=150,R=Math.round;
/* fighters.png holds the bodies, made by tools/fighters.mjs: per pixel how lit it is, what part it is, and how much corner light it catches */
const FW=124,FH=164,PART={skin:1,glove:2,cuff:3,trunk:4,band:5,ear:6,arm:7};
/* eight steps of skin, from shadow to highlight */
const SKIN={tan:['#3a1a1c','#5e2f28','#844733','#a86241','#c67f54','#dd9d6d','#efbc8c','#fbd9b0'],fair:['#4a2224','#743b34','#9b5644','#bd7557','#d79470','#eab38d','#f6cfae','#ffe8d0']};
const LOOK={
 'yair-rodriguez':{skin:'tan',hair:'fade',hc:['#0c080c','#171015','#251a1f','#3a2b30','#574449'],beard:'full',build:-1,trunk:'#1d1926',trim:'#f2eee6',mark:'check'},
 'steve-garcia':{skin:'fair',hair:'buzz',hc:['#170f10','#271a19','#3a2925','#513b33','#6e5346'],beard:'goatee',build:1,trunk:'#1d2f6f',trim:'#e2263c',mark:'stars'}};
const CORNER={a:{sk:['#1f0614','#3a0a1e','#5b112a','#811b36','#a82a43','#cb4256','#e86874','#ff9c9c'],hc:['#14040d','#200714','#2f0b1c','#451227','#611c34'],trunk:'#3a0a1e',trim:'#ff8a94',rim:'#ff5a6a',glove:'#e2263c'},b:{sk:['#070d2a','#0d1a48','#14296c','#1f3d95','#2f56bd','#4a78de','#75a0f6','#aecbff'],hc:['#040718','#070d28','#0b153c','#122154','#1c3172'],trunk:'#0d1a48',trim:'#9fc0ff',rim:'#4f8dff',glove:'#2f62ff'}};
const layer=(w=W,h=H)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
const rgb=c=>[1,3,5].map(i=>parseInt(c.slice(i,i+2),16)),blend=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
/* cloth and leather: one colour taken down into shadow and up to a highlight */
const ramp=c=>{const m=rgb(c),d=[14,6,30],w=[255,250,240];return[.78,.62,.45,.28,.12,0,.16,.34].map((t,i)=>blend(m,i<5?d:w,t))};
const inside=(p,x,y)=>{let k=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if(b>y!==d>y&&x<(c-a)*(y-b)/(d-b)+a)k=!k}return k};
/* repeatable speckle, for stubble and ragged hairlines */
const grain=(x,y)=>{const n=Math.sin(x*12.9898+y*78.233)*43758.5453;return n-Math.floor(n)};
/* hair and beards are outlines on the head: crown at 0,0, face to the right, eye at 15,23, ear at -4,24, chin at 14,45 */
const HAIR={
 fade:{top:[[-18,10],[-16,3],[-10,-2],[0,-4.5],[10,-4.5],[17,-1.5],[19,4],[17,8.5],[10,8],[2,9],[-6,11]],side:[[-26,-4],[10,-4],[11,9],[9,14],[5,16],[3,22],[1,28],[-2,28],[-3,18],[-8,20],[-9,30],[-26,32]],from:9,to:29},
 buzz:{side:[[-26,-6],[13,-6],[17,6],[13,9],[9,13],[6,16],[4,22],[1,26],[-2,26],[-3,18],[-8,20],[-9,31],[-26,33]],from:12,to:34}};
const BEARD={
 full:{fill:[[-1,26],[3,26],[4,32],[9,34],[13,31.5],[21,31],[21,33],[16,34.5],[14,36],[21,37.5],[22,50],[8,50],[-3,40]],puff:[[3,38],[19,37],[19,43],[16,49],[9,49],[4,44]]},
 goatee:{fill:[[11,32],[21,31],[21,33],[15,34],[13,36],[21,37.5],[22,50],[9,48],[9,36]],stub:[[-1,27],[3,27],[5,33],[11,34],[11,50],[-3,40]]}};
let sheet=null;
const body=(id,side)=>{const l=LOOK[id],k=CORNER[side],b=(l?.build??0)+1,[c,g]=layer(FW,FH),im=g.createImageData(FW,FH),q=im.data;
 const sk=(l?SKIN[l.skin]:k.sk).map(rgb),hc=(l?.hc||k.hc).map(rgb),glove=ramp(k.glove),trunk=ramp(l?.trunk||k.trunk),trim=ramp(l?.trim||k.trim),cuff=ramp('#efe6d6'),rim=rgb(k.rim),h=HAIR[l?.hair||'buzz'],bd=BEARD[l?.beard];
 const at=(x,y)=>x<0||y<0||x>=FW||y>=FH?0:(y*FW*3+b*FW+x)*4,on=(x,y)=>x>=0&&y>=0&&x<FW&&y<FH&&sheet[at(x,y)+3]>0,set=(x,y,v)=>{const o=(y*FW+x)*4;q[o]=v[0];q[o+1]=v[1];q[o+2]=v[2];q[o+3]=255};
 for(let y=0;y<FH;y++)for(let x=0;x<FW;x++){const o=at(x,y),lit=on(x,y),v=lit?R(sheet[o]/32):0,p=lit?R(sheet[o+1]/32):0,X=(x+.5-78)/.88,Y=(y+.5-9-46)/.88+46,n=grain(x,y),face=Y<52&&(p===PART.skin||p===PART.arm);let col=null;
  if(lit){col=p===PART.glove?glove[v]:p===PART.cuff?cuff[v]:p===PART.band?trim[v]:p===PART.trunk?trunk[Math.min(5,v)]:sk[v];
   if(p===PART.trunk&&l?.mark==='check'&&(x>>2)+(y>>2)&1)col=blend(col,rgb(l.trim),.28);
   if(p===PART.trunk&&l?.mark==='stars'){const u=(x+(y>>3)%2*5)%10,w=y%8;if(u===4&&w>1&&w<5||w===3&&u>2&&u<6)col=trim[Math.min(7,v+1)]}
   if(face&&p!==PART.ear){const hv=hc[Math.min(4,v>>1)+(n>.82&&v>2?1:0)>4?4:Math.min(4,v>>1)+(n>.82&&v>2?1:0)];
    if(inside(h.side,X,Y)){const t=Math.max(0,Math.min(1,(Y-h.from)/(h.to-h.from)));col=blend(hv,sk[v],t*.82)}
    if(bd?.stub&&inside(bd.stub,X,Y))col=blend(col,hc[2],(n>.5?.42:.26)*Math.min(1,.35+Math.max(0,Y-27)*.06+Math.max(0,X)*.05));
    if(bd&&inside(bd.fill,X,Y))col=hv}}
  if(!l||h.top){const t=h.top;if(t&&inside(t,X+(n-.5)*1.4,Y+(n-.5)*1.4)){const s=Math.max(0,Math.min(4,R(3-(Y+4)*.2+X*.05+((x+y*2)%7<2?.9:0))));col=hc[s]}}
  if(bd?.puff&&inside(bd.puff,X,Y)&&!(lit&&p!==PART.skin)&&(Y>40||lit))col=hc[lit?Math.min(4,(v>>1)+(n>.8?1:0)):1];
  if(!col)continue;const e=lit?sheet[o+2]/255:.35*(X<0?1:0);if(e>.12)col=blend(col,rim,Math.min(.8,e*1.05));set(x,y,col)}
 /* features the light can't carry: brow, eye, lips, nostril */
 const dot=(X,Y,w,t,v)=>{const x0=R((X)*.88+78),y0=R((Y-46)*.88+55);for(let y=0;y<t;y++)for(let x=0;x<w;x++)if(on(x0+x,y0+y))set(x0+x,y0+y,typeof v==='string'?rgb(v):v)};
 const brow=l?hc[1]:sk[0];dot(10,17.6,7,1,brow);dot(9,18.8,5,1,brow);dot(15,18.8,4,1,brow);
 dot(11,21.2,6,1,sk[0]);dot(12,22.4,4,2,l?'#f4ece4':sk[7]);dot(14.2,22.4,2,2,'#1a0d12');dot(12,24.8,5,1,sk[2]);
 dot(18.6,29.6,2,1,sk[1]);dot(13.4,34.6,6,1,sk[0]);dot(15,35.8,4,1,l?blend(sk[4],[170,60,60],.4):sk[3]);
 for(const[x,y,w]of[[53,82,3],[88,80,2]])for(let i=0;i<w;i++)for(let j=0;j<2;j++)set(x+i,y+j,blend(sk[2],sk[3],j));
 g.putImageData(im,0,0);
 /* a dark outline so he stands clear of the flag */
 const[oc,og]=layer(FW,FH),[t,tg]=layer(FW,FH);tg.drawImage(c,0,0);tg.globalCompositeOperation='source-in';tg.fillStyle='#120a22';tg.fillRect(0,0,FW,FH);for(const[a,e]of[[-1,0],[1,0],[0,-1],[0,1]])og.drawImage(t,a,e);og.drawImage(c,0,0);return oc};
const cache={},figure=(id,side)=>cache[side+id]??=body(id,side);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let cv=null,f=null,t=0,last=0,flash=[],on=false;
const crowd=layer();{const g=crowd[1];let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;for(let y=0;y<3;y++)for(let x=-4;x<W;x+=7){const X=R(x+r()*4),Y=R(H-24+y*8+r()*3);g.fillStyle=['#1a1038','#150c2e','#0f0824'][y];g.fillRect(X,Y,6,6);g.fillRect(X-2,Y+6,10,20)}}
const paint=()=>{const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#0d0820';g.fillRect(0,0,W,H);
 /* each man's flag behind him, split down the middle */
 for(const s of['a','b']){g.save();g.beginPath();if(s==='a'){g.moveTo(0,0);g.lineTo(W/2+9,0);g.lineTo(W/2-9,H);g.lineTo(0,H)}else{g.moveTo(W,0);g.lineTo(W/2+9,0);g.lineTo(W/2-9,H);g.lineTo(W,H)}g.clip();window.Emblem?.flag(g,f[s].nat,s==='a'?0:W/2-10,0,W/2+10,H,t);g.fillStyle=s==='a'?'#3a0618a8':'#06124ca8';g.fillRect(0,0,W,H);g.restore()}
 for(const[x,c]of[[34,'#ff8a9424'],[W-34,'#8fb8ff24']])for(let y=0;y<H;y+=2){g.fillStyle=c;const w=8+y*.42;g.fillRect(R(x-w),y,R(w*2),1)}
 g.drawImage(crowd[0],0,0);
 for(let y=0;y<H;y++){const x=R(W/2+9-y*18/H+(y%14<7?1:-1));g.fillStyle='#fff8e6';g.fillRect(x,y,1,1);g.fillStyle='#ffc93c80';g.fillRect(x-1,y,1,1);g.fillRect(x+1,y,1,1)}
 g.fillStyle='#fff';for(const p of flash){g.fillRect(p.x-2,p.y,5,1);g.fillRect(p.x,p.y-2,1,5)}
 const k=still?1:Math.min(1,t/11),ease=1-(1-k)**3,shake=!still&&t>10&&t<15?(t%2?1:-1):0,fight=f.state==='on';
 for(const s of['a','b']){const out=f.win&&f.win!==s,bob=still?0:R(Math.sin(t/(fight?2.2:7)+(s==='a'?0:1.6))*(fight?1.4:.7)),x=R(-100*(1-ease))-3+shake-(out?9:0),y=bob+(out?5:0)-7;g.save();if(s==='b'){g.translate(W,0);g.scale(-1,1)}if(out)g.filter='grayscale(1) brightness(.5)';if(sheet)g.drawImage(figure(f[s].id,s),x,y);g.restore()}
 if(!still&&t>=11&&t<14){g.fillStyle=`rgba(255,255,255,${.75-(t-11)*.25})`;g.fillRect(0,0,W,H)}
 if(f.champ){for(const[i,c]of[[0,'#8a5a10'],[1,'#ffd95a'],[2,'#e0a91f']]){g.strokeStyle=c;g.strokeRect(i+.5,i+.5,W-1-2*i,H-1-2*i)}}};
const loop=n=>{if(!on)return;if(!cv?.isConnected||!cv.getClientRects().length){on=false;return}requestAnimationFrame(loop);if(n-last<72)return;last=n;t++;flash=flash.filter(p=>p.n-->0);if(!still&&Math.random()<(f.state==='on'?.5:.25))flash.push({x:R(Math.random()*W),y:R(H-40+Math.random()*30),n:2});paint()};
{const i=new Image;i.onload=()=>{const[,g]=layer(FW*3,FH);g.drawImage(i,0,0);sheet=g.getImageData(0,0,FW*3,FH).data;if(cv)paint()};i.src='fighters.png?v=ef77644e'}
/* f: {a:{id,nat},b:{id,nat},champ,state,win}. fresh starts the walk-in again */
window.Faceoff={W,H,has:id=>!!LOOK[id],show(c,d,fresh){cv=c;f=d;if(fresh){t=0;flash=[]}paint();if(!on&&!still){on=true;requestAnimationFrame(loop)}}};
})();
