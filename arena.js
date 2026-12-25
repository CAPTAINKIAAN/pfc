/* The 8-bit octagon: host-city skyline, lights and cage. Home shows a title belt over the mat; bids set off cameras, sales drop confetti. */
(()=>{
const cv=document.getElementById('cage'),box=document.getElementById('scene');if(!cv)return;
const g=cv.getContext('2d'),R=Math.round,INK='#1c0713',rnd=(a,b)=>a+Math.random()*(b-a);
const layer=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return[c,c.getContext('2d')]};
/* ---- arena, painted once per size ---- */
let city='',cage=true,W=0,H=0,CX=0,CY=0,RX=0,RY=0,back=[],flash=[];
function poly(c,pts,col){const ys=pts.map(p=>p[1]);c.fillStyle=col;for(let y=Math.ceil(Math.min(...ys));y<=Math.max(...ys);y++){const xs=[];pts.forEach((p,i)=>{const q=pts[(i+1)%pts.length];if((p[1]<=y)!==(q[1]<=y))xs.push(p[0]+(y-p[1])/(q[1]-p[1])*(q[0]-p[0]))});xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)c.fillRect(R(xs[i]),y,R(xs[i+1])-R(xs[i]),1)}}
const oct=(rx,ry,dy=0)=>[...Array(8)].map((_,i)=>{const a=(22.5+45*i)*Math.PI/180;return[R(CX+Math.cos(a)*rx*1.08),R(CY+dy+Math.sin(a)*ry*1.08)]});
function paint(f){
 const[c,b]=layer(W,H);let sd=7;const r=()=>(sd=sd*16807%2147483647)/2147483647;
 window.Skyline?.paint(b,W,H,cage?CY-RY+3:H-4,city);const N=window.Season;N?.ground(b,W,H,cage?CY-RY+3:H-4,cage);if(!cage){N?.done(b,W,H);return c}
 /* apron and mat */
 const o=oct(RX,RY),lip=oct(RX+7,RY+4);poly(b,oct(RX+7,RY+4,16),INK);for(let y=15;y>0;y--)poly(b,oct(RX+7,RY+4,y),y>11?'#1c1350':'#3b2a86');
 poly(b,lip,'#fff1e0');poly(b,o,'#d9bda4');poly(b,oct(RX-5,RY-2),'#f3dcc2');
 for(let y=CY-RY;y<CY+RY;y+=4)for(let x=R(CX-RX);x<CX+RX;x+=9){b.fillStyle='#e6c9ad';if(b.getImageData(x,y,1,1).data[2]===194)b.fillRect(x+(y%8?4:0),y,3,1)}
 poly(b,oct(RX*.42,RY*.42),'#e2263c');poly(b,oct(RX*.42-4,RY*.42-2),'#f3dcc2');poly(b,oct(RX*.2,RY*.2),'#2f62ff');poly(b,oct(RX*.2-4,RY*.2-2),'#f3dcc2');
 N?.mat(b,CX,CY,RX*1.7,RY*1.7);
 /* back fence: vertices 4..7 are upstage */
 const FH=50,q=[3,4,5,6,7,0];
 for(let i=0;i<5;i++){const[a,z]=[o[q[i]],o[q[i+1]]],n=Math.abs(z[0]-a[0])||1;for(let k=0;k<=n;k++){const x=R(a[0]+(z[0]-a[0])*k/n),y=R(a[1]+(z[1]-a[1])*k/n);for(let u=2;u<FH;u++)if((x+u)%6===0||(x-u+600)%6===0){b.fillStyle=u%2?'#120810':'#5d4654';b.fillRect(x,y-u,1,1)}b.fillStyle=INK;b.fillRect(x,y-FH-3,1,5);b.fillStyle='#8d7482';b.fillRect(x,y-FH-3,1,1);b.fillStyle='#2b1622';b.fillRect(x,y-3,1,4)}}
 q.forEach((k,i)=>{const[x,y]=o[k],col=i<2?'#e2263c':i>3?'#2f62ff':'#fff1e0',dk=i<2?'#9c1230':i>3?'#1a37a8':'#c9ab93';b.fillStyle=INK;b.fillRect(x-4,y-FH-7,9,FH+9);b.fillStyle=col;b.fillRect(x-3,y-FH-6,7,FH+7);b.fillStyle=dk;b.fillRect(x-3,y-FH-6,2,FH+7)});
 N?.fence(b,q.map(k=>o[k]),FH);N?.done(b,W,H);return c}
