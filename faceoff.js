/* The face-off: two full-body fighters in the cage, drawn here from scratch in pixels, arcade style.
   A fighter in LOOK gets his own hair, beard, skin tone, build, tattoos and shorts. Those are written from looking him up; no photo is copied or read.
   Anyone else is a plain fighter in his corner's colour, so nobody is guessed at.
   Looks live in looks.js; what each word means is in tools/LOOKS.md. */
(()=>{
const W=216,H=168;
const INK='#150b24';
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
class Lay{constructor(w,h){this.w=w;this.h=h;this.c=mk(w,h);this.g=this.c.getContext('2d',{willReadFrequently:true});this.t=[1,0,0,1,0,0]}
 at(x,y,s=1,sy=s,r=0){const c=Math.cos(r),n=Math.sin(r);this.t=[s*c,s*n,-sy*n,sy*c,x,y];return this}
 raw(fn,col,o={}){const c=mk(this.w,this.h),g=c.getContext('2d',{willReadFrequently:true});g.setTransform(...this.t);g.fillStyle='#000';g.strokeStyle='#000';g.lineCap=g.lineJoin='round';fn(g);const a=g.getImageData(0,0,this.w,this.h).data,I=this.g.getImageData(0,0,this.w,this.h),d=I.data,k=[1,3,5].map(i=>parseInt(col.slice(i,i+2),16));
  for(let y=0,i=0;y<this.h;y++)for(let x=0;x<this.w;x++,i+=4){if(a[i+3]<(o.th||128))continue;if(o.clip&&!d[i+3])continue;if(o.pat&&!o.pat(x,y))continue;d[i]=k[0];d[i+1]=k[1];d[i+2]=k[2];d[i+3]=255}this.g.putImageData(I,0,0);return this}
 f(col,p,o){return this.raw(g=>g.fill(new Path2D(p)),col,o)}
 s(col,p,w,o){return this.raw(g=>{g.lineWidth=w;g.stroke(new Path2D(p))},col,{th:100,...o})}
 e(col,x,y,rx,ry=rx,o={}){return this.raw(g=>{g.beginPath();g.ellipse(x,y,rx,ry,o.r||0,0,7);g.fill()},col,o)}
 cap(col,x0,y0,x1,y1,a,b,o){const an=Math.atan2(y1-y0,x1-x0),n=an+Math.PI/2;return this.raw(g=>{g.beginPath();g.arc(x0,y0,a,n,n+Math.PI);g.arc(x1,y1,b,n+Math.PI,n+2*Math.PI);g.closePath();g.fill()},col,o)}
 r(col,x,y,w,h){this.g.fillStyle=col;this.g.fillRect(x,y,w,h);return this}
 put(l,x=0,y=0,flip){const g=this.g;g.save();if(flip){g.translate(x+l.w,y);g.scale(-1,1);g.drawImage(l.c,0,0)}else g.drawImage(l.c,x,y);g.restore();return this}
 tint(col){const n=new Lay(this.w,this.h);n.g.drawImage(this.c,0,0);n.g.globalCompositeOperation='source-in';n.g.fillStyle=col;n.g.fillRect(0,0,this.w,this.h);n.g.globalCompositeOperation='source-over';return n}
 line(col=INK,rim){const n=new Lay(this.w,this.h),k=this.tint(col);if(rim){const q=this.tint(rim);for(const[x,y]of[[-2,0],[-2,-1],[-1,-2],[0,-2]])n.g.drawImage(q.c,x,y)}for(const[x,y]of[[1,0],[-1,0],[0,1],[0,-1]])n.g.drawImage(k.c,x,y);n.g.drawImage(this.c,0,0);return n}}
const TONE={pale:['#f2c7a9','#d39a7c','#9f6652','#ffe4cf'],fair:['#ecb78f','#c98c65','#935a40','#ffdcbc'],tan:['#dca273','#b47a4f','#7f4d32','#f6c79c'],olive:['#c98955','#a0653b','#6b3d26','#e8b07c'],brown:['#96593a','#6f3f29','#45241b','#bd7f57'],dark:['#7b4731','#583123','#341a16','#a36848']};
/* 'fair-tan' is halfway between two tones; red:1 on a man adds some colour to pale skin */
const toneOf=f=>{const[p,q]=f.t.split('-').map(k=>TONE[k]),o=q?p.map((c,i)=>mixc(c,q[i],.5)):p;return f.red?o.map((c,i)=>mixc(c,['#e0604a','#c0402c','#8a2a20','#ffb09a'][i],.16)):o};
const mixc=(a,b,t)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-t)+parseInt(b.slice(i,i+2),16)*t).toString(16).padStart(2,'0')).join('');
const hash=(x,y,s=0)=>{const n=Math.sin(x*12.9898+y*78.233+s*37.7)*43758.5453;return n-Math.floor(n)};
const LOOK=window.LOOKS||{};
const GEN={a:{T:['#b82c42','#821a35','#4a0c24','#e8687a'],hair:'crop',hc:'#2f0817',beard:0,build:'mid',h:1,sh:['#3a0a1e','#ff8a94'],shp:'plain'},b:{T:['#2f5bc4','#1d3a88','#0f1f54','#6f9af4'],hair:'crop',hc:'#0a1640',beard:0,build:'mid',h:1,sh:['#0d1a48','#9fc0ff'],shp:'plain'}};
/* three-quarter head looking right, 30 wide, drawn at real pixels */
const FACE='M4 13C3 5 8 1.5 14.5 1.5C21 1.5 25 5 25 11.5C25.4 15 25.4 18 25 21C25 25 24 28 22 29.8C20.5 31 17.5 31.2 16 30.3C12.5 28.6 10 26.5 8.6 23C5.8 22 4.3 18 4 13Z';
/* face shapes. top: skull height, jw: jaw corner out, tp: how much it narrows to the chin, cl: chin length, ck: cheekbone, sq: square jaw */
const SHAPE={oval:0,long:{cl:2,tp:.5,jw:-.3},narrow:{cl:1.4,tp:1.5,jw:-1.6,ck:.3},square:{sq:1,jw:.6,cl:.4},wide:{sq:1,jw:1.4,ck:.6,cl:-.4},round:{cl:-1.2,jw:.8,ck:.4,rd:1},diamond:{cl:.8,tp:2,jw:-1.4,ck:.9},lantern:{sq:1,jw:.4,cl:2.2,tp:-.4}};
const faceOf=f=>{const S=SHAPE[f.face];if(!S)return FACE;const{cl=0,jw=0,tp=0,ck=0,sq=0,rd=0}=S,top=1.5-(f.crown||0),n=v=>v.toFixed(1);
 return `M4 13C3 5 8 ${n(top)} 14.5 ${n(top)}C21 ${n(top)} 25 5 25 11.5C${n(25.3+ck)} 14.5 ${n(25.4+ck)} 17 ${n(25.1+ck*.8)} 19.5C${n(25-tp*.5)} 23 ${n(24.8-tp)} ${n(26+cl)} ${n(23-tp)} ${n(29+cl)}C${n(21.4-tp*.6)} ${n(30.9+cl)} 17.6 ${n(31.1+cl)} ${n(16+tp*.3)} ${n(30.3+cl)}`+(sq?`L${n(9.6-jw)} ${n(26.6+cl*.6)}L${n(8-jw*.5)} 22`:`C${n(12.5-jw-rd)} ${n(28.8+cl*.8)} ${n(9.8-jw-rd)} ${n(26.4+cl*.5)} ${n(8.5-jw*.4)} 22.6`)+'C5.8 22 4.3 18 4 13Z'};
