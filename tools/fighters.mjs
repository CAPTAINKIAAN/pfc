/* Models the face-off fighter as simple 3D muscle shapes, lights him, and writes fighters.png for faceoff.js to colour in.
   Run: node tools/fighters.mjs   (needs nothing installed)
   Each pixel: red = light level 0-7 (x32), green = part (x32), blue = corner light 0-255. One frame per build: lean, medium, big. */
import fs from 'fs';import zlib from 'zlib';import path from 'path';import {fileURLToPath} from 'url';
export const FW=124,FH=164;const SS=+process.env.SS||3,HX=78,HY=9;/* the crown of the head sits at HX,HY */
const {sin,cos,sqrt,max,min,abs,hypot}=Math;
const smin=(a,b,k)=>{const h=max(k-abs(a-b),0)/k;return min(a,b)-h*h*k*.25};
const ell=(x,y,z,c,r)=>{const a=(x-c[0])/r[0],b=(y-c[1])/r[1],d=(z-c[2])/r[2],k0=hypot(a,b,d),k1=hypot(a/r[0],b/r[1],d/r[2]);return k1<1e-6?-min(...r):k0*(k0-1)/k1};
const cap=(x,y,z,a,b,r0,r1)=>{const X=b[0]-a[0],Y=b[1]-a[1],Z=b[2]-a[2],t=max(0,min(1,((x-a[0])*X+(y-a[1])*Y+(z-a[2])*Z)/(X*X+Y*Y+Z*Z)));return hypot(x-a[0]-X*t,y-a[1]-Y*t,z-a[2]-Z*t)-(r0+(r1-r0)*t)};
const PART={skin:1,glove:2,cuff:3,trunk:4,band:5,ear:6,arm:7};
function model(b){
 const m=1+b*.07,T=.92,ct=cos(T),st=sin(T),OX=-16,OY=0;
 /* torso space: f forward, y down, s to his side (+ is the side we see) */
 const loc=(x,z)=>[(x-OX)*ct+z*st,-(x-OX)*st+z*ct];
 const head=(x,y,z)=>{const az=abs(z);let d=ell(x,y,z,[-3,17,0],[20,17.5,15.5]);d=smin(d,ell(x,y,z,[8,14,0],[10.5,12,12]),6);d=smin(d,ell(x,y,z,[8,28,0],[10,14,10.5]),6);
  d=smin(d,cap(x,y,az,[-5,33,9.5],[11,41,3],4,3.6),5);d=smin(d,ell(x,y,z,[12.5,40.5,0],[5.5,4.6,6]),4);
  d=smin(d,cap(x,y,az,[17,18.4,1],[12,18,9],2.3,2.2),3);d=smin(d,ell(x,y,az,[9.5,27,8.5],[6.5,3.6,3.4]),4);
  d=max(d,-(hypot(x-18.5,y-22.6,az-6.5)-3.6));d=smin(d,hypot(x-13.6,y-22.6,az-5.6)-3.5,1);
  d=smin(d,cap(x,y,z,[17.5,19.5,0],[22.6,28,0],1.9,2.5),2.6);d=smin(d,hypot(x-19.8,y-29.2,az-2.2)-1.9,1.4);
  d=smin(d,ell(x,y,z,[16.6,33.4,0],[3.3,1.7,4.6]),1.2);d=smin(d,ell(x,y,z,[16.2,36.3,0],[3.2,1.8,4.2]),1.2);return d};
 const ear=(x,y,z)=>max(ell(x,y,z,[-4.5,24,14.6],[4.2,6.4,2.4]),-ell(x,y,z,[-3.6,24,17.4],[2.1,3.8,1.9]));
 const torso=(x,y,z)=>{const[f,s]=loc(x,z),a=abs(s);
  let d=cap(x,y,z,[-5,34,0],[OX+3,62,0],12*m,14*m);
  d=smin(d,cap(x,y,abs(z),[-5,33,11],[OX+8,64,3],3.2,3),3);
  d=smin(d,cap(f,y,a,[-5,50,4],[-4,63,30],8*m,6),8);
  d=smin(d,ell(f,y,s,[-2,88,0],[18*m,33,27*m]),8);
  d=smin(d,ell(f,y,a,[-7,94,21*m],[11,25,9*m]),5);
  d=smin(d,ell(f,y,a,[8.5,77,14],[7.6*m,12.5,17*m]),5);
  d=smin(d,ell(f,y,a,[1,69,25],[9.5,9,10]),6);
  d=smin(d,cap(f,y,a,[8,64.5,3],[0,60,32],2.2,2.2),3.5);
  d=smin(d,ell(f,y,s,[0,121,0],[14,34,20+b]),7);
  for(const Y of[101,112,123])d=smin(d,ell(f,y,a,[12.6-(Y-101)*.02,Y,5.2],[3.4,5.4,5]),1.8);
  d=smin(d,ell(f,y,s,[12.5,136,0],[3,9,8]),3);
  for(let i=0;i<3;i++)d=smin(d,cap(f,y,a,[9,97+i*7,14.5],[1,92+i*7,24*m],2.2,2),2);
  d=smin(d,ell(f,y,a,[2,128,17],[10,17,6]),4);
  return d+.9*Math.exp(-((s/1.6)**2))*(y>68&&y<140&&f>0?1:0)};
 const limb=(f,y,a,far)=>{const e=far?[5,114,-33]:[-13,113,40*m],w=far?[13,115,-24]:[14,121,30],sh=[-4,70,33*m];const q=far?-1:1,S=[sh[0],sh[1],sh[2]*q];
  let d=ell(f,y,a,S,[12*m,14.5*m,11.5*m]);d=smin(d,ell(f,y,a,[S[0]+7,S[1]+1,S[2]-3*q],[7*m,12*m,7]),2.5);
  let u=cap(f,y,a,[S[0],78,S[2]+1*q],e,8*m,6.4);const mx=(S[0]+e[0])/2,mz=(S[2]+e[2])/2;
  u=smin(u,ell(f,y,a,[mx+4.5,93,mz],[6.6*m,13,6.8*m]),2.2);u=smin(u,ell(f,y,a,[mx-5,90,mz],[6.4*m,15,7*m]),2.2);d=smin(d,u,2.4);
  let g=cap(f,y,a,e,w,7.4*m,4.8);const t=.32;g=smin(g,ell(f,y,a,[e[0]+(w[0]-e[0])*t+1,e[1]+(w[1]-e[1])*t-2.5,e[2]+(w[2]-e[2])*t],[9*m,7.2*m,7.2*m]),3);return[smin(d,g,2.6),w]};
 const hand=(f,y,a,w,far)=>{const q=far?-1:1;const X=w[0]+8,Y=w[1]+5,Z=w[2];let d=ell(f,y,a,[X,Y,Z],[8.6,7.6,7.6]);d=smin(d,ell(f,y,a,[X+4,Y+1,Z],[6,6.4,7.2]),2);d=smin(d,cap(f,y,a,[X-3,Y-5,Z+4*q],[X+6,Y-3.5,Z+6*q],2.7,2.5),1.2);return d};
 return(x,y,z)=>{const[f,s]=loc(x,z);const K=.88,X=x/K,Y=(y-46)/K+46,Z=z/K;y+=5;let d=smin(head(X,Y,Z)*K,torso(x,y,z),2.5),p=PART.skin;
  const e=ear(X,Y,Z)*K;if(e<d){d=e;p=PART.ear}
  const[n,w]=limb(f,y,s,false);if(n<d+.6)p=n<d?PART.arm:p;d=n<d?smin(d,n,1.2):smin(d,n,1.2);
  const[n2,w2]=limb(f,y,s,true);if(n2<d){p=PART.skin}d=smin(d,n2,1.2);
  for(const[W,far]of[[w,false],[w2,true]]){for(let i=0;i<4;i++){const F=cap(f,y,s,[W[0]+14.5,W[1]+3,W[2]-5.4+i*3.6],[W[0]+12.5,W[1]+10,W[2]-5+i*3.4],2.3,2.1);if(F<d){d=F;p=PART.arm}}const h=hand(f,y,s,W,far);if(h<d){d=h;p=PART.glove}const c=cap(f,y,s,[W[0]-1.5,W[1]-1.2,W[2]],[W[0]+2.5,W[1]+1.6,W[2]],6,6.2);if(c<d){d=c;p=PART.cuff}}
  const tr=max(ell(f,y,s,[-1,158,0],[19*m,42,26*m]),139-y);if(tr<d){d=tr;p=y<144?PART.band:PART.trunk}
  return[d,p]}}