/* the PFC title belt, 160x72: gold oval with a beaded edge, jewelled rim, crown and champion banner */
const BW=160,BH=72,[BT,q]=layer(BW,BH);{const M=80,Y0=38,r=(x,y,w,h,c)=>{q.fillStyle=c;q.fillRect(R(x),R(y),w,h)},el=(cx,cy,rx,ry,c)=>{q.fillStyle=c;for(let y=-ry;y<=ry;y++){const w=R(rx*Math.sqrt(1-(y/(ry+.5))**2));q.fillRect(cx-w,cy+y,w*2,1)}},G='#f2b928',L='#ffe08a',D='#a86f10',N='#1a1440',C='#fff8e6',RU='#e2263c',SA='#3f7bff';
 const dip=x=>R(((x-M)/79)**2*9),gem=(x,y,c,h)=>{x=R(x);y=R(y);r(x-2,y-2,5,5,D);r(x-1,y-1,3,3,c);r(x-1,y-1,1,1,h)};
 for(let x=1;x<BW-1;x++){const d=dip(x);r(x,Y0-13-d,1,26,INK);r(x,Y0-12-d,1,24,N);r(x,Y0-12-d,1,1,G);r(x,Y0-9-d,1,1,D);r(x,Y0+8-d,1,1,D);r(x,Y0+11-d,1,1,G)}
 /* side plates: one star plate and one jewel plate each side */
 for(const f of[-1,1]){let x=M+f*52,y=Y0-dip(x);for(let a=0;a<360;a+=30)el(R(x+Math.cos(a*Math.PI/180)*12),R(y+Math.sin(a*Math.PI/180)*12),2,2,INK);el(x,y,12,12,INK);for(let a=0;a<360;a+=30)el(R(x+Math.cos(a*Math.PI/180)*11.5),R(y+Math.sin(a*Math.PI/180)*11.5),1,1,G);el(x,y,11,11,D);el(x,y-1,11,10,G);el(x,y,8,8,N);poly(q,[...Array(10)].map((_,i)=>{const a=-Math.PI/2+i*Math.PI/5,k=i%2?2.8:7;return[R(x+Math.cos(a)*k),R(y+Math.sin(a)*k)]}),L);
  x=M+f*70;y=Y0-dip(x);poly(q,[[x,y-10],[x+7,y],[x,y+10],[x-7,y]],INK);poly(q,[[x,y-8],[x+6,y],[x,y+9],[x-6,y]],G);poly(q,[[x,y-5],[x+3,y],[x,y+5],[x-3,y]],f<0?RU:RU);r(x-1,y-2,1,2,'#ff9aa5')}
 /* crown */
 const cr=(o,c)=>poly(q,[[M-13-o,15+o],[M-15-o,3-o],[M-7,9-o],[M,0-o],[M+7,9-o],[M+15+o,3-o],[M+13+o,15+o]],c);cr(1,INK);cr(0,G);r(M-13,12,26,1,D);for(const[x,y]of[[-15,2],[0,0],[14,2]]){r(M+x-1,y,3,3,L)}r(M-1,8,3,3,RU);r(M-8,10,2,2,SA);r(M+7,10,2,2,SA);
 /* main plate: beads, rim, jewels */
 for(let a=0;a<360;a+=9)el(R(M+Math.cos(a*Math.PI/180)*41),R(Y0+Math.sin(a*Math.PI/180)*26),2,2,INK);el(M,Y0,41,26,INK);
 for(let a=0;a<360;a+=9){const x=M+Math.cos(a*Math.PI/180)*40,y=Y0+Math.sin(a*Math.PI/180)*25;el(R(x),R(y),1,1,G);r(x-1,y-1,1,1,L)}
 el(M,Y0,39,24,D);el(M,Y0-1,39,23,G);el(M,Y0-2,37,21,L);el(M,Y0-1,37,21,G);el(M,Y0,31,18,D);el(M,Y0,30,17,N);
 for(const[a,c,h]of[[0,RU,'#ff9aa5'],[33,SA,'#b9d0ff'],[147,SA,'#b9d0ff'],[180,RU,'#ff9aa5'],[213,SA,'#b9d0ff'],[327,SA,'#b9d0ff'],[245,RU,'#ff9aa5'],[295,RU,'#ff9aa5']])gem(M+Math.cos(a*Math.PI/180)*34.5,Y0+Math.sin(a*Math.PI/180)*20.5,c,h);
 const F={P:['11110','11011','11011','11110','11000','11000','11000'],F:['11111','11000','11000','11110','11000','11000','11000'],C:['01111','11000','11000','11000','11000','11000','01111']},big=(o,c)=>[...'PFC'].forEach((l,k)=>F[l].forEach((row,y)=>[...row].forEach((b,x)=>b==='1'&&r(M-24+k*17+x*3+o,Y0-12+y*3+o,3,3,c))));big(1,D);big(0,C);
 /* banner */
 const T={C:'111100100100111',H:'101101111101101',A:'111101111101101',M:'101111111101101',P:'111101111100100',I:'111010010010111',O:'111101101101111',N:'111101101101101'},w='CHAMPION';poly(q,[[M-27,58],[M-19,55],[M-19,68],[M-27,71],[M-24,64]],'#7c1020');poly(q,[[M+27,58],[M+19,55],[M+19,68],[M+27,71],[M+24,64]],'#7c1020');r(M-22,54,44,13,INK);r(M-21,55,42,11,RU);r(M-21,55,42,1,'#ff6b7c');r(M-21,65,42,1,'#94102a');[...w].forEach((l,k)=>[...T[l]].forEach((b,i)=>b==='1'&&r(M-16+k*4+i%3,58+(i/3|0),1,1,C)))}