function head2(L,X,Y,f,t){const[b,s,d,h]=t,H=new Lay(L.w,L.h),c={clip:true},hc=f.hc,hh=f.hh||mixc(hc,'#ffffff',.2),bc=f.bc||hc,wide=f.build==='heavy'||f.build==='big';H.at(X,Y);
 const P=(col,x,y,w=1,k=1)=>H.r(col,X+x,Y+y,w,k),far=mixc(b,s,.55);
 const cl=SHAPE[f.face]?.cl||0,my=Math.round(cl*.5),by=Math.round(cl*.8);H.f(b,faceOf(f));if(wide)H.f(b,'M8 20L14 31C18 33 22 32 24.5 29L25.6 18Z');
 H.f(s,'M0 0H7C6 12 8 21 11 25C13 28 16 29.5 24 30V36H0Z',c).f(h,'M15 8H22V12H15Z',c).f(h,'M13 18.5H17V21H13Z',c);P(h,22,18,2,2);
 /* ear */
 const e=f.ears?1:0,eo=f.ear==='big'?1:f.ear==='small'?-.7:0;H.e(d,8-eo,17.5-eo*.4,3.1+e*.6+eo*.4,4.4+eo*.9).e(b,8.2-eo,17.3-eo*.4,2.3+e*.6+eo*.4,3.6+eo*.9);P(s,8,16,1,3);if(e)P(h,7,15,2,1);if(eo>0)P(h,5,14,1,3);
 /* fades and hairlines: S is the hair at the side, T the top */
 const fade=(y0=11,k=.55)=>{H.f(mixc(hc,s,k),`M0 ${y0}H11.5V16H10.5C10 13 6.5 13 6 16C5.6 18 6 20 7 22L0 22Z`,c)},cap=(y=8)=>H.f(hc,`M0 -5H30V${y-1.5}C25 ${y} 20 ${y-.5} 17 ${y}C14 ${y+.8} 13 ${y+3} 12.5 ${y+7}H10.5C10 12.5 6.5 12.5 6 16C5.6 18 6 20 7 22L0 22Z`,c);
 const curls=(list,r=2.6)=>{for(const[x,y]of list)H.e(hc,x,y,r);for(const[x,y]of list){P(hh,Math.round(x-1),Math.round(y-1.5),2,1)}};
 const hr={
 buzz(){cap(7.5);H.f(mixc(hc,b,.3),'M0 -5H30V5C25 7 20 6 17 7.5C14 8.3 13 11 12.5 14.5H10.5C10 12.5 6.5 12.5 6 16L0 17Z',c);H.f(mixc(hc,b,.12),'M0 -5H30V3.5C22 4.5 12 5 5 11L0 12Z',c);fade(11,.7)},
 low(){cap(7);H.f(mixc(hc,b,.1),'M0 -5H30V4.5C24 5.5 18 5.5 15.5 8.5C13.5 9.5 13 11 12.5 14H10.5C10 12.5 6.5 12.5 6 16L0 17Z',c);H.f(b,'M15 7.6C17 5.6 22 5.4 27 5.6V9H15Z',c).f(h,'M16 7.5H22V10H16Z',c);fade(12,.35)},
 crop(){cap(8);H.f(hc,'M4 9C4 1 9 -1.2 15 -1.2C22 -1.2 25.5 2 25.5 6.5C20 7.5 14 7.5 10 10Z');P(hh,11,1,7,1);P(hh,16,3,5,1);fade(10.5,.6)},
 crop2(){cap(8.5);H.f(hc,'M3.5 11C3 1.5 9 -1.4 15 -1.4C22 -1.4 26 2 25.6 7C21 8.4 14 8 10 11Z');P(hh,10,1,4,1);P(hh,16,0,5,1);P(hh,13,3,5,1);P(hh,20,3,3,1);fade(12,.3)},
 high(){H.f(mixc(hc,s,.72),'M0 4H11C13 7 13 11 12.5 15H10.5C10 12.5 6.5 12.5 6 16C5.6 18 6 20 7 22L0 22Z',c);H.f(hc,'M6 6C8 0 12 -.6 16 -.6C21 -.6 24.5 1.5 25 5C21 5.6 18 5 16 6.6C13 7.4 9 7 6 9Z');P(hh,11,1,6,1);H.f(h,'M17 6.4H23V9H17Z',c)},
 swept(){cap(8);fade(12,.35);H.f(hc,'M4 11C3 2 8 -2.6 16 -2.8C22 -3 26.4 -.5 26.2 4.5C24 7.4 19 5.6 15.5 7C12 8.4 8 9 6.5 12Z');P(hh,10,0,9,1);P(hh,14,-1,8,1);P(hh,9,3,7,1)},
 swept2(){cap(8);fade(11,.5);H.f(hc,'M4.5 10C4.5 1.5 9 -2.6 16 -2.6C22 -2.6 26.8 -1 26.4 4C24.8 6.6 19 5.8 15.5 7C12 8 8 9 6.5 11Z');P(hh,12,0,7,1);P(hh,17,-1,6,1);P(hh,22,3,3,1)},
 thick(){cap(9);H.f(hc,'M2.8 14C2 2 8 -2.6 15 -2.6C23 -2.6 27.2 2 26.2 9.5L23.5 8.4L21.5 10L19 8.6L16.5 10L14.5 9.4L12 14Z');P(hh,9,1,6,1);P(hh,14,-1,6,1);P(hh,18,3,4,1);fade(14,.2)},
 bangs(){cap(10);H.f(hc,'M2.6 22C1 6 6 -2.8 15 -2.8C23.5 -2.8 27.6 3 26.4 12L24.6 10L23 12.6L21 10.6L19 13L17 11L15 13L13 11.4L11.5 16L10.5 13C7 12 6 16 7 23L5.5 27C3.6 26 2.8 24 2.6 22Z');P(hh,8,2,3,1);P(hh,14,0,5,1);P(hh,12,4,2,3);P(hh,17,4,1,4);P(hh,21,3,1,4);H.f(mixc(b,s,.7),'M6.2 16H10V21H7Z',c);H.e(d,8.2,18,2.6,3.6).e(b,8.4,17.9,1.8,2.8)},
 caesar(){cap(9);H.f(hc,'M3.2 13C2.8 2 8.5 -1.2 15 -1.2C22 -1.2 26 2 25.8 7.6L23 7L21 8.6L18.5 7.4L16 8.8L13.5 9L12.5 16L10.8 21L10 13C7 12 6 16 7 22L4 20Z');P(hh,10,1,6,1);P(hh,17,2,5,1);H.e(d,7.8,18,2.8,4).e(b,8,17.9,2,3.2)},
 box(){cap(8);H.f(hc,'M4 11C2.8 3 6 -2.6 14 -3.2C22 -3.6 27 -1 26.6 6.4C22 7 17 6.6 13 8.6L12.4 12Z');for(const[x,y]of[[8,0],[12,-1],[16,-2],[20,-1],[10,3],[15,2],[19,3],[23,2]])P(hh,x,y);fade(11.5,.5)},
 afro(){cap(9);H.f(hc,'M3 16C1 8 3 -1.6 14 -2.4C23 -2.8 27.4 2 26.2 9C23 6.8 17 6.8 14.5 9C13 11 13 13 12.5 17L10.5 14C7 12 6 16 7 23L4.4 22Z');for(const[x,y]of[[6,4],[10,0],[14,-1],[20,0],[7,8],[12,4],[17,3],[23,4],[5,11]])P(hh,x,y);H.e(d,8.4,18.4,2.4,3.4).e(b,8.6,18.3,1.6,2.6)},
 bigafro(){cap(9);H.f(hc,'M3 18C-.6 9 0 -5 13 -6.4C24 -7 29 -1 26.8 9C23 7 17 7 14.5 9.4C13 11 13 13 12.5 17L10.5 14C7 12 6 16 7 23L4 23Z');for(let i=0;i<16;i++){const a=i*.42+2.6;P(hc,Math.round(13.5+Math.cos(a)*(13.4+i%2)),Math.round(5+Math.sin(a)*(11.4+i%2)),1,1)}for(const[x,y]of[[4,2],[7,-2],[12,-4],[18,-4],[23,-2],[5,7],[10,0],[15,-2],[20,1],[25,3],[2,10],[13,4]])P(hh,x,y);H.e(d,8.4,18.4,2.4,3.4).e(b,8.6,18.3,1.6,2.6)},
 twists(){cap(8);fade(10,.55);H.f(hc,'M6 9C4 0 8 -3 14 -4C22 -5 27 -2 26 6C21 7 14 6 10 9Z');for(const[x,y,q]of[[7,-2,2],[10,-5,3],[14,-6,3],[18,-7,4],[22,-5,3],[25,-2,3]]){P(hc,x,y,2,q+2);P(hh,x,y,1,q)}for(const[x,y]of[[10,1],[14,0],[18,1],[22,2],[12,4],[17,4]])P(hh,x,y,2,1)},
 curltop(){cap(8);fade(10.5,.6);curls([[7,5],[8.5,1.5],[12,-1],[16,-2],[20,-1.4],[24,1],[25,4.5],[21,4.5],[17,4],[13,5],[10,7]],2.8)},
 mop(){cap(10);curls([[3,18],[2,14],[2,9],[3.5,4],[7,0],[11,-3],[16,-4],[21,-3],[25.5,0],[28,4.5],[28,9.5],[24.5,9],[20,9.6],[16,8.8],[12,10],[7,8],[8,13],[5,22],[12,3],[18,2],[23,4]],3);P(b,9,18,3,4);P(s,9,18,1,4)},
 tousle(){cap(8);fade(10.5,.45);H.f(hc,'M5 9.5C4 2 8 -2 14 -3L15 -4.6L17.5 -3.4L20 -4.6L22 -3L25 -3L25.6 0L27 2.6L25.4 6.4C20 6.8 14 6 10 9.6Z');for(const[x,y,w]of[[9,1,4],[14,-2,2],[14,2,5],[20,0,4],[19,4,4],[11,5,3]])P(hh,x,y,w,1)},
 rows(){cap(8);H.f(hc,'M3.6 12C3 2 8.6 -1 15 -1C22 -1 25.6 2 25.6 7C20 6.8 15 7 12.6 11L12.4 15L10.5 13C7 12 6 16 7 23L4 22Z');for(const p of['M24 4C16 0 8 2 4.5 9','M25 1.6C16 -2 8 0 5 5','M21 6.4C14 4 9 6 6 12'])H.s(mixc(s,hc,.25),p,.9,c);H.f(hc,'M3 12L6 14L6.5 24L4 25C2.6 21 2.6 16 3 12Z');P(hh,4,16,1,2);P(hh,4,20,1,2)},
 tail(){cap(8);H.f(hc,'M4 15C2.6 2 8 -2.6 16 -2.8C23.5 -3 27 1 26.6 6.8L23.5 8.6L20 7L16 9L13.5 8.6L12.5 13Z');P(hh,9,0,8,1);P(hh,13,2,8,1);P(hh,20,-1,4,1);fade(14,.45);H.e(hc,3,22,3.4,3.6).e(hc,2.2,26,2.4,3);P(hh,2,20,2,1);P(hh,1,24,1,2)},
 bald(){H.f(h,'M11 4C14 2.4 19 2.6 21.5 5L20 8H12Z',c).f(mixc(b,h,.5),'M8 8C10 4 14 2.6 18 3L16 9H9Z',c);H.f(mixc(b,s,.5),'M0 0H5L6.5 14L5 20H0Z',c)},
 thin(){hr.bald();H.f(mixc(hc,b,.62),'M0 -5H22C15 1.5 13.4 7 12.6 14H10.5C10 12.5 6.5 12.5 6 16C5.6 18 6 20 7 22L0 22Z',c);H.f(mixc(hc,b,.42),'M0 6L8 7L11.8 12L11.6 14H10.5C10 12.5 6.5 12.5 6 16C5.6 18 6 20 7 22L0 22Z',c)},
 brush(){cap(8);fade(10,.5);H.f(hc,'M4.6 10C3 3 6 -3 9 -4.6L11 -4L13 -5.4L15.4 -4.6L18 -5.8L20 -4.8L23 -5.4L25.6 -3.6C27 0 26.6 4 25.4 6.6C20 7.4 14 6.8 10 9.4Z');for(const[x,y]of[[9,-2],[13,-3],[17,-3],[21,-3],[11,1],[16,0],[21,1]])P(hh,x,y,1,3)},
 pomp(){cap(8);fade(12,.35);H.f(hc,'M4 12C2 2 6 -4.4 14 -5C22 -5.8 28.4 -3.6 27.6 3C26 7 20 5.4 15.6 7C12 8.4 9 9 6.5 12Z');for(const[x,y,w]of[[9,-1,5],[14,-3,7],[12,2,6],[20,0,5]])P(hh,x,y,w,1)},
 slick(){cap(6.6);H.f(b,'M15 7C18 4.6 22 4.6 26 5V9H15Z',c).f(h,'M16 7H22V10H16Z',c);H.f(hc,'M4 12C1 4 4 -2.4 13 -3.4C20 -4 25 -1.6 25 3.6C20 3.6 16.4 5 14.6 8L12.6 12L10.5 13C7 12 6 16 7 21L3.4 19Z');for(const[x,y,w]of[[7,1,6],[10,-1,8],[6,5,6],[15,1,7],[4,9,4]])P(hh,x,y,w,1)},
 curls(){cap(9);curls([[4,13],[3.6,8.6],[5.6,4],[9,.6],[13.4,-1.4],[18,-1.4],[22.4,.4],[25,4],[24.4,7.4],[20,6.6],[15.4,7.4],[11,9],[8,11],[5,18]],2.8);H.e(d,8,18,2.8,4).e(b,8.2,17.9,2,3.2)},
 shag(){cap(10);H.f(hc,'M2 24C-2.6 18 -2 6 3 1C8 -4.4 20 -5 25 0C28.6 3 29 8 27 12L24.6 9.6L22 11.6L19.6 9.4L17 11.6L14.6 10L12.6 15L11 18L9.8 23L6 27L4.4 23Z');for(const[x,y,q]of[[1,8,4],[3,15,4],[6,3,4],[10,0,3],[15,-2,3],[20,0,3],[24,3,3],[13,5,3],[18,5,3],[7,10,5],[5,20,3]])P(hh,x,y,1,q);P(hc,27,9,2,4);P(hc,-1,20,2,4)},
 long(){H.f(hc,'M1.6 34C-3 22 -1 6 5 .6C11 -4.4 21 -4 25 1C28 5 28.4 12 28 20L26.4 25L25.4 11C22 10.6 19 8 17 6C15 10 12.8 13 11.8 17L11 30L8.6 35L6 31L4.4 36Z');for(const[x,y,q]of[[2,12,8],[5,6,7],[9,2,5],[14,0,3],[19,0,4],[23,4,4],[4,24,7],[8,20,9],[27,14,5]])P(hh,x,y,1,q)},
 wave(){H.f(hc,'M1.6 30C-3.4 22 -2 6 4 .6C10 -4.4 20 -4.4 24.6 .6C28 5 28 12 28.6 18C29.4 22 27.4 25 26 24L25.2 11C22 6.4 19 6 17 6C14.6 9 12.6 12 11.8 17L11.4 24L10 31L6 33L4 30Z');for(const[x,y,q]of[[1,10,5],[3,17,5],[6,4,5],[10,1,3],[15,-1,3],[20,0,3],[5,24,5],[9,18,5],[27,12,4],[0,22,3]])P(hh,x,y,1,q)},
 longcurl(){curls([[3,30],[1,26],[0,21],[0,16],[.6,11],[2.4,6],[5.6,2],[10,-.6],[15,-1.6],[20,-.6],[24.4,2.4],[27.4,7],[28.6,12],[28.8,17],[28.4,22],[27.4,26],[6.6,31],[5,20],[5.4,13],[9,7],[13,5],[8.6,26]],2.9);P(b,24,10,2,12)},
 dreads(){cap(8);H.f(hc,'M4 12C2 3 7 -2.8 15 -3C23 -3.2 28 0 27 6L12 9Z');for(const[x,y,q]of[[1,6,14],[3,8,15],[6,9,9],[-1,10,8],[13,5,7],[16,5,8],[19,5,6],[26,4,9],[28,6,8],[24,4,4]]){H.r(hc,X+x,Y+y,2,q);for(let i=1;i<q;i+=3)P(hh,x,y+i,1,1)}for(const[x,y]of[[8,0],[13,-1],[18,-1],[23,1],[10,4]])P(hh,x,y,2,1)},
 braids(){hr.rows();H.f(hc,'M3 20L6 21L5.6 27L6.4 33L4.6 39L2.6 38L3.4 32L2.4 26Z');for(let i=0;i<5;i++)P(hh,3+(i&1),22+i*3,1,2)},
 topbraids(){H.f(mixc(hc,s,.62),'M0 3H12C13 7 13 11 12.5 15H10.5C10 12.5 6.5 12.5 6 16C5.6 18 6 20 7 22L0 22Z',c);H.f(hc,'M7 4C9 -1.6 13 -2.4 16 -2.4C21 -2.4 24 0 24.4 3.6C19 3.6 13 4 8 7Z');for(const x of[10,13,16,19,22])H.s(mixc(b,hc,.35),`M${x} 4L${x-2} -1`,.8,c)},
 streak(){cap(8);fade(10,.6);H.f(hc,'M5 9C4 1 8 -3.4 15 -4.4C23 -5 27.6 -2 26.4 5L23.6 8.8L21 6.6C17 6 13 6.4 10 9Z');P(hh,16,0,3,1);P(hh,18,1,4,1);P(hh,20,3,4,1);P(hh,22,5,4,1);P(hh,23,7,2,1);P('#4a4038',10,0,5,1)}};
 /* hair styles added for likeness */
 HAIR2(hr,{H,P,X,Y,c,b,s,d,h,hc,hh,fade,cap,curls,mixc,f});
 (hr[f.hair]||hr.crop)();
 /* beard under the features */
 const bd=(col,p,o)=>H.f(col,p,{...c,...o}),FULL='M8 19.5L11.6 19C11.8 22.5 14 24.4 17 23.6C19 22.4 22.5 22.2 26 22.8V36H6Z',st=mixc(bc,b,.52);
 const be={0(){},stubble(){bd(mixc(bc,b,.62),FULL);bd(mixc(bc,b,.42),'M17 22.4H26V36H15Z')},
 short(){bd(mixc(bc,s,.3),'M9 19.5L11.4 19C11.6 23.5 13.6 26 16.6 25.8C17.4 23 19 22.2 26 22.6V36H6Z');bd(bc,'M17 22.6H25.5V24.5H18.5L18 28H24V36H14L12 27.4L16 28Z')},
 full(){bd(bc,FULL);H.f(bc,'M10 26L25.2 26C25.4 30.5 22.5 33.4 19 33.4C15 33.4 11.6 30 10 26Z')},
 long(){bd(bc,FULL);H.f(bc,'M9.4 24L25.6 25C26 31.5 23 36 19 36.2C14 36.2 10.4 31 9.4 24Z');for(const[x,y]of[[13,28],[17,31],[21,30],[15,33],[20,34],[23,28]])P(hh,x,y)},
 longred(){bd(bc,FULL);H.f(bc,'M10 25L25.4 25C25.6 31 22.6 35.4 19 35.6C15 35.6 11.4 31 10 25Z');const g=mixc(bc,'#ffd09a',.35);for(const[x,y,k]of[[13,26,2],[16,29,3],[20,30,3],[23,27,2],[18,33,2]])P(g,x,y,1,k)},
 strap(){bd(bc,'M8 19.5L11 19C11.4 24 13.6 27.4 17.4 28C20 28.2 23.4 28 26 26.6V36H6Z');H.f(bc,'M10.4 26L15 28L24.6 28C24.6 33 22.4 36.4 19 36.6C15 36.6 11.8 32 10.4 26Z');P(bc,20,27,1,2);P(mixc(bc,'#ffffff',.2),16,31,1,3);P(mixc(bc,'#ffffff',.2),20,32,1,3)},
 goatee(){bd(mixc(bc,b,.55),FULL);bd(bc,'M17 22.4H25.4V25H23.6V28H25V36H15.4L16.8 28Z')},
 thin(){bd(mixc(bc,b,.15),'M17.6 22.6H25V23.7H17.6Z');bd(bc,'M17.8 28H23.6V36H17Z');H.f(bc,'M18 29H23.4L22.6 32.4H19Z')},
 stache(){H.f(bc,'M16.6 24.6C17 22 19 21.6 21 22.2C23 21.6 25 22 25.4 23.8L25 25L21 24L17 25.4Z')},
 goatlong(){bd(mixc(bc,b,.6),FULL);bd(bc,'M17 22.4H25.4V25H23.6V28H25V36H15.4L16.8 28Z');H.f(bc,'M16 28L24.6 28C24.6 32 22.6 35.4 20 35.6C17.6 35.4 16.4 32 16 28Z');P(hh,19,31,1,2)},
 straplong(){be.strap();H.f(bc,'M10.4 27L25 27C26 34 23 40 19 40.4C14 40 10.6 34 10.4 27Z');P(d,18,25,6,1);P(mixc(b,'#b04a4a',.5),19,26,4,1);const g=mixc(bc,'#ffd09a',.3);for(const[x,y,k]of[[13,30,3],[16,33,4],[20,31,4],[23,30,3],[18,37,2]])P(g,x,y,1,k)},
 chin(){bd(mixc(bc,b,.6),'M17.6 22.6H25V23.7H17.6Z');bd(mixc(bc,b,.2),'M17.6 28.2H24V36H17Z')}};BEARD2(be,{H,P,c,b,s,d,h,bc,hh,bd,FULL,mixc,f});if(by){H.at(X,Y+by)}(be[f.beard||0]||be[0])();H.at(X,Y);
 /* face */
 features(H,P,f,{b,s,d,h},hc,bc,my);
 /* effort: teeth together, and eyes screwed shut for the man in the hold */
 if(f.grit){P(d,17,23,7,4+my);P('#fff6ea',18,24,5,2);P(s,20,24,1,2);if(f.grit>1){P(b,14,13,4,4);P(b,21,13,4,4);P(d,14,14,2,1);P(d,16,15,2,1);P(d,14,16,2,1);P(d,23,14,2,1);P(d,21,15,2,1);P(d,23,16,2,1)}}
 if(f.ink?.cheek){P('#2a2230',14,18);P('#2a2230',14,20)}
 if(f.hurt){const m=(x,k=.5)=>mixc(x,'#5a1f6e',k);H.e(m(s,.45),16,15,3.4,2.8,c).e(m(b,.28),16.5,19.5,3,1.8,c);P(m(d,.6),14,15,5,1);P(m(h,.3),14,13,4,1);
  if(f.hurt>1){P(b,21,13,4,4);P(d,21,15,4,1);P(m(b,.35),22,19,3,2);P(b,18,24,7,3);P(d,18,26,1,1);P(d,19,25,4,1);P(d,23,26,1,1)}
  for(const[x,y]of[[15,8],[16,8],[17,7],[18,7],[19,6],[20,6]]){P('#f3dcae',x,y,1,3)}P('#c9a86e',17,8,2,1)}
 L.g.drawImage(H.line(INK).c,0,0)}
