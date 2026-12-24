/* The face-off: two fighters nose to nose in profile, drawn here from scratch in pixels.
   A fighter in LOOK gets his own hair, beard, build and shorts. Anyone else is lit in his corner's colour, so nobody is guessed at. */
(()=>{
const W=184,H=124,R=Math.round,INK='#120a22';
const SKIN={tan:['#d99b6c','#b3744a','#f0bd90','#8a5233'],fair:['#eab48c','#c4875f','#fcd3b0','#9a6041']};
const LOOK={
 'yair-rodriguez':{skin:'tan',hair:'fade',hc:'#1d1518',hl:'#4a3a3c',beard:'full',build:-1,trunk:'#17141d',trim:'#f2eee6',mark:'check'},
 'steve-garcia':{skin:'fair',hair:'buzz',hc:'#3a2a26',hl:'#5c463d',beard:'goatee',build:1,trunk:'#1d2f6f',trim:'#e2263c',mark:'stars'}};
const CORNER={a:{sk:['#a8283c','#6d1530','#e4576a','#470c24'],trunk:'#3a0a1e',trim:'#ff8a94',rim:'#ff5a6a',glove:'#e2263c',gd:'#8f1128'},b:{sk:['#2c55b8','#19347e','#5c8cf0','#101f54'],trunk:'#0d1a48',trim:'#9fc0ff',rim:'#4f8dff',glove:'#2f62ff',gd:'#1a37a8'}};
const layer=()=>{const c=document.createElement('canvas');c.width=W;c.height=H;return[c,c.getContext('2d')]};
const poly=(g,c,p)=>{g.fillStyle=c;const ys=p.map(q=>q[1]);for(let y=Math.floor(Math.min(...ys));y<Math.max(...ys);y++){const xs=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length],m=y+.5;if((a[1]<=m)!==(b[1]<=m))xs.push(a[0]+(m-a[1])/(b[1]-a[1])*(b[0]-a[0]))});xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)g.fillRect(R(xs[i]),y,Math.max(1,R(xs[i+1])-R(xs[i])),1)}};
const el=(g,c,cx,cy,rx,ry)=>{g.fillStyle=c;for(let y=-ry;y<=ry;y++){const w=R(rx*Math.sqrt(Math.max(0,1-(y/(ry+.4))**2)));if(w)g.fillRect(R(cx-w),R(cy+y),w*2,1)}};
const mix=(a,b)=>'#'+[1,3,5].map(i=>((parseInt(a.slice(i,i+2),16)+parseInt(b.slice(i,i+2),16))>>1).toString(16).padStart(2,'0')).join('');
const px=(g,c,x,y,w=1,h=1)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
const limb=(g,c,x0,y0,x1,y1,a,b)=>{const n=Math.ceil(Math.hypot(x1-x0,y1-y0));for(let i=0;i<=n;i++)el(g,c,x0+(x1-x0)*i/n,y0+(y1-y0)*i/n,R(a+(b-a)*i/n),R(a+(b-a)*i/n))};
/* where hair and beard sit on the head, as shapes that are clipped to it */
const HEAD=[[41,33],[39,25],[40,17],[45,11],[52,8],[61,9],[67,13],[69,19],[69,23],[71,25],[70,28],[75,34],[74,36],[71,37],[72,39],[70,41],[71,43],[70,45],[70,49],[67,52],[60,52],[53,48],[49,44],[44,41]];
/* one fighter facing right, waist up */
const body=(id,side)=>{const[c,g]=layer(),l=LOOK[id],k=CORNER[side],[s,d,h,x]=l?SKIN[l.skin]:k.sk,b=l?.build||0,tr=l?.trunk||k.trunk,tm=l?.trim||k.trim;
 /* torso, neck */
 poly(g,s,[[42,46],[30,57],[20-b,64],[16-b*2,80],[20-b,96],[25,110],[26,124],[63,124],[64,110],[67,98],[72+b,84],[71+b,72],[66,62],[61,54]]);
 poly(g,d,[[42,46],[30,57],[20-b,64],[16-b*2,80],[20-b,96],[25,110],[26,124],[36,124],[33,104],[27,86],[30,68],[42,56]]);
 poly(g,s,[[41,36],[40,52],[46,60],[62,58],[61,48],[56,40]]);poly(g,d,[[48,46],[61,51],[62,57],[55,54]]);
 /* chest and stomach */
 poly(g,h,[[62,64],[69+b,72],[70+b,80],[64,79],[60,70]]);poly(g,d,[[52,84],[62,87],[71+b,84],[70,87],[61,90],[52,87]]);px(g,x,66,81,2,2);
 for(let i=0;i<3;i++){px(g,d,53,94+i*6,12,1);px(g,h,60,91+i*6,4,2)}px(g,d,58,91,1,20);
 /* shorts */
 poly(g,tr,[[24,111],[65,111],[66,124],[25,124]]);px(g,tm,24,111,41,2);
 if(l?.mark==='stars')for(const[X,Y]of[[32,118],[42,121],[52,118],[61,121]]){px(g,tm,X-1,Y,3,1);px(g,tm,X,Y-1,1,3)}
 if(l?.mark==='check')for(let y=114;y<124;y+=2)for(let X=28;X<64;X+=5)if((X+y)%3)px(g,tm,X+(y%4?2:0),y,2,1);
 /* head */
 const[hc,hg]=layer();poly(hg,s,HEAD);hg.globalCompositeOperation='source-atop';
 poly(hg,d,[[39,22],[46,30],[49,42],[60,49],[70,48],[70,53],[36,53],[36,22]]);px(hg,h,62,14,5,5);px(hg,h,68,29,3,4);px(hg,h,60,31,5,3);
 const hair=l?.hair,H0=l?.hc||k.sk[3],H1=l?.hl||k.sk[1];
 if(hair==='fade'){poly(hg,H0,[[36,6],[74,6],[70,15],[62,16],[57,19],[54,25],[52,31],[48,33],[45,37],[36,36]]);poly(hg,mix(H0,d),[[36,25],[54,25],[52,31],[48,33],[45,37],[36,36]]);poly(hg,mix(mix(H0,d),d),[[36,31],[51,31],[48,33],[45,37],[36,36]])}
 else if(hair==='buzz'){poly(hg,H0,[[36,6],[70,6],[68,14],[61,15],[56,19],[54,26],[50,31],[46,36],[36,36]]);for(let y=9;y<20;y++)for(let X=42;X<67;X++)if((X*3+y*5)%7===0&&(y<14||X<55))px(hg,H1,X,y);poly(hg,mix(H0,d),[[36,21],[55,21],[54,26],[50,31],[46,36],[36,36]]);poly(hg,mix(mix(H0,d),d),[[36,28],[52,28],[50,31],[46,36],[36,36]])}
 else poly(hg,H0,[[36,6],[70,6],[67,14],[60,15],[55,20],[53,27],[48,33],[36,35]]);
 if(l?.beard==='full'){poly(hg,H0,[[53,28],[56,29],[57,37],[62,41],[66,38],[71,36],[73,39],[69,40],[68,42],[72,43],[72,54],[58,54],[50,46]]);for(let y=43;y<52;y++)for(let X=57;X<70;X++)if((X*5+y*3)%11===0)px(hg,H1,X,y)}
 if(l?.beard==='goatee'){const q=mix(H0,s);poly(hg,mix(q,s),[[53,38],[57,42],[63,44],[72,43],[72,54],[56,54],[50,46]]);poly(hg,q,[[63,44],[72,43],[72,54],[63,54]]);poly(hg,q,[[64,38],[71,36],[73,39],[66,40]])}
 hg.globalCompositeOperation='source-over';
 if(hair==='fade'){poly(hg,H0,[[42,13],[46,8],[54,4],[63,4],[70,8],[71,12],[66,14],[56,13]]);px(hg,H1,52,6,10,1);px(hg,H1,58,8,9,1);px(hg,H1,47,9,6,1)}
 /* ear, brow, eye, mouth */
 const big=l?.hair==='buzz'?1:0;el(hg,x,52,30,3+big,5+big);el(hg,s,52,30,2+big,4+big);px(hg,d,52,29,1,3);
 px(hg,l?H0:x,62,21,7,2);px(hg,x,63,24,6,1);px(hg,'#fff',64,25,4,2);px(hg,INK,66,25,2,2);px(hg,d,62,27,5,1);px(hg,x,71,36,3,1);px(hg,l?'#8f4a40':x,67,41,4,1);
 g.drawImage(hc,0,0);
 /* near arm: shoulder, elbow down, glove up under the chin */
 const S=12+b;el(g,x,35,70,S+1,S+1);el(g,s,35,69,S,S);el(g,h,38,64,5,4);limb(g,x,34,76,35,96,9+b,7);limb(g,s,34,75,35,95,8+b,6);limb(g,d,30,76,31,95,3,2);limb(g,x,36,97,58,84,7,6);limb(g,s,36,96,58,83,6,5);limb(g,h,40,91,54,83,2,1);
 el(g,INK,63,80,9,8);el(g,k.gd,63,80,8,7);el(g,k.glove,64,79,7,6);px(g,'#fff1e0',54,80,4,9);px(g,k.gd,58,79,1,8);for(let i=0;i<3;i++)px(g,s,69,75+i*3,4,2);px(g,'#ffffff90',61,75,4,1);
 /* outline, with the corner's light on the back */
 const[oc,og]=layer(),tint=(col,list)=>{const[t,tg]=layer();tg.drawImage(c,0,0);tg.globalCompositeOperation='source-in';tg.fillStyle=col;tg.fillRect(0,0,W,H);for(const[a,e]of list)og.drawImage(t,a,e)};
 tint(k.rim,[[-2,0],[-2,-1],[-1,-2]]);tint(INK,[[-1,0],[1,0],[0,-1],[0,1],[1,1],[1,-1]]);og.drawImage(c,0,0);return oc};