const norm=v=>{const l=hypot(...v)||1;return v.map(a=>a/l)};
const KEY=norm([.62,-.62,.52]),FILL=norm([-.35,-.25,.9]);
function render(b){const map=model(b),D=(x,y,z)=>map(x,y,z)[0],W=FW*SS,H=FH*SS,L=new Float32Array(W*H),P=new Uint8Array(W*H),B=new Float32Array(W*H);
 for(let j=0;j<H;j++)for(let i=0;i<W;i++){const x=(i+.5)/SS-HX,y=(j+.5)/SS-HY;let z=58,p=0;for(let n=0;n<70&&z>-50;n++){const[d,q]=map(x,y,z);if(d<.05){p=q;break}z-=max(.08,d*.8)}
  if(!p)continue;const e=.35,n=norm([D(x+e,y,z)-D(x-e,y,z),D(x,y+e,z)-D(x,y-e,z),D(x,y,z+e)-D(x,y,z-e)]);
  let ao=0;for(const[t,w]of[[1.5,.5],[3.5,.3],[7,.2]])ao+=w*max(0,min(1,D(x+n[0]*t,y+n[1]*t,z+n[2]*t)/t));
  let sh=1;for(let t=2;t<34;t+=2){const d=D(x+KEY[0]*t,y+KEY[1]*t,z+KEY[2]*t);if(d<.05){sh=.35;break}sh=min(sh,.35+.65*min(1,d*3/t))}
  const k=max(0,n[0]*KEY[0]+n[1]*KEY[1]+n[2]*KEY[2]),f=max(0,n[0]*FILL[0]+n[1]*FILL[1]+n[2]*FILL[2]),o=j*W+i;
  L[o]=(.1+.62*k*sh+.36*f)*(.35+.65*ao);P[o]=p;B[o]=max(0,-n[0]*.95-n[1]*.3)*(1-max(0,n[2]))}
 /* down to real pixels: the commonest part wins, light is averaged, then cut into 8 levels */
 const out=Buffer.alloc(FW*FH*4);for(let j=0;j<FH;j++)for(let i=0;i<FW;i++){const c={};let l=0,r=0,n=0;for(let v=0;v<SS;v++)for(let u=0;u<SS;u++){const o=(j*SS+v)*W+i*SS+u;if(P[o]){c[P[o]]=(c[P[o]]||0)+1;l+=L[o];r+=B[o];n++}}if(n*2<SS*SS)continue;const o=(j*FW+i)*4;out[o]=max(0,min(7,Math.floor((l/n-.12)/.78*8)))*32;out[o+1]=+Object.entries(c).sort((a,b)=>b[1]-a[1])[0][0]*32;out[o+2]=min(255,r/n*255);out[o+3]=255}
 return out}