/* the features, one small drawing for each kind. Eyes are looked at first, so they, the brows and the nose differ most */
function features(H,P0,f,{b,s,d,h},hc,bc,my){
 const P=(col,x,y,w=1,k=1)=>{const n=Math.min(w,25-x);if(n>0)P0(col,x,y,n,k)};
 const dark=/brown|dark/.test(f.t),w=f.brow||hc,W='#fff6ea',K='#140a10',lip=f.lip||mixc(b,dark&&f.face?'#8a3a3a':'#b04a4a',.5),e=f.eyes||'open',iris=(x,y)=>{if(f.eye){P(f.eye,x,y,1,1)}};
 /* brow ridge and sockets */
 if(e==='deep'){P(s,13,12,5,2);P(s,20,12,5,2);P(d,18,13,1,2)}
 ({open(){P(d,14,13,4,1);P(d,21,13,4,1);P(W,14,14,4,2);P(W,22,14,3,2);P(K,16,14,2,2);P(K,23,14,2,2);iris(16,15);iris(23,15);P(s,14,16,4,1);P(s,22,16,3,1)},
 deep(){P(d,13,14,5,1);P(d,21,14,4,1);P(W,14,15,4,1);P(W,22,15,3,1);P(K,16,14,2,2);P(K,23,14,2,2);iris(16,15);iris(23,15);P(s,14,16,4,1);P(s,22,16,3,1)},
 narrow(){P(s,13,13,5,1);P(s,21,13,4,1);P(d,13,14,5,1);P(d,21,14,4,1);P(W,14,15,4,1);P(W,22,15,3,1);P(K,16,15,2,1);P(K,23,15,1,1);iris(16,15);P(s,14,16,3,1);P(s,22,16,2,1)},
 wide(){P(d,14,12,3,1);P(d,13,13,1,1);P(d,17,13,1,1);P(d,21,13,1,1);P(d,22,12,3,1);P(W,14,13,3,3);P(W,17,14,1,2);P(W,22,13,3,3);P(K,15,13,2,3);P(K,23,13,2,3);if(f.eye){P(f.eye,15,14,1,2);P(f.eye,23,14,1,2)}P(s,14,16,4,1);P(s,22,16,3,1)},
 almond(){P(d,12,13,2,1);P(d,14,14,4,1);P(d,21,14,2,1);P(d,23,13,3,1);P(W,14,15,4,1);P(W,22,15,3,1);P(K,16,14,2,2);P(K,23,14,1,2);iris(16,15);P(s,14,16,3,1);P(s,22,16,2,1)},
 droop(){P(s,13,13,5,1);P(s,21,13,4,1);P(d,14,13,4,1);P(d,12,14,2,1);P(d,21,13,3,1);P(d,24,14,1,1);P(W,14,14,4,2);P(W,21,14,3,2);P(s,14,14,4,1);P(s,21,14,3,1);P(K,16,14,2,2);P(K,22,14,2,2);iris(16,15);iris(22,15);P(s,13,16,4,1);P(s,21,16,4,1);P(s,13,17,2,1)},
 squint(){P(K,13,15,1,1);P(K,14,14,3,1);P(K,17,15,1,1);P(K,21,15,1,1);P(K,22,14,2,1);P(K,24,15,1,1);P(h,14,15,3,1);P(h,22,15,2,1);P(s,14,17,4,1);P(s,22,17,2,1);P(s,11,14,1,1);P(s,11,16,1,1)}})[e]();
 /* brows */
 const up=e==='wide'?-1:0,q=(x,y,n)=>P(w,x,y+up,n,1);
 ({normal(){P(f.hair==='buzz'?mixc(bc,hc,.6):w,13,12+up,5,1);q(14,11,4);q(21,12,4);q(21,11,3)},
 thin(){q(13,11,5);q(21,11,4)},
 soft(){for(const[x,y,n]of[[13,11,5],[21,11,4]])P(mixc(w,b,.35),x,y+up,n,1)},
 thick(){q(12,12,6);q(12,11,7);q(13,10,4);q(20,12,5);q(20,11,6);q(22,10,3)},
 low(){q(12,13,6);q(12,12,7);q(20,13,4);q(20,12,5)},
 angry(){q(11,10,3);q(12,11,5);q(14,12,5);q(17,13,1);q(23,10,3);q(21,11,4);q(20,12,3);q(20,13,1)},
 arch(){q(12,12,1);q(12,11,2);q(13,10,4);q(16,11,3);q(21,11,2);q(22,10,3);q(25,11,1)},
 tilt(){q(12,12,2);q(13,11,4);q(15,10,3);q(21,10,2);q(22,11,3);q(24,12,1)}})[f.brows||'normal']();
 /* nose */
 ({normal(){P(s,19,14,1,3);P(s,18,17,1,3);P(h,20,14,1,5);P(b,21,17,1,3);P(h,20,19,2,1);P(d,19,20,1,1);P(d,19,21,4,1)},
 straight(){P(s,19,13,1,7);P(h,20,13,1,6);P(h,20,19,3,1);P(s,18,19,1,2);P(d,19,21,1,1);P(d,21,21,2,1)},
 long(){P(s,19,13,1,8);P(h,20,13,1,7);P(h,20,20,3,1);P(s,18,20,1,2);P(d,19,22,4,1)},
 hook(){P(s,19,13,1,2);P(s,18,15,1,5);P(h,20,14,1,5);P(h,21,15,1,3);P(b,22,17,1,3);P(h,21,19,2,2);P(s,18,20,1,1);P(d,19,21,3,1);P(d,22,22,1,1)},
 broad(){P(s,19,14,1,3);P(s,18,17,1,2);P(h,20,14,1,4);P(b,19,18,4,2);P(h,20,18,2,2);P(s,17,19,1,2);P(d,18,21,2,1);P(d,21,21,3,1);P(s,23,19,1,2)},
 flat(){P(s,19,16,1,2);P(b,18,18,5,2);P(h,19,18,3,1);P(s,17,19,1,2);P(d,18,21,2,1);P(d,21,21,3,1);P(s,23,19,1,2);P(s,18,14,1,1)},
 bent(){P(s,19,13,1,3);P(d,20,15,1,1);P(s,18,16,1,4);P(h,20,13,1,2);P(h,21,15,1,2);P(h,20,17,1,3);P(h,20,19,2,1);P(s,17,19,1,2);P(d,18,21,5,1)},
 small(){P(s,19,17,1,2);P(h,20,16,1,3);P(h,20,19,2,1);P(d,19,20,1,1);P(d,21,20,1,1)}})[f.nose||'normal']();
 /* cheeks and lines */
 const m=f.marks||'';if(m.includes('hollow')){P(s,10,20,2,1);P(s,11,21,3,1);P(s,12,22,3,1);P(s,14,23,2,1);P(h,12,18,4,1)}
 if(m.includes('lines')){P(s,17,21,1,1);P(s,16,22,1,2);P(s,24,22,1,1)}
 if(m.includes('brow')){P(s,14,8,6,1);P(s,22,8,2,1);P(s,15,6,7,1)}
 if(m.includes('bags')){P(s,13,17,4,1);P(s,22,17,2,1)}
 if(m.includes('flush')){const r=mixc(b,'#d8503c',.22);P(r,12,18,3,1);P(r,11,19,5,1);P(r,12,20,3,1);P(r,23,19,2,1)}
 if(m.includes('freckle'))for(const[x,y]of[[12,18],[14,19],[13,20],[16,18],[23,18],[24,20],[15,21]])P(s,x,y);
 /* mouth */
 const y=25+my;
 if(f.smile&&!f.mouth){P(W,18,y-1,5,1);P(d,17,y-1);P(d,23,y-1);P(d,18,y,5,1)}else
 ({normal(){P(d,18,y,6,1);P(lip,19,y+1,4,1)},
 thin(){P(d,18,y,6,1);P(s,19,y+2,3,1)},
 full(){P(lip,18,y-1,5,1);P(d,17,y,7,1);P(lip,18,y+1,5,1);P(mixc(lip,h,.4),19,y+1,2,1);P(s,19,y+2,3,1)},
 down(){P(lip,19,y-1,3,1);P(d,18,y,5,1);P(d,17,y+1);P(d,23,y+1);P(lip,18,y+1,5,1);P(s,19,y+2,3,1)},
 smirk(){P(d,18,y,5,1);P(d,23,y-1);P(s,24,y-1,1,2);P(lip,19,y+1,3,1)},
 smile(){P(d,17,y-1);P(d,18,y,5,1);P(d,23,y-1);P(lip,19,y+1,3,1);P(s,16,y-2,1,2);P(s,24,y-2)},
 grin(){P(d,16,y-2);P(d,17,y-2,8,4);P(W,17,y-2,7,2);P(W,18,y,5,1);P(lip,18,y+2,5,1);P(s,15,y-3,1,3);P(s,25,y-3)},
 open(){P(lip,18,y-1,5,1);P(d,18,y,5,1);P(W,19,y,3,1);P(lip,18,y+1,5,1)}})[f.mouth||'normal']();
 if(f.mouth==='grin'&&f.beard==='brush'){P(bc,16,21,9,2);P(bc,16,23,1,2);P(bc,24,23,1,1);P(mixc(bc,h,.3),18,21,2,1)}
 /* anything only he has: scars, moles, face tattoos. [x, y, wide, high, colour] */
 for(const[x,k,n,o,col]of f.px||[])P(col==='s'?s:col==='d'?d:col==='h'?h:col,x,k,n,o)}