let t=0,conf=[],burst=0;
function size(){const r=box.getBoundingClientRect(),v=document.body.dataset.view;cage=v==='home'||v==='auction';const px=Math.max(2,cage?R(Math.min(r.height/(v==='home'?262:205),r.width/190)):R(r.height/125));W=Math.ceil(r.width/px);H=Math.ceil(r.height/px);if(!r.width||!r.height){back=[];return}cv.width=W;cv.height=H;cv.style.width=W*px+'px';cv.style.height=H*px+'px';g.imageSmoothingEnabled=false;CX=R(W/2);RY=34;RX=Math.min(170,R(W/2)-10);CY=H-RY-20;back=[paint(0)];frame()}
function tick(){t++;if(burst)burst--;for(let i=0;i<(burst?5:1);i++)if(burst||Math.random()<.4)flash.push({x:rnd(0,W)|0,y:rnd(CY-RY-74,CY-RY-8)|0,n:2});flash=flash.filter(f=>f.n-->0);conf=conf.filter(p=>p.y<H);for(const p of conf){p.y+=p.v;p.x+=Math.sin((t+p.s)/4)}}
function frame(){if(!back.length)return;const home=document.body.dataset.view==='home';g.drawImage(back[0],0,0);window.Season?.scene(g,W,H,t,cage,{x:CX,flat:(RX+7)*.82,edge:CX-(RX+7)*.7});if(!cage)return;
 g.fillStyle='#fff';for(const p of flash){g.fillRect(p.x-2,p.y,5,1);g.fillRect(p.x,p.y-2,1,5)}
 if(home){const by=CY-22+R(2*Math.sin(t/9));
  g.fillStyle='#b9947c';for(let y=-4;y<=4;y++){const w=R(44*Math.sqrt(1-(y/5)**2));g.fillRect(CX-w,CY+11+y,w*2,1)}
  const bx=CX-BW/2,yy=by-BH/2-6;g.drawImage(BT,bx,yy);const z=t%110;if(z<30){g.save();g.beginPath();g.rect(bx+z*5,yy,5,BH);g.clip();g.globalCompositeOperation='lighter';g.drawImage(BT,bx,yy);g.restore()}}
 for(const p of conf){g.fillStyle=p.c;g.fillRect(R(p.x),R(p.y),2,3)}}
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;let seen=true,last=0;
const loop=n=>{requestAnimationFrame(loop);if(still||document.hidden||n-last<72)return;last=n;if(seen&&back.length){tick();frame()}window.onArenaFrame?.()};
const ro=new ResizeObserver(size);ro.observe(box);const io=new IntersectionObserver(e=>seen=e[0].isIntersecting);io.observe(box);requestAnimationFrame(loop);
window.Arena={city(v){if(v!==city){city=v;size()}},bid(){burst=8},sold(){burst=30;const c=['#e2263c','#ffc93c','#4fd6e8','#fff1e0','#2f62ff'];for(let i=0;i<90;i++)conf.push({x:rnd(0,W),y:rnd(-60,0),v:rnd(2,4.5),s:rnd(0,30),c:c[i%5]})}};
})();
