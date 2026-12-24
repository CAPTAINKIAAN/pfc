/* Auction card emblem: the symbol of the fighter's discipline over their waving flag.
   flags.png is a 10-wide grid of 64x48 pixel flags (from flag-icons, MIT), in the order of FLAGS. */
(()=>{
const FLAGS=["United States", "Russia", "France", "Canada", "England", "Scotland", "Wales", "Northern Ireland", "Brazil", "Dominican Republic", "Croatia", "Moldova", "Nigeria", "Turkey", "Serbia", "Australia", "Poland", "Czechia", "Lithuania", "New Zealand", "Uzbekistan", "Netherlands", "United Arab Emirates", "South Africa", "Germany", "Switzerland", "Ireland", "Ecuador", "Ukraine", "Azerbaijan", "Armenia", "Chile", "Mexico", "Morocco", "Uganda", "Italy", "Argentina", "Cuba", "South Korea", "Hungary", "China", "Georgia", "Japan", "Iraq", "Angola", "Myanmar", "Kazakhstan", "Panama", "Portugal", "Kyrgyzstan", "Venezuela", "Spain", "Austria", "Sweden", "Norway", "Denmark", "Iceland", "Finland", "Belgium", "Jamaica", "Peru", "Colombia", "Thailand", "India", "Afghanistan", "Albania", "Bahrain", "Slovakia", "Slovenia", "Romania", "Bulgaria", "Greece", "Philippines", "Indonesia", "Mongolia", "Cameroon", "Tajikistan", "Montenegro", "Bosnia and Herzegovina", "Latvia", "Estonia", "Belarus", "Suriname", "Costa Rica", "Puerto Rico", "Guatemala", "DR Congo", "Ghana", "Senegal", "Egypt", "Tunisia", "Algeria", "Lebanon", "Palestine", "Israel", "Iran", "Vietnam", "Singapore", "Bolivia", "Paraguay", "Uruguay", "United Kingdom", "Aruba"];
const INK='#1c0713',CREAM='#fff1e0',sheet=new Image,R=Math.round;sheet.onload=()=>window.onArenaFrame?.();sheet.src='flags.png?v=2';
const mk=()=>{const c=document.createElement('canvas');c.width=72;c.height=54;return[c,c.getContext('2d')]};
const[SC,s]=mk(),[TC,tc]=mk();
/* hard-edged pixel shapes */
const r=(x,y,w,h,c)=>{s.fillStyle=c;s.fillRect(R(x),R(y),R(w),R(h))};
const el=(cx,cy,rx,ry,c)=>{s.fillStyle=c;for(let y=Math.ceil(-ry);y<=ry;y++){const w=R(rx*Math.sqrt(Math.max(0,1-(y/ry)**2)));if(w)s.fillRect(R(cx-w),R(cy+y),w*2,1)}};
const pg=(c,...p)=>{s.fillStyle=c;const ys=p.map(q=>q[1]);for(let y=Math.min(...ys);y<Math.max(...ys);y++){const xs=[];p.forEach((a,i)=>{const b=p[(i+1)%p.length],m=y+.5;if((a[1]<=m)!==(b[1]<=m))xs.push(a[0]+(m-a[1])/(b[1]-a[1])*(b[0]-a[0]))});xs.sort((a,b)=>a-b);for(let i=0;i+1<xs.length;i+=2)s.fillRect(R(xs[i]),y,R(xs[i+1])-R(xs[i]),1)}};
const ln=(x0,y0,x1,y1,w,c)=>{s.fillStyle=c;const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0),1);for(let i=0;i<=n;i++)s.fillRect(R(x0+(x1-x0)*i/n-w/2),R(y0+(y1-y0)*i/n-w/2),w,w)};
const hole=f=>{s.globalCompositeOperation='destination-out';f();s.globalCompositeOperation='source-over'};
const mir=p=>p.map(([x,y])=>[72-x,y]);
/* a wrapped fist, seen from the front */
const fist=(c,d,h,oy=0)=>{r(24,34+oy,24,13,d);r(26,34+oy,20,13,c);for(let i=0;i<3;i++)r(24,37+oy+i*4,24,1,d);for(let i=0;i<4;i++){const x=17+i*10;r(x,11+oy,9,17,c);r(x+1,10+oy,7,1,c);r(x+9,12+oy,1,16,d);r(x+1,12+oy,4,2,h);r(x,21+oy,9,1,d)}r(17,28+oy,39,8,c);r(17,28+oy,28,1,d);r(20,29+oy,24,7,h);r(20,35+oy,26,1,d);r(43,29+oy,2,6,d)};
const jacket=(c,d,trim)=>{pg(c,[22,6],[50,6],[66,17],[59,28],[51,22],[53,48],[19,48],[21,22],[13,28],[6,17]);pg(d,[22,6],[28,6],[25,22],[25,48],[19,48],[21,22],[13,28],[6,17]);pg(INK,[29,6],[43,6],[36,20]);ln(29,7,40,30,4,trim||d);ln(43,7,33,30,4,trim||'#fff');r(18,46,37,2,d)};
const tied=(c,h)=>{r(20,31,33,6,c);r(20,31,33,1,h);ln(34,36,29,46,5,c);ln(38,36,44,46,5,c);r(32,30,9,8,c);r(33,31,6,2,h)};
const S={
boxing(){el(32,20,16,15,'#d8232f');r(20,22,25,16,'#d8232f');el(48,25,7,9,'#d8232f');for(let y=16;y<34;y++)r(42-(y>28?y-28:0),y,1,1,'#7c0f1b');el(26,24,8,13,'#a9162a');el(33,18,12,11,'#d8232f');r(29,9,10,3,'#ff7f7a');r(26,12,4,3,'#ff7f7a');r(20,37,26,11,'#fff');r(20,37,6,11,'#cfc3c0');r(20,41,26,3,'#d8232f')},
mma(){for(let i=0;i<4;i++){const x=19+i*9;r(x,24,8,8,'#c9a3b4');r(x,31,8,1,'#8d6a7c');r(x,10,8,15,'#2d2530');r(x+1,11,4,2,'#76677a');r(x+8,11,1,14,'#0f080f')}r(19,24,35,1,'#0f080f');r(19,31,35,6,'#2d2530');r(22,31,22,6,'#c9a3b4');r(22,36,23,1,'#8d6a7c');r(24,37,25,10,'#2d2530');r(24,39,25,5,'#e2263c');r(24,39,6,5,'#9c1230')},
striker(){const p=[];for(let i=0;i<20;i++){const a=i*Math.PI/10,q=i%2?17:i%4?30:26;p.push([36+Math.cos(a)*q*1.1,26+Math.sin(a)*q*.86])}pg('#ffc93c',...p.map(q=>[R(q[0]),R(q[1])]));fist('#f3ebdf','#a99a96','#fff')},
brawler(){fist('#c9a3b4','#80596d','#e6cbd7');r(27,11,9,6,'#f3dcb8');r(30,13,3,2,'#c79a6a');r(20,30,14,5,'#f3dcb8');r(26,31,3,3,'#c79a6a')},
bjj(){const c='#2b2329',h='#6d5d69';r(5,15,62,8,c);r(5,15,62,1,h);r(5,19,62,1,'#463943');ln(33,24,20,45,8,c);ln(39,24,52,45,8,c);pg(c,[28,11],[45,13],[43,28],[27,26]);r(31,14,9,2,h);ln(29,25,40,15,2,'#463943');for(let i=0;i<9;i++){r(43+i*.62+2,33+i,9,1,i<1||i>7?'#fff':'#e2263c')}},
judo(){jacket('#f6efe2','#c9bcae');tied('#2b2329','#6d5d69')},
sambo(){jacket('#e2263c','#94102a','#ff8a80');r(9,13,8,3,'#fff');r(55,13,8,3,'#fff');tied('#2b2329','#6d5d69')},
taekwondo(){jacket('#f6efe2','#c9bcae','#2b2329');r(33,28,7,4,'#f6efe2');tied('#2b2329','#6d5d69')},
karate(){const w=[[2,15],[33,27],[30,34],[35,40],[2,30]];pg('#d9964e',...w);pg('#d9964e',...mir(w));for(const d of[0,1])for(let i=0;i<3;i++){const x=d?70:2,e=d?48:24;ln(x,18+i*4,e,27+i*4,1,'#a3622c')}fist('#f3ebdf','#a99a96','#fff',2)},
kungfu(){el(36,27,22,22,'#f6efe2');s.save();s.beginPath();s.rect(36,0,36,54);s.clip();el(36,27,22,22,'#2b2329');s.restore();el(36,16,11,11,'#2b2329');el(36,38,11,11,'#f6efe2');el(36,16,3,3,'#f6efe2');el(36,38,3,3,'#2b2329')},
muaythai(){el(33,22,25,17,'#d8232f');for(let i=0;i<28;i++){const a=i*Math.PI/14;r(33+Math.cos(a)*22-1,22+Math.sin(a)*14-1,3,3,i%2?'#ffc93c':'#fff')}hole(()=>el(33,21,18,10,'#000'));ln(54,30,60,42,6,'#d8232f');for(let i=0;i<4;i++)r(53+i*1.8,30+i*3.5,6,1,'#ffc93c');r(55,43,11,3,'#ffc93c');for(let i=0;i<5;i++)r(55+i*2.4,46,1,6,i%2?'#ffc93c':'#d8232f')},
kick(){pg('#c9a3b4',[27,34],[44,34],[50,39],[63,42],[65,48],[27,48]);r(27,47,38,1,'#80596d');for(let i=0;i<3;i++)r(57+i*3,44,1,4,'#80596d');pg('#2f62ff',[24,4],[46,4],[45,34],[56,39],[54,43],[27,40]);pg('#1a37a8',[24,4],[30,4],[31,40],[27,40]);for(let i=0;i<4;i++)r(33,7+i*7,10,5,'#6d92ff');r(24,12,22,2,INK);r(24,26,22,2,INK)},
wrestling(){pg('#2f62ff',[24,3],[30,3],[32,17],[40,17],[42,3],[48,3],[47,22],[45,30],[52,50],[39,50],[36,41],[33,50],[20,50],[27,30],[25,22]);pg('#1a37a8',[24,3],[27,3],[29,22],[31,30],[25,50],[20,50],[27,30],[25,22]);ln(46,21,43,31,3,'#fff');ln(44,31,49,48,3,'#fff');el(36,26,5,5,'#fff');r(34,24,4,4,'#e2263c')},
grappling(){for(const y of[[8,4],[16,4]])for(let x=20;x<53;x++)r(x,y[0]+((x-36)/16)**2*10,1,y[1],'#e2263c');for(let x=20;x<53;x++)r(x,46-((x-36)/16)**2*9,1,3,CREAM);for(const x of[17,55]){el(x,28,11,14,x<36?'#94102a':'#e2263c');el(x,28,7,10,'#fff');el(x,28,5,8,'#5b1626');for(let i=0;i<3;i++)r(x-4,23+i*4,8,1,'#94102a')}},
none(){pg('#5d4654',[25,3],[47,3],[61,17],[61,37],[47,51],[25,51],[11,37],[11,17]);pg('#f3dcc2',[27,7],[45,7],[57,19],[57,35],[45,47],[27,47],[15,35],[15,19]);pg('#e2263c',[31,17],[41,17],[46,22],[46,32],[41,37],[31,37],[26,32],[26,22]);pg('#f3dcc2',[32,20],[40,20],[43,23],[43,31],[40,34],[32,34],[29,31],[29,23])}};
const KIND=[[/muay/i,'muaythai','Muay Thai headband'],[/kick/i,'kick','Shin guard'],[/box/i,'boxing','Boxing glove'],[/jiu|bjj/i,'bjj','Black belt'],[/judo/i,'judo','Judo gi'],[/sambo/i,'sambo','Sambo jacket'],[/karate/i,'karate','Fist breaking a board'],[/taek/i,'taekwondo','Taekwondo uniform'],[/kung/i,'kungfu','Yin and yang'],[/wrest/i,'wrestling','Wrestling singlet'],[/grap/i,'grappling','Grappling headgear'],[/brawl/i,'brawler','Bare fist'],[/strik/i,'striker','Wrapped fist'],[/mma|free|mixed/i,'mma','MMA glove']];
const kind=t=>KIND.find(k=>k[0].test(t||''))||[0,'none','Octagon'];
const flagsOf=n=>(n||'').split(/ and |\/|, /).length>1&&!FLAGS.includes(n)?n.split(/ and |\/|, /).map(x=>flagsOf(x)[0]).filter(x=>x>=0):[FLAGS.findIndex(x=>x.toLowerCase()===(n||'').trim().toLowerCase())].filter(x=>x>=0);
let t=0,was='';
window.Emblem={FLAGS,
/* just the waving flag, any size. Returns false when we don't have it */
flag(x,nat,X,Y,W,H,t){const fl=flagsOf(nat);if(!fl.length||!sheet.complete||!sheet.naturalWidth)return false;for(let i=0;i<W;i++){const n=fl[Math.min(fl.length-1,i*fl.length/W|0)],w=Math.sin(i/14-t/9),u=Math.min(63,i*64/W|0);x.drawImage(sheet,n%10*64+u,(n/10|0)*48,1,48,X+i,Y+R(w*2)-3,1,H+6);if(w>.45||w<-.45){x.fillStyle=w>0?'#ffffff1c':'#1c071326';x.fillRect(X+i,Y,1,H)}}return true},
describe:f=>kind(f.style)[2]+(flagsOf(f.nat||f.born).length?' over the flag of '+(f.nat||f.born):''),
draw(c,f){const x=c.getContext('2d'),k=kind(f.style)[1],fl=flagsOf(f.nat||f.born);t++;x.imageSmoothingEnabled=false;x.fillStyle='#32121f';x.fillRect(0,0,72,54);
 if(fl.length&&sheet.complete&&sheet.naturalWidth)for(let i=0;i<72;i++){const n=fl[Math.min(fl.length-1,i*fl.length/72|0)],w=Math.sin(i/9-t/6),u=Math.min(63,i*64/72|0);x.drawImage(sheet,n%10*64+u,(n/10|0)*48,1,48,i,R(w*1.6)-2,1,58);x.fillStyle=w>.45?'#ffffff1c':w<-.45?'#1c071326':'#0000';x.fillRect(i,0,1,54)}
 else for(let y=0;y<54;y+=6)for(let i=0;i<72;i+=6)if((i+y)/6%2===0){x.fillStyle='#4b1a34';x.fillRect(i,y,6,6)}
 if(was!==k){was=k;s.clearRect(0,0,72,54);S[k]()}
 const by=t%16<8?0:-1;
 /* sticker outline keeps the emblem clear of any flag */
 const o1=[],o2=[];for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const q=a*a+b*b;if(q<=2)o1.push([a,b]);if(q<=8)o2.push([a,b])}
 const paint=(col,o)=>{tc.globalCompositeOperation='source-over';tc.clearRect(0,0,72,54);tc.drawImage(SC,0,0);tc.globalCompositeOperation='source-in';tc.fillStyle=col;tc.fillRect(0,0,72,54);for(const[a,b]of o)x.drawImage(TC,a,b+by)};
 paint(INK,o2);paint(CREAM,o1);x.drawImage(SC,0,by);
 if(f.rk==='C'){for(const[i,col]of[[0,'#8a5a10'],[1,'#ffd95a'],[2,'#e0a91f']]){x.strokeStyle=col;x.strokeRect(i+.5,i+.5,71-2*i,53-2*i)}const p=t%60;if(p<26){x.fillStyle='#fff';x.fillRect(p*3-4,0,5,3);x.fillRect(72-p*3,51,5,3)}}}};
})();