/* hair and beards drawn for one man's likeness, but anyone can use them */
function HAIR2(hr,{H,P,c,b,s,d,h,hc,hh,fade,cap,curls,f}){
 const shadow=(k,p)=>H.f(mixc(hc,b,k),p,c);
 Object.assign(hr,{
 /* shaved close with a widow's peak: the hair dips in the middle of the forehead */
 peak(){H.f(mixc(hc,b,.42),'M0 -5H30V6.4L25.4 5L22.6 6.4L20.4 8.8L18 5.6L15.4 5.4L13.4 9L12.5 14.5H10.5C10 12.5 6.5 12.5 6 16L0 17Z',c);H.f(mixc(hc,b,.16),'M0 -5H30V3L20.6 5.4L16 3C11 4 8 7 5.4 11L0 12Z',c);fade(11,.7)},
 /* skin fade up to a short dark top with a square front */
 skin(){H.f(mixc(hc,b,.7),'M0 7H12.5V15H10.5C10 12.5 6.5 12.5 6 16C5.6 18 6 20 7 22L0 22Z',c);H.f(mixc(hc,b,.34),'M0 3H13L12.6 10.4L6 11L0 13Z',c);H.f(hc,'M4.4 7.4C5 1 9 -.4 15 -.4C22 -.4 25.2 2.6 25.4 7.4L24 7.8L14.4 7.8L12.6 10L11.6 7.4Z');for(const[x,y]of[[8,3],[11,1],[14,2],[17,1],[20,2],[23,4],[13,5],[18,5]])P(hh,x,y)},
 /* sharp straight line across a tall forehead, corners squared off */
 lineup(){H.f(mixc(hc,s,.74),'M0 9H12.4V15H10.5C10 12.5 6.5 12.5 6 16C5.6 18 6 20 7 22L0 22Z',c);H.f(mixc(hc,s,.4),'M0 5H13L12.6 11L0 12Z',c);H.f(hc,'M4 8C3.6 1.6 8.4 -1.8 15 -1.8C22 -1.8 25.8 1 25.8 5.4L14 5.4L13.4 7.6Z');P(hh,10,0,6,1);P(hh,17,1,4,1);P(hh,8,3,3,1);P(h,15,7,8,2)},
 /* hair going back at the temples, forward in the middle */
 recede(){H.f(mixc(hc,s,.5),'M0 8H11.8V15H10.5C10 12.5 6.5 12.5 6 16C5.6 18 6 20 7 22L0 22Z',c);H.f(hc,'M3.8 11C3 2 8 -1.6 15 -1.6C21.4 -1.6 24.6 .8 25 4.6L23 4.4L21 7.4L18.6 7.8L16.6 4.6L14 4.8L12.4 8.6L11.8 11Z');P(hh,10,0,5,1);P(hh,16,1,5,1);P(hh,19,3,2,3);P(hh,8,3,3,1)},
 /* tight cropped curls, bleached or not, darker near the skin */
 tight(){H.f(mixc(hc,s,.45),'M0 7H12V15H10.5C10 12.5 6.5 12.5 6 16C5.6 18 6 20 7 22L0 22Z',c);H.f(hc,'M4 11.4C2.6 3 7 -2.4 14.6 -2.6C22 -2.8 26.2 .8 25.8 6.6C22 7.4 16 7 13.4 9L12.4 12L6 11.4Z');for(const[x,y]of[[6,5],[9,2],[12,0],[15,-1],[19,-1],[22,1],[8,7],[11,4],[14,3],[18,2],[21,4],[24,4],[16,5],[12,7]]){P(hh,x,y,2,1);P(mixc(hc,d,.35),x+1,y+1)}},
 /* short messy top pushed forward, faded sides */
 choppy(){H.f(mixc(hc,s,.6),'M0 6H12V15H10.5C10 12.5 6.5 12.5 6 16C5.6 18 6 20 7 22L0 22Z',c);H.f(hc,'M4.6 8.6C4 1.6 8 -2.6 15 -2.8C22 -3 26.6 -.2 26.6 5L25 8L23 6.4L21.4 8.2L19 6.6L17 8.4L15 6.8L12.8 8.8L9 7.6Z');for(const[x,y,w]of[[8,3,2],[10,0,3],[13,3,2],[15,-1,3],[17,2,2],[20,0,3],[22,3,2],[11,5,2],[19,5,2]])P(hh,x,y,w,1)},
 /* shaved head: the shadow of the hairline only */
 shaved(){shadow(.72,'M0 -5H30V4.4C24 5.4 18 5 15.6 7C13.6 8.6 13 11 12.5 14.5H10.5C10 12.5 6.5 12.5 6 16L0 17Z');shadow(.56,'M0 -5H22C13 .6 8 4 5 11L0 12Z');H.f(h,'M15 2.6H20V4.4H14Z',c)},
 /* long side fringe over one eye, faded side, tail at the back of the neck */
 mullet(){H.f(mixc(hc,s,.62),'M0 5H12V15H10.5C10 12.5 6.5 12.5 6 16C5.6 18 6 20 7 22L0 22Z',c);H.f(hc,'M5 7.4C4.4 1 9 -3 16 -3.2C23 -3.4 28 0 28 6L27.2 11.4L25.6 12.4L25 9.4C22.6 6.4 19 5.6 15.6 5.4C12 5.4 9 6 5 7.4Z');for(const[x,y,w]of[[9,1,6],[14,-1,7],[13,3,6],[19,1,5],[21,4,4]])P(hh,x,y,w,1);P(hh,26,6,1,4);H.f(hc,'M3.6 20L1.6 24L-.6 30L.6 32.4L3.4 29L6 24Z');P(hh,2,25,1,4)},
 /* straight, heavy hair to the jaw, parted to one side and across the forehead */
 surfer(){H.f(hc,'M3.6 31C-1 24 -1.6 8 4 1.4C9 -4.6 20.6 -4.8 25 .4C28.4 4 28.8 9 28.4 14.4L27.6 21L26 20L25.6 12.4C24.4 9.6 21 8 16.6 7.6C14.4 10 12.8 12.6 12 16L11.4 21L10.6 27L8 31.6L6.4 28.4Z');for(const[x,y,q]of[[1,10,8],[3,5,6],[4,18,8],[7,3,4],[8,12,8],[11,0,4],[10,20,5],[27,9,6]])P(hh,x,y,1,q);for(const[x,y,w]of[[13,3,6],[15,-1,6],[16,5,6],[21,2,4],[22,7,3]])P(hh,x,y,w,1);const k=mixc(hc,'#5a3a1c',.45);for(const[x,y,q]of[[2,20,7],[6,8,7],[9,17,6],[13,8,3]])P(k,x,y,1,q);P(k,17,3,6,1)},
 /* cornrows pulled back tight, with the ends hanging behind */
 cornrows(){const k=mixc(b,hc,.3);H.f(k,'M3.6 12C3 2 8.6 -1 15 -1C22 -1 25.6 2 25.6 6.4C20 6.6 15 7 12.6 11L12.4 14L10.5 13C7 12 6 14 6 16L3.6 16Z');for(const p of['M25 6C24 2 19 .4 14 .2C9 .4 5 4 4 11','M21.6 6.4C20 3.4 15 2.4 11.6 3.6C7.6 5 5.4 8.4 4.6 13','M17.6 7C16 5.6 13 5.6 11 7C8 8.6 6.4 10.6 5.4 14.6','M24.6 2.4C21 -.8 14 -1.8 9 .4'])H.s(hc,p,1.5);for(const[x,y]of[[22,3],[17,1],[12,1],[8,4],[18,4],[13,4],[9,7],[14,7],[20,-1]])P(hh,x,y);for(const[x,q]of[[1,17],[4,14]])for(let i=0;i<q;i++){P(i%3===2?hh:hc,x-(i>8?1:0),19+i,2,1)}}})}
