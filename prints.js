/* Banner prints for profiles, drawn here from scratch in pixels. Each one follows the colours and main motif of a fighter's own custom shorts,
   written from looking them up. No photo is copied or read, and there are no logos, sponsors or names in them.
   Prints.draw(id,w,h) gives a canvas of any size: the pattern fills it and the main picture repeats from the right. */
(()=>{
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c};
const hash=(x,y,s=0)=>{const n=Math.sin(x*12.9898+y*78.233+s*37.7)*43758.5453;return n-Math.floor(n)};
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)),mod=(a,n)=>((a%n)+n)%n;
/* a small drawing surface with hard pixel edges. u is how many pixels one design unit takes; designs are 60 units high */
class Px{constructor(w,h,u=1){this.c=mk(w,h);this.w=this.c.width;this.h=this.c.height;this.u=u;this.g=this.c.getContext('2d',{willReadFrequently:true})}
 all(fn){const I=this.g.getImageData(0,0,this.w,this.h),d=I.data,m={};for(let y=0,i=0;y<this.h;y++)for(let x=0;x<this.w;x++,i+=4){const k=fn(x,y);if(!k)continue;const q=m[k]??=rgb(k);d[i]=q[0];d[i+1]=q[1];d[i+2]=q[2];d[i+3]=255}this.g.putImageData(I,0,0);return this}
 raw(fn,col,th){const c=mk(this.w,this.h),g=c.getContext('2d',{willReadFrequently:true});g.scale(this.u,this.u);g.lineCap=g.lineJoin='round';fn(g);const a=g.getImageData(0,0,this.w,this.h).data;return this.all((x,y)=>a[(y*this.w+x)*4+3]>=th?col:0)}
 f(col,p){return this.raw(g=>g.fill(new Path2D(p)),col,120)}
 s(col,p,w=1){return this.raw(g=>{g.lineWidth=Math.max(w,1/this.u);g.stroke(new Path2D(p))},col,90)}
 e(col,x,y,a,b=a,r=0){return this.raw(g=>{g.beginPath();g.ellipse(x,y,a,b,r,0,7);g.fill()},col,120)}
 r(col,x,y,w,h){this.g.fillStyle=col;this.g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));return this}
 put(l,x,y,flip){const g=this.g;g.save();if(flip){g.translate(Math.round(x)+l.w,Math.round(y));g.scale(-1,1);g.drawImage(l.c,0,0)}else g.drawImage(l.c,Math.round(x),Math.round(y));g.restore();return this}
 /* a one pixel outline round everything drawn so far */
 line(col){const n=new Px(this.w,this.h,this.u),t=mk(this.w,this.h),q=t.getContext('2d');q.drawImage(this.c,0,0);q.globalCompositeOperation='source-in';q.fillStyle=col;q.fillRect(0,0,this.w,this.h);for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]])n.g.drawImage(t,x,y);n.g.drawImage(this.c,0,0);return n}}
const spr=(w,h,u,fn,ol)=>{const p=new Px(w*u,h*u,u);fn(p);return ol?p.line(ol):p};
/* where the main picture goes: once near the right, then every `gap` units to the left */
const spots=(p,w,gap,off=8)=>{const o=[];for(let x=p.w-(w+off)*p.u;x>-w*p.u;x-=gap*p.u)o.push(x);return o};
/* slanted bands: how far across the slant a pixel is, in units */
const slant=(p,x,y,k=.6)=>(p.w-x-(p.h-y)*k)/p.u;
const KEY=['########','#.......','#.#####.','#.#...#.','#.###.#.','#.....#.','#######.'];
const key=(a,b)=>KEY[mod(Math.floor(b),7)][mod(Math.floor(a),8)]==='#';
const leaf=(x,y,l,w,a)=>{const c=Math.cos(a),s=Math.sin(a),q=(i,j)=>`${(x+i*c-j*s).toFixed(1)} ${(y+i*s+j*c).toFixed(1)}`;return`M${q(0,0)}Q${q(l*.45,w)} ${q(l,0)}Q${q(l*.45,-w)} ${q(0,0)}Z`};