const cache={},figure=(id,side)=>cache[side+id]??=body(id,side);
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
let cv=null,f=null,t=0,last=0,flash=[],on=false;
const crowd=layer();{const g=crowd[1];let s=5;const r=()=>(s=s*16807%2147483647)/2147483647;for(let y=0;y<3;y++)for(let x=-4;x<W;x+=7){const X=R(x+r()*4),Y=R(100+y*8+r()*3);g.fillStyle=['#1a1038','#150c2e','#0f0824'][y];g.fillRect(X,Y,6,6);g.fillRect(X-2,Y+6,10,20)}}
const paint=()=>{const g=cv.getContext('2d');g.imageSmoothingEnabled=false;g.fillStyle='#0d0820';g.fillRect(0,0,W,H);
 /* each man's flag behind him, split down the middle */
 for(const s of['a','b']){g.save();g.beginPath();if(s==='a'){g.moveTo(0,0);g.lineTo(W/2+9,0);g.lineTo(W/2-9,H);g.lineTo(0,H)}else{g.moveTo(W,0);g.lineTo(W/2+9,0);g.lineTo(W/2-9,H);g.lineTo(W,H)}g.clip();window.Emblem?.flag(g,f[s].nat,s==='a'?0:W/2-10,0,W/2+10,H,t);g.fillStyle=s==='a'?'#3a0618a8':'#06124ca8';g.fillRect(0,0,W,H);g.restore()}
 for(const[x,c]of[[34,'#ff8a9424'],[W-34,'#8fb8ff24']])for(let y=0;y<H;y+=2){g.fillStyle=c;const w=8+y*.42;g.fillRect(R(x-w),y,R(w*2),1)}
 g.drawImage(crowd[0],0,0);
 for(let y=0;y<H;y++){const x=R(W/2+9-y*18/H+(y%14<7?1:-1));g.fillStyle='#fff8e6';g.fillRect(x,y,1,1);g.fillStyle='#ffc93c80';g.fillRect(x-1,y,1,1);g.fillRect(x+1,y,1,1)}
 g.fillStyle='#fff';for(const p of flash){g.fillRect(p.x-2,p.y,5,1);g.fillRect(p.x,p.y-2,1,5)}
 const k=still?1:Math.min(1,t/11),ease=1-(1-k)**3,shake=!still&&t>10&&t<15?(t%2?1:-1):0,fight=f.state==='on';
 for(const s of['a','b']){const out=f.win&&f.win!==s,bob=still?0:R(Math.sin(t/(fight?2.2:7)+(s==='a'?0:1.6))*(fight?1.4:.7)),x=R(-86*(1-ease))+15+shake-(out?9:0),y=bob+(out?5:0)+1;g.save();if(s==='b'){g.translate(W,0);g.scale(-1,1)}if(out)g.filter='grayscale(1) brightness(.5)';g.drawImage(figure(f[s].id,s),x,y);g.restore()}
 if(!still&&t>=11&&t<14){g.fillStyle=`rgba(255,255,255,${.75-(t-11)*.25})`;g.fillRect(0,0,W,H)}
 if(f.champ){for(const[i,c]of[[0,'#8a5a10'],[1,'#ffd95a'],[2,'#e0a91f']]){g.strokeStyle=c;g.strokeRect(i+.5,i+.5,W-1-2*i,H-1-2*i)}}};
const loop=n=>{if(!on)return;if(!cv?.isConnected||!cv.getClientRects().length){on=false;return}requestAnimationFrame(loop);if(n-last<72)return;last=n;t++;flash=flash.filter(p=>p.n-->0);if(!still&&Math.random()<(f.state==='on'?.5:.25))flash.push({x:R(Math.random()*W),y:R(84+Math.random()*30),n:2});paint()};
/* f: {a:{id,nat},b:{id,nat},champ,state,win}. fresh starts the walk-in again */
window.Faceoff={W,H,has:id=>!!LOOK[id],show(c,d,fresh){cv=c;f=d;if(fresh){t=0;flash=[]}paint();if(!on&&!still){on=true;requestAnimationFrame(loop)}}};
})();