function BEARD2(be,{H,P,c,b,s,d,h,bc,hh,bd,FULL,mixc,f}){const g=mixc(bc,b,.5),lite=mixc(bc,'#ffd09a',.3);
 Object.assign(be,{
 /* close and sharply cut: a thin line up the jaw, joined to the moustache */
 sharp(){bd(bc,'M8.6 18L11 18C11.2 22 12.4 24.6 14.6 25.4L16.6 23.4L25.8 23.4V36H8Z');H.f(bc,'M10.4 26L25.2 26C25 30.4 22.6 32.6 19.4 32.8C15.6 32.8 12 30.4 10.4 26Z');P(b,17,24,1,3);P(b,19,27,4,1);P(b,18,24,5,2)},
 /* moustache and chin only, not joined, clean cheeks */
 tash(){P(bc,18,22,2,1);P(bc,21,22,3,1);P(bc,17,23,8,1);P(bc,16,24,2,1);P(bc,24,24,1,1);bd(bc,'M17.4 28.6H23.6V36H17Z');H.f(bc,'M17.4 29L23.8 29C23.6 32 22 33.6 20.6 33.6C19 33.6 17.6 32 17.4 29Z');P(bc,20,27,1,2)},
 /* light growth along the jaw with a fuller moustache and chin */
 van(){bd(mixc(bc,b,.55),'M8 20L11 20C11.6 24 13 26 15.4 27L17 28V36H6Z');P(bc,17,23,8,1);P(bc,16,24,2,2);P(mixc(bc,b,.35),16,26,1,2);bd(bc,'M17 28H24V36H15.6Z');P(bc,20,27,1,1);P(hh,18,29,1,1);P(hh,21,30,1,1)},
 /* a few days' growth, heavier on the chin and lip */
 patchy(){bd(mixc(bc,b,.68),FULL);bd(mixc(bc,b,.3),'M17 22.4H25V24H17Z');bd(mixc(bc,b,.22),'M15 28H25V36H14Z');for(const[x,y]of[[10,23],[12,25],[13,27],[15,26],[11,27]])P(g,x,y);P(mixc(bc,b,.3),20,27,1,1)},
 /* thick jaw curtain, bare lip, big round end */
 curtain(){bd(bc,'M7.6 17L11 17C11.4 23 13.4 27 17.6 27.8C20 28.2 23.4 28 26 26V36H6Z');H.f(bc,'M8.6 23C10 27 13 28 17.6 28L25.4 27C26 33 24 38.4 19.4 38.8C13.6 39 9 33 8.6 23Z');P(bc,20,27,1,2);for(const[x,y,k]of[[12,28,3],[15,31,3],[18,33,4],[21,31,3],[23,34,2],[14,35,2],[10,25,2]])P(mixc(bc,'#ffffff',.16),x,y,1,k)},
 /* jaw line and chin, thin at the sides, faint on the lip */
 chinstrap(){bd(bc,'M8 18L10.4 18C10.8 23.4 13 27 17.4 28.2L25 28V36H6Z');bd(mixc(bc,b,.6),'M17 22.6H25V23.8H17Z');H.f(bc,'M12 28L24.8 28.4C24.4 32.8 22.4 35 19.6 35.2C16 35 13.4 32 12 28Z');P(bc,20,27,1,2);P(mixc(bc,'#ffffff',.18),17,31,1,2);P(mixc(bc,'#ffffff',.18),20,32,1,2)},
 /* wiry full beard, longer at the chin, lighter ends */
 wiry(){bd(bc,'M7.6 17.4L11 17.4C11.4 21.6 13 23.4 16.4 23L20 22L26 22.8V36H6Z');H.f(bc,'M9.4 24L25.8 25L25.6 30L23.8 33.4L22 35.6L20.4 35L18.6 36.6L16.6 34.8L14.4 34.8L13 32.2L11 30Z');for(const[x,y,k]of[[11,22,2],[13,26,3],[15,30,3],[18,29,2],[17,33,2],[20,31,3],[23,28,3],[22,33,1],[10,26,2]])P(lite,x,y,1,k);P(mixc(bc,'#000000',.3),12,30,1,2);P(mixc(bc,'#000000',.3),19,33,1,2);P(b,18,24,5,1)},
 /* thick moustache that droops past the lip, clean chin */
 brush(){H.f(bc,'M16.4 25.6C16.4 22.4 18.4 21.6 20.6 22C23 21.6 25.4 22.4 25.6 25L24.4 25.4L22.6 24.2L18.4 24.2L17.2 26Z');P(hh,18,22,2,1);P(hh,22,22,2,1)}})}
/* tattoos are ink patterns, not copies: how much of the skin they cover, and roughly what sits where */
const GL={sword:['..#..',...Array(17).fill('.##..'),'#####','.###.','.##..','.#.#.','.##..','.#.#.','.##..','..#..'],letters:['##.#.##.#.##.#','#..##.#.##.#.#','##.#.##.#.##.#','.............#','..###.####.##.'],birds:['#.#.......#.#','.##.......##.','.#.........#.'],stars:['.........#...','.......#...#.','............','.........#.#.','..........#..'],sun:['.......#.#.','......#####','.....##.##.','......#####','.......#.#.'],wings:['##.........##','####..#..####','.####.#.####.','..#########..','...##.#.##...','.....###.....'],word:['#...##..##.','#...##.#.#.','##..##.#.#.'],disc:['.##.','####','####','.##.'],numbers:['.#..###.###.###','##..#.#.#.#.#..','.#..###.###.###','.#....#.#.#.#.#','###.###.###.###'],scorpion:['.....##.','....#..#','....#...','.#.###.#','#.#####.','.#.###.#','#.#.#.#.'],shield:['.######.','########','##.##.##','########','.######.','..####..','...##...'],diamond:['.########.','##......##','#..####..#','.#.#....#.','..#.###..#','...#...#..','....###...'],runes:['#...##...#','##..#.#.##','#.#.##...#','#.........','..##...#.#','.#..#...#.','..##...#.#'],script:['#.##.#.##.#.#','.#.##.#.##.#.','.............','........###..','.......#...#.','.......#.#.#.','........###..'],beast:['##..####..###','.##.#..#.####','####.##.##.##','.##.####.###.','..##.##.##.#.','...####..##..']};
/* pose: '' fighting stance, win one fist up, down on his knees, beat standing but beaten, sag tired with no bruises, draw both a bit bruised.
   On the mat: choke holds from behind, held and tap are the man caught in it (hand up, hand down), rub sits holding his neck. choke, held and tap come back as layers, because the two bodies interlock */