const ART={
/* Alex Pereira: Pataxó-style triangles, feather bands and dots, then red leopard */
pereira(p){const u=p.u,T=128;
 const spot=(x,y)=>{const gx=Math.floor(x/11),gy=Math.floor(y/10);let best=9,id=0;for(let i=-1;i<2;i++)for(let j=-1;j<2;j++){const a=gx+i,b=gy+j,cx=(a+.5+(hash(a,b,1)-.5)*.5+(b&1)*.4)*11,cy=(b+.5+(hash(a,b,2)-.5)*.4)*10,d=Math.hypot((x-cx)*(.8+hash(a,b,3)*.3),y-cy)+(hash(Math.floor(x/2),Math.floor(y/2),4)-.5)*.9;if(d<best){best=d;id=hash(a,b,5)}}return[best,id]};
 p.all((X,Y)=>{const x=X/u,y=Y/u,s=mod(slant(p,X,Y,.55)+4,T);
  if(s<46){const[d,i]=spot(x+200,y+40);return d<1.9?['#f2cf17','#35a34a','#37b4d8','#f2cf17','#b3121f'][i*5|0]:d<4.1&&hash(Math.floor(x/3),Math.floor(y/3),8)>.13?'#120d10':'#d81e22'}
  if(s<48||s>=60&&s<62||s>=126)return'#120d10';
  if(s<60)return mod(y*1.2+s*.5,4)<1.2?'#120d10':'#37a6cf';
  /* triangles down the slant */
  const v=s-62,row=mod(y,20),k=Math.floor(y/20);
  if(v<30){const c=Math.abs(v-15),t=k&1?row:20-row;const e=t*.72-c;if(t<19&&e>1){if(t<17&&e>3.2){const ey=Math.abs(v-15)+Math.abs(t-12.4)*1.1;return ey<3.6?'#120d10':'#f5d416'}return'#120d10'}const dx=mod(v,6)-3,dy=mod(y,6)-3;return dx*dx+dy*dy<3.4?'#f08a1c':'#a3161c'}
  if(v<32||v>=38&&v<40)return'#120d10';if(v<38){const dx=v-35,dy=mod(y,6)-3;return dx*dx+dy*dy<4?'#f2cf17':'#d81e22'}
  const z=Math.abs(mod(y,14)-7)+Math.abs(v-52)*.62;return z<3?'#f5d416':z<5?'#120d10':z<7.4?'#2e9a47':z<8.6?'#120d10':'#e8641c'})},
/* Max Holloway: hibiscus in Hawaii's red, white and blue */
holloway(p){const u=p.u;p.all((x,y)=>mod(x+y*2,Math.round(5*u))===0&&y%2===0?'#dfe4f2':'#f6f4f2');
 const fl=(c,d,l,r)=>spr(2*r+4,2*r+4,u,q=>{const o=r+2;for(let i=0;i<5;i++){const a=i*1.2566-1.57;q.e(d,o+Math.cos(a)*r*.55,o+Math.sin(a)*r*.55,r*.47,r*.4,a)}for(let i=0;i<5;i++){const a=i*1.2566-1.57;q.e(c,o+Math.cos(a)*r*.55,o+Math.sin(a)*r*.55,r*.4,r*.32,a).s(l,`M${o+Math.cos(a)*r*.3} ${o+Math.sin(a)*r*.3}L${o+Math.cos(a)*r*.8} ${o+Math.sin(a)*r*.8}`,1)}q.e(d,o,o,r*.18);q.s('#fff6ea',`M${o} ${o}L${o+r*.42} ${o-r*.5}`,1.6).e('#ffd34a',o+r*.45,o-r*.55,1.7)});
 const lf=(c,d,a)=>spr(26,26,u,q=>{q.f(c,leaf(13-Math.cos(a)*11,13-Math.sin(a)*11,22,8,a)).s(d,`M${13-Math.cos(a)*9} ${13-Math.sin(a)*9}L${13+Math.cos(a)*8} ${13+Math.sin(a)*8}`,1)});
 const A=[fl('#d5202f','#8f1020','#f0808a',14),fl('#2546b4','#142a78','#7f9bea',13),fl('#d5202f','#8f1020','#f0808a',9),fl('#2546b4','#142a78','#7f9bea',10)],B=[lf('#5b7fdc','#2546b4',.6),lf('#ef7f88','#d5202f',2.4),lf('#5b7fdc','#2546b4',-.7),lf('#ef7f88','#d5202f',-2.3)];
 const n=Math.ceil(p.h/u/22)+1;for(let pass=0;pass<2;pass++)for(let c=0;c*24*u<p.w+40*u;c++)for(let r=-1;r<n;r++){const i=mod(c*3+r*2,4),j=hash(c,r,6),x=p.w-(c*24+(r&1)*12+8+j*4)*u,y=(r*22+4+(hash(c,r,7)-.5)*5)*u;if(!pass)for(const[k,a,b]of[[i,-13,3],[(i+1)%4,8,10]])p.put(B[k],x+a*u,y+b*u);else p.put(A[i],x-A[i].w/2+10*u,y-A[i].h/2+12*u)}},
/* Ilia Topuria: a charging bull, gold matador embroidery on red */
topuria(p){const u=p.u;p.all((X,Y)=>{const s=mod(slant(p,X,Y,-.5),104),t=s/104;if(s<2||s>62&&s<64)return'#f0b52c';if(s<62)return(X+Y)%2&&Y/p.h>.45+hash(X>>1,Y>>1)*.5?'#b3151b':'#d32a1c';return(X*2+Y)%7===0?'#8f1418':'#6f0f16'});
 const sc=spr(44,30,u,q=>{q.s('#f0b52c','M3 27C10 26 16 20 16 13C16 7 8 7 9 13C10 17 15 15 14 12',1.5).s('#f0b52c','M14 22C22 24 32 20 40 6',1.5);for(const[x,y,a]of[[20,22,-1.9],[26,20,-2],[32,15,-2.1],[22,22.6,.3],[28,20,.2],[34,14,.1]])q.f('#ffd65c',leaf(x,y,8,3,a))});
 for(let r=0;r*32*u<p.h;r++)for(let x=p.w-40*u,i=0;x>-50*u;x-=52*u,i++)p.put(sc,x-(r&1)*26*u,(r*32+2)*u,(i+r)&1);
 const bull=spr(112,60,u,q=>{const b='M13 33C15 27 20 23 26 22C31 11 43 6 53 11C63 16 74 14 84 15C92 16 96 21 97 28L108 44L111 54L105 55L101 47L90 39L93 48L90 57L84 57L84 48L77 38C68 40 58 39 51 38L41 43L30 53L23 57L19 53L25 49L33 39C30 42 25 44 22 48C18 52 12 52 9 48L9 43C10 40 11 37 13 33Z',tl='M95 20C102 15 100 6 107 3';
  q.s('#f0b52c',b,3.6).s('#f0b52c',tl,4).f('#1b0d10',b).s('#1b0d10',tl,1.8).e('#1b0d10',107,3.4,1.8);
  q.f('#1b0d10','M21 25L29 20L27 28Z').f('#f0b52c','M12 37C3 37 -1 28 3 18L5.6 19C4 26 8 31 16 30Z').f('#ffe9b8','M12 35.6C5 35 1.4 28 3.8 20C5 27 9 31.6 15 31.6Z').f('#f0b52c','M20 29C15 24 14 15 20 8L22 9.6C19 15 20 20 25 24Z').f('#ffe9b8','M20.6 27.4C16.6 23 16 16 20 10.6C19 16 20 20 23.6 23.6Z');
  q.s('#f0b52c','M41 12C47 20 47 30 40 38',1.2).s('#f0b52c','M77 18C73 24 74 31 79 35C84 38 88 38 91 37',1.2).s('#a86f12','M50 34C58 36 66 36 73 34',1.2).s('#a86f12','M27 26C32 29 34 34 32 38',1.2).e('#ff5a2c',17,37,1.6).e('#f0b52c',11.4,47,1.2)});
 for(const x of spots(p,112,140))p.put(bull,x,p.h/2-30*u)},
/* Brandon Moreno: the feathered serpent on carved red */
moreno(p){const u=p.u;p.all((X,Y)=>{const x=mod(p.w-X,Math.round(64*u))/u-32,y=Y/u,a=Math.abs(x),k=mod(y+a*.8,9),j=mod(y-a*.7,13);return k<1.6?'#4f0a10':j<1.4&&a>9?'#6a0e14':k<5?'#d3221f':'#a3161b'});
 const head=spr(82,60,u,q=>{for(const[a,l]of[[2.5,25],[2.85,28],[3.2,29],[3.55,27],[3.9,23]]){q.f('#1a0a0c',leaf(33,34,l+2,8,a)).f('#f4efe6',leaf(33,34,l,6,a)).s('#b9a48a',`M${33+Math.cos(a)*8} ${34+Math.sin(a)*8}L${33+Math.cos(a)*(l-5)} ${34+Math.sin(a)*(l-5)}`,1)}
  for(let i=0;i<7;i++){const a=-2.5+i*.26;q.f('#1a0a0c',leaf(36,22,18,5,a)).f(i%2?'#1f9a4c':'#d9a05a',leaf(36,22,16.5,3.6,a))}
  const K='#1a0a0c',R='#e02a22',W='#f4efe6',G='#1f9a4c',T='#d9a05a',top='M20 24C22 13 36 9 46 13L52 18L70 21C74 21 76 17 73 15C70 13 67 16 69 18L66 17C65 11 73 9 77 13C82 19 78 28 71 29L50 31C44 32 40 36 41 41L35 46C24 42 18 34 20 24Z',jaw='M36 40C42 45 54 45 63 41L67 45C62 52 50 56 40 53C32 51 28 46 28 40Z';
  q.s(K,top,3).s(K,jaw,3).f(R,top).f(T,jaw).f(G,'M40 43C47 47 56 47 62 43.6L64 45.4C58 49 47 50.6 39 47Z');
  /* brow, eye ring, jaw line */
  q.s(K,'M24 21C28 13 40 11 47 18',4.6).s(G,'M24 21C28 13 40 11 47 18',2.8).f(K,'M30 23h13v8h-13Z').f(W,'M31.4 24.4h10.2v5.2h-10.2Z').f(K,'M36.6 24.4h4v4h-4Z').s(W,'M25 27C25 36 29 41 35 44',1.6).s(T,'M52 22L69 24.6',1.6).e(K,72.6,24,1.2);
  for(const x of[47,52,57,62])q.f(K,`M${x-.8} 30h5v5.6h-5Z`).f(W,`M${x} 30h3.2v4.4h-3.2Z`);for(const x of[45,51,57])q.f(W,`M${x} 44.6h3v-4h-3Z`);
  const tg='M46 39C55 37 64 35 69 38C75 41 80 37 77 33M68 38C72 44 69 50 64 49';q.s(K,tg,4).s(W,tg,1.8);
  for(const[x,y]of[[22,40],[20,46],[25,51]])q.e(K,x,y,3.4).e(G,x,y,2.2)});
 for(const x of spots(p,82,96))p.put(head,x,p.h/2-30*u);
 for(const y of[0,p.h-3*u])for(let x=0;x<p.w;x++)if(mod(Math.floor(x/u),8)<5)p.r(mod(Math.floor(x/u/8),2)?'#1f9a4c':'#d9a05a',x,y,1,3*u)},
/* Alexandre Pantoja: a dragon over gold-lined waves */
pantoja(p){const u=p.u,R=11;p.all((X,Y)=>{const x=X/u,y=Y/u;for(let r=Math.floor(y/5.5)+2;r>=Math.floor(y/5.5)-1;r--){const cx=(Math.floor((x-(r&1)*R)/(2*R))+.5)*2*R+(r&1)*R,cy=r*5.5+5,d=Math.hypot(x-cx,y-cy);if(d<=R&&y<=cy)return d>R-1/u*1.01||d>R-1?'#c8902c':d>R-3.4?'#17131a':d>R-4.4?'#7c5418':d>R-7?'#221a22':'#17131a'}return'#17131a'});
 /* chevrons in red behind him */
 p.all((X,Y)=>{const s=mod(p.w-X,Math.round(150*u))/u;if(s<104||s>146)return 0;if(s<105||s>145)return'#e0a63a';if(s<106.4||s>143.6)return'#17131a';const a=Math.abs(s-125),k=mod(Y/u-a*.45,12);return k<1?'#e0a63a':k<8?(k<4?'#c2201f':'#8f1418'):'#17131a'});
 const W=140,mid=t=>31+Math.sin(t/W*Math.PI*2.35+2.5)*13,b=spr(W,62,u,q=>{q.all((X,Y)=>{const x=X/u,y=Y/u;if(x<30)return 0;const th=Math.min(9.5,(W-x)*.2+1),m=mid(x),d=y-m;if(Math.abs(d)>th)return 0;if(Math.abs(d)>th-1.1)return'#0d0a0e';if(d>th*.45)return mod(x,5)<1?'#5b0c12':'#dd2a22';const ox=mod(Math.floor(d/4),2)*3,sx=mod(x+ox,6)-3,sy=mod(d,4);return Math.hypot(sx,sy-1)>2.9?'#c9cad6':'#4a4a58'});for(let x=34;x<W-8;x+=6)q.f(x%12?'#f08a1c':'#ffc23c',`M${x} ${mid(x)-Math.min(9,(W-x)*.2)}l5 -7l1.5 7.5Z`)});
 const hd=spr(60,54,u,q=>{for(const[a,l]of[[-1.2,20],[-.8,24],[-.4,26],[0,25],[.45,25],[.9,22]])q.f('#8f1418',leaf(33,27,l,7,a)).f(a*10%4?'#f08a1c':'#ffc23c',leaf(33,27,l-3,4.6,a));
  q.s('#f4efe6','M34 16C38 8 44 5 50 6M29 14C30 7 34 2 40 1',2.4);
  q.f('#0d0a0e','M3 22C6 15 14 15 19 17C24 10 36 10 41 19C45 28 42 38 34 42L18 45C11 45 8 41 10 38L22 34L20 30L7 30C3 29 1 26 3 22Z').f('#8d90a2','M5 22.5C8 17.5 14 17.5 19.5 19.5C25 12.5 35 12.5 39 20C42 28 39.5 36 33 39.5L18 42.5C13.5 42.5 12 40.5 13 39.5L25 35L23 28L8 28C5 27.5 4 25 5 22.5Z').f('#dd2a22','M23 29L33 31L31 36L25 35Z');
  for(const x of[8,13,18])q.f('#f4efe6',`M${x} 28h3.6l-1.6 5Z`);q.f('#f4efe6','M15 40l2 -5l2.4 4Z').e('#ffc23c',27,21,3.4,2.4).e('#0d0a0e',26.4,21,1.2).s('#0d0a0e','M22 17L31 18',1.6).e('#0d0a0e',8,21,1.1).s('#ffc23c','M7 24C0 28 2 36 6 40',1.3)});
 for(const x of spots(p,W,154,2)){p.put(b,x,p.h/2-31*u);p.put(hd,x,p.h/2-34*u)}},
/* Islam Makhachev: Dagestan's mountains in black line on pale grey, with a black and gold sash */
makhachev(p){const u=p.u,ridge=(x,l)=>{const q=[17,23,31][l],a=Math.floor(x/q),f=x/q-a,h=i=>(i&1?.18:.75+hash(i,l,3)*.25)*[26,24,20][l];return[h(a)*(1-f)+h(a+1)*f,h(a+1)>h(a)]};
 p.all((X,Y)=>{const x=(p.w-X)/u,up=(p.h-Y)/u,g=Y/p.h;for(let l=2;l>=0;l--){const[h,rise]=ridge(x+l*37+400,l),t=h+[24,12,0][l],d=t-up;if(d<0)continue;if(d<1.15)return'#17161c';if(rise)return mod(d-(x*.55),4.2)<1?'#17161c':'#d9d9df';return mod(d+x*.9,[6,7,8][l])<.95?'#4a4954':'#f0f0f3'}
  return g<.12&&(X+Y)%2?'#b9bac4':(X+Y*3)%11===0?'#bfc0ca':'#cbccd5'});
 p.all((X,Y)=>{const s=mod(slant(p,X,Y,.8)+16,150);return s<70||s>104?0:s<72||s>102?'#c99a35':s<73.4||s>100.6?'#17161c':(X+Y)%6===0?'#2c2a33':'#17161c'})
 /* a dagger lying along the sash */
 const kn=spr(60,60,u,q=>q.f('#eceaf0','M8 52L36 18L42 23L14 53Z').s('#8d8fa0','M11 51L38 20',1.2).f('#c99a35','M31 14L46 27L43 30L28 17Z').f('#5a3a1c','M39 17L48 6L54 11L45 22Z').s('#c99a35','M42 14L49 20',1.4).e('#c99a35',52,7,3.4),'#17161c');
 for(let x=p.w-(87-16+30+24)*u;x>-60*u;x-=150*u)p.put(kn,x,p.h/2-30*u)},
/* Merab Dvalishvili: Georgian crosses, St George on horseback, red woven edges */
merab(p){const u=p.u;p.all((X,Y)=>(X+Y*2)%13===0?'#ececf0':'#f8f7f5');
 const L='#9496a6',v=u*.74,hs=spr(80,58,v,q=>{const h='M8 27L12 14L11 7L15 11L19 6L21 13C29 17 33 23 36 27C44 29 52 27 59 28C65 30 67 36 65 42L70 50L64 57L60 55L63 50L55 44C48 47 42 46 38 45L31 47L22 44L20 50L14 49L16 39L27 39C25 35 24 31 22 28L16 30L10 31Z';
  q.s(L,h,3.4).f('#e2e3ec',h).e('#5c5e70',15,18,1.4).s(L,'M22 14C28 19 32 25 34 31M10 26L20 22L30 32',1.6).s('#d3202b','M35 30C42 33 52 33 58 30',2.6).s(L,'M63 31C74 31 76 42 71 49',3.4);
  q.f('#8f0f1a','M47 10C58 8 64 15 75 10C72 21 60 27 50 24Z').f('#d3202b','M48 11C58 10 64 16 72 12C69 19 59 24 51 22Z').s(L,'M46 25L49 36L45 43',5.4).s('#e2e3ec','M46 25L49 36L45 43',2.4).s(L,'M46 25L45 13',9).s('#c9cbd8','M46 25L45 13',6).e(L,44.6,5.6,5).e('#f8f7f5',44.6,6,3).s('#c99a35','M40 5H49.4',1.6).s('#c99a35','M62 0L2 56',2).f('#c99a35','M-1 58L3 48L9 53Z')});
 const cr=spr(20,20,u,q=>q.f('#d3202b','M7 2Q10 4 13 2Q11.4 6 11.6 8.4Q14 8.6 18 7Q16 10 18 13Q14 11.4 11.6 11.6Q11.4 14 13 18Q10 16 7 18Q8.6 14 8.4 11.6Q6 11.4 2 13Q4 10 2 7Q6 8.6 8.4 8.4Q8.6 6 7 2Z'));
 for(const x of spots(p,74,106,4)){p.put(hs,x+8*u,p.h/2-21*u);p.put(cr,x-26*u,p.h/2-19*u);p.put(cr,x-10*u,p.h/2-1*u)}
 const b=7*u;p.all((X,Y)=>{const e=Math.min(Y,p.h-1-Y);const x=mod(X/u,8)-4;const sc=b+Math.sqrt(Math.max(0,14-x*x))*u*.8;if(e>sc)return 0;if(e>sc-u)return'#8f0f1a';const k=e/u;return k>1&&k<2?'#f3a0a4':k>3&&k<7&&Math.abs(Math.abs(x)-(k-3))<.7?'#f3a0a4':'#d3202b'})},
/* Khamzat Chimaev: the wolf, over scratched blue mountains */
chimaev(p){const u=p.u;p.all((X,Y)=>{const g=Y/p.h;return g+hash(X>>1,Y>>1)*.18>.72?'#123a6b':g+hash(X>>1,Y>>1,2)*.18>.38?'#1a5594':'#2470b8'});
 const q0=new Px(p.w,p.h,u);for(let i=0;i<p.w/u/7;i++){const x=i*7+hash(i,1)*9,a=hash(i,2)*2-1;q0.s(i%3?'#0e2a52':'#0a1c3a',`M${x} -4L${x+a*34} ${p.h/u+4}`,i%4?1:1.8)}for(let i=0;i<p.w/u/16;i++){const x=i*16,y=hash(i,4)*p.h/u;q0.s('#0e2a52',`M${x-10} ${y}L${x+30} ${y+(hash(i,5)-.5)*34}`,1)}p.g.drawImage(q0.c,0,0);
 for(let i=0,x=p.w;x>-60*u;x-=34*u,i++){const s=spr(46,34,u,q=>q.f(i%2?'#8d929e':'#0c0e15',`M0 34C10 26 ${18+i%3*4} 16 40 ${2+i%3*4}C34 14 26 26 22 34Z`).f(i%2?'#565b68':'#23262f','M8 34C18 26 26 18 36 12C32 20 28 28 26 34Z'));p.put(s,x-30*u,p.h-(24+i%2*7)*u)}
 const wolf=spr(110,64,u,q=>{q.f('#0c0e15','M5 13C7 8 13 6 18 7L36 9L46 1L52 10L66 2L69 14C80 18 90 26 104 27L97 33L108 36L99 41L109 47L98 50L105 58L94 58L96 64L44 64L32 63C26 60 22 54 20 47L26 48L40 40C36 32 28 27 12 25C6 23 3 18 5 13Z');
  q.f('#7f8492','M16 10L36 12L46 5L51 14L65 7L66 18C76 22 86 26 96 29L90 33L100 37L88 40L80 34L84 46L72 38L74 50L62 42C56 34 46 28 36 24L18 20Z').f('#b9bdc8','M20 11L37 14L44 20L36 21L20 18Z').f('#4b4f5c','M50 47L66 50L62 60L40 62C32 60 28 56 26 52L40 52Z');
  q.f('#5c0a12','M22 27L38 31L46 42L40 50L27 51L30 44Z').f('#e0242b','M29 49C31 41 38 39 45 43L42 50L30 52Z').s('#ff7a7a','M32 47L41 45',1);
  for(const[x,y,h]of[[12,24,12],[20,26,6],[26,28,6]])q.f('#fff8ee',`M${x} ${y}h5l-2.2 ${h}Z`);for(const[x,y,h]of[[22,51,11],[30,52,5],[36,51,5]])q.f('#fff8ee',`M${x} ${y}h4.6l-3 -${h}Z`);
  q.e('#0c0e15',8,12,4,3).f('#0c0e15','M40 13L53 17L50 21Z').e('#fff8ee',47.6,17.8,1.9,1.3);for(const d of['M58 16L62 24','M66 24L72 30','M76 28L82 35','M56 28L64 34','M60 52L74 57','M80 44L88 54'])q.s('#0c0e15',d,1.4)},'#2f86d4');
 for(const x of spots(p,110,144,-4))p.put(wolf,x,p.h/2-32*u)},
/* Alexander Volkanovski: Greek key and laurel in Australia's green and gold */
volkanovski(p){const u=p.u;p.all((X,Y)=>{const s=mod(slant(p,X,Y,-.75)+68,128),y=Y/u,x=X/u;const b=s-70;
  if(b>=0&&b<30){if(b<2||b>=28)return'#f0c23a';if(b<3||b>=27)return'#0c2a1c';return key(y*1.0,b-3)&&b<10||key(y,b-20)&&b>=20?'#f0c23a':b>=10&&b<11||b>=19&&b<20?'#f0c23a':'#0f3a26'}
  const g=Y/p.h+hash(X>>1,Y>>1)*.22,base=g>.8?'#0f4a30':g>.4?'#146040':'#1a7850';return key(x*.55,y*.55)?base:g>.8?'#0c3f29':g>.4?'#115437':'#166a47'});
 const lr=spr(56,56,u,q=>{q.s('#f0c23a','M28 52C10 46 6 26 14 8M28 52C46 46 50 26 42 8',1.5);for(let i=0;i<6;i++){const t=i/5.4,y=46-t*38,x=10+Math.pow(Math.abs(t-.35),1.5)*9+(1-t)*7*(1-t);for(const m of[0,1]){const X=m?56-x:x,k=m?-1:1;q.f(i%2?'#ffe07a':'#f0c23a',leaf(X,y,9,3.4,m?-.5:Math.PI+.5)).f('#d8a52a',leaf(X,y,8,3,m?-2.3:-.85))}}q.f('#f8f4e6','M28 20l2.6 6l6.4 .6l-4.8 4.2l1.4 6.4l-5.6 -3.4l-5.6 3.4l1.4 -6.4l-4.8 -4.2l6.4 -.6Z')});
 for(let x=p.w-66*u;x>-60*u;x-=128*u)p.put(lr,x,p.h/2-28*u)},
/* Petr Yan: black woven key pattern against slanted white, blue and red */
yan(p){const u=p.u;p.all((X,Y)=>{const s=mod(slant(p,X,Y,.5)+6,124),y=Y/u,x=X/u;
  if(s<66){const v=(Y+ (s-33)*u*.28)/p.h;const t=(X+Y)%2;if(v<.34)return key((x+y)*.5,(x-y)*.5)?'#e6e8f0':'#f8f8fa';if(v<.37)return'#c3c8dc';if(v<.67)return key((x+y)*.5,(x-y)*.5)?'#14319a':'#1b3db8';return key((x+y)*.5,(x-y)*.5)?'#b81620':'#d6202a'}
  if(s<68)return'#f8f8fa';if(s<70)return'#1b3db8';if(s<72)return'#d6202a';if(s<73.4||s>122.6)return'#e0b030';
  return key((x+y)*.6,(x-y)*.6)?'#34343e':'#121217'});
 /* scratches, for No Mercy */
 const cl=spr(44,60,u,q=>{for(const[x,l]of[[8,0],[18,-4],[28,2]])q.f('#e0b030',`M${x+14} ${8+l}Q${x+6} 28 ${x-4} ${52+l}Q${x+1} 28 ${x+14} ${8+l}Z`)});for(let x=p.w-(96-6+26+16)*u;x>-50*u;x-=124*u)p.put(cl,x,p.h/2-30*u)},
/* Tom Aspinall: the Union flag cut by black sashes, with Manchester's bee */
aspinall(p){const u=p.u,F=112;p.all((X,Y)=>{const s=mod(slant(p,X,Y,.7),156),H=p.h/u,y=Y/u-H/2;if(s>=F){const b=s-F;return b<1.6||b>42.4?'#17161c':b<4||b>40?'#b9bcc8':(X+Y)%5===0?'#2b2a33':'#17161c'}
  const x=s-F/2,k=H/F*1.25,ax=Math.abs(x),ay=Math.abs(y);if(ay<H*.1||ax<H*.1)return ay<H*.1&&y>0||ax<H*.1&&x>0?'#c21c28':'#d9232f';if(ay<H*.165||ax<H*.165)return'#f8f7f5';const d=(ay-ax*k)/Math.hypot(1,k),sg=x*y>0?1:-1;if(Math.abs(d)<H*.085)return d*sg*(y>0?1:-1)*(x>0?1:-1)>0&&Math.abs(d)<H*.06?'#d9232f':'#f8f7f5';return(X+Y*2)%9===0?'#1a2a6c':'#1f3385'});
 const bee=spr(40,44,u,q=>{for(const m of[1,-1])q.e('#f8f7f5',20+m*10,17,10,5.4,m*-.5).e('#b9bcc8',20+m*10,17,7.6,3.4,m*-.5).e('#f8f7f5',20+m*8,25,7,3.8,m*.35).e('#b9bcc8',20+m*8,25,5,2,m*.35).s('#f8f7f5',`M${20+m*2} 6Q${20+m*4} 2 ${20+m*7} 1`,1.2);q.e('#f8f7f5',20,29,6.2,11).e('#f0b82a',20,29,4.9,9.7);for(const y of[24,29,34])q.r('#17161c',15*u,y*u,10*u,2.4*u);q.e('#17161c',20,16,5,5).e('#f0b82a',20,15.4,3.6,3).e('#f8f7f5',20,8.6,4,3.4).e('#17161c',20,8.6,2.8,2.4)});
 for(let x=p.w-(F+22+21+20)*u;x>-50*u;x-=156*u)p.put(bee,x,p.h/2-22*u)},
/* Charles Oliveira: painted favela houses stacked up a hill */
oliveira(p){const u=p.u,C=[['#d3202b','#8f1018'],['#2456c8','#14327e'],['#d99a2b','#8e5c12'],['#d3202b','#8f1018'],['#2456c8','#14327e'],['#7c5a2c','#4a3416']];p.all((X,Y)=>hash(X>>1,Y,1)<.05?'#4a3416':'#120f14');
 const H=p.h/u;for(let r=0;r<H/12+1;r++)for(let c=-1;c<p.w/u/15+2;c++){const a=hash(c,r,1),b=hash(c,r,2),w=15+a*5,h=17+b*4,x=p.w-(c*15+(r&1)*7+a*2)*u-w*u,y=(r*12-8+b*4)*u,[m,d]=C[hash(c,r,3)*6|0],k=(a-.5)*3;
  const q=spr(w+8,h+8,u,q=>{q.f('#120f14',`M2 ${5+k}L${w+4} ${4-k}L${w+4} ${h+6}L2 ${h+6}Z`).f(m,`M3.4 ${6.4+k}L${w+2.6} ${5.6-k}L${w+2.6} ${h+5}L3.4 ${h+5}Z`).f(d,`M${w*.72+2} ${6-k}L${w+2.6} ${5.6-k}L${w+2.6} ${h+5}L${w*.72+2} ${h+5}Z`).f('#120f14',`M1 ${4.6+k}L${w+6} ${4-k}L${w+6} ${5.6-k}L1 ${6.4+k}Z`);
   if(b<.65)q.f('#120f14',`M5.5 ${10+k}h4v5h-4Z`);if(a>.3)q.f(a>.75?'#ffd65c':'#120f14',`M${w*.55+1} ${10}h3.4v4.4h-3.4Z`);if(b>.5)q.f('#120f14',`M${w*.45} ${h+5}v-6h3.2v6Z`)});p.put(q,x,y)}
 /* brush marks */
 const L=new Px(p.w,p.h,u);for(let i=0;i<p.w/u/9;i++){const x=i*9+hash(i,7)*8,y=hash(i,8)*H,l=5+hash(i,9)*12;L.s(['#120f14','#d99a2b','#120f14','#ece6dc'][i%4],i%2?`M${x} ${y}l${l} ${(hash(i,5)-.5)*5}`:`M${x} ${y}l${(hash(i,5)-.5)*4} ${l}`,1)}p.g.drawImage(L.c,0,0)},
/* Dricus Du Plessis: South African green with beaded bands in the flag's colours */
plessis(p){const u=p.u;p.all((X,Y)=>{const s=mod(slant(p,X,Y,-.7)+8,116),x=X/u,y=Y/u;
  if(s<44){if(s<1.4||s>=42.6)return'#f4f1ea';if(s<5||s>=39)return mod(y,6)<3?'#d3202b':'#f0b82a';if(s<6.4||s>=37.6)return'#121217';if(s<9||s>=35)return'#f4f1ea';if(s<11.6||s>=32.4)return'#2456c8';
   const v=Math.abs(s-22),d=Math.abs(mod(y,26)-13)*.72+v;return d<2.4?'#f4f1ea':d<5?'#2456c8':d<6.6?'#f0b82a':d<10.4?'#121217':d<11.6?'#f4f1ea':mod(y+v*1.2,5)<1.4?'#f0b82a':'#17813f'}
  /* tonal grass, hide and horn shapes */
  const gx=Math.floor(x/20),gy=Math.floor((y+(gx&1)*10)/20),cx=(gx+.5)*20,cy=(gy+.5)*20-(gx&1)*10,m=hash(gx,gy,2),a=Math.hypot(x-cx,y-cy),h=mod(a*(m>.5?1:.8)+(m>.5?0:Math.abs(x-cx)*.5),5);if(a<2)return'#7fd08a';return h<1.3?'#3fae5c':h<2.4?'#0d4f28':a>9.6&&(X+Y)%3===0?'#d3b03a':'#12713a'})},
/* Khalil Rountree Jr: temple-tattoo script above contour-line desert mountains, split light and dark */
rountree(p){const u=p.u,G=[['..##.','.#..#','.#.#.','..#..','.#...','.#..#','..##.'],['.#...','#.#..','#.#.#','.#..#','....#','#..#.','.##..'],['..#..','.#.#.','.###.','#...#','#.#.#','#.#.#','.#.#.'],['##...','..#..','.#...','#.##.','#...#','.#..#','..##.']],gl=(x,y)=>{const c=Math.floor(x/7),r=Math.floor(y/10),i=Math.floor(mod(x,7)),j=Math.floor(mod(y,10));if(j===8)return hash(c,r,4)<.5&&i>1&&i<4;return i<5&&j<7&&G[hash(c,r,1)*4|0][j][hash(c,r,2)>.5?4-i:i]==='#'};
 const land=(x,y,H)=>{let o='#a3a4ae';for(let l=0;l<3;l++){const t=H*(.5+l*.17)+Math.sin(x/38)*H*.2+Math.sin(x/[13,17,11][l]+l*2)*5+Math.sin(x/[29,7,23][l]+l)*3;if(y>t){const d=y-t;o=d<1?'#1c1b21':mod(d+Math.sin(x/9+l)*1.6,[4.4,5.2,6][l])<1?'#3a3942':['#8b8c96','#71727d','#5a5b66'][l]}}return o};
 p.all((X,Y)=>{const x=(p.w-X)/u,y=Y/u,H=p.h/u,sp=H*.44+Math.sin(x/38)*H*.24,lt=y<sp,sc=gl(X/u,y)?'#1c1b21':'#f6f5f3';
  /* light and dark, each with a round piece of the other, like yin and yang */
  const k=2*Math.PI*38,q=mod(x,k),da=Math.hypot(q-k*.75,y-H*.72),db=Math.hypot(q-k*.25,y-H*.3),R=H*.19;
  if(da<R)return da>R-1.2?'#1c1b21':sc;if(db<R)return db>R-1.2?'#1c1b21':mod(y+Math.sin(x/5)*2,4)<1?'#3a3942':'#83848f';
  if(Math.abs(y-sp)<.8)return'#1c1b21';return lt?sc:land(x,y,H)})},
/* King Green: a black bandana */
green(p){const u=p.u,W='#eceaf0',G='#9a98a6',K='#141318';p.all((X,Y)=>{const x=mod(X/u,10)-5,y=mod(Y/u,10)-5,o=mod((X/u|0)+5,10)-5,q=Math.abs(x)+Math.abs(y);return q<1.4?G:K});
 const pa=(m)=>spr(30,36,u,q=>{const d='M14 33C4 32 1 22 6 14C10 8 18 9 20 3C27 8 28 16 26 23C24 30 20 33 14 33Z';q.s(K,d,5).s(W,d,3).f(K,d).s(W,'M14 28C8 27 7 21 10 17C13 13 19 14 21 10C23 16 23 20 21 24C20 27 17 28 14 28Z',1.1).e(W,14.5,21,2.8).e(K,14.5,21,1.3);for(const[x,y]of[[3,8],[1,16],[2,26],[8,35],[18,35],[26,30],[29,21],[29,12],[25,4]])q.e(W,x,y,1)});
 const P=pa(),med=spr(60,60,u,q=>{q.e(K,30,30,29);for(let i=0;i<24;i++){const a=i*Math.PI/12;q.e(W,30+Math.cos(a)*27,30+Math.sin(a)*27,i%2?1:1.7)}for(let i=0;i<8;i++){const a=i*Math.PI/4;q.f(W,leaf(30+Math.cos(a)*9,30+Math.sin(a)*9,15,7,a)).f(K,leaf(30+Math.cos(a)*11.5,30+Math.sin(a)*11.5,10,4,a)).e(W,30+Math.cos(a)*16,30+Math.sin(a)*16,1.3)}for(let i=0;i<8;i++){const a=(i+.5)*Math.PI/4;q.e(G,30+Math.cos(a)*20,30+Math.sin(a)*20,1.6)}q.e(W,30,30,7).e(K,30,30,5.4).e(W,30,30,2.6)});
 for(const x of spots(p,60,132,14)){p.put(P,x-34*u,p.h/2-32*u).put(P,x-34*u,p.h/2+2*u,1).put(P,x-66*u,p.h/2-15*u,1);p.put(med,x,p.h/2-30*u)}
 p.all((X,Y)=>{const e=Math.min(Y,p.h-1-Y)/u,x=mod(X/u,6)-3;return e<1?W:e<5?Math.abs(x)+Math.abs(e-3)<1.7?W:K:e<6?W:0})},
/* Dustin Poirier: Louisiana palms and flowers on black, with blue diamonds hidden among them */
poirier(p){const u=p.u,K='#120f16';p.all((X,Y)=>(X+Y*3)%17===0?'#2a1a2c':K);
 const frond=(c,d,n)=>spr(62,40,u,q=>{const at=i=>[4+i*54,30-Math.sin(i*2.2)*20];for(let i=0;i<n;i++){const[x,y]=at(i/n),l=15-Math.abs(i/n-.4)*13;for(const m of[-1,1])q.f(i%3?c:d,leaf(x,y,l,2.5,-.32+m*1.02))}q.s(d,'M4 30C16 18 32 6 58 13',1.3)}),
  mon=(c,d,e)=>spr(38,38,u,q=>{q.f(d,'M19 38C15 33 4 33 1 22C-1 11 9 1 19 6C29 1 39 11 37 22C34 33 23 33 19 38Z').f(c,'M19 35C15 31 6 31 3 21C2 12 10 4 19 8.4C28 4 36 12 35 21C32 31 23 31 19 35Z');for(const m of[-1,1])for(let i=0;i<4;i++)q.f(K,leaf(19+m*20,4+i*8.4,17-Math.abs(i-1.5)*1.6,3.6,m>0?Math.PI-(.25-i*.24):.25-i*.24));q.s(e,'M19 8V37',1.4).s(e,'M19 15L8 11M19 15L30 11M19 23L7 22M19 23L31 22',1)}),
  flw=(c,d,k)=>spr(20,20,u,q=>{for(let i=0;i<k;i++)q.f(d,leaf(10,10,9.6,5.4,i*6.283/k-1.57));for(let i=0;i<k;i++)q.f(c,leaf(10,10,8.2,3.6,i*6.283/k-1.57));q.e('#ffd65c',10,10,1.6)}),
  dia=spr(24,22,u,q=>q.f('#dfe8ff','M5 1H19L23.4 7L12 21L.6 7Z').f('#3a5be0','M6 2.4H18L21.6 7L12 19L2.4 7Z').f('#8fa8ff','M6 2.4L8 7H2.4Z').f('#c9d6ff','M12 2.4L15.6 7H8.4Z').f('#6f8cf5','M8.4 7H15.6L12 19Z').s('#dfe8ff','M2.4 7H21.6',1));
 const F=[frond('#ee6a45','#c8321f',17),frond('#e8493c','#ff9a6a',17)],M=[mon('#63c9b8','#2b7f7c','#d8567a'),mon('#5a3fc4','#2f1f86','#e0508a')],W=[flw('#e02a42','#8f1020',6),flw('#b7a2ee','#6a4fc0',5),flw('#4fc04a','#1f7a2c',7)];
 const H=p.h/u,cw=34,rh=27;for(let r=-1;r<H/rh+1;r++)for(let c=-1;c<p.w/u/cw+2;c++){const x=p.w-(c*cw+(r&1)*17+30)*u,y=(r*rh-4)*u;p.put(F[mod(c+r,2)],x-12*u,y+hash(c,r,1)*5*u,mod(c+r*2,4)>1)}
 for(let r=-1;r<H/rh+1;r++)for(let c=-1;c<p.w/u/cw+2;c++){const x=p.w-(c*cw+(r&1)*17+30)*u,y=(r*rh-4)*u,i=mod(c*2+r,5);if(i<2)p.put(M[i],x+(hash(c,r,2)*8)*u,y+10*u);else p.put(W[i-2],x+(4+hash(c,r,3)*8)*u,y+(14+hash(c,r,4)*6)*u)}
 for(let x=p.w-46*u,i=0;x>-24*u;x-=62*u,i++)p.put(dia,x,p.h/2+(i&1?6:-24)*u)},
/* Jon Jones: a lion's face in torn red and black, gold and white edges and a small cross */
jones(p){const u=p.u,K='#100c10';p.all((X,Y)=>{const x=X/u,y=Y/u,n=Math.sin(x*.16+Math.sin(y*.21)*1.7)+Math.sin(y*.34+x*.09)*.7+(hash(X>>1,Y>>1)-.5)*.5;return n>1.05?'#8f0f16':n>.95?'#5a0b10':K});
 const lion=spr(84,62,u,q=>{const R='#e3141c',D='#8f0f16';for(let i=0;i<30;i++){const a=i/30*6.283,l=24+[0,7,3,9,2][i%5];q.f(i%2?R:D,leaf(42+Math.cos(a)*15,30+Math.sin(a)*13,l*(Math.abs(Math.cos(a))*.4+.62),9,a+.3))}
  q.f(K,'M42 9C54 9 61 16 61 27C61 34 57 38 55 43C52 52 47 57 42 57C37 57 32 52 29 43C27 38 23 34 23 27C23 16 30 9 42 9Z');
  q.f(R,'M42 11C38 12 37 16 38 22L36 36L33 42C37 45 40 44 42 43C44 44 47 45 51 42L48 36L46 22C47 16 46 12 42 11Z').f(R,'M26 18C30 13 34 14 36 20L31 20Z').f(R,'M58 18C54 13 50 14 48 20L53 20Z').f(R,'M26 31C28 36 31 38 33 38L34 33Z').f(R,'M58 31C56 36 53 38 51 38L50 33Z');
  q.f('#ffc93c','M27 23L36 26.4L34 28.8C31 28.6 28.6 26.6 27 23Z').f('#ffc93c','M57 23L48 26.4L50 28.8C53 28.6 55.4 26.6 57 23Z').e(K,32.6,26.6,1.1).e(K,51.4,26.6,1.1).s(K,'M39 13V20M45 13V20',1.2);
  q.f(K,'M37 37H47L42 42.4Z').s(K,'M42 42V46M42 46C39 48 36 47 35 45M42 46C45 48 48 47 49 45',1.4).f(R,'M34 48C38 51 46 51 50 48C49 54 45 56 42 56C39 56 35 54 34 48Z').f('#f8f4ee','M36.4 48.6h2.4l-1 4.4Z').f('#f8f4ee','M45.2 48.6h2.4l-1.4 4.4Z')});
 p.all((X,Y)=>{const s=mod(slant(p,X,Y,.75)+24,142),j=(mod(Y/u,11)<5?1.6:0)+hash(0,Y/u/4|0)*1.2;return s<104-j||s>138+j?0:s<105.4-j||s>136.6+j?'#f8f4ee':s>107.4&&s<109.4||s>132.6&&s<134.6?'#d9a52c':K});
 for(let x=p.w-(84-24+20)*u;x>-84*u;x-=142*u)p.put(lion,x,p.h/2-31*u);
 const cr=spr(16,26,u,q=>q.f('#f8f4ee','M6.4 1H9.6V7.4H15V10.4H9.6L9 25H7L6.4 10.4H1V7.4H6.4Z'));for(let x=p.w-(121-24+23+8)*u;x>-20*u;x-=142*u)p.put(cr,x,p.h/2-13*u)},
/* Stipe Miocic: charcoal checks for Croatia, with a silver checked shield */
miocic(p){const u=p.u;p.all((X,Y)=>{const x=Math.floor((p.w-X)/u/12),y=Math.floor(Y/u/12),d=(X+Y)%3===0;return(x+y)&1?d?'#4c4954':'#444149':d?'#29272e':'#232127'});
 p.all((X,Y)=>{const s=mod(slant(p,X,Y,.8)+10,132);return s>86&&s<89||s>108&&s<111?'#f4f3f6':s>=89&&s<=108?'#141217':0});
 const sh=spr(48,54,u,q=>{const d='M4 4H44V28C44 40 34 48 24 52C14 48 4 40 4 28Z';q.f('#f4f3f6','M2 2H46V28C46 42 35 50 24 54C13 50 2 42 2 28Z').f('#141217',d);const m=new Px(48*u,54*u,u);m.f('#ffffff','M6 6H42V28C42 38.6 33 46 24 49.6C15 46 6 38.6 6 28Z');const a=m.g.getImageData(0,0,m.w,m.h).data;q.all((X,Y)=>{if(!a[(Y*m.w+X)*4+3])return 0;const i=Math.floor((X/u-6)/7.2),j=Math.floor((Y/u-6)/7.2);return(i+j)&1?'#d9d8df':'#a81c26'})});
 for(let x=p.w-(38+24-10+8)*u;x>-50*u;x-=132*u)p.put(sh,x,p.h/2-27*u)},
/* Israel Adesanya: anime lightning over snakeskin and black */
adesanya(p){const u=p.u;p.all((X,Y)=>{const x=X/u,y=Y/u,s=mod(slant(p,X,Y,-.5)+10,104);if(s<40){const r=Math.floor(y/4),a=mod(x+(r&1)*3.5,7)-3.5,b=mod(y,4)-2,d=Math.abs(a)/3.5+Math.abs(b)/2,big=hash(Math.floor((x+(r&1)*3.5)/7),r,2);return d>.95?'#1a1c22':big<.3?'#3a3f4a':big<.75?'#5b6270':'#7a8290'}if(s<41.4||s>=102.6)return'#0c0c10';const h=Y/p.h;return h>.5&&mod(x+y,3)<1&&hash(x/6|0,y/5|0)<h*.8?'#33363f':'#141519'});
 const bolt=spr(96,64,u,q=>{const m='M92 -2L74 12L80 14L56 29L63 31L36 46L43 48L10 66',b=['M74 12L58 10L46 15L34 13','M56 29L40 27L30 33L16 31','M63 31L74 38L70 44L84 52','M36 46L24 44L12 49','M43 48L54 56L50 62'];q.s('#8a6a08',m,8);for(const d of b)q.s('#8a6a08',d,4);q.s('#f5c518',m,5);for(const d of b)q.s('#f5c518',d,2);q.s('#fff6c0',m,2)});
 for(let x=p.w-92*u;x>-96*u;x-=104*u)p.put(bolt,x,p.h/2-32*u)},
/* Leon Edwards: Britain and Jamaica's flags in greens, with crowns */
edwards(p){const u=p.u,C=['#12553f','#1c7355','#2c9470','#5cbd98'],N='#0c3a2b';p.all((X,Y)=>{const x=(p.w-X)/u,y=Y/u-p.h/u/2,a=x+y*.55,W=46,k=Math.floor(a/W),s=mod(a,W);if(s<7)return s<.9||s>6.1?N:s>2.6&&s<4.4?C[3]:C[2];
  const v=Math.floor((y-x*.18+200)/26),i=mod((y-x*.18+200),26);if(i<1)return N;const dx=(s-26.5)/19.5,dy=(i-13.5)/12.5,A=Math.abs(dx),B=Math.abs(dy),d=Math.abs(A-B);
  if(mod(k+v,2)){if(A<.13||B<.2)return C[3];if(A<.2||B<.31)return N;return d<.13?C[3]:d<.2?N:C[1]}
  return d<.13?C[3]:d<.2?N:B>A?C[1]:C[0]});
 const cr=spr(34,28,u,q=>q.f('#f4f3ee','M3 6L10 15L17 3L24 15L31 6L28 24H6Z').f('#5cbd98','M7 19.4H27V21.4H7Z').e('#f4f3ee',3,5,2.2).e('#f4f3ee',17,3,2.4).e('#f4f3ee',31,5,2.2),N);
 for(let x=p.w-52*u,i=0;x>-34*u;x-=92*u,i++)p.put(cr,x,p.h/2-(i&1?-1:27)*u)},
/* Justin Gaethje: the American flag in black and grey, worn and faded, with a red edge */
gaethje(p){const u=p.u,W=150,st=(x,y,r)=>{let a=Math.atan2(x,-y),d=Math.hypot(x,y);a=Math.abs(mod(a,1.2566)-.6283);return d<r*(.42+.58*Math.pow(a/.6283,1.5))};
 p.all((X,Y)=>{const x=mod(X-p.w,Math.round(W*u))/u,H=p.h/u,wv=Math.sin(x/15)*2.4,y=Y/u+wv,wear=hash(X>>1,Y>>1)+hash(X>>3,Y>>2,3)*.7,dk='#131318';if(x<58&&y<H*.58+wv*.2){const r=Math.floor(y/9),a=mod(x+(r&1)*5.5,11)-5.5,b=mod(y,9)-4.5;return st(a,b,3.7)?wear<.3?'#4a4b55':'#b9bbc6':wear>1.5?'#2c2d35':'#1d1e25'}
  const k=Math.floor(y/(H/9));return k&1?wear>1.32?'#1d1e25':'#5a5c68':wear>1.45?'#33343d':dk});
 p.all((X,Y)=>{const s=mod(slant(p,X,Y,.6)+22,W);return s<60||s>76?0:s<61.4||s>74.6?'#0c0c10':s<65?'#c8202c':s<67?'#0c0c10':mod(Y/u,13)<9&&s<72&&s>69?'#f4f3f6':'#0c0c10'})},
/* Michael Chandler: slate stars and wide slanted bars, with a line of red */
chandler(p){const u=p.u,T=148,st=(x,y,r)=>{let a=Math.atan2(x,-y),d=Math.hypot(x,y);a=Math.abs(mod(a,1.2566)-.6283);return d<r*(.42+.58*Math.pow(a/.6283,1.5))};
 p.all((X,Y)=>{const s=mod(slant(p,X,Y,.8)+34,T),y=Y/u,tx=(X+Y)%4===0;if(s<78){const k=Math.floor(s/13);return k===2?s%13<2||s%13>11?'#0f1218':'#d2202e':k&1?tx?'#3f5063':'#36465a':tx?'#161b24':'#0f1218'}
  if(s<80||s>146)return'#c9d2de';return tx?'#1a222e':'#141a24'});
 const S=[[0,0,13],[24,-15,7],[-18,17,7],[20,16,5],[-20,-14,5]];const q=spr(60,60,u,g=>g.all((X,Y)=>{for(const[a,b,r]of S)if(st(X/u-30-a,Y/u-30-b,r))return r>9&&!st(X/u-30-a,Y/u-30-b,r-3)?'#f4f3f6':r>9?'#5f7b9a':'#8ea3bb'}));for(let x=p.w-(113-34+24+30)*u;x>-60*u;x-=T*u)p.put(q,x,p.h/2-30*u);p.put(q,p.w+(T-133)*u,p.h/2-30*u)},
/* Sean O'Malley: hot pink fading through dots, gold trim */
omalley(p){const u=p.u;p.all((X,Y)=>{const x=mod(p.w-X,Math.round(120*u))/u,y=Y/u,H=p.h/u,a=mod(x+(Math.floor(y/4)&1)*2.5,5)-2.5,b=mod(y,4)-2,g=(Math.sin(x/120*6.283+y/16)+1)/2,r=Math.hypot(a,b);if(r<g*2.5)return g>.72?'#7a0f5c':'#b8178a';return y/H+hash(X>>1,Y>>1)*.2>.75?'#ec2fae':'#fa4fc4'});
 p.all((X,Y)=>{const s=mod(slant(p,X,Y,.6)+10,120),y=Y/u;if(s>40&&s<64){if(s<42||s>62)return'#7a4e08';if(s<45.4||s>58.6)return'#f2bd3a';if(s<46.6||s>57.4)return'#fff0b0';return mod(y+s*.5,12)<6?'#1a0d18':'#2a1226'}if(s>72&&s<75&&mod(y,17)<12||s>79&&s<82&&mod(y+7,17)<10)return'#fff6fb';return 0});
 const st=spr(26,26,u,q=>q.f('#f2bd3a','M13 1L16 10L25 13L16 16L13 25L10 16L1 13L10 10Z').f('#fff0b0','M13 6L14.6 11.4L20 13L14.6 14.6L13 20L11.4 14.6L6 13L11.4 11.4Z'),'#7a0f5c');for(let x=p.w-(100-10+18+13)*u;x>-26*u;x-=120*u)p.put(st,x,p.h/2-13*u);p.put(st,p.w-1*u,p.h/2-13*u)},
/* Paddy Pimblett: bright orange with white trim, for his early days */
pimblett(p){const u=p.u;p.all((X,Y)=>{const x=X/u,y=Y/u,f=Math.sin(x/17+Math.sin(y/11)*1.6)*6+Math.sin(y/9+x/31)*5+y*.35,k=mod(f,4);return k<.9?'#d63a0c':Y/p.h+hash(X>>1,Y>>1)*.2>.8?'#f04a12':'#ff5a1a'});
 p.all((X,Y)=>{const s=mod(slant(p,X,Y,.7)+4,118),y=Y/u;if(s<30||s>70)return 0;if(s<33||s>67)return'#fff6ec';if(s<34.4||s>65.6)return'#1a1014';const g=(s-34)/32,a=mod(s+(Math.floor(y/3)&1)*1.5,3)-1.5,b=mod(y,3)-1.5;return Math.hypot(a,b)<(1-Math.abs(g-.5)*2)*1.9+.25?'#ff5a1a':'#1a1014'});
 for(const[o,w]of[[84,3],[90,1.6]])p.all((X,Y)=>{const s=mod(slant(p,X,Y,.7)+4,118);return s>o&&s<o+w?'#fff6ec':0})},
};
const cache={};
/* w and h are in art pixels. One design is 60 units high; a tall banner (on a phone) shows more pattern, not a stretched one */
const draw=(id,w,h,u=Math.max(1,Math.min(h,96)/60))=>{const k=[id,w,h,u].join();if(cache[k])return cache[k];const p=new Px(w,h,u);ART[id](p);return cache[k]=p.c};
/* a piece the size of a pair of shorts, for the fighter himself: [design width, left edge] */
const CUT={pereira:[300,150],holloway:[300,120],topuria:[190,72],moreno:[150,37],pantoja:[190,28],makhachev:[260,100],merab:[180,76],chimaev:[190,62],volkanovski:[190,64],yan:[200,60],aspinall:[190,70],oliveira:[260,100],plessis:[240,75],rountree:[240,95],green:[190,70],poirier:[260,90],jones:[190,70],miocic:[190,80],adesanya:[200,60],edwards:[190,70],gaethje:[200,60],chandler:[200,60],omalley:[200,60],pimblett:[200,60]};
const cuts={},cut=id=>cuts[id]??=(()=>{const c=mk(112,34),[w,x]=CUT[id];c.getContext('2d').drawImage(draw(id,w,34,34/60),-x,0);return c})();
/* a player's banner is saved as its place in this list, so only ever add to the end */
const LIST=[['pereira','Alex Pereira'],['chimaev','Khamzat Chimaev'],['holloway','Max Holloway'],['topuria','Ilia Topuria'],['moreno','Brandon Moreno'],['pantoja','Alexandre Pantoja'],['aspinall','Tom Aspinall'],['makhachev','Islam Makhachev'],['merab','Merab Dvalishvili'],['volkanovski','Alexander Volkanovski'],['yan','Petr Yan'],['oliveira','Charles Oliveira'],['plessis','Dricus Du Plessis'],['rountree','Khalil Rountree Jr.'],['green','King Green'],['poirier','Dustin Poirier'],['jones','Jon Jones'],['miocic','Stipe Miocic'],['adesanya','Israel Adesanya'],['edwards','Leon Edwards'],['gaethje','Justin Gaethje'],['chandler','Michael Chandler'],['omalley','Sean O’Malley'],['pimblett','Paddy Pimblett']];
window.Prints={LIST,cut,has:id=>!!ART[id],draw};
})();
