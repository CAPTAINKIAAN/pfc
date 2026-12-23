/* 16x16 pixel portraits: a 256-character string of palette indexes, a face generator and a small drawing pad */
{
const N=16,PAL=['#110b26','#fff8e6','#8b8fa8','#4a4468','#f6d2b0','#d99a6c','#9c5f3c','#5b3423','#e8283c','#ff8b4a','#ffc93c','#1f9d55','#4fd8e8','#2563eb','#8a1fa0','#ff7ab6'],
 NAMES=['Black','White','Grey','Slate','Light skin','Tan skin','Brown skin','Dark skin','Red','Orange','Gold','Green','Cyan','Blue','Purple','Pink'];
const ok=s=>typeof s==='string'&&/^[0-9a-f]{256}$/.test(s),cache=new Map();
const url=s=>{if(!ok(s))return'';if(cache.has(s))return cache.get(s);const c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');for(let i=0;i<256;i++){g.fillStyle=PAL[parseInt(s[i],16)];g.fillRect(i%N,i>>4,1,1)}const u=c.toDataURL();if(cache.size>200)cache.clear();cache.set(s,u);return u};
const seeded=t=>{let h=2166136261;for(const c of String(t))h=Math.imul(h^c.charCodeAt(0),16777619);return()=>{h=Math.imul(h^h>>>15,2246822507);h=Math.imul(h^h>>>13,3266489909);return((h^=h>>>16)>>>0)/4294967296}};
const face=seed=>{const r=seed===undefined?Math.random:seeded(seed),pick=a=>a[Math.floor(r()*a.length)],bg=pick([3,8,9,11,12,13,14,15]),p=Array(256).fill(bg),box=(x,y,w,h,c)=>{for(let j=y;j<y+h;j++)for(let i=x;i<x+w;i++)if(i>=0&&i<N&&j>=0&&j<N)p[j*N+i]=c};
 const skin=pick([4,5,6,7]),hair=pick([0,0,7,9,10,2,8].filter(c=>c!==bg&&c!==skin)),kit=pick([0,1,8,10,13].filter(c=>c!==bg)),shade={4:5,5:6,6:7,7:0}[skin];
 box(1,14,14,2,kit);box(6,12,4,2,shade);box(4,3,8,10,skin);box(5,13,6,1,shade);box(3,7,1,2,skin);box(12,7,1,2,skin);
 const st=pick(['short','short','mohawk','long','band','bald','curly','bun']);
 if(st==='short'){box(4,2,8,2,hair);box(4,4,1,2,hair);box(11,4,1,2,hair)}if(st==='mohawk'){box(7,0,2,4,hair)}if(st==='long'){box(4,2,8,2,hair);box(3,3,1,9,hair);box(12,3,1,9,hair);box(4,4,1,2,hair);box(11,4,1,2,hair)}
 if(st==='band'){box(4,2,8,2,hair);box(4,4,8,1,kit===skin?8:pick([8,10,1]))}if(st==='curly'){for(const x of[3,5,7,9,11])box(x,1,2,1,hair);box(3,2,10,2,hair);box(3,4,1,2,hair);box(12,4,1,2,hair)}if(st==='bun'){box(6,0,4,2,hair);box(4,2,8,2,hair)}
 box(5,6,2,1,hair===skin?0:hair);box(9,6,2,1,hair===skin?0:hair);box(5,7,2,1,1);box(9,7,2,1,1);const e=r()<.5;p[7*N+(e?6:5)]=0;p[7*N+(e?10:9)]=0;box(7,8,2,2,shade);
 if(r()<.4){box(4,10,8,3,hair);box(6,10,4,1,skin);box(6,11,4,1,0)}else pick([()=>box(6,11,4,1,0),()=>{box(6,11,4,1,1);box(5,10,1,1,0);box(10,10,1,1,0)},()=>{box(6,11,4,1,shade);box(9,10,1,1,shade)}])();
 if(r()<.2){box(9,8,2,1,8)}return p.map(x=>x.toString(16)).join('')};
/* the drawing pad */
const pad=(el,start,change)=>{let v=[...(ok(start)?start:face())],col='8',tool='draw',mir=false,hist=[],down=false,last=-1,cur=-1;
 el.innerHTML=`<div class="pxw"><canvas class="pxc" width="320" height="320" tabindex="0" role="img" aria-label="Drawing pad, 16 by 16 squares. Use the arrow keys to move and Space to paint"></canvas><div class="pxt"><div class="pxp" role="group" aria-label="Colours">${PAL.map((c,i)=>`<button type="button" data-c="${i.toString(16)}" style="background:${c}" aria-label="${NAMES[i]}"></button>`).join('')}</div><div class="row"><button type="button" data-t="draw">Draw</button><button type="button" data-t="fill">Fill</button><button type="button" data-t="mir">Mirror</button></div><div class="row"><button type="button" data-t="undo">Undo</button><button type="button" data-t="clear">Clear</button><button type="button" data-t="face" class="go">Surprise me</button></div></div></div>`;
 const c=el.querySelector('canvas'),g=c.getContext('2d'),draw=()=>{for(let i=0;i<256;i++){g.fillStyle=PAL[parseInt(v[i],16)];g.fillRect(i%N*20,(i>>4)*20,20,20)}g.strokeStyle='#ffffff22';g.lineWidth=1;g.beginPath();for(let i=1;i<N;i++){g.moveTo(i*20+.5,0);g.lineTo(i*20+.5,320);g.moveTo(0,i*20+.5);g.lineTo(320,i*20+.5)}g.stroke();if(cur>=0){g.strokeStyle='#ffc93c';g.lineWidth=3;g.strokeRect(cur%N*20+1.5,(cur>>4)*20+1.5,17,17)}
  el.querySelectorAll('[data-c]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.c===col));el.querySelectorAll('[data-t]').forEach(b=>{if(['draw','fill','mir'].includes(b.dataset.t))b.setAttribute('aria-pressed',b.dataset.t==='mir'?mir:b.dataset.t===tool)});change(v.join(''))};
 const save=()=>{hist.push(v.join(''));if(hist.length>40)hist.shift()},set=i=>{v[i]=col;if(mir)v[(i>>4)*N+15-i%N]=col},flood=i=>{const f=v[i];if(f===col)return;const q=[i];while(q.length){const k=q.pop();if(v[k]!==f)continue;v[k]=col;const x=k%N;if(x)q.push(k-1);if(x<15)q.push(k+1);if(k>15)q.push(k-N);if(k<240)q.push(k+N)}};
 const at=e=>{const r=c.getBoundingClientRect(),x=Math.floor((e.clientX-r.left)/r.width*N),y=Math.floor((e.clientY-r.top)/r.height*N);return x<0||y<0||x>15||y>15?-1:y*N+x};
 /* fast strokes skip squares, so join up the gaps */
 const line=(a,b)=>{let x=a%N,y=a>>4;const X=b%N,Y=b>>4,n=Math.max(Math.abs(X-x),Math.abs(Y-y));for(let i=1;i<=n;i++)set(Math.round(y+(Y-y)*i/n)*N+Math.round(x+(X-x)*i/n))};
 c.onpointerdown=e=>{const i=at(e);if(i<0)return;e.preventDefault();c.focus({preventScroll:true});c.setPointerCapture(e.pointerId);cur=-1;save();if(tool==='fill')flood(i);else{down=true;last=i;set(i)}draw()};
 c.onpointermove=e=>{if(!down)return;const i=at(e);if(i<0||i===last)return;line(last,i);last=i;draw()};c.onpointerup=c.onpointercancel=()=>down=false;
 c.onkeydown=e=>{const d={ArrowLeft:-1,ArrowRight:1,ArrowUp:-N,ArrowDown:N}[e.key];if(d){e.preventDefault();if(cur<0)cur=119;else{const n=cur+d;if(n>=0&&n<256&&!(Math.abs(d)===1&&n>>4!==cur>>4))cur=n}draw()}else if((e.key===' '||e.key==='Enter')&&cur>=0){e.preventDefault();save();tool==='fill'?flood(cur):set(cur);draw()}};
 el.onclick=e=>{const b=e.target.closest('button');if(!b)return;const t=b.dataset.t;if(b.dataset.c)col=b.dataset.c;else if(t==='mir')mir=!mir;else if(t==='undo'){if(hist.length)v=[...hist.pop()]}else if(t==='clear'){save();v=Array(256).fill(col)}else if(t==='face'){save();v=[...face()]}else tool=t;draw()};draw()};
window.Pixel={url,face,pad,ok};
}