function man(f0,side,pose=''){const f={...(f0||GEN[side])},choke=pose==='choke',caught=pose==='held'||pose==='tap',sit=choke||caught||pose==='rub';if(pose==='win'){f.smile=1;if(f.mouth)f.mouth='grin'}else if(pose&&/smile|grin/.test(f.mouth))f.mouth='normal';if(choke)f.grit=1;if(caught)f.grit=2;if(pose==='down'||pose==='beat')f.hurt=2;if(pose==='draw')f.hurt=1;const kneel=pose==='down',low=kneel||pose==='beat'||pose==='sag';const t=f.T||toneOf(f),[b,s,d,h]=t,parts={};let L=new Lay(112,156);const part=k=>{parts[k]=L;L=new Lay(112,156)},c={clip:true},ink=f.ink||{},bd=f.bod||{},w={lean:.94,mid:1.04,big:1.18,heavy:1.3}[f.build],lm={lean:.95,mid:1.08,big:1.2,heavy:1.24}[f.build]*(bd.arm||1),lg=lm/(bd.arm||1)*(bd.leg||1),sd=bd.sh||0,wd=bd.wa||0,abs=bd.abs??2,k=f.h||1,G=side==='a'?['#e2263c','#951530','#ff7a86']:['#2f62ff','#1a37a8','#8fb0ff'],IC=mixc(b,'#161c30',/brown|dark/.test(f.t)?.6:.68),GC=mixc(d,'#10142a',.62),fat=bd.fat??(f.build==='heavy'?1:f.build==='big'?.35:0);
 const cx=50,fy=150,dy=kneel?25*k:sit?54*k-14:0,Y=y=>fy-(136-y)*k+dy,X=x=>cx+(x-50)*w;
 const TT=window.Tattoos,inkOn=(A,m,y0=0,y1=999,x1=999)=>{if(m)TT?.on(A,{tile:['','smoke','tribal','japan'][m]},0,0,(x,y)=>y>=y0&&y<=y1&&x<=x1)};
 /* a sleeve: 'smoke' is the whole arm, 'smoke up' stops at the elbow, 'smoke low' is the forearm */
 const seg=(x,y,[x0,y0,x1,y1])=>{const u=x1-x0,v=y1-y0,k=Math.max(0,Math.min(1,((x-x0)*u+(y-y0)*v)/(u*u+v*v||1)));return Math.hypot(x-x0-k*u,y-y0-k*v)},sleeve=(A,m,up,low,cx,cy)=>{if(!m)return;const[tile,at]=(['','smoke','tribal up','japan'][m]||m).split(' ');TT?.on(A,{tile},cx,cy,at&&((x,y)=>(seg(x,y,up)<seg(x,y,low))===(at==='up')))};
 /* the man on the right is mirrored; in a hold, so is the whole picture when he wins */const art=ink.art&&window.Tattoos?.get(ink.art,(side==='b')!==caught),near=(A,P)=>{const[,up,low]=P,[x0,y0]=up;sleeve(A,ink.near,up,low,x0,y0+4);if(!art)return;art.on(A,art.near,x0+.5,y0+4);art.on(A,art.fore,(low[0]+low[2])/2,(low[1]+low[3])/2)},far=(A,P)=>{const[up,low]=P;if(!low)return;sleeve(A,ink.far,up,low,up[0],up[1]);if(!art)return;art.on(A,art.far,(up[0]+up[2])/2,(up[1]+up[3])/2);art.on(A,art.farfore,(low[0]+low[2])/2,(low[1]+low[3])/2)};
 const limb=(P,o={})=>{const A=new Lay(112,156),col=o.c||[b,s,h];for(const[x0,y0,x1,y1,r,q]of P)A.cap(col[0],x0,y0,x1,y1,r,q);for(const[x0,y0,x1,y1,r,q]of P)A.cap(col[1],x0-r*.62,y0+r*.25,x1-q*.62,y1+q*.25,r*.62,q*.62,c);if(col[2])for(const[x0,y0,x1,y1,r,q]of P)A.cap(col[2],x0+r*.32,y0+(y1-y0)*.12,x0+(x1-x0)*.7+q*.32,y0+(y1-y0)*.7,r*.3,q*.26,c);o.fx?.(A,P);L.put(A.line(INK))};
 const glove=(x,y)=>{if(f.box){limb([[x-5,y+4,x-2,y+2,4.3*lm,4.6*lm]],{c:['#f4ead8','#c9bca6',0]});limb([[x-1,y,x+4*lm,y-1,6.9*lm,6.4*lm]],{c:G});return}limb([[x-3.5*(x>60?.5:1),y+3,x-1,y+1,3.8*lm,4.2*lm]],{c:['#f4ead8','#c9bca6',0]});limb([[x+3,y+1.4,x+6.2*lm,y+1.4,3*lm,2.8*lm]],{c:[b,s,0]});limb([[x-1,y,x+2.4,y-1,5.2*lm,4.7*lm]],{c:G})};
 const bare=[s,d,b];
 const HAND=['....WWWWw...','...GGGGGGg..','bh.GHHGGGGg.','sbbbGHGGGGgg','.sbbGGGGGGgg','...gGGGGGggg','...bhdbsbsbs','...bhdbsbsbs','...bhd.d.d.d','...bh.......','...bh.......','...bn.......'];
 const pointer=(x,y)=>{const A=new Lay(112,156),q={W:'#f4ead8',w:'#c9bca6',G:G[0],g:G[1],H:G[2],b,s,d,h,n:mixc(h,'#ffffff',.45)};HAND.forEach((l,j)=>[...l].forEach((k,i)=>q[k]&&A.r(q[k],Math.round(x)+i-5,Math.round(y)+j-2,1,1)));L.put(A.line(INK))};
 /* far arm, reaching out in front */
 const sx=X(62+sd),sy=Y(47),ex=X(70)+1,ey=Y(62),wx=X(77)+2,wy=Y(48);
 const farC={c:[mixc(b,s,.45),d,b],fx:far};
 if(pose==='win'){limb([[sx,sy,X(74),Y(40),6*lm,4.8*lm],[X(74),Y(40),X(75),Y(22),4.9*lm,3.4*lm]],farC);glove(X(75)+1,Y(18))}
 else if(choke){limb([[sx,sy,X(80),Y(44),6*lm,4.8*lm],[X(80),Y(44),X(72),Y(24),4.9*lm,3.6*lm]],farC)}
 else if(caught){limb([[sx,sy,X(72),Y(60),6*lm,4.6*lm],[X(72),Y(60),X(60),Y(48),4.8*lm,3.4*lm]],farC)}
 else if(sit){limb([[sx,sy,X(74),Y(62),6*lm,4.6*lm],[X(74),Y(62),X(82),148,4.8*lm,3.4*lm]],farC);glove(X(82)+1,147)}
 else if(pose.startsWith('point')){const u=(3-pose[5])/3,px=Math.min(X(80),84)-u*2,py=Y(74)-u*12,qx=X(74)+u*4,qy=Y(60)-u*3;limb([[sx,sy,qx,qy,6*lm,4.7*lm],[qx,qy,px,py,4.9*lm,3.5*lm]],farC);pointer(px,py)}
 else if(low){limb([[sx,sy,X(68),Y(62),6*lm,4.6*lm],[X(68),Y(62),X(69),Y(76),4.8*lm,3.4*lm]],farC);glove(X(69)+1,Y(80))}
 else{limb([[sx,sy,ex,ey,6*lm,4.6*lm],[ex,ey,wx,wy,4.9*lm,3.4*lm]],farC);glove(wx+1.5,wy-4)}
 /* legs: far then near */
 const foot=(x,y,col)=>limb(f.box?[[x,y-9,x,y,3.9,3.5],[x,y,x+7*w,y+1,3.3,2.7]]:[[x,y,x+7*w,y+1,3.1,2.5]],{c:f.box?['#2c2838','#17131f','#5a5470']:col});
 if(sit){if(!choke){const hy=Y(82)+1;const kx=Math.min(X(82),87),fx=Math.min(X(92),97);limb([[X(56),hy,kx,122,7.6*lg,5.4*lg],[kx,122,fx,145,5.4*lg,3.2]],{c:[mixc(b,s,.45),d,b]});foot(fx,146,[mixc(b,s,.45),d,b])}}
 else if(kneel){const F=[mixc(b,s,.45),d,b],hy=Y(82);
  limb([[X(56),hy,X(70),144,7.8*lg,5.4*lg],[X(68),145.5,X(52),147,4.6*lg,3]],{c:F});limb([[X(43),hy,X(56),144.5,8.6*lg,5.8*lg],[X(54),146,X(30),147.4,4.9*lg,3]]);foot(X(27)-4*w,147.4,[b,s,h])}
 else{
 foot(X(65),147,[mixc(b,s,.45),d,b]);limb([[X(58),Y(84),X(66),Y(106),7.6*lg,5.4*lg],[X(66),Y(107),X(65)-.5,145,5.6*lg,3.2]],{c:[mixc(b,s,.45),d,b],fx:A=>{if(ink.legs)inkOn(A,1,Y(104))}});if(f.box)foot(X(65),147)
 foot(X(30),147,[b,s,h]);limb([[X(42),Y(84),X(35),Y(106),8.4*lg,5.8*lg],[X(35),Y(107),X(30),145,6*lg,3.3]],{fx:A=>{if(ink.legs)inkOn(A,1,Y(104))}});if(f.box)foot(X(30),147)}
 /* torso */
 const B=new Lay(112,156),sc=(x,y)=>`${X(x).toFixed(1)} ${Y(y).toFixed(1)}`,p=(...a)=>{let o='',i=0;for(const q of a)o+=typeof q==='string'?q:(o.slice(-1).match(/[MLC ]/)?'':' ')+sc(...q);return o};
 B.f(b,p('M',[40,37],'C',[33-sd,38],[28-sd,42],[29-sd,50],'C',[30-sd*.6,57],[33-wd,63],[34-fat*7-wd,72],'L',[34-fat*4,82],'L',[62+fat*4,82],'L',[62+fat*8+wd,72],'C',[63+fat*3+wd,64],[67+sd*.6,57],[66.5+sd,49],'C',[66+sd,42],[62+sd,38],[56,37],'Z'));
 B.f(s,p('M',[40,37],'C',[33-sd,38],[28-sd,42],[29-sd,50],'C',[30-sd*.6,57],[33-wd,63],[34-fat*7-wd,72],'L',[34-fat*4,82],'L',[42,82],'C',[39,72],[37,62],[37,54],'L',[41,40],'Z'),c);
 const N=new Lay(112,156),nw=(fat>.3?1.25:1)*(bd.nk||1);N.cap(b,X(48),Y(32),X(48),Y(40),6.4*nw,8.4*nw).cap(s,X(45),Y(33),X(44),Y(40),4*nw,5*nw,c).f(d,`M${X(48)-8} ${Y(31)}H${X(48)+9}V${Y(34)}L${X(48)-2} ${Y(35)}Z`,c);if(art?.neck)art.on(N,art.neck,X(46),Y(34));else if(ink.neck)inkOn(N,ink.neck===2?2:1,ink.neck===2?Y(35):0);B.g.drawImage(N.c,0,0);
 /* chest plates and stomach */
 B.f(h,p('M',[43,44],'C',[47,42],[51,43],[52,45],'L',[52,51],'C',[48,54],[43,53],[41,50],'Z'),c).f(h,p('M',[55,45],'C',[58,43],[62,43],[64,46],'L',[63.5,51],'C',[60,54],[56,53],[55,51],'Z'),c);
 B.s(s,p('M',[39,53],'C',[44,57],[50,57],[53,54],'C',[56,57],[61,57],[65,53]),1.6,c).s(s,p('M',[53.5,43],'L',[53.5,55]),1,c).s(s,p('M',[43,41.5],'C',[47,42.5],[50,42],[52,41]),1,c);
 B.r(d,Math.round(X(45)),Math.round(Y(51)),2,1).r(d,Math.round(X(62)),Math.round(Y(51)),2,1);
 if(fat<.3&&abs<2){if(abs)B.s(s,p('M',[53.5,57],'L',[53,70]),1,c);B.r(d,Math.round(X(53)),Math.round(Y(72)),2,1);B.s(s,p('M',[62,60],'L',[61,72]),1,c)}
 else if(fat<.3){B.s(s,p('M',[53.5,57],'L',[53,80]),1,c);if(abs>2){for(const q of[p('M',[60,58],'L',[62,72]),p('M',[46,59],'L',[45,74]),p('M',[59,75],'L',[56,81])])B.s(s,q,1,c);for(const[x,y]of[[62,57],[63,60],[62,63]])B.r(s,Math.round(X(x)),Math.round(Y(y)),3,1);B.r(d,Math.round(X(53)),Math.round(Y(57)),2,2).r(d,Math.round(X(53)),Math.round(Y(73)),1,2)}for(const y of[61,66,71])B.s(s,p('M',[46,y],'L',[60,y]),1,c);for(const y of[59,64,69])B.r(h,Math.round(X(48)),Math.round(Y(y)),3,1).r(h,Math.round(X(56)),Math.round(Y(y)),2,1)}
 else{B.s(s,p('M',[40-fat*4,70],'C',[46,78],[58,78],[64+fat*4,70]),1.3,c).r(d,Math.round(X(54)),Math.round(Y(70)),1,2);B.f(h,p('M',[48,60],'C',[54,58],[60,60],[62,64],'C',[58,67],[50,66],[48,60],'Z'),c)}
 if(f.fur)for(const[x0,y0,x1,y1,n]of f.fur)for(let i=0;i<n;i++){const u=hash(i,x0),v=hash(i,y0+7);B.r(mixc(b,f.fc||f.hc,i%3?.42:.62),Math.round(X(x0+u*(x1-x0))),Math.round(Y(y0+v*(y1-y0))),1,1+(i&1))}else if(f.chair)for(let i=0;i<(f.chair>1?46:28);i++){const u=hash(i,1),v=hash(i,2);B.r(mixc(b,/brown|dark/.test(f.t)?'#000000':f.hc,.55),Math.round(X(46+u*15)),Math.round(Y(43+v*(f.chair>1?20:12))),1,1)}
 const glyph=(m,x,y,z=1)=>m.forEach((l,j)=>[...l].forEach((q,i)=>{if(q==='#'){const u=Math.round(x+i*z),v=Math.round(y+j);if(B.g.getImageData(u,v,1,1).data[3])B.r(GC,u,v,1,1)}}));
 if(art)for(const q of art.torso||[])art.on(B,q,X(53.5),Y(q.at));
 if(ink.chest)({numbers:()=>{inkOn(B,1,0,Y(43));glyph(GL.numbers,X(40),Y(46),1.35);glyph(GL.numbers.map(l=>[...l].reverse().join('')),X(41),Y(57),1.2)},scorpion:()=>glyph(GL.scorpion,X(56),Y(42)),shield:()=>glyph(GL.shield,X(56),Y(43)),diamond:()=>glyph(GL.diamond,X(49),Y(43)),runes:()=>glyph(GL.runes,X(47),Y(42),1.4),script:()=>glyph(GL.script,X(45),Y(40)),full:()=>inkOn(B,1,Y(40),Y(58)),all:()=>{inkOn(B,1,Y(40),Y(76))},colour:()=>inkOn(B,3,Y(41),Y(57)),half:()=>inkOn(B,1,Y(40),Y(56),X(52)),letters:()=>glyph(GL.letters,X(43),Y(43),1.3),birds:()=>glyph(GL.birds,X(45),Y(43),1.2),stars:()=>glyph(GL.stars,X(49),Y(42)),sun:()=>glyph(GL.sun,X(52),Y(42)),sword:()=>glyph(GL.sword,X(53),Y(39)),wings:()=>glyph(GL.wings,X(43),Y(42),1.45),mask:()=>{for(const[i,j,q]of[[2,0,'#2f7a3a'],[4,0,'#b8322c'],[6,0,'#d08a2a'],[0,2,'#d08a2a'],[2,2,'#b8322c'],[4,2,'#b8322c'],[6,2,'#2f7a3a'],[0,4,'#2f7a3a'],[2,4,'#2f7a3a'],[4,4,'#d08a2a'],[2,6,'#b8322c']])B.r(q,Math.round(X(56))+i,Math.round(Y(42))+j,2,2)},beast:()=>glyph(GL.beast,X(41),Y(42),1.7)})[ink.chest]?.();if(ink.belly===4)glyph(GL.word,X(46),Y(59));if(ink.belly===5)glyph(GL.disc,X(54),Y(57));
 if(ink.belly===1)glyph(['..#####...###','.#######.#..#','##.####.#####','.#.....#..#.#','###.###.#.##.'],X(43),Y(62));if(ink.belly===3)glyph(['...#...','..###..','.#####.','#######','#.###.#','#######','.##.##.','.#####.','..###..'],X(56),Y(58));if(ink.belly===2)glyph(['.#.#.','..#..','.###.','..#..','#.#.#','..#..'],X(51),Y(62));
 /* trunks */
 const T=new Lay(112,156),[tc,tt]=f.sh,ts=mixc(tc,'#08081a',tc[1]>'c'&&tc[3]>'c'?.24:.4),short=f.shp==='short'?6:0;
 /* a print from prints.js replaces the plain colour of his shorts; the folds stay as shade */
 const pr=f.print&&window.Prints?.has(f.print)?window.Prints.cut(f.print):null,wear=A=>{if(!pr)return;const g=A.g.getImageData(0,0,112,156),q=g.data,a=pr.getContext('2d').getImageData(0,0,pr.width,pr.height).data,S=[1,3,5].map(i=>parseInt(ts.slice(i,i+2),16)),y0=Math.round(Y(77));for(let y=0;y<156;y++)for(let x=0;x<112;x++){const i=(y*112+x)*4;if(!q[i+3])continue;const j=(((y-y0)%pr.height+pr.height)%pr.height*pr.width+x)*4,k=S.every((v,n)=>v===q[i+n])?.68:1;for(let n=0;n<3;n++)q[i+n]=a[j+n]*k}A.g.putImageData(g,0,0)};
 T.f(tc,sit?p('M',[33-fat*5,77],'L',[63+fat*7,77],'L',[66+fat*5,92],'L',[32-fat*4,92],'Z'):kneel?p('M',[33-fat*5,77],'L',[63+fat*7,77],'C',[67+fat*3,82],[71,87],[73,93],'L',[62,99],'L',[56,94],'L',[52,100],'L',[37,95],'C',[33,88],[32,82],[33-fat*5,77],'Z'):p('M',[33-fat*5,77],'L',[63+fat*7,77],'C',[66+fat*3,86],[71,93],[73,100-short],'L',[58,102-short],'L',[51,90],'L',[45,102.5-short],'L',[27,99-short],'C',[29,91],[31,84],[33-fat*5,77],'Z'));
 T.f(ts,p('M',[33-fat*5,77],'L',[40,77],'C',[38,88],[36,94],[35,101],'L',[26,99],'Z'),c).f(ts,p('M',[51,84],'L',[55,90],'L',[62,103],'L',[57,103],'L',[50,92],'Z'),c).s(ts,p('M',[46,92],'L',[51,86]),1.2,c);
 const tr=(fn)=>{const g=T.g.getImageData(0,0,112,156),q=g.data,n=[1,3,5].map(i=>parseInt(tt.slice(i,i+2),16));for(let y=0;y<156;y++)for(let x=0;x<112;x++){const i=(y*112+x)*4;if(q[i+3]&&fn(x,y,y-Y(77)))[q[i],q[i+1],q[i+2]]=n}T.g.putImageData(g,0,0)};
 if(f.shp==='slash')tr((x,y)=>{const n=hash((x+y*2)>>3,y>>1,5);return n<.24&&(y&1)});if(f.shp==='fleck')tr((x,y,r)=>(x<X(39)||x>X(63))&&hash(x>>1,y,2)<.3);if(f.shp==='stars')tr((x,y,r)=>{const u=(x+(Math.floor(r/7)%2)*4+80)%9,v=((r|0)+70)%7;return r>5&&(u===3&&v>1&&v<5||v===3&&u>1&&u<5)});
 wear(T);
 T.f(f.shp==='plain'?tt:tc==='#eceaf0'?'#20202c':'#15131c',p('M',[33-fat*5,77],'L',[63+fat*7,77],'L',[64+fat*7,81],'L',[32-fat*5,81],'Z'),c);if(f.shp==='band')tr((x,y,r)=>r>=1&&r<4&&(x+(y&1))%2===0&&(x<X(43)||x>X(60)));
 if(!kneel&&!sit)T.s(mixc(tc,tc[1]>'c'&&tc[3]>'c'?'#000000':'#ffffff',.3),p('M',[28,98-short],'L',[45,101-short]),1,c).s(mixc(tc,tc[1]>'c'&&tc[3]>'c'?'#000000':'#ffffff',.3),p('M',[58,100.6-short],'L',[72,98.6-short]),1,c);
 if(f.hurt>1)B.e(mixc(b,'#5a1f6e',.3),X(41),Y(63),4,3,c).e(mixc(b,'#5a1f6e',.42),X(41),Y(63),2,1.4,c);
 L.put(B.line(INK));L.put(T.line(INK));
 /* sitting: the near leg, with the shorts over the thigh */
 const thigh=(kx,ky,fx,fy)=>{const hx=X(43),hy=Y(82)+2;limb([[hx,hy,kx,ky,8.4*lm,5.8*lm],[kx,ky,fx,fy,6*lm,3.3]],{fx:A=>{if(ink.legs)inkOn(A,1,ky)}});const u=hx+(kx-hx)*.55,v=hy+(ky-hy)*.55;limb([[hx,hy,u,v,8.8*lm,8.2*lm]],{c:[tc,ts,0],fx:wear});foot(fx,fy+1,[b,s,h])};
 if(sit&&!choke)thigh(X(76),125,X(84),146);if(caught||choke)part('body');
 /* neck, head */
 head2(L,Math.round(X(48)-14+(low||caught?3:0)),Math.round(Y(35.5)-31+(low||pose==='rub'?5:caught?-1:0)),f,caught?t.map(q=>mixc(q,'#c8283c',pose==='tap'?.34:.26)):t);if(caught||choke)part('head');
 /* near arm, cocked at the ribs so the chest shows */
 const ax=X(33-sd),ay=Y(46),bx=X(26),by=Y(63),gx=X(39),gy=Y(66);
 if(choke){thigh(X(74),123,X(86),143);part('leg');limb([[ax,ay,ax,ay+1,8*lm,7.4*lm],[ax,ay+2,X(55),Y(50),6.8*lm,5.2*lm],[X(55),Y(50),X(78),Y(41),5.4*lm,3.8*lm]],{fx:(A,P)=>{near(A,P);if(ink.wrist)inkOn(A,1,0,999)}});glove(X(82),Y(38));part('arm');return parts}
 if(sit){const up=pose==='held',[qx,qy,hx,hy]=caught?[X(30),Y(66),X(44),up?134:146]:[X(27),Y(61),X(43),Y(45)];limb([[ax,ay,ax,ay+1,8*lm,7.4*lm],[ax-.5,ay+3,qx,qy,6.8*lm,5*lm],[qx,qy,hx,hy,5.4*lm,3.6*lm]],{fx:(A,P)=>{near(A,P);}});glove(hx+3,hy);if(caught){part('arm');return parts}}
 else if(low){const qx=X(27),qy=Y(63),hx=X(29),hy=Y(77);limb([[ax,ay,ax,ay+1,8*lm,7.4*lm],[ax-.5,ay+3,qx,qy,6.8*lm,5*lm],[qx,qy,hx,hy,5.2*lm,3.6*lm]],{fx:(A,P)=>{near(A,P);if(ink.wrist)inkOn(A,1,qy+4)}});glove(hx,hy+4)}else{
 limb([[ax,ay,ax,ay+1,8*lm,7.4*lm],[ax-.5,ay+3,bx,by,6.8*lm,5*lm],[bx,by,gx,gy,5.6*lm,3.6*lm]],{fx:(A,P)=>{near(A,P);if(ink.wrist)inkOn(A,1,by+1)}});glove(gx+3,gy-1)}
 return L}

