/* 8-bit night skylines for the city hosting the next card. window.Skyline.paint(ctx, width, baseline, city) */
(()=>{
const R=Math.round,INK='#0d0820';let c,W,B,sd=1;const rnd=()=>(sd=sd*16807%2147483647)/2147483647;
const r=(x,y,w,h,k)=>{c.fillStyle=k;c.fillRect(R(x),R(y),R(w),R(h))};
const el=(cx,cy,rx,ry,k,top)=>{c.fillStyle=k;for(let y=Math.ceil(-ry);y<=(top?0:ry);y++){const w=R(rx*Math.sqrt(Math.max(0,1-(y/ry)**2)));if(w)c.fillRect(R(cx-w),R(cy+y),w*2,1)}};
const ln=(x0,y0,x1,y1,k,w=1)=>{const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);c.fillStyle=k;for(let i=0;i<=n;i++)c.fillRect(R(x0+(x1-x0)*i/n),R(y0+(y1-y0)*i/n),w,w)};
const pg=(k,...p)=>{c.fillStyle=k;const ys=p.map(q=>q[1]);for(let y=R(Math.min(...ys));y<Math.max(...ys);y++){const xs=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length],m=y+.5;if((a[1]<=m)!==(b[1]<=m))xs.push(a[0]+(m-a[1])/(b[1]-a[1])*(b[0]-a[0]))});xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)c.fillRect(R(xs[i]),y,Math.max(1,R(xs[i+1])-R(xs[i])),1)}};
const ring=(cx,cy,q,k,step=2)=>{for(let a=0;a<360;a+=step)r(cx+Math.cos(a*Math.PI/180)*q,cy+Math.sin(a*Math.PI/180)*q,1,1,k)};
const Y='#ffd56b',G='#ffe9a8',C='#6fdcec';
/* windows, lit at random, on a grid */
const win=(x,y,w,h,k=Y,p=.45,sx=3,sy=4)=>{for(let j=y+2;j<y+h-2;j+=sy)for(let i=x+2;i<x+w-2;i+=sx)if(rnd()<p)r(i,j,1,2,k)};
/* tower: body, moonlit left edge, shaded right side, windows */
const tw=(x,w,h,k='#2a2060',o={})=>{x=R(x-w/2);const y=B-h;r(x-1,y-1,w+2,h+1,INK);r(x,y,w,h,k);r(x+R(w*.62),y,w-R(w*.62),h,'#0d082044');r(x,y,1,h,'#ffffff40');win(x,y,w,h,o.k||Y,o.p??.45,o.sx||3,o.sy||4);return y};
const mast=(x,y,h,k='#b9a9e0')=>{r(x,y-h,1,h,k);r(x,y-h-1,1,1,'#ff5b6e')};
const wheel=(x,y,q,k,hub)=>{for(let a=0;a<360;a+=30)ln(x,y,x+Math.cos(a*Math.PI/180)*q,y+Math.sin(a*Math.PI/180)*q,'#4a3d86');ring(x,y,q,k,3);ring(x,y,q-1,'#4a3d86',4);for(let a=0;a<360;a+=20)r(x+Math.cos(a*Math.PI/180)*(q+1)-1,y+Math.sin(a*Math.PI/180)*(q+1)-1,2,2,hub);ln(x,y,x-q*.6,B,'#8f80c8');ln(x,y,x+q*.6,B,'#8f80c8')};
const palm=(x,h)=>{ln(x,B,x+2,B-h,'#5b3a2e',2);for(const[a,b]of[[-9,3],[-7,-3],[9,3],[8,-3],[0,-5]])ln(x+2,B-h,x+2+a,B-h+b,'#2f8a5b',2)};
const water=k=>{r(0,B-5,W,5,'#1b2a63');for(let i=0;i<W;i+=5)r(i+(i%3),B-4+(i%4),3,1,k||'#6b8be8')};
const X=f=>R(W*f);
const CITY={
dallas(){tw(X(.30),17,62,'#33286e');tw(X(.62),18,58,'#2b2464',{k:C});
 {const x=X(.10),y=B-84;ln(x-5,B,x-2,y+8,'#a79ad8',2);ln(x+5,B,x+2,y+8,'#a79ad8',2);r(x-1,y,3,84,'#d8cff5');el(x,y,12,12,INK);el(x,y,11,11,'#5a4ca0');for(let a=0;a<360;a+=24)for(const q of[4,8])r(x+Math.cos(a*Math.PI/180)*q,y+Math.sin(a*Math.PI/180)*q,1,1,G);ring(x,y,11,Y,12);r(x-9,y+2,19,2,'#d8cff5')}
 {const x=X(.80),y=tw(x,22,98,'#241c58',{p:.25});r(x-7,y-6,15,6,'#241c58');r(x-4,y-10,9,4,'#241c58');for(const d of[-11,10])r(x+d,y,1,98,'#4dff9a');r(x-11,y,22,1,'#4dff9a');r(x-7,y-6,15,1,'#4dff9a');r(x-7,y-6,1,6,'#4dff9a');r(x+7,y-6,1,6,'#4dff9a');r(x-4,y-10,9,1,'#4dff9a')}
 {const x=X(.92);pg(INK,[x-12,B],[x-12,B-66],[x-1,B-90],[x+12,B-58],[x+12,B]);pg('#3d6d9c',[x-11,B],[x-11,B-65],[x-1,B-88],[x+11,B-57],[x+11,B]);pg('#2b4f7c',[x-1,B],[x-1,B-88],[x+11,B-57],[x+11,B]);for(let j=6;j<62;j+=5)r(x-10,B-j,21,1,'#6fa5d1')}
 {const x=X(.22),y=tw(x,20,80,'#30276c',{p:.15});ln(x-9,y+4,x+9,y+40,G);ln(x+9,y+4,x-9,y+40,G);ln(x-9,y+40,x+9,y+76,G);ln(x+9,y+40,x-9,y+76,G);mast(x-6,y,9);mast(x,y,15);mast(x+6,y,9)}
 {const x=X(.70),y=tw(x,18,72,'#5b3d77');el(x,y,9,8,'#5b3d77',1);el(x,y,6,5,G,1)}},
'las vegas'(){pg('#3a2558',[0,B],[0,B-34],[X(.12),B-48],[X(.28),B-30],[X(.45),B-52],[X(.66),B-32],[X(.85),B-50],[W,B-36],[W,B]);
 {const x=X(.07),y=B-104;pg('#cbbdf0',[x-6,B],[x-1,y+22],[x+2,y+22],[x+7,B]);pg(INK,[x-9,y+22],[x-12,y+12],[x+13,y+12],[x+10,y+22]);r(x-10,y+13,21,3,'#ff5b9e');r(x-9,y+17,19,2,Y);r(x-5,y+6,11,6,'#7f70bd');mast(x,y+6,18)}
 {const x=X(.90),h=50;pg('#1c1440',[x-34,B],[x,B-h],[x+34,B]);pg('#2d2260',[x-34,B],[x,B-h],[x-4,B]);for(let i=0;i<h;i+=4)r(x+i*.68,B-h+i,2,2,Y);for(let y=0;y<B-h;y++)if(y%2===0)r(x-1-(B-h-y)*.03,y,3,1,'#fff7d699')}
 {const x=X(.24);pg('#d9a441',[x-13,B],[x-4,B-32],[x-1,B-66],[x+1,B-66],[x+4,B-32],[x+13,B]);for(let j=4;j<62;j+=4)r(x-12+j*.18,B-j,Math.max(1,24-j*.38),1,'#7a5118');r(x-8,B-24,17,3,Y);r(x-5,B-42,11,2,Y);el(x,B,7,12,'#3a2558',1);mast(x,B-66,5)}
 wheel(X(.76),B-36,29,'#ff7ad1','#ffb3e6');
 {const x=X(.63);el(x,B-14,24,25,INK);el(x,B-14,23,24,'#7a2fd0');for(let y=-22;y<10;y+=3)for(let i=-22;i<22;i+=3)if(i*i+y*y<480)r(x+i,B-14+y,2,2,['#ff5b9e','#ffb347','#4fd6e8','#a76bff'][Math.abs(R(i/7)+R(y/6))%4])}
 tw(X(.36),26,56,'#8a5a1f',{k:G,p:.7});tw(X(.44),16,64,'#8a5a1f',{k:G,p:.7});tw(X(.52),20,46,'#1f6b4c',{k:'#7dffb0',p:.6});tw(X(.16),20,44,'#5b2a6a',{k:'#ff9ed1',p:.6});for(const f of[.02,.31,.56,.83,.97])palm(X(f),18)},
toronto(){tw(X(.66),20,74,'#d8d4ec',{k:'#6b5fa8',p:.6});tw(X(.76),20,68,'#8c2f42');tw(X(.86),18,60,'#17123a',{p:.5});tw(X(.94),18,52,'#17123a',{p:.5});tw(X(.55),14,50,'#31517f',{k:C});tw(X(.34),14,46,'#31517f',{k:C});tw(X(.08),16,52,'#2f5a86',{k:C});
 {const x=X(.45),y=tw(x,14,58,'#4a6fa3',{k:C});pg('#4a6fa3',[x-7,y],[x+7,y-14],[x+7,y])}
 {const x=X(.20),t=B-128;pg(INK,[x-7,B],[x-2,t+34],[x+3,t+34],[x+8,B]);pg('#b9b2d8',[x-6,B],[x-1,t+34],[x+2,t+34],[x+7,B]);pg('#8c83b8',[x+1,B],[x+1,t+34],[x+2,t+34],[x+7,B]);r(x-7,t+46,15,3,INK);el(x,t+44,9,4,'#e8e2ff');r(x-9,t+44,19,2,'#ff4b6b');r(x-5,t+37,11,3,'#8c83b8');r(x-2,t+26,5,2,'#e8e2ff');r(x,t+4,1,30,'#e8e2ff');r(x,t+2,1,2,'#ff4b6b')}
 {const x=X(.33);el(x,B,25,20,INK,1);el(x,B,24,19,'#cfc7ee',1);ln(x-14,B-15,x+6,B,'#8c83b8');ln(x,B-19,x+20,B-6,'#8c83b8');r(x-24,B-4,48,4,'#6b5fa8')}water()},
sydney(){tw(X(.44),15,60,'#33286e');tw(X(.52),17,74,'#2f4f86',{k:C});tw(X(.60),15,66,'#33286e');tw(X(.68),18,58,'#5b3d77');tw(X(.37),13,48,'#2b2464');
 {const x=X(.56),y=B-100;r(x-1,y+12,3,88,'#d9b25a');pg(INK,[x-9,y+12],[x-6,y+1],[x+7,y+1],[x+10,y+12]);pg('#f0c33c',[x-8,y+11],[x-5,y+2],[x+6,y+2],[x+9,y+11]);r(x-7,y+5,15,2,'#8a5a10');mast(x,y+2,14)}
 {const x=X(.17),w=Math.max(34,R(W*.15));for(let i=-w;i<=w;i++){const y=B-52*(1-(i/w)**2)-10;r(x+i,y,1,3,'#8f86bd');r(x+i,y+7*(1-(i/w)**4),1,1,'#8f86bd');if(i%5===0)r(x+i,y,1,B-15-y,'#6b61a0')}r(x-w-8,B-16,w*2+16,3,'#b9b0e0');for(const d of[-w-5,w-3])r(x+d,B-30,9,30,'#a8957a')}
 {const x=X(.84);r(x-40,B-9,80,5,'#a8706a');const sail=(a,h,w,f)=>{for(let y=0;y<h;y++){const q=R(w*Math.sqrt(Math.max(0,1-(1-y/h)**2)));r(f>0?x+a:x+a-q,B-9-h+y,q,1,'#f4efff');r(f>0?x+a:x+a-q,B-9-h+y,1,1,'#b0a5dc');r(f>0?x+a+q-1:x+a-1,B-9-h+y,1,1,'#b0a5dc')}};sail(-4,40,20,-1);sail(-15,29,16,-1);sail(-25,18,12,-1);sail(2,33,17,1);sail(13,23,14,1);sail(23,14,11,1)}water()},
cleveland(){tw(X(.44),18,50,'#33286e');tw(X(.60),16,56,'#5b3d77');tw(X(.95),18,46,'#2b2464');tw(X(.06),16,44,'#33286e');
 {const x=X(.77),y=tw(x,24,84,'#6b5a86',{p:.55});r(x-9,y-6,19,6,'#6b5a86');pg('#c9bff0',[x-9,y-6],[x,y-24],[x+10,y-6]);pg('#8f80c8',[x,y-6],[x,y-24],[x+10,y-6]);mast(x,y-24,9)}
 {const x=X(.20);tw(x,30,46,'#8a7a5a',{k:G});const y=tw(x,18,74,'#a08e68',{k:G});r(x-6,y-9,13,9,'#a08e68');win(x-6,y-9,13,9,G,.8);r(x-4,y-15,9,6,'#c4b286');pg('#c4b286',[x-4,y-15],[x,y-28],[x+5,y-15]);mast(x,y-28,8)}
 tw(X(.68),20,70,'#4a3560',{p:.5});tw(X(.33),18,58,'#2f4f86',{k:C});
 {const x=X(.89);pg(INK,[x-23,B],[x,B-31],[x+23,B]);pg('#5a8fc7',[x-22,B],[x,B-30],[x+22,B]);pg('#3a679c',[x,B],[x,B-30],[x+22,B]);for(let i=0;i<5;i++){ln(x-22+i*5,B-i*6,x+22-i*5,B-i*6,'#bfe4ff');ln(x-18+i*9,B,x,B-30,'#bfe4ff')}r(x+17,B-34,9,34,'#efeaff')}water()},
orlando(){tw(X(.40),16,48,'#33286e');tw(X(.58),16,54,'#5b3d77');tw(X(.86),16,46,'#2f4f86',{k:C});tw(X(.05),16,42,'#33286e');
 {const x=X(.20),y=tw(x,24,74,'#a87f78',{k:G});for(const d of[-9,8]){r(x+d-3,y-5,7,5,'#a87f78');pg('#5fd0a8',[x+d-3,y-5],[x+d,y-14],[x+d+4,y-5])}pg('#5fd0a8',[x-5,y],[x,y-15],[x+6,y]);mast(x,y-15,6)}
 tw(X(.50),20,62,'#7a6aa8');{const x=X(.66),y=tw(x,18,66,'#3d6d9c',{k:C});pg('#3d6d9c',[x-9,y],[x+9,y-10],[x+9,y])}
 wheel(X(.79),B-33,28,'#7ab8ff','#ffd56b');for(const f of[.02,.12,.31,.46,.72,.93,.98])palm(X(f),20+R(f*8)%9);
 {const x=X(.35);r(x-8,B-6,17,2,'#bfe4ff');for(const d of[-6,-3,0,3,6])ln(x,B-6,x+d*1.5,B-24+Math.abs(d),'#bfe4ff')}water()},
london(){tw(X(.44),17,54,'#2f4f86',{k:C});tw(X(.70),18,64,'#33286e');
 {const x=X(.08),y=B-76;r(x-7,y+16,15,60,INK);r(x-6,y+16,13,60,'#b98a4a');for(let j=36;j<74;j+=4)for(const d of[-4,-1,2,5])r(x+d,y+j,1,2,'#6b4a22');r(x-7,y+16,15,15,'#d6a75e');el(x,y+23,5,5,'#fff7d6');r(x,y+20,1,4,INK);r(x,y+23,3,1,INK);r(x-5,y+10,11,6,'#b98a4a');pg('#4a6a5a',[x-6,y+10],[x,y-6],[x+7,y+10]);r(x,y-11,1,6,Y);r(x+8,B-20,34,20,'#a87c42');for(let i=0;i<34;i+=4){r(x+9+i,B-15,2,9,'#6b4a22');r(x+8+i,B-24,1,4,'#a87c42')}}
 wheel(X(.27),B-38,31,'#8fd6ff','#e8f6ff');
 {const x=X(.90);pg(INK,[x-15,B],[x-1,B-108],[x+2,B-108],[x+16,B]);pg('#7fb0dc',[x-14,B],[x-1,B-106],[x+1,B-106],[x+15,B]);pg('#4f7fb4',[x+1,B],[x,B-106],[x+1,B-106],[x+15,B]);for(let j=6;j<84;j+=5)r(x-12+j*.13,B-j,Math.max(1,24-j*.25),1,'#cfeaff')}
 {const x=X(.60);for(let j=0;j<62;j++){const w=11*Math.sqrt(Math.max(0,1-((j-22)/42)**2));r(x-w,B-j,w*2,1,(j+R(w))%8<2?'#1f3f66':'#4a86a8')}for(let i=-8;i<9;i+=5)ln(x+i,B-2,x+i*.3+6,B-56,'#bfe4ff')}
 {const x=X(.78),y=B-66;pg('#5b5490',[x-8,B],[x-12,y],[x+13,y],[x+9,B]);el(x,y,12,4,'#5b5490',1);win(x-9,y,18,62,Y,.6)}
 {const x=X(.51);r(x-15,B-14,30,14,'#a8a0cc');r(x-8,B-24,16,10,'#c9c2e6');el(x,B-24,9,11,'#c9c2e6',1);r(x-1,B-41,2,7,'#c9c2e6');r(x-3,B-39,6,1,Y)}
 {const x=X(.38);for(const d of[-11,9]){r(x+d-3,B-34,7,34,'#c2b48e');pg('#6f8fb8',[x+d-3,B-34],[x+d,B-43],[x+d+4,B-34]);r(x+d-1,B-28,2,5,G)}r(x-9,B-29,18,2,'#6fb0e8');r(x-24,B-9,48,3,'#6fb0e8');ln(x-24,B-10,x-13,B-28,'#6fb0e8');ln(x+24,B-10,x+12,B-28,'#6fb0e8')}water()},
nagoya(){tw(X(.55),16,52,'#33286e');tw(X(.40),16,48,'#5b3d77');
 for(const[f,h]of[[.68,84],[.76,76]]){const x=X(f),y=tw(x,18,h,'#8a7fb8',{k:G,p:.55});el(x,y,9,5,'#8a7fb8',1)}tw(X(.85),20,86,'#35588c',{k:C,p:.6});
 {const x=X(.94);for(let j=0;j<62;j++){const o=R(4*Math.sin(j/12));r(x-9+o,B-j,17-R(j*.09),1,j%7<2?'#e8e2ff':'#5a78b8')}}
 {const x=X(.31),y=B-92;pg('#c9bff0',[x-13,B],[x-3,y+34],[x-1,y+8],[x+2,y+8],[x+4,y+34],[x+14,B]);for(let j=4;j<58;j+=5)r(x-11+j*.16,B-j,Math.max(1,23-j*.33),1,'#4a3d86');el(x,B,8,16,'#1b1340',1);r(x-7,y+44,15,5,'#e8e2ff');r(x-6,y+46,13,1,Y);mast(x,y+8,12)}
 {const x=X(.13);pg('#6f6896',[x-32,B],[x-26,B-15],[x+26,B-15],[x+32,B]);for(let j=2;j<14;j+=4)r(x-28,B-j,56,1,'#544c7c');let y=B-15;for(const[w,h]of[[42,10],[34,9],[26,8],[18,7]]){r(x-w/2,y-h,w,h,'#f4efff');for(let i=3;i<w-3;i+=5)r(x-w/2+i,y-h+4,2,3,'#3a2f66');y-=h;pg('#3f9a83',[x-w/2-4,y+1],[x-w/2+4,y-4],[x+w/2-4,y-4],[x+w/2+4,y+1]);y-=4}pg('#3f9a83',[x-9,y+1],[x-6,y-6],[x+6,y-6],[x+9,y+1]);r(x-8,y-10,3,5,'#ffd23c');r(x+5,y-10,3,5,'#ffd23c')}},
generic(){for(const[f,w,h,k]of[[.08,18,64,'#33286e'],[.18,16,82,'#2f4f86'],[.27,20,58,'#5b3d77'],[.40,16,50,'#2b2464'],[.56,18,60,'#33286e'],[.67,20,76,'#5b3d77'],[.77,16,92,'#2b2464'],[.86,20,70,'#2f4f86'],[.95,16,54,'#33286e']]){const y=tw(X(f),w,h,k);if(h>75)mast(X(f),y,12)}}};
const key=v=>{const t=String(v||'').toLowerCase();return Object.keys(CITY).find(k=>k!=='generic'&&t.includes(k))||'generic'};
window.Skyline={key,cities:Object.keys(CITY),paint(ctx,w,h,base,city){c=ctx;W=w;B=base;sd=11;
 /* dusk in flat bands with dithered joins */
 const S=['#0f0a2a','#191040','#2a1757','#48206a','#742c72','#a83d6e','#d95a62','#f2875a'],step=base/S.length;for(let y=0;y<h;y++){const p=Math.min(S.length-1,y/step),i=Math.floor(p),f=p-i;r(0,y,w,1,S[i]);if(i<S.length-1&&f>.6)for(let x=(y%2)*(f>.8?1:2);x<w;x+=f>.8?2:4)r(x,y,1,1,S[i+1])}
 for(let i=0;i<w/5;i++){const x=rnd()*w,y=rnd()*base*.42;r(x,y,1,1,rnd()<.3?'#ffffff':'#a99be0')}
 /* window.Season only exists while a seasonal look is on: see seasons.js */
 const N=window.Season;if(!N?.moon(c,w,base)){const x=w*.70,y=Math.max(16,base*.16);el(x,y,9,9,'#fff3cf');el(x-3,y-2,2,2,'#e6d3a0');el(x+3,y+3,2,1,'#e6d3a0')}
 N?.sky(c,w,h);
 for(let x=-4;x<w;){const v=9+rnd()*13|0,g=22+rnd()*34|0;r(x,base-g,v,g,'#4a2468');if(rnd()<.6)win(x,base-g,v,g,'#d98a6a',.22);x+=v+(rnd()*3|0)}
 let was=N?.snap(c,w,h);CITY[key(city)]();N?.roofs(c,w,h,was);was=N?.snap(c,w,h);
 for(let x=-3;x<w;){const v=8+rnd()*12|0,g=8+rnd()*15|0;r(x,base-g,v,g,'#170f38');win(x,base-g,v,g,Y,.4);x+=v+(rnd()*4|0)}
 N?.roofs(c,w,h,was);r(0,base,w,h-base,'#0f0926')}};
})();