const crc=b=>{let c=~0;for(const x of b){c^=x;for(let k=0;k<8;k++)c=c>>>1^(c&1?0xedb88320:0)}return~c>>>0};
const png=(w,h,d)=>{const ch=(t,b)=>{const n=Buffer.alloc(4),q=Buffer.concat([Buffer.from(t),b]),c=Buffer.alloc(4);n.writeUInt32BE(b.length);c.writeUInt32BE(crc(q));return Buffer.concat([n,q,c])},I=Buffer.alloc(13);I.writeUInt32BE(w);I.writeUInt32BE(h,4);I[8]=8;I[9]=6;const raw=Buffer.alloc((w*4+1)*h);for(let y=0;y<h;y++)d.copy(raw,y*(w*4+1)+1,y*w*4,(y+1)*w*4);return Buffer.concat([Buffer.from([137,80,78,71,13,10,26,10]),ch('IHDR',I),ch('IDAT',zlib.deflateSync(raw,{level:9})),ch('IEND',Buffer.alloc(0))])};
const builds=process.env.ONE?[+process.env.ONE,0,1].slice(0,1):[-1,0,1],sheet=Buffer.alloc(FW*builds.length*FH*4);builds.forEach((b,k)=>{const d=render(b);for(let y=0;y<FH;y++)d.copy(sheet,(y*FW*builds.length+k*FW)*4,y*FW*4,(y+1)*FW*4)});
const out=path.join(path.dirname(fileURLToPath(import.meta.url)),'..','fighters.png');fs.writeFileSync(out,png(FW*builds.length,FH,sheet));console.log('wrote',out,fs.statSync(out).size);