const cache={},figure=(id,side,pose='')=>cache[side+pose+id]??=man(LOOK[id],side,pose),glowOf=(id,side)=>cache['glow'+side+id]??=figure(id,side,'win').tint('#ffd95a');
/* the submission: a choke from behind, always drawn with the winner on the left, then flipped for the blue corner. Results only say "sub", so it's one hold for all of them */
const hold=(w,l,side,down)=>cache['hold'+side+w+'|'+l+down]??=(()=>{const L=new Lay(W,156),A=cache['ck'+side+w]??=man(LOOK[w],side,'choke'),B=cache['hd'+down+side+l]??=man(LOOK[l],side==='a'?'b':'a',down?'tap':'held'),x=50,z=24,hk=(LOOK[l]?.h||1)-(LOOK[w]?.h||1),y=-Math.round(82*hk);
 L.put(A.body,x,-3).put(A.head,x-3,-4).put(B.body,x+z,0).put(B.head,x+z,-1).put(A.leg,x,0).put(B.arm,x+z,0).put(A.arm,x,Math.max(-6,Math.min(6,y)));return L})();
/* a word in the arcade font, with hard edges */
const words={},word=(m,col)=>{if(!document.fonts?.check('8px Press'))return null;return words[m+col]??=(()=>{const L=new Lay(m.length*8+4,14);L.raw(g=>{g.font='8px Press';g.textBaseline='top';g.fillText(m,2,3)},col);return L.line(INK)})()};
const HOW={ko:'KO/TKO',sub:'SUBMISSION',dec:'DECISION',dq:'DISQUALIFIED',draw:'DRAW',nc:'NO CONTEST'};
/* the cage never changes, so it's drawn once */
let cage={};const arena=(ring=false)=>{if(cage[ring])return cage[ring];const S=new Lay(W,H);S.r('#140c32',0,0,W,H);for(const[x,c]of[[40,'#ff8a941c'],[W-40,'#8fb8ff1c']])for(let y=0;y<90;y++){const w=10+y*.45;S.r(c,Math.round(x-w),y,Math.round(w*2),1)}
 for(let row=0;row<5;row++)for(let x=-4+row%2*4;x<W;x+=9){const n=hash(x,row),c=['#33226a','#2b1c5c','#3d2a78','#241650'][n*4|0],y=26+row*10+(n*7|0)%4;S.r(c,x,y+4,9,12).r(c,x+2,y,5,5)}
 if(ring){/* a boxing ring: dark hall, four ropes with the light on them */S.r('#0e0828',0,74,W,52).r('#1c1148',0,112,W,14);for(const[y,c,d]of[[72,'#e2263c','#8f1128'],[86,'#fff1e0','#a99cc4'],[100,'#fff1e0','#a99cc4'],[114,'#2f62ff','#1a37a8']])S.r(INK,0,y-1,W,5).r(c,0,y,W,2).r(d,0,y+2,W,1);for(const x of[62,W-64])S.r(INK,x-1,72,4,46).r('#cfc5e0',x,73,2,44)}
 else{S.r('#0e0828',0,74,W,52);for(let y=74;y<126;y++)for(let x=0;x<W;x++)if((x+y)%8===0||(x-y+800)%8===0)S.r('#453a86',x,y,1,1);S.r('#17131f',0,70,W,5).r('#3a3350',0,70,W,1);}
 for(const[x,c,d]of[[4,'#e2263c','#8f1128'],[W-12,'#2f62ff','#1a37a8']])S.r(INK,x-1,60,10,68).r(c,x,61,8,66).r(d,x+6,61,2,66).r('#ffffff60',x+1,62,1,64);
 S.r('#cfc5e0',0,126,W,42).r('#a99cc4',0,126,W,2).at(W/2,156).s('#b4a8cc','M-96 0A96 15 0 0 0 96 0A96 15 0 0 0 -96 0',2).s('#b4a8cc','M-70 0A70 9 0 0 0 70 0A70 9 0 0 0 -70 0',1);
 for(const x of[66,150])S.at(x,161).e('#8f82b0',0,0,36,3.6);return cage[ring]=S};
const V=['1...1','1...1','1...1','1...1','.1.1.','.1.1.','..1..'],Z=['.111.','1...1','1....','.111.','....1','1...1','.111.'];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let cv=null,f=null,t=0,last=0,flash=[],on=false;
/* the ending starts at tick e0: right after the walk-in, or the moment a result arrives. Reduce motion goes straight to the last picture */
let e0=0;const GRIP=38;/* Point Down: he points from tick P0. 'go' lets them fight after P1 */
const P0=18,P1=66,JAB=[3,3,3,3,2,1,0,0,1],LAG=side=>side==='a'?0:4,jab=(n,side)=>'point'+JAB[(n+LAG(side))%JAB.length];const paint=()=>{if(f.point&&!still&&t>1&&t<10)figure(f[t%2?'a':'b'].id,t%2?'a':'b','point'+((t-2)>>1));/* one drawing a tick during the walk-in, so the first jab doesn't stick */
 const g=cv.getContext('2d'),r=(c,x,y,w,h)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};g.imageSmoothingEnabled=false;g.drawImage(arena(!!f.ring).c,0,0);
 for(const p of flash){r('#fff',p.x-2,p.y,5,1);r('#fff',p.x,p.y-2,1,5)}
 const k=still?1:Math.min(1,t/11),ease=1-(1-k)**3,q0=f.end?still?99:t-e0:-1,sub=f.win&&f.how==='sub',grip=sub&&q0>=2&&q0<GRIP,q=sub?q0<2?q0:q0-GRIP+4:q0,over=!grip&&q>=4,ko=f.end&&f.how==='ko',pts=!!f.point&&!f.end&&(still||t>=P0&&(f.point==='hold'||t<P1)),fight=f.state==='on'&&!f.end&&!pts,hit=ko&&q>=2&&q<8;
 const shake=!still&&t>10&&t<15||hit||pts&&!still&&t<P0+5?(t%2?1:-1):0,lose=f.how==='ko'?'down':f.how==='sub'?'rub':f.how==='dq'?'sag':'beat';
 if(over){r('#0d082066',0,0,W,126);if(f.win){const a=f.win==='a',cx=a?62:W-62,on=Math.min(1,(q-3)/6);
  /* turning beams behind the winner */
  g.save();g.beginPath();g.rect(0,0,W,126);g.clip();for(let i=0;i<10;i++){const b=i*Math.PI/5+(still?0:t/40),z=.13;g.fillStyle=i%2?'#ffd95a38':'#fff0a024';g.beginPath();g.moveTo(cx,84);g.lineTo(cx+Math.cos(b-z)*170*on,84+Math.sin(b-z)*170*on);g.lineTo(cx+Math.cos(b+z)*170*on,84+Math.sin(b+z)*170*on);g.fill()}g.restore()}}
 /* the hold: lights down, he fights it, then three taps on the mat */
 if(grip){const n=q0-2,l=f.win==='a'?'b':'a',beat=n-16,down=beat>=0&&beat<18&&beat%6<3,jit=n>6&&n%2?1:0,cx=W/2;r('#0d0820a8',0,0,W,H);for(let y=0;y<150;y++){const w=26+y*.4;r('#fff0c014',Math.round(cx-w),y,Math.round(w*2),1)}
  for(let i=-3;i<4;i++){const w=Math.round(70*Math.sqrt(1-(i/3.6)**2));r('#fff0c02e',cx-w,155+i*2,w*2,2)}
  g.save();if(f.win==='b'){g.translate(W,0);g.scale(-1,1)}const up=Math.max(0,4-n)*4;g.drawImage(hold(f[f.win].id,f[l].id,f.win,down?1:0).c,-15+jit,8+up);
  if(down){const x=94,y=157;for(const[u,v]of[[-10,-2],[-8,-7],[10,-2],[8,-7],[0,4]]){r(INK,x+u-1,y+v-1,4,4);r('#ffd95a',x+u,y+v,2,2)}}g.restore();
  /* TAP pops up at each one and stays until the next */
  if(beat>=0){const m=word('TAP!','#ffd95a'),k=Math.min(2,beat/6|0);if(m)for(let i=0;i<=k;i++){const z=i===k&&beat%6<2&&beat<18?2:0;g.drawImage(m.c,W/2-m.w/2+(i-1)*46,30-z-(i===1?4:0))}}
  else if(n>3&&n<14){const m=word('LOCKED IN','#fff1e0');if(m)g.drawImage(m.c,Math.round((W-m.w)/2),28)}}
 if(pts){const n=still?20:t-P0,L=JAB.length;for(const[a,c]of[[(n+LAG('a'))%L*5,'#e2263c'],[(n+LAG('b'))%L*5,'#2f62ff']]){g.globalAlpha=Math.max(0,1-a/48);for(let i=0;i<40;i++){const u=i*Math.PI/20;r(c,Math.round(W/2+Math.cos(u)*a),Math.round(155+Math.sin(u)*a*.2),2,1)}}g.globalAlpha=1;
  for(let i=-5;i<6;i++){r(INK,W/2+i*2-1,154+Math.round(i*.8),4,3);r(INK,W/2-i*2-1,154+Math.round(i*.8),4,3)}for(let i=-5;i<6;i++){r('#e2263c',W/2+i*2,155+Math.round(i*.8),2,1);r('#e2263c',W/2-i*2,155+Math.round(i*.8),2,1)}}
 const sp=grip?[]:over&&f.win?[f.win==='a'?'b':'a',f.win]:['a','b'];
 for(const s of sp){const won=over&&f.win===s,lost=over&&f.win&&!won,pose=!over?(pts?still?'point3':jab(t-P0,s):''):won?'win':lost?lose:f.end==='draw'?'draw':'sag',slow=lost||pose==='sag',bob=still?0:Math.round(Math.sin(t/(fight?2.2:slow?11:won?4:6)+(s==='a'?0:1.6))*(fight?1.3:slow?.8:won?1.4:.6)),step=fight&&!still?Math.round(Math.sin(t/5+(s==='a'?0:2.4))*3):0;
  const punch=ko&&q>=0&&q<4&&f.win===s?q*6:0,back=lost?-Math.min(6,(q-3)*2):0,tap=over&&f.end==='draw'?8+(still?1:Math.max(0,Math.round(Math.sin(t/5)*2))):0,drop=lost&&lose==='down'&&q<7?-(7-q)*3:0;
  const x=Math.round(-112*(1-ease))+12+shake+step+punch+back+tap+(pts?Math.min(5,still?5:(t-P0)*3):0),y=11+Math.max(-1,bob)+drop;
  g.save();if(s==='b'){g.translate(W,0);g.scale(-1,1)}
  if(won){const l=glowOf(f[s].id,s).c,n=still?1:.5+.5*Math.sin(t/3.5);g.globalAlpha=.3+.25*n;for(const d of[3,4])for(const[u,v]of[[1,0],[-1,0],[0,1],[0,-1],[.7,.7],[-.7,.7],[.7,-.7],[-.7,-.7]])g.drawImage(l,x+Math.round(u*d),y+Math.round(v*d));g.globalAlpha=1;for(const[u,v]of[[2,0],[-2,0],[0,2],[0,-2],[1,1],[-1,1],[1,-1],[-1,-1]])g.drawImage(l,x+u,y+v)}
  g.drawImage(figure(f[s].id,s,pose).c,x,y);
  /* stars circling a man who was stopped */
  if(lost&&lose==='down'&&q>7){const h=(LOOK[f[s].id]?.h||1),hy=y+150-136*h+25*h+1,hx=x+53;for(let i=0;i<4;i++){const a=(still?0:t/6)+i*Math.PI/2,u=Math.round(hx+Math.cos(a)*17),v=Math.round(hy+Math.sin(a)*4),c=Math.sin(a)>0?'#ffe27a':'#c8963a';r(INK,u-3,v-1,7,3);r(INK,u-1,v-3,3,7);r(INK,u-2,v-2,5,5);r(c,u-2,v,5,1);r(c,u,v-2,1,5);r(c,u-1,v-1,3,3);r('#fff6d0',u,v,1,1)}}
  g.restore()}
 /* sparks around the winner */
 if(over&&f.win&&!still)for(let i=0;i<7;i++){const a=hash(i,1),l=22+(hash(i,2)*14|0),n=(t+i*9)%l,x0=f.win==='a'?18:W-104,x=x0+Math.round(a*86),y=Math.round(140-n*3.4-hash(i,3)*30);if(y>22){const c=i%2?'#ffd95a':'#fff6d0';r(c,x,y,1,1);if(n%6<3){r(c,x-1,y,3,1);r(c,x,y-1,1,3)}}}
 /* the finishing punch lands */
 if(hit){const x=f.win==='a'?146:W-146,y=46;for(const[l,c]of[[13,'#ffc93c'],[8,'#fff']]){g.fillStyle=c;g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,d=i%2?l*.5:l;g.lineTo(Math.round(x+Math.cos(a)*d),Math.round(y+Math.sin(a)*d))}g.fill()}}
 /* power bars: full until there's a winner. They don't track damage, because nobody publishes that */
 for(const s of[0,1]){const x=s?W/2+13:7,w=W/2-20,mine=f.win===(s?'b':'a'),lost=over&&f.win&&!mine,cut=grip&&!mine?Math.round((w-8)*Math.min(1,q0/(GRIP-4))):0;r('#fff1e0',x-1,6,w+2,10);r('#0d0820',x,7,w,8);if(!lost){const u=s?x+1:x+1+cut,z=w-2-cut;r('#ffc93c',u,8,z,6);r('#fff0a0',u,8,z,1);r('#d8921c',u,13,z,1)}else r('#8f1128',s?x+1:x+w-9,8,8,6);
  const fl=new Lay(17,11);if(window.Emblem?.flag(fl.g,f[s?'b':'a'].nat,0,0,17,11,t)){r(INK,s?W-26:7,18,19,13);g.drawImage(fl.c,s?W-25:8,19)}}
 r(INK,W/2-12,3,24,16);r('#e2263c',W/2-11,4,22,14);r('#ff7a86',W/2-11,4,22,1);for(const[x,m]of[[W/2-8,V],[W/2+2,Z]])m.forEach((l,y)=>[...l].forEach((q,i)=>q==='1'&&r('#fff',x+i,8+y,1,1)));
 if(pts&&(still||t>=P0+2)){const q=still?9:t-P0-2;for(const[i,x]of[[0,'POINT'],[1,'DOWN']]){const m=word(x,'#ffd95a');if(m)g.drawImage(m.c,Math.round((W-m.w)/2),(q<3?12+q*4:24)+i*12)}}
 /* how it ended, across the middle for a moment. The page says it too, under the picture */
 if(!still&&!grip&&q>=5&&q<26){const m=word(HOW[f.how]||HOW[f.end]||'WINNER',f.win?'#ffd95a':'#fff1e0');if(m){r('#0d0820d8',0,70,W,26);r('#ffd95a',0,70,W,1);r('#ffd95a',0,95,W,1);g.drawImage(m.c,Math.round((W-m.w)/2)+(q<8?(8-q)*20:0),76)}}
 if(!still&&((q===2||q===3)&&ko||sub&&(q0===2||q0===GRIP)))r('#ffffff66',0,0,W,H);
 if(!still&&t>=11&&t<14)r(`rgba(255,255,255,${.75-(t-11)*.25})`,0,0,W,H);
 if(f.champ)for(const[i,c]of[[0,'#8a5a10'],[1,'#ffd95a'],[2,'#e0a91f']]){g.strokeStyle=c;g.strokeRect(i+.5,i+.5,W-1-2*i,H-1-2*i)}};
const loop=n=>{if(!on)return;if(!cv?.isConnected||!cv.getClientRects().length){on=false;return}requestAnimationFrame(loop);if(n-last<72)return;last=n;t++;flash=flash.filter(p=>p.n-->0);if(Math.random()<(f.state==='on'?.5:.25))flash.push({x:Math.round(Math.random()*W),y:Math.round(30+Math.random()*36),n:2});paint()};
let solo=null,soloOn=false,soloT=0,soloLast=0;
const soloPaint=()=>{const{c,id,nat}=solo,g=c.getContext('2d'),r=(k,x,y,w,h)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};g.imageSmoothingEnabled=false;r('#140c32',0,0,108,158);
 if(window.Emblem?.flag(g,nat,5,10,98,74,soloT))r('#140c3247',0,0,108,100);
 for(let y=94;y<133;y++)for(let x=0;x<108;x++)if((x+y)%8===0||(x-y+800)%8===0)r('#2f2668',x,y,1,1);r('#3a3350',0,93,108,1);r('#cfc5e0',0,133,108,25);r('#a99cc4',0,133,108,2);
 for(let i=-4;i<5;i++){const w=Math.round(42*Math.sqrt(1-(i/4.6)**2));r('#8f82b0',52-w,151+i,w*2,1)}g.drawImage(figure(id,'a').c,0,0)};
const soloLoop=n=>{if(!solo?.c.isConnected||!solo.c.getClientRects().length){soloOn=false;return}requestAnimationFrame(soloLoop);if(n-soloLast<72)return;soloLast=n;soloT++;soloPaint()};
/* f: {a:{id,nat},b:{id,nat},champ,ring (true for a boxing ring instead of the cage),state,win,end,how}. end is a, b, draw or nc once there's a result; how is ko, sub, dec or dq. fresh starts the walk-in again */
window.Faceoff={W,H,/* the pose for tick n, for a picture of two men pointing */jab,sprite:(id,side,pose)=>figure(id,side,pose).c,has:id=>!!LOOK[id],
 /* one fighter on his own in front of his flag, for the Teams tab. Canvas is 108 by 158, so the tallest men fit */
 portrait(c,id,nat){solo={c,id,nat};soloPaint();if(!soloOn&&!still){soloOn=true;requestAnimationFrame(soloLoop)}},
 show(c,d,fresh){const had=f?.end;cv=c;f=d;if(fresh){t=0;e0=16;flash=[]}else if(d.end&&had!==d.end)e0=Math.max(t,16);paint();if(!on&&!still){on=true;requestAnimationFrame(loop)}}};
})();
